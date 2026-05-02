# The Leaking Funnel — Retention Truth Dashboard

A static, data-driven webapp that dramatizes a common product-analytics failure:
**a team celebrates acquisition while retention quietly collapses.**

Inspired by the [GrowthX AI Mystery Game, Case V](https://growthx.club/docs/ai-mystery-game#/case-5).

> Downloads up 40% QoQ. Week-1 retention down from 19% → 9%.
> The team is celebrating the wrong tab.

## What it does

- **Two side-by-side dashboards** built from the same dataset:
  1. *Monday Standup* — installs, CPI, channel mix. Everything looks great.
  2. *Retention Truth* — the lying activation metric, the push-opt-in collapse vs. the redesign date, and the actual retention driver.
- **Upload your own JSON** and the entire dashboard rebuilds — KPIs, charts, suspects, prescription. Persists to `localStorage` so a refresh keeps your data.
- **No backend.** Pure static HTML/CSS/JS. Deploys to GitHub Pages via the included workflow.

## Run locally

No build step.

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Or just double-click `index.html`.

## Use your own data

1. Click **⤴ Upload your data** in the header.
2. Either pick a JSON file or paste JSON, then click **Apply**.
3. Use **⬇ Download JSON template** to grab the schema as a starting point, or look at [`sample-data.json`](./sample-data.json).

### Schema

```json
{
  "meta":   { "title": "...", "subtitle": "...", "suspects": [{"label":"...","alert":false}] },
  "kpis": {
    "vanity": [{"label":"...","value":"...","delta":"...","tone":"good|bad|warn"}],
    "truth":  [{"label":"...","value":"...","delta":"...","tone":"good|bad|warn"}]
  },
  "installs":   { "labels": ["..."], "values": [0] },
  "channels":   { "labels": ["..."], "values": [0] },
  "activation": { "labels": ["..."], "reach":  [0],   "retention": [0] },
  "push":       { "labels": ["..."], "values": [0],   "redesignIndex": 4 },
  "retention":  { "labels": ["..."], "values": [0],   "redesignIndex": 4 },
  "funnel":     { "steps":  ["..."], "before": [0],   "after":     [0] },
  "prescription": ["HTML allowed"]
}
```

`redesignIndex` is the position (0-based) in the labels array where you want the dashed "redesign launched" annotation drawn on the push chart, and where the retention chart switches from green to red bars.

Data is stored only in your browser. Nothing is sent to a server.

## Deploy to GitHub Pages

This repo includes [`.github/workflows/pages.yml`](./.github/workflows/pages.yml). Once enabled, every push to `main` deploys to GitHub Pages.

One-time setup:

1. Go to **Settings → Pages** on your fork.
2. Set **Source** to **GitHub Actions**.
3. Push (or re-run the workflow from the Actions tab). The site URL appears in the workflow run.

For `manishanker/leaky-funnel`, the public URL will be `https://manishanker.github.io/leaky-funnel/`.

## Deploy elsewhere

Any static host works — Netlify, Vercel, Cloudflare Pages, S3, Surge. Drop the repo root and you are done.

## Files

| File | Purpose |
|------|---------|
| `index.html` | Layout, tabs, KPI containers, data drawer |
| `styles.css` | Dark theme, responsive |
| `data.js`    | `DEFAULT_DATA` — the demo dataset |
| `app.js`     | Store, validator, renderer, upload/paste/download handlers |
| `sample-data.json` | Example user-supplied dataset |
| `.github/workflows/pages.yml` | Auto-deploy to GitHub Pages |

## License

MIT — see [LICENSE](./LICENSE). All demo data is illustrative.
