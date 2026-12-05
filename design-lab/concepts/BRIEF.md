# Brief: justingriffiths.com layout concepts (2026-12-05)

You are one of four designers concepting layouts for Justin Griffiths' personal site. Work only
inside your own folder: `~/.claude/tmp/site-copyframes/concepts/<your-letter>/`. Read-only
everywhere else.

## Read these first (all on disk)
- `../justin-verbatim.md` — Justin's own words: the original prompt and every piece of feedback. This outranks everything below.
- `../site-ia-v2.json` — the site map (pages, nav, what lives where).
- `../t-home.json`, `../t-index.json`, `../t-story.json` — copyframes: the real draft copy for Home, a section index (Play), and a data story (Qwen rollout). Reuse this copy; you may tighten it.
- `../PARKED-skin-notes.md` — the visual decisions so far.
- `assets/ref-bento.png` — the layout reference he liked (onepagelove "Bento Grid - Portfolio").
- `assets/contact-sheet.jpg` — all 16 honeymoon frames, so you can see what was left out.
- Current live site code (for context only, do not edit): `~/projects/justincgriffiths/justingriffiths-site/src/`.

## Fixed decisions
- Nav: About, Work, Play, Login. Private side: Studio (behind login). Writing lives inside Play.
- Palette: black, white, gray only. No accent color.
- Portrait: grayscale, in a circle, one of the very few circles on the page. Use a gray circle placeholder labeled "portrait".
- Home: short intro + four doors (About, Work, Play, Studio). Four equal squares on desktop and mobile is the default; six only if you argue for it.
- From the bento reference KEEP: modular tiles, the type-size balance inside each tile (tiny number + label top left, big word, small line, corner arrow). DROP: neon, checkerboards, pixel fonts, the aggressive modern look.
- Feel: a black-and-white nature photography portfolio.
- Nav type smaller and less crowded than today.
- Fonts: Google Sans (titles) + Newsreader (sentences) are locked. Load Newsreader from Google Fonts; for Google Sans use `"Google Sans", "Google Sans Flex", "Product Sans", system-ui` fallback. A concept may propose a different pairing only if it says so plainly in its notes as a proposal.
- Dynamic data viz matters (he loves dataisbeautiful.com). Any data page needs a real chart drawn in inline SVG or canvas from inline sample rows; label sample data as sample.

## Photography (Justin asked to SEE this thinking, so it is a first-class deliverable)
Photos in `assets/` are grayscale honeymoon shots from New Zealand, resized to 1800px:
- `nz-1622.jpg` alpine lake under snowy peaks, hiker on trail — strongest skyline.
- `nz-1838.jpg` vertical snow summit over forest — strongest high-contrast skyline.
- `nz-1125.jpg` lake, big cloud sky, person with arms up (crop him out or keep small).
- `nz-1111.jpg` lakeshore, clouds, hikers boarding a boat.
- `nz-1156.jpg` waterfall in dense bush, people on a bridge (texture, low sky).
- `nz-7628.jpg` river through trees, two people seated (from behind).
- `nz-1336.jpg` hut, meadow, footbridge. `nz-1387.jpg` hikers in a line under forest. `nz-1630.jpg` white flower close-up.
Only New Zealand exists so far. Colorado, upstate NY and Park City photos are not pulled yet: use an NZ frame as a stand-in and caption it "stand-in for <place>", or a gray placeholder box saying what shot you want there (e.g. "Colorado: ridge line against open sky, Guanella Pass").

Every concept must show its photo plan, both on the page and in notes:
- which frame goes in which slot and why;
- crop and focal point (CSS `object-position`), and what is cropped out;
- treatment (contrast/brightness/grain via CSS filter, overlays, gradients for text legibility);
- how type sits on or beside the photo;
- motion, if any (hover, slow zoom, auto-expand like the bento reference — optional);
- a shot list: what photos he should pull or shoot next for this concept to work.

## Your assignment: three concepts
1. **Elegant functionality** — over-index on how it works: wayfinding, speed, clarity, mobile thumb reach, data legibility, login flow.
2. **Design aesthetic** — over-index on beauty: photography-portfolio craft, typography, whitespace, rhythm.
3. **Your inspiration** — a direction from your own taste or a real reference (a photographer's site, a magazine, a museum, an editorial publication, a data journalism outlet). Name and cite the real source(s).

Each concept = **a homepage (required) + 2 or 3 other page types** you pick from: About, Work, Play index, Data story (Qwen rollout), Write-up, Lesson, Studio room (private), Login. Make the three concepts genuinely different from each other, not one layout reskinned.

## Output (per concept)
- `concept-N-<slug>.html`: ONE self-contained HTML file, all its pages inside as a click-through (anchor links or tiny JS tab switching; nav works). Photos referenced as `../assets/<file>`. No external JS libraries. Responsive: check it reads at 390px and 1440px wide.
- At the top or bottom of the HTML, a visible collapsible "Design notes" panel with: the one-line idea; what drove it, cited (quote Justin's words from justin-verbatim.md by line, name the reference/site/photographer); the photo plan above; what it trades away.
- Real copy in every slot. No lorem, no TBD.

## Finally
Write `<your-letter>/NOTES.md` summarizing your three concepts (idea, driver citations, page types chosen, photo plan in 3 lines) and return the same summary as your final message, under 400 words. Do not commit, push or deploy anything.
