# The Leaking Funnel — Retention Truth Dashboard

A static, single-page dashboard that dramatizes a common product-analytics failure:
**a team celebrates acquisition while retention quietly collapses.**

Inspired by the [GrowthX AI Mystery Game, Case V](https://growthx.club/docs/ai-mystery-game#/case-5).

> Downloads up 40% QoQ. Week-1 retention down from 19% → 9%.
> The team is celebrating the wrong tab.

## What this shows

Two side-by-side dashboards built from the same underlying (dummy) dataset:

1. **Monday Standup** — the tab leadership opens. Installs, CPI, channel mix, App Store rating. Everything looks great.
2. **Retention Truth** — the tab nobody opens. The activation metric is exposed as a lie, the push-opt-in collapse is plotted against the redesign date, and the actual retention driver ("3 meditations completed in week 1") is surfaced.

The point is not the charts. The point is that **the wrong tab is the default tab.**

## Run it

It is a static site. No build step, no dependencies to install.

```bash
# from the repo root
python3 -m http.server 8000
# then open http://localhost:8000
```

Or just double-click `index.html`.

## Files

| File | Purpose |
|------|---------|
| `index.html` | Layout, tabs, KPI grid |
| `styles.css` | Dark theme, responsive |
| `data.js` | Dummy dataset (edit to fit your own product) |
| `app.js` | Chart.js wiring + tab switching |

## Adapt to your product

Open `data.js`. Every series is a plain array. Replace the numbers with your own — no rebuild needed. The "redesign launched" annotation lives in `app.js` as a small Chart.js plugin; change the month index to match your release.

## The workflow fix

The dashboard ends with a five-step prescription that any product team can adopt:

1. Redefine activation around the metric that actually predicts retention.
2. Promote the retention dashboard to the standup; demote install/CPI.
3. A/B test the regression that caused the leak.
4. Mandate post-launch metric reviews on a 30/60/90 cadence.
5. Pair acquisition and retention in one report so growth wins cannot be celebrated without their downstream cost.

## License

MIT — see [LICENSE](./LICENSE). All data is illustrative.
