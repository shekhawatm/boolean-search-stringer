# Boolean Search Stringer

**Live:** https://boolean-search-stringer.vercel.app

Every Boolean search string for a role, built at once and ready to open. Describe the role once and get a full pack of strings for Google X-ray, LinkedIn, GitHub and more. Nothing is scraped and nothing leaves your browser.

Sister tool: [X-Ray Finder](https://xray-finder.vercel.app), for one precise string on one network.

## What it does

- **A full string pack per role:** titles, must-have and nice-to-have skills, exclusions, location and seniority become one string for each place you source.
- **Role presets:** start from a ready-made role, such as product designer or security engineer, then edit.
- **How wide:** slide from a narrow, exact search to a broad one, and see the strings change.
- **Copy or open:** copy any string, or open it straight in Google or the network's own search.
- **Saved packs:** keep the ones you reuse. They are stored in this browser only.
- **⌘K command palette:** press ⌘K (Ctrl+K on Windows) or `/` to jump to any role, set how wide to search, or run an action such as Copy the whole pack, without touching the mouse. Use ↑ ↓ to move, ↵ to run and esc to close.
- **Dark and light themes:** dark by default, light one click away. Fred, a small helper, gives tips as you go.

## How it works

It's a single static page: plain HTML, CSS and JavaScript, with no build step, no backend, no sign-in and no tracking. Saved packs use your browser's local storage.

## Run it locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

## Files

| File | What it is |
|---|---|
| `index.html` | The tool |
| `hub.js` | Small shared layer: top navigation, theme switch and browser storage |
| `skin.css` | The shared look |
| `fred/` | Fred's poses and animations (WebP) |
| `vercel.json` | Hosting settings |

## Deploy

Pushing to `main` deploys to Vercel automatically.
