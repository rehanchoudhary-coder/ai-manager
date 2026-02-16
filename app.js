/* ═══════════════════════════════════════════════════════
   NEXUS AI — Digital Twin Dashboard  •  app.js
   ═══════════════════════════════════════════════════════ */

(function () {
  "use strict";

  /* ── DOM refs ──────────────────────────────────────── */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  const sidebar = $("#sidebar");
  const hamburger = $("#hamburger");
  const navItems = $$(".nav-item");
  const panels = $$(".panel");
  const headerClock = $("#headerClock");

  /* ── Helpers ───────────────────────────────────────── */
  const rand = (min, max) => Math.random() * (max - min) + min;
  const randInt = (min, max) => Math.floor(rand(min, max + 1));
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  function fmt(n, d = 1) {
    return Number(n).toFixed(d);
  }

  /* ── Clock ─────────────────────────────────────────── */
  function tickClock() {
    const now = new Date();
    headerClock.textContent = now.toLocaleTimeString("en-US", {
      hour12: false,
    });
  }
  tickClock();
  setInterval(tickClock, 1000);

  /* ════════════════  NAVIGATION  ════════════════════ */
  function switchPanel(id) {
    panels.forEach((p) => p.classList.toggle("active", p.id === "panel-" + id));
    navItems.forEach((n) =>
      n.classList.toggle("active", n.dataset.panel === id),
    );
    sidebar.classList.remove("open");
  }
  navItems.forEach((n) =>
    n.addEventListener("click", (e) => {
      e.preventDefault();
      switchPanel(n.dataset.panel);
    }),
  );
  hamburger?.addEventListener("click", () => sidebar.classList.toggle("open"));

  /* ════════════════  DASHBOARD — METRICS  ════════════ */
  const CIRC = 2 * Math.PI * 52; // ring circumference

  const metrics = {
    temp: {
      el: $("#ringTemp"),
      valEl: $("#tempValue"),
      value: 42,
      min: 35,
      max: 75,
      unit: "°C",
    },
    eff: {
      el: $("#ringEff"),
      valEl: $("#effValue"),
      value: 87,
      min: 60,
      max: 99,
      unit: "%",
    },
    load: {
      el: $("#ringLoad"),
      valEl: $("#loadValue"),
      value: 63,
      min: 20,
      max: 95,
      unit: "%",
    },
  };

  function setRing(metric) {
    const pct = (metric.value - metric.min) / (metric.max - metric.min);
    metric.el.style.strokeDashoffset = CIRC * (1 - clamp(pct, 0, 1));
    metric.valEl.textContent = Math.round(metric.value) + metric.unit;

    // Colour coding
    const card = metric.el.closest(".metric-card");
    const statusEl = card?.querySelector(".metric-status");
    if (!statusEl) return;
    if (pct > 0.85) {
      statusEl.textContent = "Critical";
      statusEl.className = "metric-status danger";
      metric.el.style.stroke = "var(--red)";
    } else if (pct > 0.65) {
      statusEl.textContent = "Warning";
      statusEl.className = "metric-status warning";
      metric.el.style.stroke = "var(--yellow)";
    } else {
      statusEl.textContent =
        metric === metrics.eff
          ? "Optimal"
          : metric === metrics.temp
            ? "Normal"
            : "Stable";
      statusEl.className = "metric-status good";
      metric.el.style.stroke = "var(--neon)";
    }
  }

  Object.values(metrics).forEach(setRing);

  // AI Confidence
  const confBar = $("#confidenceBar");
  const confScore = $("#confidenceScore");
  let confidence = 94.2;

  function setConfidence(val) {
    confidence = clamp(val, 0, 100);
    confBar.style.width = confidence + "%";
    confScore.textContent = fmt(confidence) + "%";
    const statusEl = confBar
      .closest(".ai-confidence-card")
      ?.querySelector(".metric-status");
    if (statusEl) {
      if (confidence >= 85) {
        statusEl.textContent = "High Confidence";
        statusEl.className = "metric-status good";
      } else if (confidence >= 60) {
        statusEl.textContent = "Moderate";
        statusEl.className = "metric-status warning";
      } else {
        statusEl.textContent = "Low Confidence";
        statusEl.className = "metric-status danger";
      }
    }
  }

  // Robot status cycling
  const robotCard = $("#robotStatusCard");
  const robotText = $("#robotStatusText");
  const statusGlow = robotCard?.querySelector(".status-glow");
  const statusIcon = robotCard?.querySelector(".status-icon");
  const statuses = [
    { label: "ACTIVE", cls: "status-active", color: "var(--green)" },
    { label: "IDLE", cls: "status-idle", color: "var(--yellow)" },
    { label: "WARNING", cls: "status-warning", color: "var(--red)" },
  ];
  let statusIdx = 0;

  function cycleStatus() {
    const st = statuses[statusIdx % statuses.length];
    robotCard.className = "glass-card status-card " + st.cls;
    robotText.textContent = st.label;
    if (statusIcon) statusIcon.style.color = st.color;
  }

  // Dashboard live ticker
  const uptimeEl = $("#uptimeValue");
  const tasksEl = $("#tasksValue");
  const anomalyEl = $("#anomalyValue");
  let taskCount = 1247;

  function tickDashboard() {
    // Wobble metrics
    metrics.temp.value = clamp(
      metrics.temp.value + rand(-1.5, 1.5),
      metrics.temp.min,
      metrics.temp.max,
    );
    metrics.eff.value = clamp(
      metrics.eff.value + rand(-1, 1),
      metrics.eff.min,
      metrics.eff.max,
    );
    metrics.load.value = clamp(
      metrics.load.value + rand(-2, 2),
      metrics.load.min,
      metrics.load.max,
    );
    Object.values(metrics).forEach(setRing);

    setConfidence(confidence + rand(-0.6, 0.5));

    // Stats
    if (Math.random() > 0.5) taskCount += randInt(1, 5);
    tasksEl.textContent = taskCount.toLocaleString();
    uptimeEl.textContent =
      fmt(
        clamp(parseFloat(uptimeEl.textContent) + rand(-0.05, 0.05), 97, 100),
      ) + "%";
    anomalyEl.textContent = clamp(randInt(0, 5), 0, 99);

    // Occasional status flip
    if (Math.random() > 0.92) {
      statusIdx++;
      cycleStatus();
    }
  }
  setInterval(tickDashboard, 2000);

  /* ════════════════  DIGITAL TWIN  ═══════════════════ */
  const paramEls = {
    jointA: $("#paramJointA"),
    jointB: $("#paramJointB"),
    rpm: $("#paramRPM"),
    torque: $("#paramTorque"),
    battery: $("#paramBattery"),
    signal: $("#paramSignal"),
  };

  function tickTwin() {
    paramEls.jointA.textContent = fmt(rand(30, 60)) + "°";
    paramEls.jointB.textContent = fmt(rand(5, 25)) + "°";
    paramEls.rpm.textContent = randInt(1200, 1600);
    paramEls.torque.textContent = fmt(rand(5, 12)) + " Nm";
    paramEls.battery.textContent = randInt(60, 100) + "%";
    paramEls.signal.textContent = "-" + randInt(30, 60) + " dBm";

    // Torque status indicator
    const torqueVal = parseFloat(paramEls.torque.textContent);
    const torqueRow = paramEls.torque.closest("tr");
    const torqueDot = torqueRow?.querySelector(".dot");
    if (torqueDot) {
      torqueDot.className =
        torqueVal > 10 ? "dot red" : torqueVal > 8 ? "dot yellow" : "dot green";
    }
  }
  setInterval(tickTwin, 1800);

  // Sensor pulse randomisation (subtle timing offset)
  $$(".sensor-pulse").forEach((p, i) => {
    p.style.animationDelay = i * 0.4 + "s";
  });

  /* ════════════════  PREDICTION CHART  ══════════════ */
  const predCanvas = $("#predChart");
  const predCtx = predCanvas?.getContext("2d");

  const CHART_POINTS = 50;
  let predicted = Array.from(
    { length: CHART_POINTS },
    (_, i) => 50 + 30 * Math.sin(i * 0.15),
  );
  let actual = predicted.map((v) => v + rand(-8, 8));

  function drawPredChart() {
    if (!predCtx) return;
    const W = (predCanvas.width =
      predCanvas.clientWidth * (window.devicePixelRatio || 1));
    const H = (predCanvas.height =
      predCanvas.clientHeight * (window.devicePixelRatio || 1));
    predCtx.clearRect(0, 0, W, H);

    const padX = 10,
      padY = 20;
    const chartW = W - padX * 2;
    const chartH = H - padY * 2;

    // Grid
    predCtx.strokeStyle = "rgba(0,212,255,.07)";
    predCtx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const y = padY + (chartH / 5) * i;
      predCtx.beginPath();
      predCtx.moveTo(padX, y);
      predCtx.lineTo(W - padX, y);
      predCtx.stroke();
    }

    function drawLine(data, color, glow) {
      predCtx.save();
      predCtx.strokeStyle = color;
      predCtx.lineWidth = 2.5 * (window.devicePixelRatio || 1);
      predCtx.shadowColor = glow;
      predCtx.shadowBlur = 10;
      predCtx.beginPath();
      const minVal = 10,
        maxVal = 110;
      data.forEach((v, i) => {
        const x = padX + (chartW / (CHART_POINTS - 1)) * i;
        const y = padY + chartH - ((v - minVal) / (maxVal - minVal)) * chartH;
        i === 0 ? predCtx.moveTo(x, y) : predCtx.lineTo(x, y);
      });
      predCtx.stroke();
      predCtx.restore();
    }

    drawLine(predicted, "#00D4FF", "rgba(0,212,255,.5)");
    drawLine(actual, "#FF6B6B", "rgba(255,107,107,.4)");
  }

  function tickPrediction() {
    predicted.shift();
    predicted.push(50 + 30 * Math.sin(Date.now() / 2000));
    actual.shift();
    actual.push(predicted[predicted.length - 1] + rand(-10, 10));
    drawPredChart();

    // Risk level
    const deviation =
      actual.reduce((s, v, i) => s + Math.abs(v - predicted[i]), 0) /
      actual.length;
    const riskPct = clamp(deviation / 15, 0, 1);
    $("#riskBar").style.width = 100 - riskPct * 100 + "%";
    const riskLabel = $("#riskLabel");
    if (riskPct > 0.6) {
      riskLabel.textContent = "HIGH";
      riskLabel.style.color = "var(--red)";
    } else if (riskPct > 0.3) {
      riskLabel.textContent = "MEDIUM";
      riskLabel.style.color = "var(--yellow)";
    } else {
      riskLabel.textContent = "LOW";
      riskLabel.style.color = "var(--green)";
    }
  }
  drawPredChart();
  setInterval(tickPrediction, 1200);
  window.addEventListener("resize", drawPredChart);

  // Rotate insights periodically
  const insightPool = [
    {
      icon: "💡",
      text: "Motor efficiency trending upward — predicted peak at 14:30.",
    },
    {
      icon: "⚠️",
      text: "Joint B nearing torque threshold — schedule maintenance check.",
    },
    {
      icon: "✅",
      text: "Battery drain 12% below forecast — in optimal range.",
    },
    { icon: "🔍", text: "Thermal pattern matches normal operating profile." },
    { icon: "📈", text: "Cycle time improved 4.2% after last optimization." },
    {
      icon: "🔧",
      text: "Recommend recalibrating LIDAR sensor within 48 hours.",
    },
    { icon: "⚡", text: "Power consumption anomaly detected in arm actuator." },
    {
      icon: "🧠",
      text: "AI model confidence improved after latest data ingestion.",
    },
    {
      icon: "📊",
      text: "Predicted wear pattern suggests 200+ hours remaining.",
    },
    { icon: "🌡️", text: "Thermal variance within ±2°C — no action required." },
  ];
  const insightList = $("#insightList");
  function rotateInsights() {
    if (!insightList) return;
    const picks = [];
    const pool = [...insightPool];
    for (let i = 0; i < 3; i++) {
      const idx = randInt(0, pool.length - 1);
      picks.push(pool.splice(idx, 1)[0]);
    }
    insightList.innerHTML = picks
      .map(
        (p) => `<li><span class="insight-icon">${p.icon}</span> ${p.text}</li>`,
      )
      .join("");
  }
  setInterval(rotateInsights, 8000);

  /* ════════════════  OPTIMIZATION  ══════════════════ */
  const GAUGE_ARC = Math.PI * 80; // stroke-dasharray of gauge

  const sliders = {
    speed: { el: $("#sliderSpeed"), valEl: $("#sliderSpeedVal"), value: 70 },
    torque: { el: $("#sliderTorque"), valEl: $("#sliderTorqueVal"), value: 55 },
    cool: { el: $("#sliderCool"), valEl: $("#sliderCoolVal"), value: 80 },
    ai: { el: $("#sliderAI"), valEl: $("#sliderAIVal"), value: 60 },
  };

  function updateOptimization() {
    // Simple formula for demo
    const { speed, torque, cool, ai } = sliders;
    const eff =
      (speed.value * 0.25 +
        torque.value * 0.15 +
        cool.value * 0.3 +
        ai.value * 0.3) /
      100;
    const gain = eff * 22; // max ~22%
    const offset = GAUGE_ARC * (1 - clamp(eff, 0, 1));
    $("#gaugeFill").style.strokeDashoffset = offset;
    $("#gaugeValue").textContent = "+" + fmt(gain) + "%";
    $("#omPower").textContent = fmt(gain * 0.7) + " kW";
    $("#omCycle").textContent = "-" + fmt(gain * 0.04, 2) + "s";
    $("#omWear").textContent = Math.round(gain * 1.1) + "%";
  }

  Object.values(sliders).forEach((s) => {
    s.el.addEventListener("input", () => {
      s.value = parseInt(s.el.value);
      s.valEl.textContent = s.value + "%";
      updateOptimization();
      $("#optStatus").textContent = "Parameters updated — ready to run.";
    });
  });
  updateOptimization(); // initial

  $("#btnRunOpt")?.addEventListener("click", () => {
    const btn = $("#btnRunOpt");
    btn.disabled = true;
    btn.textContent = "Running…";
    $("#optStatus").textContent = "⏳ Optimization engine running…";
    $("#optStatus").style.color = "var(--neon)";

    setTimeout(() => {
      // Bump sliders slightly for visual feedback
      Object.values(sliders).forEach((s) => {
        s.value = clamp(s.value + randInt(2, 8), 0, 100);
        s.el.value = s.value;
        s.valEl.textContent = s.value + "%";
      });
      updateOptimization();
      btn.disabled = false;
      btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg> Run Optimization`;
      $("#optStatus").textContent =
        "✅ Optimization complete — parameters updated.";
      $("#optStatus").style.color = "var(--green)";
      addSystemLog("info", "Optimization run completed successfully.");
    }, 2200);
  });

  /* ════════════════  SIMULATION  ════════════════════ */
  let simRunning = false;
  let simTimer = null;
  let simProgress = 0;
  const simLog = $("#simLog");
  const simBadge = $("#simBadge");
  const simBar = $("#simProgress");
  const simText = $("#simProgressText");

  const simMessages = {
    normal: [
      "Initializing normal operations scenario…",
      "Loading robot configuration profile…",
      "Activating motor controllers…",
      "All sensors online — data streaming.",
      "Running joint calibration sequence…",
      "Calibration complete — within tolerance.",
      "Executing standard patrol routine…",
      "Obstacle detected — rerouting path.",
      "Path optimized — resuming patrol.",
      "Telemetry nominal — cycle complete.",
    ],
    stress: [
      "Starting stress test protocol…",
      "Ramping motor RPM to maximum…",
      "Temperature rising — monitoring…",
      "⚠ Thermal warning at 72°C.",
      "Activating emergency cooling…",
      "Cooling engaged — temperature stabilizing.",
      "Peak load test: 98% capacity.",
      "Joint stress test: within limits.",
      "Endurance cycle 15/50 — continuing…",
      "Stress test phase complete.",
    ],
    failure: [
      "Simulating actuator failure on Arm B…",
      "❌ Actuator B offline.",
      "Engaging fail-safe protocol…",
      "Redistributing load to Arm A…",
      "Emergency stop triggered.",
      "Diagnostic scan running…",
      "Root cause: motor driver fault.",
      "Applying hot-swap procedure…",
      "Actuator B restored — testing…",
      "✅ Recovery complete — all systems nominal.",
    ],
    optimize: [
      "Loading optimization scenario…",
      "Analyzing current performance baseline…",
      "AI model evaluating 2,400 parameter combinations…",
      "Candidate solutions ranked — top 5 selected.",
      "Applying parameter set #1…",
      "Efficiency +8.3% measured.",
      "Applying parameter set #2…",
      "Efficiency +12.1% measured.",
      "Best configuration identified.",
      "✅ Optimization complete — gain: +12.1%.",
    ],
    emergency: [
      "🚨 Emergency protocol activated!",
      "All non-critical systems shutting down…",
      "Securing robotic arm position…",
      "Power switching to backup UPS…",
      "Communication link re-established.",
      "Running system integrity check…",
      "Integrity check: 4/4 subsystems OK.",
      "Clearing emergency state…",
      "Re-enabling normal operations…",
      "✅ System fully restored.",
    ],
  };

  function addSimLog(type, msg) {
    const line = document.createElement("div");
    line.className = "log-line " + type;
    const ts = new Date().toLocaleTimeString("en-US", { hour12: false });
    line.textContent = `[${ts}] ${msg}`;
    simLog.appendChild(line);
    simLog.scrollTop = simLog.scrollHeight;
  }

  let simMsgIdx = 0;
  function simTick() {
    const scenario = $("#scenarioSelect").value;
    const msgs = simMessages[scenario] || simMessages.normal;
    if (simMsgIdx < msgs.length) {
      const msg = msgs[simMsgIdx];
      const type =
        msg.includes("❌") || msg.includes("🚨")
          ? "error"
          : msg.includes("⚠")
            ? "warn"
            : msg.includes("✅")
              ? "success"
              : "info";
      addSimLog(type, msg);
      addSystemLog(type === "success" ? "info" : type, `[SIM] ${msg}`);
      simMsgIdx++;
    }
    simProgress = clamp(simProgress + rand(3, 12), 0, 100);
    simBar.style.width = Math.round(simProgress) + "%";
    simText.textContent = Math.round(simProgress) + "%";

    if (simProgress >= 100 || simMsgIdx >= msgs.length) {
      simProgress = 100;
      simBar.style.width = "100%";
      simText.textContent = "100%";
      stopSim(true);
    }
  }

  function startSim() {
    simRunning = true;
    simMsgIdx = 0;
    simProgress = 0;
    simBar.style.width = "0%";
    simText.textContent = "0%";
    simBadge.innerHTML = '<span class="pulse-dot"></span> RUNNING';
    $("#btnSimStart").disabled = true;
    $("#btnSimPause").disabled = false;
    $("#btnSimReset").disabled = false;

    addSimLog(
      "info",
      "Simulation started — scenario: " + $("#scenarioSelect").value,
    );
    simTimer = setInterval(simTick, 1400);
  }

  function pauseSim() {
    simRunning = false;
    clearInterval(simTimer);
    simBadge.innerHTML = '<span class="pulse-dot"></span> PAUSED';
    $("#btnSimStart").disabled = false;
    $("#btnSimPause").disabled = true;
    addSimLog("warn", "Simulation paused.");
  }

  function resumeSim() {
    simRunning = true;
    simBadge.innerHTML = '<span class="pulse-dot"></span> RUNNING';
    $("#btnSimStart").disabled = true;
    $("#btnSimPause").disabled = false;
    addSimLog("info", "Simulation resumed.");
    simTimer = setInterval(simTick, 1400);
  }

  function stopSim(completed) {
    clearInterval(simTimer);
    simRunning = false;
    simBadge.innerHTML =
      '<span class="pulse-dot"></span> ' + (completed ? "COMPLETE" : "STANDBY");
    $("#btnSimStart").disabled = false;
    $("#btnSimPause").disabled = true;
    $("#btnSimReset").disabled = !completed;
    if (completed) addSimLog("success", "Simulation completed successfully.");
  }

  function resetSim() {
    clearInterval(simTimer);
    simRunning = false;
    simMsgIdx = 0;
    simProgress = 0;
    simBar.style.width = "0%";
    simText.textContent = "0%";
    simBadge.innerHTML = '<span class="pulse-dot"></span> STANDBY';
    simLog.innerHTML =
      '<div class="log-line info">[SYSTEM] Simulation engine ready.</div>';
    $("#btnSimStart").disabled = false;
    $("#btnSimPause").disabled = true;
    $("#btnSimReset").disabled = true;
  }

  $("#btnSimStart")?.addEventListener("click", () => {
    if (!simRunning && simProgress > 0 && simProgress < 100) resumeSim();
    else startSim();
  });
  $("#btnSimPause")?.addEventListener("click", pauseSim);
  $("#btnSimReset")?.addEventListener("click", resetSim);

  /* ════════════════  SYSTEM LOGS  ════════════════════ */
  const systemLog = $("#systemLog");
  const logTypes = ["info", "warn", "error"];
  const logMessages = {
    info: [
      "Heartbeat received from Digital Twin.",
      "Telemetry data synced.",
      "Sensor array calibration verified.",
      "AI model checkpoint saved.",
      "Network latency: 12ms — optimal.",
      "Database backup completed.",
      "Watchdog timer reset.",
    ],
    warn: [
      "Memory usage at 78% — monitor closely.",
      "Sensor #3 intermittent signal loss.",
      "CPU temperature approaching threshold.",
      "Delayed response from motor controller.",
      "Certificate expiring in 7 days.",
    ],
    error: [
      "Failed to reach external API endpoint.",
      "Redundancy check mismatch in block #42.",
      "Timeout on sensor handshake.",
    ],
  };

  function addSystemLog(type, msg) {
    if (!systemLog) return;
    const line = document.createElement("div");
    line.className = "log-line " + type;
    const ts = new Date().toLocaleTimeString("en-US", { hour12: false });
    line.textContent = `[${ts}] [${type.toUpperCase()}] ${msg}`;
    systemLog.appendChild(line);
    systemLog.scrollTop = systemLog.scrollHeight;
    // Cap at 200 lines
    while (systemLog.children.length > 200)
      systemLog.removeChild(systemLog.firstChild);
    applyLogFilter();
  }

  // Auto-generate system logs
  setInterval(() => {
    const type =
      logTypes[Math.random() > 0.85 ? (Math.random() > 0.5 ? 2 : 1) : 0];
    const msgs = logMessages[type];
    addSystemLog(type, msgs[randInt(0, msgs.length - 1)]);
  }, 4000);

  // Log filter buttons
  let activeLogFilter = "all";
  $$(".log-filter").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$(".log-filter").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeLogFilter = btn.dataset.type;
      applyLogFilter();
    });
  });

  function applyLogFilter() {
    if (!systemLog) return;
    $$(".log-line", systemLog).forEach((line) => {
      if (activeLogFilter === "all") {
        line.style.display = "";
        return;
      }
      line.style.display = line.classList.contains(activeLogFilter)
        ? ""
        : "none";
    });
  }

  // Clear logs
  $("#btnClearLogs")?.addEventListener("click", () => {
    systemLog.innerHTML =
      '<div class="log-line info">[SYSTEM] Logs cleared.</div>';
  });
})();
