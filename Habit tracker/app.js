const HABITS = [
  { name: "Wake up at 5:00", icon: "DAWN" },
  { name: "Gym", icon: "STR" },
  { name: "Reading / Learning", icon: "INT" },
  { name: "Day Planning", icon: "WIS" },
  { name: "Budget Tracking", icon: "ECO" },
  { name: "Project Work", icon: "FOC" },
  { name: "No Alcohol", icon: "VIT" },
  { name: "Social Media Detox", icon: "MND" },
  { name: "Goal Journaling", icon: "OBJ" },
  { name: "Cold Shower", icon: "END" },
];

const MONTHS = ["January","February","March","April","May","June",
                "July","August","September","October","November","December"];
const DOW = ["Su","Mo","Tu","We","Th","Fr","Sa"];
const RANKS = ["E","D","C","B","A","S","SS","SSS"];
const RANK_THRESH = [0, 20, 40, 55, 70, 85, 95, 100];

const now = new Date();
let curYear = now.getFullYear();
let curMonth = now.getMonth();
const todayD = now.getDate(), todayM = now.getMonth(), todayY = now.getFullYear();

let data = JSON.parse(localStorage.getItem("sl_habit_data") || "{}");
let dayChart = null;
let lastRank = "E";

function save() { localStorage.setItem("sl_habit_data", JSON.stringify(data)); }
function key(y, m, d, h) { return `${y}-${m}-${d}-${h}`; }
function daysInMonth(y, m) { return new Date(y, m + 1, 0).getDate(); }
function firstDow(y, m) { return new Date(y, m, 1).getDay(); }

function getRank(pct) {
  for (let i = RANK_THRESH.length - 1; i >= 0; i--) {
    if (pct >= RANK_THRESH[i]) return RANKS[i];
  }
  return "E";
}

function buildTable() {
  const days = daysInMonth(curYear, curMonth);
  const fd = firstDow(curYear, curMonth);
  let html = `<table><thead><tr><th class="th-habit">QUEST</th><th class="th-habit" style="min-width:36px;text-align:center">STAT</th>`;

  for (let d = 1; d <= days; d++) {
    const dow = (fd + d - 1) % 7;
    const isWknd = dow === 0 || dow === 6;
    const isToday = d === todayD && curMonth === todayM && curYear === todayY;
    html += `<th class="th-day${isWknd ? " weekend" : ""}${isToday ? " today" : ""}">${d}<span class="dow">${DOW[dow]}</span></th>`;
  }
  html += `<th class="th-habit" style="min-width:50px">DONE</th></tr></thead><tbody>`;

  HABITS.forEach((h, hi) => {
    html += `<tr><td class="td-name">${h.name}</td><td style="text-align:center;font-family:var(--font-mono);font-size:9px;color:var(--text-dim);background:rgba(5,10,25,0.6);padding:0 4px;letter-spacing:0.05em">${h.icon}</td>`;
    for (let d = 1; d <= days; d++) {
      const dow = (fd + d - 1) % 7;
      const isToday = d === todayD && curMonth === todayM && curYear === todayY;
      const done = !!data[key(curYear, curMonth, d, hi)];
      html += `<td class="cb-cell${done ? " done" : ""}${isToday ? " today-col" : ""}" data-d="${d}" data-h="${hi}"></td>`;
    }
    html += `<td class="td-done" id="cnt-${hi}">
      <div style="font-size:13px" id="cntv-${hi}">0</div>
      <div class="habit-minibar"><div class="habit-minibar-fill" id="hbar-${hi}" style="width:0%"></div></div>
    </td></tr>`;
  });

  html += `</tbody></table>`;
  document.getElementById("tableWrap").innerHTML = html;

  document.querySelectorAll(".cb-cell").forEach(el => {
    el.addEventListener("click", () => {
      const d = +el.dataset.d, h = +el.dataset.h;
      const k = key(curYear, curMonth, d, h);
      data[k] = !data[k];
      el.classList.toggle("done", !!data[k]);
      save();
      updateAll();
    });
  });
}

