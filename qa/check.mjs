import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { dependency } from './dependencies.mjs';
import { inspectContrast } from './contrast-render.mjs';
const { chromium } = (await dependency('playwright-core')).default;
import { pages, serve, mobile, executablePath, root, decodeHero } from './server.mjs';

const widths = [360,390,430];
const files = [...pages, '404.html'];
const read = file => readFile(path.join(root, file), 'utf8');
const home = await read('index.html');
const site = new URL(home.match(/<link rel="canonical" href="([^"]+)"/)[1]).origin;
const sitemap = await read('sitemap.xml');
const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const robots = await read('robots.txt');
if (!/^https?:\/\//.test(site) || !/^User-agent: \*$/m.test(robots) || !/^Allow: \/$/m.test(robots) ||
    /^Disallow:/im.test(robots) || robots.match(/^Sitemap: (\S+)$/m)?.[1] !== site + '/sitemap.xml' ||
    locations.length !== pages.length || pages.some(file => !locations.includes(site + '/' + (file === 'index.html' ? '' : file)))) {
  throw Error('Check the origin, robots directives and sitemap routes');
}
const descriptions = new Set();
const issues = [];
let browser;

// Scan the source as well as text separated by inline tags. Inspect destinations separately.
const common = /\b(?:AED|per day|daily rate|monthly rate|same[- ]day|24\/7|license|licensed|licence|permit|certified|accredited|guarantee|warranty|award|No\. 1|best in|leading|our work)\b|\x76esage/i;
const unverified = /\bsince (?:19|20)|\b(?:installation|maintenance contract|custom[- ]built|pond|coral|reef|species|quarantine)\b/i;
const reviewCount = /\d[\d,.]*\s*\+?\s*(?:Google\s+)?reviews\b|\breviews\s*[:(–-]?\s*\d|reviewCount|ratingCount/i;
const hours = /\bopeningHours\w*|\b(?:[01]?\d|2[0-3]):[0-5]\d\b|\b\d{1,2}(?:[.:]\d\d)?\s*(?:a|p)\.?m\b|\b(?:open|hours|daily)\s*(?:from\s*)?\d{1,2}\s*(?:to|[-–])\s*\d{1,2}\b/i;
const rating = /\b(?:aggregateRating|ratingValue|[0-5]\.\d+\s*(?:on Google|stars?|\/\s*5)|5\.0)\b/i;
const assets = new Set();
for (const file of [...files, 'site.js', 'site.css']) {
  const source = await read(file);
  const html = file.endsWith('.html');
  // Do not match pieces of unrelated words, such as the end of "respond".
  const raw = html ? source.replace(/\s(?:href|src|srcset)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '') : source;
  const content = raw.replace(/(?:&nbsp;|&#160;|\s)+/gi, ' ');
  const copy = html ? content + '\n' + content.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ') : content;
  for (const pattern of [common, unverified, reviewCount, hours]) {
    const match = copy.match(pattern);
    if (match) issues.push(file + ' disallowed content: ' + match[0]);
  }
  if (/instagram\.com/i.test(source)) issues.push(file + ' unexpected social link');
  for (const m of source.matchAll(/tel:[^\s"'<>)]+/gi)) {
    if (!['tel:+971508072105', 'tel:+971508296481'].includes(m[0])) issues.push(file + ' invalid phone ' + m[0]);
  }
  for (const m of source.matchAll(/wa\.me[^\s"'<>)]+/gi)) {
    if (!/^wa\.me\/971508072105\?text=.+/.test(m[0])) issues.push(file + ' invalid chat destination');
  }
  const outsideRating = html ? raw.replace('<span>5.0 on Google</span>', '') : raw;
  if (rating.test(outsideRating)) issues.push(file + ' unexpected rating');
  for (const m of source.matchAll(/(?:images|fonts)\/[\w.-]+\.(?:webp|png|jpg|jpeg|avif|svg|woff2)\b/gi)) assets.add(m[0]);
}
for (const asset of assets) {
  const data = await readFile(path.join(root,asset));
  if (!data.length) issues.push('Empty asset ' + asset);
  if (asset.endsWith('.jpg') && (data.length >= 300000 || data.readUInt16BE() !== 0xffd8)) issues.push('Check preview format and size');
}
for (const file of await readdir(path.join(root, 'images'))) {
  if (!assets.has('images/' + file)) issues.push('Unused file in images: ' + file);
}
if (issues.length) throw Error(issues.join('\n'));

function inspectLayout() {
  const errors = [];
  if (document.documentElement.scrollWidth > document.documentElement.clientWidth) errors.push('Horizontal overflow');
  const scope = document.querySelector('dialog[open]') || document.body;
  const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
  for (let node; (node = walker.nextNode());) {
    if (!node.textContent.trim() || node.parentElement.closest('script,style,svg')) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    if (range.getBoundingClientRect().height && node.parentElement.checkVisibility() &&
        parseFloat(getComputedStyle(node.parentElement).fontSize) < 16) {
      errors.push('Small text: ' + node.textContent.trim());
    }
  }
  for (const el of scope.querySelectorAll('a,button,summary,input,select,textarea')) {
    if (!el.checkVisibility({visibilityProperty:true})) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width < 44 || rect.height < 44) errors.push('Small target: ' + el.outerHTML.slice(0,120));
  }
  const footer = document.querySelector('footer');
  for (const summary of footer.querySelectorAll('summary')) {
    if (summary.getBoundingClientRect().height < 56) errors.push('Small footer summary');
  }
  for (const link of footer.querySelectorAll('a')) {
    if (link.checkVisibility() && (link.scrollWidth>link.offsetWidth+1 || link.getBoundingClientRect().right>innerWidth || link.offsetHeight>55)) errors.push('Wrapped or clipped footer link');
    if (getComputedStyle(link).textDecorationLine.includes('underline')) errors.push('Footer underline at rest');
  }
  for(const h of document.querySelectorAll('h1,h2,h3,.word,.display,summary')) {
    if(!h.checkVisibility()) continue;
    if(h.scrollWidth>h.clientWidth+2) errors.push('Overflowing heading '+h.textContent);
    const text=document.createTreeWalker(h,NodeFilter.SHOW_TEXT);
    while(text.nextNode()) {
      const item=text.currentNode;
      for(const match of item.textContent.matchAll(/[A-Za-z]{4,}/g)) {
        const range=new Range();
        range.setStart(item,match.index);range.setEnd(item,match.index+match[0].length);
        if(range.getClientRects().length>1) errors.push('Split word '+match[0]);
      }
    }
  }
  if (footer.querySelector('.big').scrollWidth > footer.querySelector('.big').clientWidth + 1) errors.push('Wordmark overflow');
  return errors;
}

async function inspectReferences({servicePage, site, pages}) {
  const errors = [];
  const urls = new Set();
  const route = location.pathname.slice(1).replace(/\.html$/, '') || 'index';
  const missing = route === '404';
  const canonical = site + (route === 'index' ? '/' : location.pathname);
  const links = document.querySelectorAll('link[rel=canonical]');
  if (links.length !== 1 || links[0].getAttribute('href') !== canonical) errors.push('Incorrect canonical URL');
  if (missing !== !!document.querySelector('meta[name=robots][content*=noindex]')) errors.push('Incorrect indexing directive');
  if (missing && !document.querySelector('.hero a[href="/"]')) errors.push('Missing home link');
  function meta(key, expected) {
    const attr = key.startsWith('og:') ? 'property' : 'name';
    const tags = document.querySelectorAll('meta[' + attr + '="' + key + '"]');
    const value = tags[0]?.content;
    if (tags.length !== 1 || !value?.trim() || (expected !== undefined && value !== expected)) errors.push('Invalid ' + key);
    return value;
  }
  const description = meta('description');
  meta('theme-color', getComputedStyle(document.documentElement).getPropertyValue('--paper').trim());
  meta('og:type', 'website');
  meta('og:site_name', 'Al Hadiqah Aquariums and Fish');
  meta('og:url', canonical);
  meta('og:image:width', '1200');
  meta('og:image:height', '630');
  meta('og:image:alt');
  meta('twitter:card', 'summary_large_image');
  for (const prefix of ['og:', 'twitter:']) {
    meta(prefix + 'title', document.title);
    meta(prefix + 'description', description);
    meta(prefix + 'image', site + '/images/whatsapp-preview.jpg');
  }
  if (route === 'index') {
    const preview = new Image();
    preview.src = '/images/whatsapp-preview.jpg';
    await preview.decode();
    if (preview.naturalWidth !== 1200 || preview.naturalHeight !== 630) errors.push('Incorrect preview dimensions');
  }
  const tel = 'tel:+971508072105';
  const second = 'tel:+971508296481';
  const pin = 'https://www.google.com/maps/search/?api=1&query=Al%20Hadiqah%20Aquariums%20and%20Fish%20Al%20Majaz%20Sharjah&query_place_id=ChIJGZtoiO5bXz4RLVQuknCq0hg';
  const account = 'https://www.facebook.com/Al-Hadeeqah-Al-Maeyah-Ornamental-Fish-Trd-1613246858942714/';
  const subject = {
    index:'the shop in Al Majaz',404:'the shop in Al Majaz',shop:'Shop','how-to-order':'ordering','care-guide':'the care guide',
    'style-inspiration':'style inspiration',about:'Al Hadiqah in Al Majaz',faq:'FAQ & ordering',contact:'contacting the shop'
  }[route] ?? document.querySelector('h1').textContent.trim();
  const expected = "Hello Al Hadiqah, I'd like to ask about "+subject+".";
  const wa = 'https://wa.me/971508072105?text='+encodeURIComponent(expected).replaceAll("'",'%27');
  const chats = [...document.querySelectorAll('a[href*="wa.me" i]')];
  if(chats.length<2 || chats.some(a=>a.href!==wa || new URL(a.href).searchParams.get('text')!==expected)) errors.push('WhatsApp number or message');
  const phones = [...document.querySelectorAll('a[href^="tel:" i]')];
  if(phones.some(a=>![tel,second].includes(a.href) ||
      a.href===second && (!(a.closest('footer') || route==='contact' && a.closest('main .contact')) ||
         !a.textContent.includes('Second line 050 829 6481')))) errors.push('Unexpected phone link');
  if(phones.filter(a=>a.href===second).length!==1+Number(route==='contact')) errors.push('Second line count');
  if (document.querySelector('[href*="instagram.com" i]')) errors.push('Unexpected social account');
  function checkReference(value, base, isLink = false) {
    let url;
    try {
      url = new URL(value, base);
    } catch {
      errors.push('Invalid URL ' + value);
      return;
    }
    if (url.origin === site) url = new URL(url.pathname + url.search + url.hash, location.origin);
    if (isLink && url.origin !== location.origin && ![tel,second,pin,account,wa].includes(url.href)) errors.push('Unverified link '+value);
    if (url.origin === location.origin) urls.add(url.href);
    else if (!isLink && !['data:', 'blob:'].includes(url.protocol)) errors.push('Remote asset ' + value);
  }
  for (const el of document.querySelectorAll('[src],[href],[srcset],[imagesrcset],meta[property="og:url"],meta[property="og:image"],meta[name="twitter:image"]')) {
    for (const key of ['src','href','srcset','imagesrcset','content']) {
      const value = el.getAttribute(key);
      if (!value) continue;
      const items = key.endsWith('srcset') ? value.split(',').map(item => item.trim().split(/\s+/)[0]) : [value];
      for (const item of items) {
        if (missing && !/^(?:\/|https?:\/\/|tel:)/.test(item)) errors.push('Relative 404 URL ' + item);
        checkReference(item, document.baseURI, el.tagName === 'A');
      }
    }
  }
  const visitedSheets = new Set();
  function inspectSheet(sheet) {
    if (visitedSheets.has(sheet)) return;
    visitedSheets.add(sheet);
    const base = sheet.href || document.baseURI;
    for (const rule of sheet.cssRules) {
      for (const match of rule.cssText.matchAll(/url\(\s*["']?([^"')]+?)["']?\s*\)/gi)) checkReference(match[1], base);
      if (rule.styleSheet) inspectSheet(rule.styleSheet);
    }
  }
  for (const sheet of document.styleSheets) inspectSheet(sheet);
  for(const el of document.querySelectorAll('.hero-copy,.hero-copy *:not(svg,path),header,header a,header button.toggle')){
    const style=getComputedStyle(el);
    if(style.backgroundColor!=='rgba(0, 0, 0, 0)' || style.backgroundImage!=='none' || style.boxShadow!=='none' || style.borderStyle!=='none') errors.push('Box behind '+el.tagName);
  }
  const floating = document.querySelector('a.float[hidden][inert]');
  if (!floating || floating.tagName!=='A' || document.querySelectorAll('.float').length!==1 || floating.getAttribute('href')!==wa ||
      floating.getAttribute('aria-label')!=='Chat with Al Hadiqah on WhatsApp' ||
      !floating.querySelector('svg path') || floating.querySelector('button') ||
      floating.href !== document.querySelector('.closing .primary')?.href) errors.push('Floating WhatsApp anchor');
  const arabic=[...document.querySelectorAll('span[lang=ar][dir=rtl]')];
  const name='الحديقه لاحواض وسمك الزينه';
  if(arabic.length!==1+Number(route==='contact') || !document.querySelector('footer .signature span[lang=ar]') ||
      document.body.textContent.split(name).length-1!==arabic.length ||
      (route==='contact' && !document.querySelector('main .contact span[lang=ar]'))) errors.push('Arabic name placement');
  const loaded=await document.fonts.load('450 20px "Noto Kufi Arabic"', name);
  for(const el of arabic) {
    const s=getComputedStyle(el);
    if(el.textContent!==name || s.direction!=='rtl' || !s.fontFamily.includes('Noto Kufi Arabic') || !loaded.length || loaded[0].status!=='loaded') errors.push('Arabic font and direction');
    const c=document.createElement('canvas').getContext('2d');
    c.direction='rtl'; c.font='450 40px "Noto Kufi Arabic"';
    const joined=c.measureText(name).width;
    if(Math.abs(joined-c.measureText([...name].join('\u200c')).width)<1) errors.push('Arabic text appears disconnected');
  }
  const accounts = [...document.querySelectorAll('a[href*="facebook.com"]')];
  if(accounts.length!==2+Number(route==='contact') || accounts.some(a=>a.href!==account || a.textContent!=='Facebook' || !a.closest('footer,.contact'))) errors.push('Facebook placement');
  if(document.querySelector('.closing .primary')?.href!==wa || document.querySelector('.closing a[href^="tel:"]')?.href!==tel ||
       !document.querySelector('.closing').innerText.includes('Opening times are confirmed on WhatsApp.')) errors.push('Missing ordering information');
  if(!document.querySelector('footer .footbar a[href="tel:+971508072105"]') || document.querySelector('form')) errors.push('Footer number or form');
  const preloads = [...document.querySelectorAll('link[rel=preload][as=image]')];
  const sources = [...document.querySelectorAll('.hero source,.hero img')];
  if (preloads.length !== sources.length || preloads.filter(link => matchMedia(link.media || 'all').matches).length !== 1) {
    errors.push('Incorrect number of hero preloads');
  }
  for (const source of sources) {
    if (!preloads.some(link => link.type === 'image/webp' && link.fetchPriority === 'high' &&
        link.imageSrcset === source.srcset && link.imageSizes === source.sizes &&
        (!source.media || link.media === source.media))) errors.push('Mismatched hero preload');
  }
  const fonts = [...document.querySelectorAll('link[rel=preload][as=font][type="font/woff2"][crossorigin]')];
  if (fonts.length !== 3 || !['body','display','arabic'].every(face =>
    fonts.some(link => link.href === location.origin + '/fonts/' + face + '.woff2')) ||
    [...document.fonts].some(font => font.display !== 'swap')) errors.push('Font loading');
  if (document.styleSheets.length !== 1 || !document.querySelector('link[rel=stylesheet][href$="site.css"]') ||
      !document.querySelector('script[defer][src$="site.js"]') || document.querySelector('script[src]:not([defer])')) errors.push('Stylesheet or script loading');
  if (document.querySelector('.hero :is(button,.primary,a[href^="tel:"],a[href^="https:"])')) errors.push('Unexpected hero action');
  if (document.querySelectorAll('.hero h1').length!==1 || document.querySelectorAll('.hero p').length!==1) errors.push('Hero structure');
  if (!document.querySelector('button.toggle[aria-controls="menu"][aria-expanded="false"][aria-label="Open menu"]') || !document.querySelector('dialog#menu')) errors.push('Menu contract');
  if (route==='how-to-order' && document.querySelectorAll('.step').length!==8) errors.push('Order sequence');
  if (route==='faq' && document.querySelectorAll('main details').length!==10) errors.push('Missing questions');
  const rating = document.querySelector('.closing .places span');
  if (rating?.textContent !== '5.0 on Google' || rating.children.length || !rating.checkVisibility() ||
      document.body.textContent.split('5.0').length !== 2) errors.push('Misplaced or missing rating');
  const primary = document.querySelector('.closing a.primary[href^="https://wa.me/"]');
  const mapLinks = [...document.querySelectorAll('.closing a')].filter(link => link.hostname === 'www.google.com');
  if (!primary || !['Open in Google Maps','Read our reviews on Google'].every(label => mapLinks.some(link => link.textContent === label))) errors.push('Missing contact details');

  for(const el of document.querySelectorAll('footer summary')) if(el.getBoundingClientRect().height<44) errors.push('Small footer summary');
  for(const el of document.querySelectorAll('footer a')) if(getComputedStyle(el).textDecorationLine.includes('underline')) errors.push('Footer underline at rest');
  if(!document.querySelector('footer .big[aria-hidden="true"]')) errors.push('Missing decorative wordmark');
  const menuRoutes = [...document.querySelectorAll('#menu nav a')].map(a=>a.pathname);
  const order = pages.map(file => missing && file === 'index.html' ? '/' : '/' + file);
  if(menuRoutes.join()!==order.join()) errors.push('Menu routes');
  if (missing) {
    const recovery = [...document.querySelectorAll('.recovery a')].map(a=>a.pathname);
    if (recovery.length !== order.length || order.some(route => !recovery.includes(route))) errors.push('Missing recovery link');
  }
  for(const image of document.images){
    const hero=!!image.closest('.hero');
    if(!image.closest('picture') || !image.srcset || !image.alt.trim() || !image.sizes || /\bauto\b/.test(image.sizes) ||
       !image.src.endsWith('.webp') || !image.srcset.split(',').every(src => /\.webp\s+\d+w$/.test(src.trim())) ||
       !(+image.getAttribute('width') > 0 && +image.getAttribute('height') > 0)) errors.push('Incomplete image metadata');
    if(hero ? image.loading==='lazy'||image.fetchPriority!=='high' : image.loading!=='lazy'||image.decoding!=='async') errors.push('Image loading');
  }
  for(const el of document.querySelectorAll('.step picture')) {
    const r=el.getBoundingClientRect();
    if(el.closest('.step').querySelector('.caption').getBoundingClientRect().top < r.bottom-1) errors.push('Portrait must precede step copy');
    if(Math.abs(r.width/r.height-.8)>.015) errors.push('Step image aspect ratio');
  }
  if (servicePage) {
    for (const selector of ['.story','.included','.journey','.finishing','.audience','.faq-section','.enquiry','.closing']) {
      if (!document.querySelector(selector)) errors.push('Missing ' + selector);
    }
    if (![3,4].includes(document.querySelectorAll('.step').length) || document.querySelectorAll('.faq-section details').length !== 5 || document.querySelectorAll('.included details').length !== 3) errors.push('Incomplete service sections');
    if (![...document.querySelectorAll('h2')].some(h => h.textContent === 'Who it’s for')) errors.push('Missing audience');
    const action = document.querySelector('.enquiry a');
    if (action?.href!==wa || action.textContent!=='Ask on WhatsApp') errors.push('Category enquiry');
  }
  await Promise.all([...urls].map(async href => {
    const url = new URL(href);
    try {
      const response = await fetch(url, {method:url.hash ? 'GET' : 'HEAD'});
      if (!response.ok) {
        errors.push('Missing ' + href);
      } else if (url.hash) {
        const html = new DOMParser().parseFromString(await response.text(), 'text/html');
        if (!html.getElementById(decodeURIComponent(url.hash.slice(1)))) errors.push('Missing fragment ' + href);
      }
    } catch (error) {
      errors.push('Cannot check ' + href + ' (' + error.message + ')');
    }
  }));
  return errors;
}

async function inspectDetails(page, report, servicePage) {
  const details = await page.locator('details').all();
  if (servicePage && !details.length) report('Missing service FAQs');
  for (const item of details) {
    const summary = item.locator(':scope > summary');
    const name = await summary.textContent();
    const wasOpen = await item.evaluate(el => el.open);
    await summary.focus();
    await page.keyboard.press('Enter');
    if (await item.evaluate(el => el.open) === wasOpen) report('Enter failed on ' + name);
    await page.keyboard.press('Space');
    if (await item.evaluate(el => el.open) !== wasOpen) report('Space failed on ' + name);
  }
}

const {server, origin} = await serve();
try {
  for (const [route,file,code] of [['/', 'index.html', 200], ['/missing/nested/page/', '404.html', 404]]) {
    const response = await fetch(origin + route);
    if (response.status !== code || await response.text() !== await read(file)) issues.push('Wrong response for ' + route);
  }
  browser = await chromium.launch({executablePath,args:['--no-sandbox']});
  const deep = await browser.newPage(mobile(390));
  deep.on('pageerror', error => issues.push('Nested 404: ' + error.message));
  deep.on('response', response => {
    if (response.status() >= 400 && response.request().resourceType() !== 'document') issues.push('Missing 404 asset ' + response.url());
  });
  const missing = await deep.goto(origin + '/shop/missing/page.html');
  if (missing.status() !== 404) issues.push('Nested URL did not return 404');
  await deep.evaluate(decodeHero);
  await deep.locator('.hero a[href="/"]').click();
  await deep.waitForURL(origin + '/');
  await deep.evaluate(decodeHero);
  await deep.close();
  for (const file of files) {
    const route = '/' + file;
    const servicePage = file.startsWith('shop/');
    for (const width of widths) {
      const page = await browser.newPage(mobile(width));
      const report = message => issues.push(route + ' ' + width + ': ' + message);
      page.on('pageerror', error => report(error.message));
      page.on('console', msg => { if (msg.type() === 'error') report(msg.text()); });
      page.on('requestfailed', request => report('Failed request ' + request.url() + ' ' + request.failure()?.errorText));
      page.on('response', response => { if (response.status() >= 400) report(response.status() + ' ' + response.url()); });
      page.on('request', request => { if (new URL(request.url()).origin !== origin) report('Remote request ' + request.url()); });
      await page.goto(origin + route);
      await page.evaluate(decodeHero);
      (await page.evaluate(inspectLayout)).forEach(report);
      (await page.evaluate(inspectReferences, {servicePage, site, pages})).forEach(report);
      if (width === widths[0]) {
        const description = await page.locator('meta[name=description]').getAttribute('content');
        if (descriptions.has(description)) report('Duplicate description');
        descriptions.add(description);
      }
      (await page.evaluate(inspectContrast)).forEach(report);
      {
        for(const disclosure of await page.locator('details').all()) {
          await disclosure.evaluate(el=>el.open=true);
          (await page.evaluate(inspectLayout)).forEach(report);
          (await page.evaluate(inspectContrast)).forEach(report);
          await disclosure.evaluate(el=>el.open=false);
        }
      }
      const floating = page.locator('.float');
      if (await floating.isVisible() || !await floating.evaluate(el => el.inert)) report('Floating link active at the hero');
      if (file==='index.html') {
        await page.locator('.hero a[href="#story"]').click();
        await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
        if (!(await floating.isVisible()) || !await page.locator('header.past-hero').count()) report('Story link left hero in view');
      }
      await page.evaluate(() => scrollTo(0, document.querySelector('.hero').offsetHeight - 18));
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      if (await floating.isVisible() || !await floating.evaluate(el => el.inert)) report('Link active before hero fully out');
      await page.evaluate(() => scrollTo(0, document.querySelector('.hero').offsetHeight + 10));
      await floating.waitFor({state:'visible'});
      if (await floating.evaluate(el => el.inert || el.tagName!=='A' || el.offsetWidth < 44 || el.offsetHeight < 44 || !document.querySelector('header.past-hero') || !el.href.startsWith('https://wa.me/971508072105?text=') || el.href!==document.querySelector('.closing .primary').href || el.getBoundingClientRect().bottom>innerHeight-12 || el.getBoundingClientRect().right>innerWidth-12)) report('Invalid floating link or header after hero');
      if (width===390) {
        await page.emulateMedia({reducedMotion:'reduce'});
        if (file==='care-guide.html') {
          const topics=await page.locator('.directory nav a').all();
          if(topics.length!==3) report('Missing care topics');
          for(const topic of topics) {
            await topic.click();
            const anchor = await topic.getAttribute('href');
            const position = await page.locator(anchor).evaluate(el=>el.getBoundingClientRect().top);
            if(position < 60 || position > 70) report('Care topic scroll missed '+anchor);
          }
        }
        if (file==='style-inspiration.html') {
          const zoom=page.getByRole('button',{name:'Enlarge image 1'});
          await zoom.click();
          (await page.evaluate(inspectLayout)).forEach(report);
          (await page.evaluate(inspectContrast)).forEach(report);
          await page.keyboard.press('ArrowRight');
          if (await page.locator('#album picture').getAttribute('data-image')!=='detail-1') report('Album arrow');
          await page.getByRole('button',{name:'Previous image'}).click();
          if (await page.locator('#album picture').getAttribute('data-image')!=='gallery-2') report('Album button');
          await page.keyboard.press('Escape');
          await page.waitForFunction(()=>document.querySelectorAll('.gallery picture').length===5 && document.activeElement===document.querySelector('.zoom'));
        }
      }
      if (servicePage && width===390) {
        await page.getByRole('button',{name:'Next detail'}).click();
        await page.waitForFunction(()=>document.querySelector('.reel').scrollLeft>100);
        await page.getByRole('button',{name:'Previous detail'}).click();
        await page.waitForFunction(()=>document.querySelector('.reel').scrollLeft<2);
      }
      await page.evaluate(()=>scrollTo(0,0));
      await floating.waitFor({state:'hidden'});
      if (!await floating.evaluate(el=>el.inert)) report('Floating link not inert on return');
      await page.locator('.closing .primary').evaluate(el => el.scrollIntoView({block:'center',behavior:'instant'}));
      await floating.waitFor({state:'visible'});
      await inspectDetails(page, report, servicePage);
      await page.evaluate(()=>scrollTo(0,0));
      await floating.waitFor({state:'hidden'});
      const toggle = page.getByRole('button',{name:'Open menu'});
      await toggle.click();
      if (!await page.getByRole('dialog').isVisible() || await toggle.getAttribute('aria-expanded') !== 'true') report('Menu failed to open');
      (await page.evaluate(inspectLayout)).forEach(report);
      (await page.evaluate(inspectContrast)).forEach(report);
      const menuItems=page.locator('#menu a,#menu button');
      await menuItems.last().focus();
      await page.keyboard.press('Tab');
      if(!await menuItems.first().evaluate(el=>el===document.activeElement)) report('Tab escaped menu');
      await page.keyboard.press('Shift+Tab');
      if(!await menuItems.last().evaluate(el=>el===document.activeElement)) report('Shift+Tab escaped menu');
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.querySelector('dialog[open]') && document.activeElement === document.querySelector('.toggle'));
      await page.evaluate(async () => {
        for (const image of document.images) {
          if (!image.complete || !image.currentSrc) {
            image.scrollIntoView({block:'center',behavior:'instant'});
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          }
          await image.decode();
          if (!image.naturalWidth || !image.naturalHeight) throw Error('Undecodable image ' + image.currentSrc);
        }
      });
      await page.close();
    }
    for(const width of [768,1280]) {
      const page = await browser.newPage({viewport:{width,height:900}});
      await page.goto(origin + route);
      await page.evaluate(decodeHero);
      const errors = await page.evaluate(()=>{
        const failures=[];
        if (document.documentElement.scrollWidth>innerWidth) failures.push('Overflow');
        const visible = document.querySelector('footer .columns');
        if (document.querySelector('footer .big').scrollWidth>document.querySelector('footer .big').clientWidth+1) failures.push('Desktop wordmark width');
        if (visible.querySelectorAll(':scope > div').length!==3 || !visible.offsetHeight || document.querySelector('footer .compact').offsetHeight) failures.push('Desktop footer');
        for(const a of visible.querySelectorAll('a')) if(a.offsetHeight<44 || a.offsetWidth<44 || a.getBoundingClientRect().right>innerWidth+1 || getComputedStyle(a).textDecorationLine!=='none' || a.scrollWidth>a.offsetWidth+1) failures.push('Footer links');
        for(const [i,step] of [...document.querySelectorAll('.step')].entries()) {
          const img = step.querySelector('picture').getBoundingClientRect();
          const label = step.querySelector('.caption').getBoundingClientRect();
          if (Math.abs(img.width/img.height-.8)>.015 || (img.left<label.left)!==(i%2===0)) failures.push('Step layout');
        }
        return failures;
      });
      if(width===1280 && file==='index.html') {
        const entries=await page.locator('.preview .entry').all();
        if(entries.length!==4) errors.push('Home category count');
        for(const entry of entries) {
          await entry.focus();
          if(!await entry.evaluate(el=>el.matches(':focus') && el.querySelector('picture') && el.pathname.startsWith('/shop/'))) errors.push('Service selection');
        }
      }
      issues.push(...errors.map(e=>route+' '+width+': '+e));
      await page.close();
    }
    if (servicePage) {
      const page = await browser.newPage({...mobile(390), javaScriptEnabled:false});
      await page.goto(origin + route);
      await inspectDetails(page, message => issues.push(route + ' without JavaScript: ' + message), true);
      await page.close();
    }
    console.log(route, widths.join('/'));
  }
} finally {
  await browser?.close();
  server.close();
}
console.log(issues.length ? issues.join('\n') : 'ALL OK at 360/390/430 on all ' + files.length + ' pages including 404. Checked metadata, copy, links, images, layout, contrast, menu and focus, footer, Arabic joining, WhatsApp prefills, both lines, Maps and Facebook.');
process.exitCode = issues.length ? 1 : 0;
