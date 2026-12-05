#!/usr/bin/env python3
"""build-public.py: write design-lab/public/, the placeholder build that gets deployed.

The repo keeps the real concept files. The deployed copy shows layout and type balance only:
every visible word is lorem ipsum of the same length (digits and punctuation kept), notes panels,
markdown, json and screenshots are left out, pages and photos get logical codes, external links
go to '#', and EXIF is stripped when Pillow is installed (optional).

  python3 build-public.py     # then: npx wrangler deploy   (inside design-lab/, --config wrangler.toml)
"""
import re, shutil, sys
from html.parser import HTMLParser
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE / "public"
BANNED = re.compile(r"justin|pedal|pearmill|qwen|griffiths|cal\.com|github|linkedin", re.I)
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"}
LOREM = ("lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore "
         "magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo "
         "consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur").split()
BY_LEN = {}
for w in LOREM:
    BY_LEN.setdefault(len(w), []).append(w)
FRAME_CSS = ("<style id=frame>"
             "html{filter:grayscale(1)}"
             "img,video,canvas{filter:brightness(0) invert(.86)!important;outline:1px solid #888;outline-offset:-1px}"
             "section,article,figure,nav,header,footer,aside,main,li,button,a{outline:1px solid #b5b5b5;outline-offset:-1px}"
             "*{background-image:none!important;box-shadow:none!important;text-shadow:none!important;"
             "animation:none!important;transition:none!important}"
             "</style>")
_n = 0


def word(n):
    global _n
    _n += 1
    pool = BY_LEN.get(n)
    if pool:
        return pool[_n % len(pool)]
    s = ""
    while len(s) < n:
        s += LOREM[(_n + len(s)) % len(LOREM)]
    return s[:n]


def lorem(text):
    """Replace each alphabetic run with a lorem word of the same length; keep case of the first letter."""
    def sub(m):
        w = word(len(m.group(0)))
        return w.capitalize() if m.group(0)[0].isupper() and not m.group(0).isupper() else (w.upper() if m.group(0).isupper() and len(w) > 1 else w)
    return re.sub(r"[A-Za-z]+", sub, text)


JS_STR = re.compile(r"""(['"`])([A-Za-z0-9 ,.'’:;!?&/%$|\-]*[A-Za-z]+ [A-Za-z0-9 ,.'’:;!?&/%$|\-]*)\1""")


TPL_TEXT = re.compile(r"""([>}])([^<>`'"${}\n]*[A-Za-z][^<>`'"${}\n]*)(?=<|\$\{)""")


def clean_script(s):
    s = re.sub(r"/\*.*?\*/", "", s, flags=re.S)
    s = re.sub(r"(?m)^\s*//.*$", "", s)
    s = JS_STR.sub(lambda m: m.group(1) + lorem(m.group(2)) + m.group(1), s)
    return TPL_TEXT.sub(lambda m: m.group(1) + lorem(m.group(2)), s)


def clean_style(s):
    return re.sub(r"/\*.*?\*/", "", s, flags=re.S)


class Rewriter(HTMLParser):
    def __init__(self, code):
        super().__init__(convert_charrefs=False)
        self.out, self.code = [], code
        self.skip = []      # stack of tag names being dropped (notes panels)
        self.raw = None     # script / style / title currently open
        self.buf = []

    def classes(self, attrs):
        return set((dict(attrs).get("class") or "").split())

    def drop_this(self, tag, attrs):
        c = self.classes(attrs)
        return "notes" in c or (tag == "span" and "plan" in c)

    def fmt(self, tag, attrs, end=""):
        parts = []
        for k, v in attrs:
            if v is None:
                parts.append(k)
                continue
            if k in ("alt",) and v.strip():
                v = self.code
            elif k.startswith("on"):
                v = "return false"
            elif k in ("title", "aria-label", "placeholder", "aria-description", "data-title"):
                v = lorem(v)
            elif k == "value" and tag == "input" and dict(attrs).get("type") in ("button", "submit"):
                v = lorem(v)
            elif k == "href" and re.match(r"(https?:|mailto:|tel:)", v) and tag == "a":
                v = "#"
            v = v.replace('"', "&quot;")
            parts.append(f'{k}="{v}"')
        return "<" + tag + ("".join(" " + p for p in parts)) + end + ">"

    def handle_starttag(self, tag, attrs):
        if self.skip:
            if tag not in VOID:
                self.skip.append(tag)
            return
        if self.drop_this(tag, attrs) and tag not in VOID:
            self.skip.append(tag)
            return
        if tag in ("script", "style", "title"):
            self.raw, self.buf = tag, []
            if tag == "title":
                self.out.append("<title>" + self.code + "</title>")
                return
            self.out.append(self.fmt(tag, attrs))
            return
        self.out.append(self.fmt(tag, attrs))

    def handle_startendtag(self, tag, attrs):
        if self.skip:
            return
        self.out.append(self.fmt(tag, attrs, " /"))

    def handle_endtag(self, tag):
        if self.skip:
            if self.skip[-1] == tag:
                self.skip.pop()
            return
        if self.raw == tag:
            body = "".join(self.buf)
            if tag == "script":
                self.out.append(clean_script(body))
            elif tag == "style":
                self.out.append(clean_style(body))
            self.out.append(f"</{tag}>")
            self.raw = None
            return
        self.out.append(f"</{tag}>")

    def handle_data(self, data):
        if self.skip:
            return
        if self.raw:
            self.buf.append(data)
        else:
            self.out.append(lorem(data))

    def handle_entityref(self, name):
        if not self.skip:
            (self.buf if self.raw else self.out).append(f"&{name};")

    def handle_charref(self, name):
        if not self.skip:
            (self.buf if self.raw else self.out).append(f"&#{name};")

    def handle_comment(self, data):
        pass

    def handle_decl(self, decl):
        self.out.append(f"<!{decl}>")


