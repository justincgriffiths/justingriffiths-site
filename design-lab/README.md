# design-lab

Real concept files, frame JSON, notes and photos. Source of truth; the repo keeps all of it.

**Convention:** public design previews (this lab and any preview domain) ship placeholder text only: lorem ipsum for every visible word, logical codes (C01, T1, L1), no names, notes or client data. Real copy lives only in the repo. Justin, 2026-12-05: "use only placeholder text so it's obviously a non-functional site. won't encourage scraping."

Produce the deployable build, then deploy it (the explicit `--config` matters: without it wrangler picks up the production `../wrangler.jsonc`):

    python3 build-public.py
    npx wrangler deploy --config wrangler.toml

`public/` is generated (gitignored). Code-to-file mapping: `INDEX.md`.
