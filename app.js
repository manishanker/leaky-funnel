// ===== Tabs =====
const tabs = document.querySelectorAll(".tab");
const panels = document.querySelectorAll(".tab-panel");
tabs.forEach(tab => {
  tab.addEventListener("click", () => {
    tabs.forEach(t => t.classList.remove("active"));
    panels.forEach(p => p.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById(tab.dataset.tab).classList.add("active");
  });
});

// ===== Chart defaults =====
Chart.defaults.color = "#8b94a7";
Chart.defaults.borderColor = "#232a3d";
Chart.defaults.font.family = "-apple-system, BlinkMacSystemFont, Inter, Segoe UI, Roboto, sans-serif";

const gridX = { grid: { color: "rgba(255,255,255,0.04)" }, ticks: { color: "#8b94a7" } };
const gridY = { grid: { color: "rgba(255,255,255,0.04)" }, ticks: { color: "#8b94a7" } };

// ===== Vanity: daily installs =====
new Chart(document.getElementById("installsChart"), {
  type: "line",
  data: {
    labels: dailyLabels,
    datasets: [{
      label: "Installs",
      data: dailyInstalls,
      borderColor: "#60a5fa",
      backgroundColor: "rgba(96,165,250,0.15)",
      fill: true,
      tension: 0.35,
      pointRadius: 0,
      borderWidth: 2
    }]
  },
  options: {
    plugins: { legend: { display: false } },
    scales: {
      x: { ...gridX, ticks: { color: "#8b94a7", maxTicksLimit: 8 } },
      y: gridY
    }
  }
});

// ===== Vanity: channel mix =====
new Chart(document.getElementById("channelChart"), {
  type: "bar",
  data: {
    labels: channelData.labels,
    datasets: [{
      label: "Share %",
      data: channelData.values,
      backgroundColor: ["#60a5fa","#a78bfa","#34d399","#f472b6","#fbbf24"],
      borderRadius: 6
    }]
  },
  options: {
    indexAxis: "y",
    plugins: { legend: { display: false } },
    scales: {
      x: { ...gridX, max: 50, ticks: { callback: v => v + "%" } },
      y: gridY
    }
  }
});

// ===== Truth: activation comparison =====
new Chart(document.getElementById("activationChart"), {
  type: "bar",
  data: {
    labels: activationData.labels,
    datasets: [
      {
        label: "% of users who hit it",
        data: activationData.reach,
        backgroundColor: "rgba(96,165,250,0.55)",
        borderColor: "#60a5fa",
        borderWidth: 1,
        borderRadius: 6
      },
      {
        label: "Week-1 retention of those users",
        data: activationData.retention,
        backgroundColor: "rgba(248,113,113,0.6)",
        borderColor: "#f87171",
        borderWidth: 1,
        borderRadius: 6
      }
    ]
  },
  options: {
    plugins: { legend: { position: "bottom" } },
    scales: {
      x: gridX,
      y: { ...gridY, max: 100, ticks: { callback: v => v + "%" } }
    }
  }
});

// ===== Truth: push opt-in by month =====
new Chart(document.getElementById("pushChart"), {
  type: "line",
  data: {
    labels: months,
    datasets: [{
      label: "Push opt-in %",
      data: pushOptIn,
      borderColor: "#f87171",
      backgroundColor: "rgba(248,113,113,0.18)",
      fill: true,
      tension: 0.25,
      pointRadius: 4,
      pointBackgroundColor: "#f87171",
      borderWidth: 2
    }]
  },
  options: {
    plugins: {
      legend: { display: false },
      annotation: {} // placeholder if plugin loaded
    },
    scales: {
      x: gridX,
      y: { ...gridY, max: 60, ticks: { callback: v => v + "%" } }
    }
  },
  plugins: [{
    id: "redesignMarker",
    afterDraw(chart) {
      const ctx = chart.ctx;
      const x = chart.scales.x.getPixelForValue(4); // month index 4 = redesign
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
      ctx.fillText("◀ Redesign launched", x + 6, top + 14);
      ctx.restore();
    }
  }]
});

// ===== Truth: week-1 retention cohorts =====
new Chart(document.getElementById("retentionChart"), {
  type: "bar",
  data: {
    labels: months,
    datasets: [{
      label: "Week-1 retention %",
      data: week1Retention,
      backgroundColor: week1Retention.map((_, i) => i < 4 ? "#34d399" : "#f87171"),
      borderRadius: 6
    }]
  },
  options: {
    plugins: { legend: { display: false } },
    scales: {
      x: gridX,
      y: { ...gridY, max: 25, ticks: { callback: v => v + "%" } }
    }
  }
});

// ===== Truth: onboarding funnel =====
new Chart(document.getElementById("funnelChart"), {
  type: "bar",
  data: {
    labels: funnelData.steps,
    datasets: [
      {
        label: "Before redesign",
        data: funnelData.before,
        backgroundColor: "rgba(52,211,153,0.6)",
        borderRadius: 6
      },
      {
        label: "After redesign",
        data: funnelData.after,
        backgroundColor: "rgba(248,113,113,0.65)",
        borderRadius: 6
      }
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
