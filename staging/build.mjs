// Builds the staging site: the design-lab Concept 2 (black-ground photo book, C02) as the home page,
// minus its design-notes panel, with its photos copied alongside. Output: staging/public/.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "../design-lab/concepts/A/concept-2-design-aesthetic.html");
const assets = join(here, "../design-lab/concepts/assets");
const out = join(here, "public");

export function stagePage(html) {
  const page = html
    .replace(/<details class="notes">[\s\S]*?<\/details>\s*/, "")
    .replace(/src="\.\.\/assets\//g, 'src="/img/')
    .replace("<head>", '<head>\n<meta name="robots" content="noindex, nofollow">');
  const images = [...page.matchAll(/src="\/img\/([^"]+)"/g)].map((m) => m[1]);
  return { page, images: [...new Set(images)] };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { page, images } = stagePage(readFileSync(src, "utf8"));
  rmSync(out, { recursive: true, force: true });
  mkdirSync(join(out, "img"), { recursive: true });
  writeFileSync(join(out, "index.html"), page);
  for (const f of images) copyFileSync(join(assets, f), join(out, "img", f));
  writeFileSync(join(out, "robots.txt"), "User-agent: *\nDisallow: /\n");
  console.log(`staging/public: index.html + ${images.length} photos`);
}
