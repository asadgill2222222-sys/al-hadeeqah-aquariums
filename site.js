const find = (selector, inside = document) => inside.querySelector(selector);
const list = (selector, inside = document) => [...inside.querySelectorAll(selector)];
const wide = matchMedia('(min-width: 768px)');
const cover = find('.hero');
const lead = find('[data-wide-alt]', cover);
if (lead) {
  const updateAlt = () => { lead.alt = wide.matches ? lead.dataset.wideAlt : lead.parentElement.dataset.alt; };
  wide.addEventListener('change', updateAlt);
  updateAlt();
}
function bindDialog(panel) {
  const close = find('button', panel);
  let origin;
  close.addEventListener('click', () => panel.close());
  panel.addEventListener('click', e => {
    if (e.target === panel && e.clientY > panel.getBoundingClientRect().bottom) panel.close();
  });
  panel.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const controls = list('button:enabled,a[href]', panel);
    const edge = e.shiftKey ? controls[0] : controls.at(-1);
    if (document.activeElement !== edge) return;
    e.preventDefault();
    (e.shiftKey ? controls.at(-1) : controls[0]).focus();
  });
  panel.addEventListener('close', () => {
    if (origin.hasAttribute('aria-expanded')) origin.setAttribute('aria-expanded','false');
    origin.focus({preventScroll:true});
  });
  return opener => {
    origin = opener;
    if (origin.hasAttribute('aria-expanded')) origin.setAttribute('aria-expanded','true');
    panel.showModal();
    panel.scrollTop = 0;
    close.focus({preventScroll:true});
  };
}
const directory = bindDialog(find('#menu'));
find('.toggle').addEventListener('click', event => directory(event.currentTarget));

// A sliver of the cover still in view keeps both contact affordances out of it.
const floatLink = find('a.float');
function reflectCover(entries) {
  const atHero = entries.at(-1).boundingClientRect.bottom > 0;
  if (floatLink.hidden === atHero) return;
  find('header').classList.toggle('past-hero', !atHero);
  floatLink.hidden = atHero;
  floatLink.inert = atHero;
}
new IntersectionObserver(reflectCover, {threshold:[0,.001]}).observe(cover);

const reel = find('.reel');
if (reel) {
  const controls = find('.controls',reel.parentElement);
  const [back, forward] = list('button',controls);
  const measure = () => {
    const end = reel.scrollWidth - reel.clientWidth;
    const left = reel.scrollLeft;
    controls.hidden = end < 2;
    reel.tabIndex = controls.hidden ? -1 : 0;
    back.disabled = left < 1;
    forward.disabled = left >= end-1;
  };
  function shift(direction) {
    const [first,second] = reel.children;
    const step = second.offsetLeft - first.offsetLeft;
    const current = Math.round(reel.scrollLeft / step);
    const motion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    reel.scrollTo({left:(current+direction)*step, behavior:motion?'instant':'smooth'});
  }
  back.addEventListener('click',()=>shift(-1));
  forward.addEventListener('click',()=>shift(1));
  reel.addEventListener('scroll',measure,{passive:true});
  new ResizeObserver(measure).observe(reel);
}

const album = find('#album');
if (album) {
  const show = bindDialog(album);
  const studies = list('.gallery > figure');
  const sizes = studies.map(study => find('img',study).sizes);
  const stage = find('#study',album);
  let index;
  function putBack() {
    const borrowed = find('picture',stage);
    if (borrowed) {
      find('img',borrowed).sizes = sizes[index];
      studies[index].prepend(borrowed);
    }
  }
  function view(at) {
    putBack();
    index = (at+studies.length)%studies.length;
    const original = studies[index];
    const image = find('picture',original);
    find('img',image).sizes = 'min(88vw, 760px)';
    stage.prepend(image);
    find('figcaption',stage).textContent = find('figcaption span',original).textContent;
  }
  const controls = find('.controls',album);
  controls.hidden = false;
  const [previous, next] = list('button',controls);
  previous.addEventListener('click',()=>view(index-1));
  next.addEventListener('click',()=>view(index+1));
  album.addEventListener('close',putBack);
  album.addEventListener('keydown',event=>{
    if (event.key === 'ArrowLeft') view(index-1);
    if (event.key === 'ArrowRight') view(index+1);
  });
  studies.forEach((article,n)=>{
    const zoom = find('.zoom',article);
    zoom.hidden = false;
    zoom.addEventListener('click',()=>{view(n);show(zoom);});
  });
}
