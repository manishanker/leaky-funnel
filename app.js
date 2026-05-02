// =====================================================================
// Leaking Funnel Dashboard — data-driven renderer
// =====================================================================

const STORAGE_KEY = "leaky-funnel:data:v1";

// ----- Store ---------------------------------------------------------
const Store = {
  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { data: DEFAULT_DATA, custom: false };
      const parsed = JSON.parse(raw);
      return { data: parsed, custom: true };
    } catch {
      return { data: DEFAULT_DATA, custom: false };
    }
  },
  save(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  },
  clear() {
    localStorage.removeItem(STORAGE_KEY);
  }
};

// ----- Validator -----------------------------------------------------
function validate(data) {
  const need = ["kpis", "installs", "channels", "activation", "push", "retention", "funnel"];
  for (const k of need) {
    if (!data[k]) throw new Error(`Missing top-level field: "${k}"`);
  }
  if (!Array.isArray(data.kpis.vanity) || !Array.isArray(data.kpis.truth))
    throw new Error("kpis.vanity and kpis.truth must be arrays");
  const pairs = [
    ["installs", ["labels","values"]],
    ["channels", ["labels","values"]],
    ["activation", ["labels","reach","retention"]],
    ["push", ["labels","values"]],
    ["retention", ["labels","values"]],
    ["funnel", ["steps","before","after"]]
  ];
  for (const [k, fields] of pairs) {
    for (const f of fields) {
      if (!Array.isArray(data[k][f]))
        throw new Error(`${k}.${f} must be an array`);
    }
  }
  return true;
}

// ----- Chart defaults ------------------------------------------------
Chart.defaults.color = "#8b94a7";
Chart.defaults.borderColor = "#232a3d";
Chart.defaults.font.family = "-apple-system, BlinkMacSystemFont, Inter, Segoe UI, Roboto, sans-serif";
const gridX = { grid: { color: "rgba(255,255,255,0.04)" }, ticks: { color: "#8b94a7" } };
const gridY = { grid: { color: "rgba(255,255,255,0.04)" }, ticks: { color: "#8b94a7" } };

// ----- Chart instances (so we can destroy on re-render) --------------
const charts = {};
function destroyAll() {
  for (const k of Object.keys(charts)) {
    if (charts[k]) { charts[k].destroy(); delete charts[k]; }
  }
}

// ----- KPI / hero rendering -----------------------------------------
function renderHero(meta) {
  if (!meta) return;
  if (meta.title) document.getElementById("heroTitle").textContent = meta.title;
  if (meta.subtitle) document.getElementById("heroSub").innerHTML = meta.subtitle;
  const wrap = document.getElementById("suspects");
  wrap.innerHTML = "";
  (meta.suspects || []).forEach(s => {
    const span = document.createElement("span");
    span.className = "chip" + (s.alert ? " alert" : "");
    span.textContent = s.label;
    wrap.appendChild(span);
  });
}

function renderKpis(containerId, items) {
  const wrap = document.getElementById(containerId);
  wrap.innerHTML = "";
  (items || []).forEach(k => {
    const tone = k.tone || "good";
    const div = document.createElement("div");
    div.className = `kpi ${tone}`;
    div.innerHTML = `
      <div class="kpi-label">${escapeHtml(k.label)}</div>
      <div class="kpi-value">${escapeHtml(k.value)}</div>
      <div class="kpi-delta">${escapeHtml(k.delta || "")}</div>`;
    wrap.appendChild(div);
  });
}

function renderPrescription(items) {
  const ol = document.getElementById("prescription");
  ol.innerHTML = "";
  (items || []).forEach(t => {
    const li = document.createElement("li");
    li.innerHTML = t;
    ol.appendChild(li);
  });
}

