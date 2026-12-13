# Al Hadiqah Aquariums and Fish

An independent aquarium and ornamental fish shop in Al Majaz 2, Sharjah. Visitors can browse tanks, fish, plants and turtles, read the care guide and ask the shop about availability before a visit.

## Pages

| Page | File |
| --- | --- |
| Home | [index.html](index.html) |
| Shop | [shop.html](shop.html) |
| Aquariums & tanks | [shop/aquariums-and-tanks.html](shop/aquariums-and-tanks.html) |
| Ornamental fish | [shop/ornamental-fish.html](shop/ornamental-fish.html) |
| Aquatic plants | [shop/aquatic-plants.html](shop/aquatic-plants.html) |
| Turtles | [shop/turtles.html](shop/turtles.html) |
| How to order | [how-to-order.html](how-to-order.html) |
| Care guide | [care-guide.html](care-guide.html) |
| Style inspiration | [style-inspiration.html](style-inspiration.html) |
| About | [about.html](about.html) |
| FAQ & ordering | [faq.html](faq.html) |
| Contact | [contact.html](contact.html) |

## Before sharing

- **The owner has not yet confirmed WhatsApp on 050 807 2105.** Confirm that the primary line receives both calls and WhatsApp messages. Open the links on a phone and check the prefilled question for each category.
- Verify the second line, 050 829 6481, with the owner. It appears in the footer and on Contact.
- Check the English and Arabic names, the address at Khalid Towers 2, Floor G, Jamal Abdul Naser St, Al Majaz 2, Sharjah, the [map pin](https://www.google.com/maps/search/?api=1&query=Al%20Hadiqah%20Aquariums%20and%20Fish%20Al%20Majaz%20Sharjah&query_place_id=ChIJGZtoiO5bXz4RLVQuknCq0hg) and the [Facebook page](https://www.facebook.com/Al-Hadeeqah-Al-Maeyah-Ornamental-Fish-Trd-1613246858942714/).
- Ask the owner to review the photographs, categories, care advice and closing rating. Customers confirm availability and opening times with the shop.
- Test the [sharing preview](images/whatsapp-preview.jpg), menu and contact links on the deployed site.

## Deploy on Vercel

Import the GitHub repository with the repository root as the project directory. Select **Other** as the framework, leave install and build commands empty and use `.` as the output directory. [vercel.json](vercel.json) sets the response headers and keeps the HTML filenames. [.vercelignore](.vercelignore) excludes QA, scripts, documentation and local reports.

The configured origin is `https://al-hadeeqah-aquariums.vercel.app`. Home uses `/`. All other pages keep their `.html` paths, including the four under `shop/`. [404.html](404.html) uses root-relative links and assets so it works at any depth. It carries `noindex` and stays out of [sitemap.xml](sitemap.xml).

### Change the site origin

From the repository root, supply the new HTTP or HTTPS origin without credentials, a path, a query or a fragment.

```sh
node scripts/set-site-url.mjs https://example.com
```

The script reads the current origin from the Home canonical link. It updates all 12 pages, the 404, the sitemap, robots.txt and this README. Running it again with the same origin leaves the files untouched. Verify the results locally and redeploy.

## Mobile loading

- Each page preloads its responsive WebP hero at high priority. Home switches from a portrait to a landscape photograph at 768px.
- Every image has dimensions, alternative text and an explicit size for each layout. Photos below the hero load lazily and decode asynchronously.
- [site.css](site.css) holds the palette, type and layout. All three local WOFF2 fonts preload and use `font-display: swap`. The Arabic subset retains contextual letter forms. [site.js](site.js) runs after the HTML has been parsed.
- Images, fonts and the favicon cache for a year. Use a new filename when replacing one. HTML, CSS and JavaScript revalidate on each visit.

## Local verification

Run these commands from the repository root with Node.js, Chrome, Hallmark and Python 3 with Pillow and NumPy. The local `qa/node_modules` symlink supplies `playwright-core`, `puppeteer-core`, `lighthouse` and `chrome-launcher`. For a fresh clone, install those packages in `qa/` or link an existing dependency directory. [qa/server.mjs](qa/server.mjs) specifies the Chrome executable.

```sh
node qa/sloplint.mjs
node qa/check.mjs
node qa/hero-contrast.mjs
node qa/hero-brightness.mjs
python3 qa/contrast.py
node qa/shots.mjs
node qa/lh.mjs
```

The checks start and stop their own local servers. The mobile checks cover the 12 pages and the 404 at 360, 390 and 430px. The photo checks cover seven widths from 360 to 1920px. The 12 opening screenshots at 390 × 844 go to `qa/reports/shots/`.

Lighthouse audits one page at a time. Reports go to `lighthouse/` and the local scores to `lighthouse-summary.md`. After deployment, run `node qa/lh.mjs --live` to check the configured origin and save the results separately in `lighthouse/live/`.
