# Terry Fisher Static Rebuild

Premium static rebuild of https://www.terryfisher.com/ using vanilla HTML, CSS and JavaScript.

## What Changed
- Rebuilt the site as static pages with a premium editorial visual system derived from the original brand.
- Preserved live-site copy and original assets, with the approved addition of V1 Energy.
- Updated the homepage current-project feature to V1 Energy and styled it with a darker, more technical treatment inspired by the V1 site.
- Added a data-driven portfolio grid in `assets/data/portfolio.js`.
- Added accessible portfolio modal behavior, category filtering, responsive layout, lazy-loaded imagery and local Montserrat fonts.

## Local Run
```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Editing A Company
Edit one object in `assets/data/portfolio.js`. Each company supports:
- `name`
- `modalTitle`
- `category`
- `filter`
- `image`
- `popupImage`
- `paragraphs`
- `website`

## Notes
- The requested `wget` command was attempted, but `wget` is not installed in this environment. Capture was completed with `curl`.
- V1 Energy uses the supplied blurb and is flagged for review in `CONTENT_MAP.md`.
- The broken live-site “The Mermaid” portfolio card was intentionally excluded per approved plan; its article remains in Insights.
