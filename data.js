// All data is illustrative — generated to match the Case V narrative.
// Redesign launched 8 months ago (month index 4 in our 12-month series).

const months = [
  "Aug '25","Sep '25","Oct '25","Nov '25",
  "Dec '25","Jan '26","Feb '26","Mar '26",
  "Apr '26","May '26","Jun '26","Jul '26"
];

// 90-day daily installs — trending up, the "good news" leadership sees.
const dailyInstalls = (() => {
  const arr = [];
  let base = 2900;
  for (let i = 0; i < 90; i++) {
    base += 8 + Math.sin(i / 6) * 40 + (Math.random() - 0.5) * 220;
    arr.push(Math.max(1500, Math.round(base)));
  }
  return arr;
})();
const dailyLabels = Array.from({ length: 90 }, (_, i) => `D-${90 - i}`);

// Channel mix — vanity tab.
const channelData = {
  labels: ["Paid Social", "ASO", "Influencer", "Referral", "Organic Search"],
  values: [42, 24, 16, 10, 8]
};

// Activation comparison — the lying metric vs the real one.
const activationData = {
  labels: ["Official: 30s+ listen", "Real: 3 meditations / wk-1"],
  reach: [78, 14],         // % of new users who hit it
  retention: [9, 71]       // week-1 retention of those who hit it
};

// Push opt-in by month — collapses at month 4 (redesign launch).
const pushOptIn = [51, 50, 49, 51, 28, 24, 23, 22, 22, 23, 22, 22];

// Week-1 retention by cohort — same step-down pattern.
const week1Retention = [19, 18, 19, 18, 12, 11, 10, 10, 9, 9, 9, 9];

// Onboarding funnel — before vs after redesign.
const funnelData = {
  steps: [
    "App open",
    "Sign up",
    "Goal selected",
    "Push permission ask",
    "First meditation start",
    "First meditation complete",
    "Day-2 return"
  ],
  before: [100, 88, 81, 78, 71, 64, 38],
  after:  [100, 87, 80, 73, 60, 48, 18]
};