// ----- Charts --------------------------------------------------------
function renderCharts(d) {
  destroyAll();

  charts.installs = new Chart(document.getElementById("installsChart"), {
    type: "line",
    data: {
      labels: d.installs.labels,
      datasets: [{
        label: "Installs",
        data: d.installs.values,
        borderColor: "#60a5fa",
        backgroundColor: "rgba(96,165,250,0.15)",
        fill: true, tension: 0.35, pointRadius: 0, borderWidth: 2
      }]
    },
    options: {
      plugins: { legend: { display: false } },
      scales: { x: { ...gridX, ticks: { color: "#8b94a7", maxTicksLimit: 8 } }, y: gridY }
    }
  });

  charts.channel = new Chart(document.getElementById("channelChart"), {
    type: "bar",
    data: {
      labels: d.channels.labels,
      datasets: [{
        label: "Share %",
        data: d.channels.values,
        backgroundColor: ["#60a5fa","#a78bfa","#34d399","#f472b6","#fbbf24","#22d3ee","#f97316"].slice(0, d.channels.labels.length),
        borderRadius: 6
      }]
    },
    options: {
      indexAxis: "y",
      plugins: { legend: { display: false } },
      scales: {
        x: { ...gridX, max: Math.max(50, Math.ceil(Math.max(...d.channels.values) / 10) * 10), ticks: { callback: v => v + "%" } },
        y: gridY
      }
    }
  });

  charts.activation = new Chart(document.getElementById("activationChart"), {
    type: "bar",
    data: {
      labels: d.activation.labels,
      datasets: [
        { label: "% of users who hit it",        data: d.activation.reach,     backgroundColor: "rgba(96,165,250,0.55)",  borderColor: "#60a5fa", borderWidth: 1, borderRadius: 6 },
        { label: "Week-1 retention of those users", data: d.activation.retention, backgroundColor: "rgba(248,113,113,0.6)", borderColor: "#f87171", borderWidth: 1, borderRadius: 6 }
      ]
    },
    options: {
      plugins: { legend: { position: "bottom" } },
      scales: { x: gridX, y: { ...gridY, max: 100, ticks: { callback: v => v + "%" } } }
    }
  });

  charts.push = new Chart(document.getElementById("pushChart"), {
    type: "line",
    data: {
      labels: d.push.labels,
      datasets: [{
        label: "Push opt-in %",
        data: d.push.values,
        borderColor: "#f87171",
        backgroundColor: "rgba(248,113,113,0.18)",
        fill: true, tension: 0.25, pointRadius: 4,
        pointBackgroundColor: "#f87171", borderWidth: 2
      }]
    },
    options: {
      plugins: { legend: { display: false } },
      scales: { x: gridX, y: { ...gridY, max: 60, ticks: { callback: v => v + "%" } } }
    },
    plugins: [verticalMarker(d.push.redesignIndex, "◀ Redesign launched")]
  });

  charts.retention = new Chart(document.getElementById("retentionChart"), {
    type: "bar",
    data: {
      labels: d.retention.labels,
      datasets: [{
        label: "Week-1 retention %",
        data: d.retention.values,
        backgroundColor: d.retention.values.map((_, i) => i < (d.retention.redesignIndex ?? 0) ? "#34d399" : "#f87171"),
        borderRadius: 6
      }]
    },
    options: {
      plugins: { legend: { display: false } },
      scales: { x: gridX, y: { ...gridY, max: Math.max(25, Math.ceil(Math.max(...d.retention.values) * 1.3 / 5) * 5), ticks: { callback: v => v + "%" } } }
    }
  });

  charts.funnel = new Chart(document.getElementById("funnelChart"), {
    type: "bar",
    data: {
      labels: d.funnel.steps,
      datasets: [
        { label: "Before redesign", data: d.funnel.before, backgroundColor: "rgba(52,211,153,0.6)",  borderRadius: 6 },
        { label: "After redesign",  data: d.funnel.after,  backgroundColor: "rgba(248,113,113,0.65)", borderRadius: 6 }
      ]
    },
    options: {
      plugins: { legend: { position: "bottom" } },
      scales: {
        x: { ...gridX, ticks: { color: "#8b94a7", maxRotation: 30, minRotation: 30 } },
        y: { ...gridY, max: 100, ticks: { callback: v => v + "%" } }
      }
    }
  });
}

function verticalMarker(index, label) {
  return {
    id: `marker-${Math.random()}`,
    afterDraw(chart) {
      if (index == null || index < 0) return;
      const ctx = chart.ctx;
      const x = chart.scales.x.getPixelForValue(index);
      const top = chart.chartArea.top;
      const bottom = chart.chartArea.bottom;
      ctx.save();
      ctx.strokeStyle = "rgba(251,191,36,0.7)";
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, bottom);
      ctx.stroke();
      ctx.fillStyle = "#fbbf24";
      ctx.font = "12px Inter, sans-serif";
      ctx.fillText(label, x + 6, top + 14);
      ctx.restore();
    }
  };
}