def main():
    if OUT.exists():
        shutil.rmtree(OUT)
    (OUT / "img").mkdir(parents=True)
    # logical code -> source page, in the order the issue fixes
    pages = {}
    c = 1
    for d in "ABCD":
        for f in sorted((HERE / "concepts" / d).glob("concept-*.html")):
            pages[f"c{c:02d}"] = f
            c += 1
    for i, n in enumerate(["home", "index", "story", "writeup", "lesson", "studio-room"], 1):
        pages[f"t{i}"] = HERE / f"t-{n}-graybox.html"
    pages["l1"] = HERE / "concepts" / "line-lab.html"
    if (HERE / "concepts" / "line-lab-v2.html").exists():
        pages["l2"] = HERE / "concepts" / "line-lab-v2.html"
    # image basename -> opaque name, only for images the pages actually use
    index = {p.name: p for p in HERE.rglob("*") if p.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp") and "public" not in p.parts}
    opaque, thumbs = {}, {}
    img_re = re.compile(r"""[\w./-]*?([\w-]+\.(?:jpg|jpeg|png|webp))""", re.I)

    def swap_images(text, code):
        def sub(m):
            base = m.group(1)
            if base not in index:
                return m.group(0)
            if base not in opaque:
                opaque[base] = f"p{len(opaque) + 1:02d}{Path(base).suffix.lower()}"
            thumbs.setdefault(code, opaque[base])
            return "/img/" + opaque[base]
        return img_re.sub(sub, text)

    for code, src in pages.items():
        r = Rewriter(code.upper())
        r.feed(src.read_text(encoding="utf-8"))
        r.close()
        html = swap_images("".join(r.out), code)
        (OUT / f"{code}.html").write_text(html, encoding="utf-8")
        # copyframe view: same structure, photos flattened to one gray, no color, blocks outlined
        frame = html.replace("</head>", FRAME_CSS + "</head>", 1) if "</head>" in html else FRAME_CSS + html
        (OUT / f"{code}-frame.html").write_text(frame, encoding="utf-8")
    try:
        from PIL import Image
    except ImportError:
        Image = None
    for base, name in opaque.items():
        dst = OUT / "img" / name
        if Image:
            im = Image.open(index[base])
            clean = Image.new(im.mode, im.size)
            clean.putdata(list(im.getdata()))
            clean.save(dst, quality=92) if dst.suffix in (".jpg", ".jpeg") else clean.save(dst)
        else:
            shutil.copyfile(index[base], dst)
    # public index: codes and thumbnails only
    cells = []
    for code in pages:
        t = f'<img src="/img/{thumbs[code]}" alt="">' if code in thumbs else '<span class="ph"></span>'
        cells.append(f'<div class="c"><a href="/{code}">{t}<b>{code.upper()}</b></a>'
                     f'<a class="f" href="/{code}-frame">{code.upper()}-frame</a></div>')
    (OUT / "index.html").write_text(
        '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
        '<meta name="robots" content="noindex"><title>Lab</title><style>'
        "body{font:14px system-ui,sans-serif;margin:24px;color:#111}"
        ".g{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:12px}"
        "a{color:inherit;text-decoration:none;border:1px solid #ccc;display:block}"
        "a img,.ph{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;background:#eee}"
        "b{display:block;padding:6px 8px;font-weight:600}.f{padding:6px 8px;font-size:12px;color:#555}"
        ".c{border:1px solid #ccc}.c a{border:0}</style></head><body>"
        '<div class="g">' + "".join(cells) + "</div></body></html>", encoding="utf-8")
    (OUT / "robots.txt").write_text("User-agent: *\nDisallow: /\n")
    # last gate: no banned word may survive in any file
    bad = [str(p.relative_to(OUT)) for p in OUT.rglob("*.html") if BANNED.search(p.read_text(encoding="utf-8"))]
    if bad:
        for p in bad:
            f = OUT / p
            print(p, sorted({m.group(0) + " | " + f.read_text(encoding="utf-8")[max(0, m.start() - 40):m.end() + 20].replace(chr(10), " ") for m in BANNED.finditer(f.read_text(encoding="utf-8"))})[:4], file=sys.stderr)
            f.write_text(BANNED.sub("xxxx", f.read_text(encoding="utf-8")), encoding="utf-8")
        print("scrubbed leftover names in:", ", ".join(bad), file=sys.stderr)
    print(f"public/: {len(pages)} pages, {len(opaque)} images")


if __name__ == "__main__":
    main()