function updateAll() {
  const days = daysInMonth(curYear, curMonth);
  const fd = firstDow(curYear, curMonth);
  let totalDone = 0, totalPossible = days * HABITS.length;
  const dayTotals = new Array(days).fill(0);

  HABITS.forEach((_, hi) => {
    let cnt = 0;
    for (let d = 1; d <= days; d++) {
      if (data[key(curYear, curMonth, d, hi)]) { cnt++; totalDone++; dayTotals[d - 1]++; }
    }
    const pct = Math.round(cnt / days * 100);
    const cv = document.getElementById(`cntv-${hi}`);
    const hb = document.getElementById(`hbar-${hi}`);
    if (cv) cv.textContent = cnt;
    if (hb) hb.style.width = pct + "%";
  });

  const monthRate = totalPossible ? Math.round(totalDone / totalPossible * 100) : 0;
  document.getElementById("monthFill").style.width = monthRate + "%";
  document.getElementById("monthPctLabel").textContent = monthRate + "%";

  const isThisMonth = curMonth === todayM && curYear === todayY;
  let todayCnt = 0;
  if (isThisMonth) HABITS.forEach((_, hi) => { if (data[key(curYear, curMonth, todayD, hi)]) todayCnt++; });
  const dayRate = Math.round(todayCnt / HABITS.length * 100);
  document.getElementById("xpFill").style.width = (isThisMonth ? dayRate : 0) + "%";
  document.getElementById("xpPct").textContent = (isThisMonth ? dayRate : 0) + "%";
  document.getElementById("statToday").textContent = isThisMonth ? todayCnt : "-";
  document.getElementById("statTotal").textContent = totalDone;
  document.getElementById("statRate").textContent = monthRate + "%";

  let best = 0, cur2 = 0;
  for (let d = 1; d <= days; d++) {
    const any = HABITS.some((_, hi) => data[key(curYear, curMonth, d, hi)]);
    if (any) { cur2++; best = Math.max(best, cur2); } else cur2 = 0;
  }
  document.getElementById("statStreak").textContent = best;

  const rank = getRank(monthRate);
  document.getElementById("rankVal").textContent = rank;

  if (rank !== lastRank && monthRate > 0) {
    const rankIdx = RANKS.indexOf(rank);
    const lastIdx = RANKS.indexOf(lastRank);
    if (rankIdx > lastIdx) showLevelUp(rank);
  }
  lastRank = rank;

  updateBars(days);
  updateDayChart(days, dayTotals, fd);
  updateHeatmap(days, dayTotals, fd);
}

function updateBars(days) {
  let html = "";
  HABITS.forEach((h, hi) => {
    let cnt = 0;
    for (let d = 1; d <= days; d++) if (data[key(curYear, curMonth, d, hi)]) cnt++;
    const pct = Math.round(cnt / days * 100);
    html += `<div class="bar-row">
      <div class="bar-name">${h.name}</div>
      <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
      <div class="bar-val">${cnt}d</div>
    </div>`;
  });
  document.getElementById("habitBars").innerHTML = html;
}

function updateDayChart(days, dayTotals, fd) {
  const labels = Array.from({ length: days }, (_, i) => i + 1);
  const pcts = dayTotals.map(v => Math.round(v / HABITS.length * 100));

  if (dayChart) { dayChart.destroy(); dayChart = null; }
  const ctx = document.getElementById("dayChart").getContext("2d");
  dayChart = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [{
        label: "Power Level",
        data: pcts,
        borderColor: "#4da6ff",
        backgroundColor: "rgba(77,166,255,0.08)",
        fill: true,
        tension: 0.4,
        pointRadius: 2,
        pointBackgroundColor: "#4da6ff",
        borderWidth: 1.5,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: {
          min: 0, max: 100,
          ticks: { callback: v => v + "%", font: { size: 9, family: "Share Tech Mono" }, color: "#5a7aaa" },
          grid: { color: "rgba(77,166,255,0.07)" },
          border: { color: "rgba(77,166,255,0.2)" }
        },
        x: {
          ticks: { font: { size: 8, family: "Share Tech Mono" }, color: "#5a7aaa", autoSkip: true, maxTicksLimit: 10 },
          grid: { display: false },
          border: { color: "rgba(77,166,255,0.2)" }
        }
      }
    }
  });
}

