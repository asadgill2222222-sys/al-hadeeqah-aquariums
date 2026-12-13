# Al Hadiqah Aquariums and Fish

## Shared sections

The header opens a directory of all 12 pages. Each page starts with a full-width photograph, a heading, a waterline and a short introduction. Home also links to the story. See [BRAND.md](BRAND.md) for the palette, type and layout.

The closing section pairs a photograph with the invitation to visit, links to WhatsApp and the primary phone line, and links to the map and reviews. The floating WhatsApp link uses the same message as the closing action. It stays hidden and inert while the hero is visible.

The [Footer with Big Wordmark](https://21st.dev/@vilqor/components/wordmark-footer) layout includes the English and Arabic names, shop categories, site navigation and contact links. Wide screens show three columns. Phones show three expandable rows above the contact line and wordmark.

## Content and contact details

- The shop covers aquariums and tanks, ornamental fish, aquatic plants and turtles. Visitors ask the shop about availability, pickup and delivery. Avoid unverified service claims.
- Contact uses Khalid Towers 2, Floor G, Jamal Abdul Naser St, Al Majaz 2, Sharjah. Other pages use Al Majaz, Sharjah. Both the review and directions links use [the supplied Maps pin](https://www.google.com/maps/search/?api=1&query=Al%20Hadiqah%20Aquariums%20and%20Fish%20Al%20Majaz%20Sharjah&query_place_id=ChIJGZtoiO5bXz4RLVQuknCq0hg).
- The primary WhatsApp number is not yet confirmed by the owner. The message follows the page, including the exact category heading on the four shop pages. Calls use [050 807 2105](tel:+971508072105). The [second line, 050 829 6481](tel:+971508296481), and [Facebook](https://www.facebook.com/Al-Hadeeqah-Al-Maeyah-Ornamental-Fish-Trd-1613246858942714/) appear on Contact and in the footer only.
- The Arabic name <span lang="ar" dir="rtl">الحديقه لاحواض وسمك الزينه</span> appears in the Contact address section and every footer. Its local subset retains contextual letter forms.
- Only the closing section shows 5.0 on Google. Keep it as plain text without a count. Visitors confirm opening times directly.
- All sharing tags use the [1200 × 630 preview](images/whatsapp-preview.jpg) based on the wide Home photograph.

## Page sections

The table lists the sections between the hero and the closing invitation, in reading order.

| Page | Sections |
|---|---|
| [Home](index.html) | The view through the glass → Inside the shop → From the shop to your tank → Before the first swim → Style inspiration |
| [Shop](shop.html) | What to look for → Collecting from Al Majaz |
| [Aquariums & tanks](shop/aquariums-and-tanks.html) | A tank begins with a view → Choosing the glass → An empty tank takes shape → Reading a tank → Who it’s for → Questions about aquariums & tanks → Send your tank measurements |
| [Ornamental fish](shop/ornamental-fish.html) | How a fish uses space → Finding a good match → Between two tanks → What to watch for → Who it’s for → Questions about ornamental fish → Ask about ornamental fish |
| [Aquatic plants](shop/aquatic-plants.html) | Leave room for new leaves → Layers of green → From pot to carpet → Parts of a plant → Who it’s for → Questions about aquatic plants → Discuss your planting plan |
| [Turtles](shop/turtles.html) | Out of the water, too → Planning a habitat → Getting to know a turtle → Around the waterline → Who it’s for → Questions about turtles → Discuss a turtle habitat |
| [How to order](how-to-order.html) | Eight steps to the first swim → After the handover |
| [Care guide](care-guide.html) | At the water’s edge → A new aquarium → Aquatic plants → A turtle habitat |
| [Style inspiration](style-inspiration.html) | Below the surface → A detail for your tank |
| [About](about.html) | A shop in Al Majaz → Watch a school turn → What’s in the shop |
| [FAQ & ordering](faq.html) | How ordering works → Before you choose → Bringing fish home |
| [Contact](contact.html) | Al Hadiqah Aquariums and Fish → Visiting with a tank in mind |

[404.html](404.html) uses the shared header, an About photograph, a link home, a directory of the 12 pages, the closing section and the footer. It stays outside the page directory and sitemap.

## Hero and body image map

Home uses a portrait photograph below 768px and the wide photograph from 768px. The browser selects WebP sizes according to the width of each image in [site.css](site.css). The gallery viewer moves the selected picture into a dialog with its caption and returns it when the viewer closes.

The photographs illustrate the subjects on the pages. They make no claims about stock or the identities of the people shown.

| Page | Hero | Body images in order | Closing |
|---|---|---|---|
| [Home](index.html) | hero-mobile / hero-wide | detail-1, svc-aquariums, svc-fish, svc-plants, svc-turtles, step-message, step-pickup, guide-kit, gallery-1, gallery-2 | closing |
| [Shop](shop.html) | shop-aisle | svc-aquariums, svc-fish, svc-plants, svc-turtles | closing |
| [Aquariums & tanks](shop/aquariums-and-tanks.html) | svc-aquariums | step-aq-choose, step-aq-substrate, step-aq-hardscape, step-aq-fill | closing |
| [Ornamental fish](shop/ornamental-fish.html) | svc-fish | step-fish-net, step-fish-bag, step-fish-float, step-fish-feed | closing |
| [Aquatic plants](shop/aquatic-plants.html) | svc-plants | step-pl-pots, step-pl-trim, step-pl-carpet | closing |
| [Turtles](shop/turtles.html) | svc-turtles | step-tu-habitat, step-tu-care, step-tu-feed | closing |
| [How to order](how-to-order.html) | waterline | step-message, shop-aisle, step-fish-net, step-pl-pots, step-fish-bag, step-pickup, step-fish-float, step-fish-feed | closing |
| [Care guide](care-guide.html) | guide-kit | tools-kit, step-pl-trim, detail-2 | closing |
| [Style inspiration](style-inspiration.html) | gallery-1 | gallery-2, detail-1, detail-2, waterline, step-pl-carpet | closing |
| [About](about.html) | about-shop | shop-aisle, detail-1 | closing |
| [FAQ & ordering](faq.html) | gallery-2 | Text and links | closing |
| [Contact](contact.html) | closing | Text and links | about-shop |

## Slot inventory

| Slot | Ratio | Source size | Largest WebP | Alternative text |
|---|---|---|---|---|
| hero-mobile | 9:16 | 720 × 1280 | 720 × 1280 | Silvery red tetras swim around driftwood and tall green stems in a planted aquarium. |
| hero-wide | 16:9 | 1280 × 720 | 1280 × 720 | A long wall of planted aquariums glows above pale oak cabinets. |
| svc-aquariums | 4:5 | 864 × 1152 | 864 × 1080 | A man in a sage shirt places a grey stone in a rimless glass tank. |
| svc-fish | 4:5 | 864 × 1152 | 864 × 1080 | Silver angelfish and a school of tetras pass between leaves and driftwood. |
| svc-plants | 4:5 | 864 × 1152 | 739 × 924 | A pair of steel tweezers sets a green stem in dark aquarium soil. |
| svc-turtles | 4:5 | 864 × 1152 | 864 × 1080 | A small freshwater turtle rests on a smooth stone above shallow water. |
| step-aq-choose | 4:5 | 864 × 1152 | 864 × 1080 | Two men compare the sizes of glass tanks on oak stands. |
| step-aq-substrate | 4:5 | 864 × 1152 | 864 × 1080 | Hands pour dark substrate from a scoop into a glass tank. |
| step-aq-hardscape | 4:5 | 864 × 1152 | 864 × 1080 | Hands fit a twisted branch between smooth stones on the tank floor. |
| step-aq-fill | 4:5 | 864 × 1152 | 768 × 960 | Water pours from a jug onto a small plate among new plants. |
| step-fish-net | 4:5 | 864 × 1152 | 729 × 911 | A fine mesh net holds a red tetra among green stems. |
| step-fish-bag | 4:5 | 864 × 1152 | 864 × 1080 | Hands hold a clear bag of water with two small fish inside. |
| step-fish-float | 4:5 | 864 × 1152 | 732 × 915 | A sealed bag with small fish floats on the surface of a planted tank. |
| step-fish-feed | 4:5 | 864 × 1152 | 732 × 915 | Fish rise to a pinch of flakes falling onto the water. |
| step-pl-trim | 4:5 | 864 × 1152 | 864 × 1080 | Scissors trim a tall green stem at the water’s surface. |
| step-pl-pots | 4:5 | 864 × 1152 | 771 × 964 | Rows of green aquatic plants in mesh pots stand on wet slate. |
| step-pl-carpet | 4:5 | 864 × 1152 | 864 × 1080 | Tiny silver bubbles cling to the leaves of a green carpet plant. |
| step-tu-habitat | 4:5 | 864 × 1152 | 864 × 1080 | A stone ramp leads to a ledge above the water in a turtle tank. |
| step-tu-care | 4:5 | 864 × 1152 | 864 × 1080 | Hands support a small turtle just above the water. |
| step-tu-feed | 4:5 | 864 × 1152 | 864 × 1080 | A freshwater turtle swims up towards floating pellets. |
| step-message | 4:5 | 864 × 1152 | 864 × 1080 | A hand holds a phone in front of softly lit aquariums. |
| step-pickup | 4:5 | 864 × 1152 | 864 × 1080 | A box and a bag with an aquatic plant pass across an oak counter. |
| shop-aisle | 4:5 | 864 × 1152 | 864 × 1080 | An empty aisle runs between rows of planted aquariums on oak cabinets. |
| tools-kit | 4:5 | 864 × 1152 | 864 × 1080 | Steel tweezers, scissors, a net, tubing and a sponge lie on a slate tray. |
| guide-kit | 4:5 | 864 × 1152 | 864 × 1080 | Vials of water, a net, plant cuttings and a smooth stone sit on a pale counter. |
| about-shop | 4:5 | 864 × 1152 | 864 × 1080 | A potted plant stands beside a row of aquariums on oak cabinets. |
| detail-1 | 1:1 | 1024 × 1024 | 1024 × 1024 | Red and silver tetras slip through fine green leaves. |
| detail-2 | 1:1 | 1024 × 1024 | 1024 × 1024 | Moss covers a piece of driftwood beside smooth pebbles underwater. |
| gallery-1 | 4:5 | 864 × 1152 | 864 × 1080 | Grey stones rise above a green carpet in a rimless aquarium. |
| gallery-2 | 4:5 | 864 × 1152 | 864 × 1080 | Broad leaves and tangled roots meet pale sand in a planted tank. |
| waterline | 4:5 | 864 × 1152 | 864 × 1080 | Light ripples over the roots of floating plants just below the surface. |
| closing | 4:5 | 864 × 1152 | 864 × 1080 | Planted tanks glow behind an empty oak counter in the evening. |
