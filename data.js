// Default dataset — the demo Case V (meditation app) story.
// The dashboard is fully data-driven from this object's shape. To use your
// own numbers, upload a JSON file with the same shape via the "Data" panel.
//
// Schema:
//   kpis.vanity / kpis.truth : array of { label, value, delta, tone }
//     tone ∈ "good" | "bad" | "warn"
//   installs    : { labels: string[], values: number[] }            // line
//   channels    : { labels: string[], values: number[] }            // h-bar
//   activation  : { labels: string[], reach: number[], retention: number[] }
//   push        : { labels: string[], values: number[], redesignIndex: number }
//   retention   : { labels: string[], values: number[], redesignIndex: number }
//   funnel      : { steps: string[], before: number[], after: number[] }

const DEFAULT_DATA = {
  meta: {
    title: "The Leaking Funnel",
    subtitle: "Downloads up <strong>40% QoQ</strong>. Week-1 retention down from <strong>19% → 9%</strong>. The team is celebrating the wrong tab.",
    suspects: [
      { label: "CEO: ship more content" },
      { label: "Head of Growth: \"not my problem\"" },
      { label: "Junior PM: built the real dashboard", alert: true },
      { label: "Designer: moved the push ask to screen 8" }
    ]
  },

  kpis: {
    vanity: [
      { label: "Installs (this quarter)",   value: "412,830", delta: "▲ 40.2% QoQ", tone: "good" },
      { label: "Cost per install",          value: "$1.42",   delta: "▼ 18% QoQ",   tone: "good" },
      { label: "\"Activation\" (30s+ listen)", value: "78%",   delta: "▲ 2pp QoQ",   tone: "good" },
      { label: "App Store rating",          value: "4.6 ★",   delta: "— stable",    tone: "good" }
    ],
    truth: [
      { label: "Week-1 retention",                         value: "9%",  delta: "▼ from 19% (1y ago)",     tone: "bad"  },
      { label: "Push opt-in",                              value: "22%", delta: "▼ from 51% post-redesign", tone: "bad"  },
      { label: "Real activation: 3 meditations / wk-1",    value: "14%", delta: "predicts 71% retention",   tone: "warn" },
      { label: "LTV / CAC",                                value: "0.7", delta: "▼ unit economics underwater", tone: "bad" }
    ]
  },

  installs: (() => {
    const labels = Array.from({ length: 90 }, (_, i) => `D-${90 - i}`);
    const values = [];
    let base = 2900;
    for (let i = 0; i < 90; i++) {
      base += 8 + Math.sin(i / 6) * 40 + (Math.random() - 0.5) * 220;
      values.push(Math.max(1500, Math.round(base)));
    }
    return { labels, values };
  })(),

  channels: {
    labels: ["Paid Social", "ASO", "Influencer", "Referral", "Organic Search"],
    values: [42, 24, 16, 10, 8]
  },

  activation: {
    labels: ["Official: 30s+ listen", "Real: 3 meditations / wk-1"],
    reach:     [78, 14],
    retention: [9, 71]
  },

  push: {
    labels: ["Aug '25","Sep '25","Oct '25","Nov '25","Dec '25","Jan '26","Feb '26","Mar '26","Apr '26","May '26","Jun '26","Jul '26"],
    values: [51, 50, 49, 51, 28, 24, 23, 22, 22, 23, 22, 22],
    redesignIndex: 4
  },

  retention: {
    labels: ["Aug '25","Sep '25","Oct '25","Nov '25","Dec '25","Jan '26","Feb '26","Mar '26","Apr '26","May '26","Jun '26","Jul '26"],
    values: [19, 18, 19, 18, 12, 11, 10, 10, 9, 9, 9, 9],
    redesignIndex: 4
  },

  funnel: {
    steps:  ["App open","Sign up","Goal selected","Push permission ask","First meditation start","First meditation complete","Day-2 return"],
    before: [100, 88, 81, 78, 71, 64, 38],
    after:  [100, 87, 80, 73, 60, 48, 18]
  },

  prescription: [
    "<strong>Redefine activation</strong> as the metric that actually predicts retention.",
    "<strong>Promote the retention dashboard</strong> to the standup. Demote the install/CPI tab.",
    "<strong>A/B test reverting</strong> the regression that caused the leak.",
    "<strong>Mandate post-launch metric review</strong> — every redesign gets a 30/60/90-day retention readout.",
    "<strong>Pair acquisition with retention</strong> in one report. Growth wins cannot be celebrated without their downstream cost."
  ]
};
