# Al Hadiqah Aquariums and Fish

An independent aquarium and ornamental fish shop in Al Majaz 2, Sharjah.

## Mood

Daylight falls across planted aquariums, driftwood and smooth stones. Deep teal, moss and pale sage carry the colours of the water and leaves into the page. Keep the centre of each photograph bright and leave room around the fish.

## Palette

Use light surfaces for full-width sections. Riverstone parchment is also the browser theme colour.

| Token | Hex | Use |
|---|---|---|
| riverstone parchment | #F5F2EA | main page background |
| mineral sand | #ECE7DB | alternating section bands, cards |
| pale sage | #E3E7DD | calm panels, image mats, footer |
| deep river teal | #1E4542 | primary buttons, floating WhatsApp icon, small details |
| moss | #8C9B6A | Decorative hairlines, water-line rules, leaf ornament |
| river silver | #A3B5AF | Decorative soft accents |
| teal ink | #15302D | headings, body text, links |
| deep moss | #4A5730 | small labels, numerals, captions |
| slate green | #43514C | secondary text |

### Contrast
| Text | riverstone parchment #F5F2EA | mineral sand #ECE7DB | pale sage #E3E7DD |
|---|---:|---:|---:|
| teal ink #15302D | 12.58 | 11.40 | 11.22 |
| deep moss #4A5730 | 6.96 | 6.31 | 6.21 |
| slate green #43514C | 7.45 | 6.75 | 6.64 |
- riverstone parchment #F5F2EA on deep river teal #1E4542 gives 9.46:1
- pale lichen #CFE0C8 on deep river teal #1E4542 gives 7.63:1

The lowest text contrast is 6.21:1 for deep moss on pale sage. Run `python3 qa/contrast.py` to check every pair.

## Typography

Neuton Light sets the headings, numerals and wordmark. Assistant at weight 480 carries body text, captions and controls. The minimum text size is 16px. Use Noto Kufi Arabic at weight 450 for the shop name <span lang="ar" dir="rtl">الحديقه لاحواض وسمك الزينه</span>. Preserve the shaping tables and right-to-left direction. The three WOFF2 subsets and their [font notices](fonts/licenses/) are local.

## Layout

The masthead pairs a fine-lined fish with the shop name. The Menu button echoes the ripples in the waterline. On phones the two lines of the Home title share a left edge and nearly the same length. The directory opens downwards, with indented shop categories and a fish beside the current page.

Photos fill the width of each hero. The top fade ends at the bottom of the header. The lower gradient begins at the top of the copy area. Keep the middle of the photograph clear and the header and text backgrounds transparent.

Home pairs wide and narrow aquarium views. The Shop page gives each category a larger portrait. A shallow curve runs along the upper edge of selected photographs. The numbered steps alternate sides on wide screens. Each step starts with the full 4:5 picture on phones.

The care guide has an index of in-page links. Visitors scroll through details by hand and can enlarge a gallery photograph with its caption. The WhatsApp link appears once the hero has scrolled out of view.

The pale sage footer follows [Footer with Big Wordmark](https://21st.dev/@vilqor/components/wordmark-footer). Its three directories fold into rows on phones. A contact line sits above the large Al Hadiqah wordmark.