// ----- Master render -------------------------------------------------
function render(data, isCustom) {
  validate(data);
  renderHero(data.meta);
  renderKpis("vanityKpis", data.kpis.vanity);
  renderKpis("truthKpis",  data.kpis.truth);
  renderPrescription(data.prescription);
  renderCharts(data);
  const tag = document.getElementById("dataSource");
  tag.textContent = isCustom ? "Showing your uploaded data (saved in this browser)." : "Showing demo data.";
  tag.className = "data-source" + (isCustom ? " custom" : "");
}

// ----- Tabs ----------------------------------------------------------
document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById(tab.dataset.tab).classList.add("active");
  });
});

// ----- Drawer --------------------------------------------------------
const drawer = document.getElementById("drawer");
const backdrop = document.getElementById("drawerBackdrop");
function openDrawer() {
  drawer.hidden = false; backdrop.hidden = false;
  drawer.setAttribute("aria-hidden", "false");
}
function closeDrawer() {
  drawer.hidden = true; backdrop.hidden = true;
  drawer.setAttribute("aria-hidden", "true");
  hideMsg();
}
document.getElementById("openDataPanel").addEventListener("click", openDrawer);
document.getElementById("closeDrawer").addEventListener("click", closeDrawer);
backdrop.addEventListener("click", closeDrawer);

// ----- Data actions --------------------------------------------------
function showMsg(text, kind) {
  const el = document.getElementById("drawerMsg");
  el.textContent = text;
  el.className = "drawer-msg " + (kind || "ok");
  el.hidden = false;
}
function hideMsg() { document.getElementById("drawerMsg").hidden = true; }

function applyData(data) {
  validate(data);
  Store.save(data);
  render(data, true);
  showMsg("Data applied. Charts updated and saved to this browser.", "ok");
}

document.getElementById("fileInput").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  document.getElementById("fileName").textContent = file.name;
  try {
    const text = await file.text();
    applyData(JSON.parse(text));
  } catch (err) {
    showMsg(`Could not load file: ${err.message}`, "err");
  }
});

document.getElementById("applyPaste").addEventListener("click", () => {
  const text = document.getElementById("pasteArea").value.trim();
  if (!text) { showMsg("Paste some JSON first.", "err"); return; }
  try {
    applyData(JSON.parse(text));
  } catch (err) {
    showMsg(`Invalid JSON: ${err.message}`, "err");
  }
});

document.getElementById("downloadCurrent").addEventListener("click", () => {
  const { data } = Store.load();
  downloadJson(data, "leaky-funnel-data.json");
});

document.getElementById("downloadTemplate").addEventListener("click", () => {
  downloadJson(DEFAULT_DATA, "leaky-funnel-template.json");
});

document.getElementById("resetData").addEventListener("click", () => {
  Store.clear();
  render(DEFAULT_DATA, false);
  document.getElementById("pasteArea").value = "";
  document.getElementById("fileName").textContent = "No file chosen";
  showMsg("Reset to demo data.", "ok");
});

function downloadJson(obj, filename) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}

// ----- Schema reference snippet -------------------------------------
document.getElementById("schemaRef").textContent =
`{
  "meta":   { "title": "...", "subtitle": "...", "suspects": [{"label":"...","alert":false}] },
  "kpis": {
    "vanity": [{"label":"...","value":"...","delta":"...","tone":"good|bad|warn"}],
    "truth":  [{"label":"...","value":"...","delta":"...","tone":"good|bad|warn"}]
  },
  "installs":   { "labels": [...], "values": [...] },
  "channels":   { "labels": [...], "values": [...] },
  "activation": { "labels": [...], "reach":  [...], "retention": [...] },
  "push":       { "labels": [...], "values": [...], "redesignIndex": 4 },
  "retention":  { "labels": [...], "values": [...], "redesignIndex": 4 },
  "funnel":     { "steps":  [...], "before": [...], "after":     [...] },
  "prescription": ["..."]
}`;

// ----- Utils ---------------------------------------------------------
function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"
  }[c]));
}

// ----- Boot ----------------------------------------------------------
const { data, custom } = Store.load();
try {
  render(data, custom);
} catch (err) {
  console.warn("Stored data is invalid, falling back to demo:", err);
  Store.clear();
  render(DEFAULT_DATA, false);
}