function updateHeatmap(days, dayTotals, fd) {
  let html = "";
  for (let i = 0; i < fd; i++) html += `<div class="h-cell" style="background:transparent;border:none"></div>`;
  for (let d = 1; d <= days; d++) {
    const pct = dayTotals[d - 1] / HABITS.length;
    const isToday = d === todayD && curMonth === todayM && curYear === todayY;
    let bg;
    if (pct === 0) bg = "rgba(77,166,255,0.05)";
    else if (pct < 0.34) bg = "rgba(77,166,255,0.2)";
    else if (pct < 0.67) bg = "rgba(77,166,255,0.45)";
    else if (pct < 1) bg = "rgba(77,166,255,0.7)";
    else bg = "#4da6ff";
    const outline = isToday ? "outline:2px solid #4da6ff;outline-offset:1px;" : "";
    html += `<div class="h-cell" style="background:${bg};${outline}" title="Day ${d}: ${dayTotals[d-1]}/${HABITS.length}"></div>`;
  }
  document.getElementById("heatmap").innerHTML = html;
}

function showLevelUp(rank) {
  const el = document.getElementById("levelUp");
  document.getElementById("luRank").textContent = rank;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 3000);
}

function spawnParticles() {
  const container = document.getElementById("particles");
  for (let i = 0; i < 25; i++) {
    const p = document.createElement("div");
    p.className = "particle";
    p.style.left = Math.random() * 100 + "vw";
    p.style.animationDuration = (8 + Math.random() * 12) + "s";
    p.style.animationDelay = (Math.random() * 10) + "s";
    p.style.opacity = 0;
    const size = Math.random() > 0.8 ? 3 : 2;
    p.style.width = size + "px";
    p.style.height = size + "px";
    container.appendChild(p);
  }
}

function updateHeader() {
  document.getElementById("monthDisplay").textContent = `${MONTHS[curMonth].toUpperCase()}  ${curYear}`;
  const d = new Date();
  document.getElementById("hudDate").textContent =
    `${DOW[d.getDay()].toUpperCase()} // ${String(d.getDate()).padStart(2,"0")}.${String(d.getMonth()+1).padStart(2,"0")}.${d.getFullYear()}`;
}

function boot() {
  const fill = document.getElementById("bootFill");
  const text = document.getElementById("bootText");
  const msgs = [
    "Loading hunter data...",
    "Initializing quest system...",
    "Calibrating power level...",
    "Syncing daily objectives...",
    "System ready."
  ];
  let pct = 0, step = 0;
  const iv = setInterval(() => {
    pct += Math.random() * 18 + 5;
    if (pct > 100) pct = 100;
    fill.style.width = Math.round(pct) + "%";
    text.textContent = msgs[Math.min(step++, msgs.length - 1)];
    if (pct >= 100) {
      clearInterval(iv);
      setTimeout(() => {
        document.getElementById("boot").classList.add("fade");
        document.getElementById("app").style.display = "";
        setTimeout(() => document.getElementById("boot").style.display = "none", 900);
      }, 400);
    }
  }, 280);
}

document.getElementById("prevBtn").addEventListener("click", () => {
  curMonth--; if (curMonth < 0) { curMonth = 11; curYear--; }
  updateHeader(); buildTable(); updateAll();
});
document.getElementById("nextBtn").addEventListener("click", () => {
  curMonth++; if (curMonth > 11) { curMonth = 0; curYear++; }
  updateHeader(); buildTable(); updateAll();
});
document.getElementById("levelUp").addEventListener("click", () => {
  document.getElementById("levelUp").classList.remove("show");
});

spawnParticles();
updateHeader();
boot();
setTimeout(() => { buildTable(); updateAll(); }, 200);
