# Official Authorities of Pakistan

A standalone, static directory of verified bodies whose official title is **Authority**, covering the federation, provinces, Gilgit-Baltistan, and Azad Jammu & Kashmir.

**Compiled by Siddique Humayun**

**Disclaimer:** No responsibility is assumed for any incorrect, outdated, or incomplete information. Please do your own independent confirmations from official government sources.

Live site: [https://siddiquehumayun.github.io/pakistan-authorities/](https://siddiquehumayun.github.io/pakistan-authorities/)

## What this register contains

The dataset in `data.js` is the complete verified list used by the interactive page:

| Group | Count |
| --- | ---: |
| Federal | 49 |
| Punjab | 50 |
| Balochistan | 22 |
| Sindh | 14 |
| KP, Gilgit-Baltistan & AJK | 10 |
| **Total** | **145** |

Entries marked as recent belong to the 2023–2026 statutory wave.

## Scope

This register includes only bodies titled Authority. Commissions, Boards, and Banks are excluded because they are not titled “Authority”, including SECP, CCP, ECP, FBR, SBP, FAB, the Sindh Revenue Board, and provincial Healthcare Commissions.

Repealed Punjab statutes are excluded. During compilation, the Sindh Laws and KP Code portals had partial downtime, so those jurisdictions list only entries that could be confirmed.

The Islamabad Real Estate Regulatory Authority (RERA, 2020 Act) is distinct from the Federal Government Real Estate Management Authority (FGREMA, approved 26 Dec 2026).

## Run locally

No build step is required. Serve the repository root with any static file server:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

## GitHub Pages

The site is plain HTML, CSS, and JavaScript. On push to `main`, `.github/workflows/pages.yml` publishes the static files with the official `actions/upload-pages-artifact` and `actions/deploy-pages` actions.

If Pages is not yet active, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**.

## Files

- `index.html` — page structure, attribution, and disclaimer
- `styles.css` — editorial layout, light/dark themes, mobile-first rules
- `app.js` — search, filters, charts, and view switching
- `data.js` — verified authority records
- `.nojekyll` — tells GitHub Pages to serve the files as-is
