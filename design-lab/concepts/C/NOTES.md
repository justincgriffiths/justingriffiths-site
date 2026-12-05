# Designer C: three concepts

All three use the four doors in a 2x2 grid, the gray "portrait" circle, Google Sans with Newsreader, and sample-labeled inline SVG charts. Lines are cut from photos per Justin's "make all the lines out of photos that are almost all black or white rather than using a white pixel." Checked by screenshot at 1440 and at a true 390 (inside a 390px iframe).

## C1 Wayfinder (elegant functionality): `concept-1-wayfinder.html`
- **Idea:** on every page you can tell where you are, where you can go and how fast you get there. Intro and doors fit on one laptop screen; keys 1-4 open the doors; on phones the nav moves to a bottom tab bar; Login sends you back to the page you came from.
- **Drivers:** "fonts feel big and crowded... i need/want a login" (verbatim line 5); "embed data and visualize it, dynamically" (line 4); "4 box grid" (line 24). Mechanics come from the iOS HIG tab bar, Krug's trunk test and the FT Visual Vocabulary.
- **Pages:** Home, Play index (filters work), Data story (counts/cost toggle, 7d/30d/all range, touch readout, rows table, CSV), Login leading to a Studio stub. About and Work are light stubs.
- **Photos:** About = Lake Mackenzie, Work = Gore Range (real Colorado), Play = Earland Falls (stand-in for upstate NY), Studio = night-3296 snow ridge, so the private door looks "after dark." The login page sits on night-3246.
- Photos are darkened with gradients so type stays legible, and they only zoom on hover. Door gutters show the night-3258 Milky Way.

## C2 Plates (design aesthetic): `concept-2-plates.html`
- **Idea:** the site as a photo book. Paper-white pages, wide margins, square plates with monograph captions, quiet 11px tracked nav.
- **Drivers:** "feel more like a photography portfolio" (line 29); "more personality" (line 6). The reference is Michael Kenna's books and site, and Aperture photobook layouts.
- **Pages:** Home, About (drop cap, colophon), Work (ledger), Data story (thin-line chart with notes in italic).
- **Photos:** three daylight plates (Harris Lake, Gore Range, Limestone Hill standing in for the Gunks) plus one night plate, night-3262 Milky Way pines. The Queenstown pano closes the page as a horizon strip.
- Treatment is clean, like a silver print. The plates "breathe" one at a time every 6s, a gentle take on the bento auto-expand.
- Both headlines are type clipped to night-3262.

## C3 Park Brochure, day side and night side (my pick): `concept-3-unigrid.html`
- **Idea:** Massimo Vignelli's Unigrid system for the National Park Service (1977). It brings the black title band, panels split by gutters and a trail-map site map. The data story is an elevation profile with Imhof-style hatching, which separates the two series without color. The Studio flips the whole site to the night side.
- **Why it's unexpected:** it borrows from the parks the photos were taken in rather than from a photographer.
- **Pages:** Home, Play as a "trail guide," Data story as a profile, Studio. The Studio has a trail-register login, three night-photo rooms, and a sample fleet table.
- **Photos:** Milford Sound is the cover. The day doors are nz-1838, Gore Range and nz-1387 (hikers, standing in for upstate NY). The Studio side uses five night frames (3270, 3246, 3282, 3258, 3268).
- Photos have a printed-grain overlay. Gutters are windows onto night-3296, and the band title is clipped to a photo.

## Shot list across concepts
- Park City: winter ridge with open sky.
- Gunks escarpment, as a day/night pair.
- Kaaterskill Falls.
- One more square-croppable night ridge.
- A 3:1 night panorama.
