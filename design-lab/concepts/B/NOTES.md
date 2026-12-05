# Designer B: three concepts

Files: `concept-1-wayfinding.html`, `concept-2-gallery.html`, `concept-3-contact-sheet.html`. Each has a Design notes panel at the bottom with a "Show the photo plan on the page" toggle.

## 1. Wayfinding (elegant functionality)
- **Idea:** nav sits under the thumb on phones (bottom tab bar, 44px+ targets), four small words on desktop, breadcrumbs everywhere, keyboard jumps (A W P L H); the chart is a control.
- **Pages:** Home (2x2 tiles), Play index (working filter chips, sparkline), Data story (stacked-bar chart: counts/cost, 7/30 days, hover tooltip, table, CSV), Login (flow steps, mock signed-in Studio).
- **Drivers:** justin-verbatim.md line 5 ("fonts feel big and crowded... i need/want a login"), line 4 (dataisbeautiful.com), line 27 (type-size balance in each box). Steven Hoober, "How Do Users Really Hold Mobile Devices?" (UXmatters, 2013).
- **Photos:** type on the photo, bottom scrim. About = nz-lake-mackenzie (62% 40%), Work = co-vail-gore-range (50% 46%), Play = nz-1156 (stand-in for upstate NY), Studio = night-3246-valley-glow (68% 50%, the private door is the night one). Play banner = nz-queenstown-pano.

## 2. Gallery (design aesthetic)
- **Idea:** a white gallery wall. Prints are equal squares with captions below, never over, and the right column hangs 84px lower for rhythm. Light Google Sans, light and italic Newsreader, film-grain overlay.
- **Pages:** Home, About (portrait, influences, panorama, two prints), Work (typeset entries), Write-up (Inbox triage, with a dumbbell chart, labeled sample), Login stub.
- **Drivers:** line 29 ("photography portfolio showcasing different black and white nature photos", "don't like the aggressive modern style"), line 6 ("i don't feel any of my own vibes"). Print-gallery convention: pale wall, generous mats, tracked-caps captions.
- **Photos:** About = nz-harris-lake (55% 40%), Work = co-vail-gore-range (50% 42%), Play = nz-earland-falls (stand-in for upstate NY), Studio = night-3246-valley-glow (one black print among pale ones). Login band = night-3296-snow-ridge-glow. Bands use queenstown-pano, gore-range, milford-sound.

## 3. Contact sheet (my inspiration)
- **Idea:** the site is a proofed roll of film: edge-print frame numbers, crop marks and dimming siblings on select, 4-across strip on desktop (2x2 on phone). Play is a scrollytelling data story; the Studio is a live "darkroom" with grain, contrast and vignette sliders.
- **Pages:** Home, Data story (sticky chart that changes per step, small multiples, CSV), Login gate, Studio Sketchbook.
- **Drivers:** line 29, line 4, line 6 ("i need a space to practice design"). Real sources: Magnum Contact Sheets (ed. Kristen Lubben, Thames and Hudson, 2011); The Pudding (pudding.cool) scrollytelling; Sebastiao Salgado, Genesis (Taschen, 2013).
- **Photos:** About = nz-lake-mackenzie, Work = co-vail-gore-range, Play = nz-1156 (stand-in for upstate NY), Studio = night-3246-valley-glow, darkroom print = night-3282-lit-spruce-meteor (full tonal range). Darkest treatment (contrast 1.22, brightness .88).

## Shared notes
- **Night frames:** night-3246 is the Studio door in all three (the private side is "after dark"); 3296 and 3282 each used once more.
- **Still stand-ins:** upstate NY (Play tile in all three) and Park City (none placed now).
- **Proposed font change:** none. Locked pairing used everywhere.
- **Sample data:** all chart rows are generated sample data, labeled "Sample data" on the page. Qwen/Haiku accuracy in concept 2 is placeholder.
- **Checked:** rendered at 1440 in headless Chrome. The 390px layouts are built mobile-first but headless Chrome would not render below about 500px, so 390 is not visually verified.
- **Not drawn:** Play index and Data story are drawn in concept 1; About, Work and Write-up in 2; About and Work are text stubs in 1 and 3.
