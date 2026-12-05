# aeolune.com

The static website for [Aeolune](https://github.com/CoderGnarw/Aeolune). It's plain HTML, CSS and a little JavaScript, with no build step and no framework.

```
index.html              English page  (https://aeolune.com/)
de/index.html           German page   (https://aeolune.com/de/)
404.html                "Page not found" (Vercel serves it automatically)
assets/css/style.css    all styles
assets/js/early.js      tiny blocking script: enables animations, sends German browsers from / to /de/
assets/js/main.js       header, mobile menu, scroll reveal, the animated hero logo, "replay intro with sound"
assets/fonts/           Inter + JetBrains Mono (self-hosted, SIL OFL 1.1)
assets/img/             screenshots (EN + DE), Open Graph image, app icons
assets/audio/           the startup sound (only played when the visitor clicks "Replay intro")
favicon.ico / .svg, apple-touch-icon.png, site.webmanifest, robots.txt, sitemap.xml
vercel.json             clean URLs, security headers (CSP etc.), caching, /download + /github shortcuts
```

## Privacy by design
- The site makes no third-party requests: no Google Fonts, no CDNs, no analytics and no embeds. Fonts, images and scripts all come from aeolune.com.
- It sets no cookies. The only stored value is `aeolune-lang` in localStorage, and only after the visitor actively clicks EN/DE.
- The Content-Security-Policy in `vercel.json` only allows resources from the site itself.

## Deploy on Vercel
1. Push this folder to its own GitHub repo, e.g. `CoderGnarw/aeolune-web`.
2. In Vercel, go to **Add New → Project** and import the repo.
   - Framework Preset: **Other**
   - Build Command: *(leave empty)*
   - Output Directory: *(leave empty, i.e. the repo root)*
3. **Settings → Domains**: add `aeolune.com` and `www.aeolune.com`, and set `www` to redirect to `aeolune.com`.
4. At your domain registrar, set the DNS records exactly as Vercel shows them on the Domains page.

Every push to `main` deploys automatically.

## Shortcuts
- `https://aeolune.com/download` goes to the latest GitHub release (installer).
- `https://aeolune.com/github` goes to the source code.

The download buttons point to `https://github.com/CoderGnarw/Aeolune/releases/latest`. That page only exists once a release has been published, so push a tag like `v2.0.0` in the Aeolune repo.

## Updating for a new version
The version number appears as text in `index.html` and `de/index.html`: search for `2.0.0` (hero, final call to action, JSON-LD).
The download links always point to the *latest* release and don't need to change.
