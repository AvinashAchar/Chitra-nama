(() => {
  const STEPS = [
    { id: 1, title: "Draw Your Grid", tip: "Copy the same grid lightly onto your paper. Use A/B/C across the top and 1/2/3 down the side." },
    { id: 2, title: "Outer Shape & Head Placement", tip: "Look at which grid squares hold the top of the head, chin, and shoulders. Sketch light straight lines." },
    { id: 3, title: "Eyes & Brow Line", tip: "Find the exact square intersections for the eyes and brows. Keep spacing balanced left to right." },
    { id: 4, title: "Nose, Mouth & Chin", tip: "Place the nose base and lip line relative to the grid lines before rounding any curves." },
    { id: 5, title: "Clean Pencil Outline", tip: "Connect your light guides into clean contours for hair, ears, jaw, and neck." },
    { id: 6, title: "Shading & Final Details", tip: "Erase extra grid lines, add soft shadows on the dark side, and deepen key accents." }
  ];

  const makeSvgTemplate = (bg, skin, hair, label) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">
      <rect width="600" height="800" fill="${bg}"/>
      <path d="M120 800 C130 620 220 560 300 560 C380 560 470 620 480 800Z" fill="#2f3542"/>
      <rect x="255" y="470" width="90" height="120" rx="35" fill="${skin}"/>
      <ellipse cx="185" cy="340" rx="22" ry="38" fill="${skin}"/>
      <ellipse cx="415" cy="340" rx="22" ry="38" fill="${skin}"/>
      <path d="M190 280 C190 155 410 155 410 280 C410 420 355 500 300 500 C245 500 190 420 190 280Z" fill="${skin}"/>
      <path d="M180 280 C175 130 425 130 420 280 C390 205 330 185 260 200 C220 210 195 240 180 280Z" fill="${hair}"/>
      <path d="M225 298 Q252 285 276 298" stroke="${hair}" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M324 298 Q348 285 375 298" stroke="${hair}" stroke-width="7" fill="none" stroke-linecap="round"/>
      <ellipse cx="250" cy="322" rx="16" ry="9" fill="#fff"/>
      <ellipse cx="350" cy="322" rx="16" ry="9" fill="#fff"/>
      <circle cx="250" cy="322" r="7" fill="#1e293b"/>
      <circle cx="350" cy="322" r="7" fill="#1e293b"/>
      <path d="M300 330 L292 385 Q300 394 310 385" stroke="#8d5524" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M268 428 Q300 448 332 428" stroke="#9b4b4b" stroke-width="6" fill="none" stroke-linecap="round"/>
    </svg>`;
    return { label, src: "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg) };
  };

  const TEMPLATES = [
    makeSvgTemplate("#f4ede4", "#e8c2a5", "#2d2320", "Portrait 1"),
    makeSvgTemplate("#e9eff7", "#f0cfb5", "#1f2937", "Portrait 2"),
    makeSvgTemplate("#f3eaf5", "#d9a986", "#3b2314", "Portrait 3")
  ];

  const BG_MODES = [
    { key: "bg-grid", label: "Grid" },
    { key: "bg-bright", label: "Bright" },
    { key: "bg-warm", label: "Warm" },
    { key: "bg-dark", label: "Dark" }
  ];

  const state = {
    view: "home",
    imageSrc: TEMPLATES[0].src,
    imageName: TEMPLATES[0].label,
    step: 1,
    gridSize: 4,
    showLabels: true,
    showDiagonals: false,
    gridColor: "#2563eb",
    gridAlpha: 0.65,
    circle: { on: false, x: 0, y: 0, tilt: 0 },
    cam: {
      stream: null,
      track: null,
      torch: false,
      locked: false,
      showGrid: true,
      flipH: false,
      opacity: 0.5,
      bgIdx: 0,
      tx: 0,
      ty: 0,
      scale: 1,
      rot: 0
    }
  };

  const loadedImg = new Image();
  loadedImg.onload = () => {
    renderStepCanvas();
    renderCameraOverlay();
  };
  loadedImg.src = state.imageSrc;

  // Navigation
  const switchView = (viewName) => {
    state.view = viewName;
    document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === `view-${viewName}`));
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.view === viewName));
    if (viewName === "steps") renderStepCanvas();
    if (viewName === "camera") renderCameraOverlay();
  };

  document.getElementById("openStudioBtn").addEventListener("click", () => {
    document.getElementById("splashScreen").classList.add("hidden");
    document.getElementById("appShell").classList.remove("hidden");
    renderStepCanvas();
    renderHistory();
  });

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });
  document.getElementById("homeCreateBtn").addEventListener("click", () => switchView("steps"));
  document.getElementById("homeCameraBtn").addEventListener("click", () => switchView("camera"));
  document.getElementById("traceFromStepBtn").addEventListener("click", () => switchView("camera"));

  // Templates
  const templateRow = document.getElementById("templateRow");
  const renderTemplates = () => {
    templateRow.innerHTML = "";
    TEMPLATES.forEach((tpl) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tpl-btn" + (state.imageSrc === tpl.src ? " active" : "");
      btn.innerHTML = `<img src="${tpl.src}" alt="${tpl.label}" /><span>${tpl.label}</span>`;
      btn.addEventListener("click", () => setReferenceImage(tpl.src, tpl.label));
      templateRow.appendChild(btn);
    });
  };

  const setReferenceImage = (src, name) => {
    state.imageSrc = src;
    state.imageName = name || "Uploaded Photo";
    loadedImg.src = src;
    renderTemplates();
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setReferenceImage(reader.result, file.name.replace(/\.[^.]+$/, ""));
      switchView("steps");
    };
    reader.readAsDataURL(file);
  };
  document.getElementById("homeUploadInput").addEventListener("change", handleFileUpload);
  document.getElementById("stepsUploadInput").addEventListener("change", handleFileUpload);

  // Step Pills
  const stepPillsEl = document.getElementById("stepPills");
  const camStepPillsEl = document.getElementById("camStepPills");
  const renderStepPills = () => {
    [stepPillsEl, camStepPillsEl].forEach((container) => {
      container.innerHTML = "";
      STEPS.forEach((s) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "step-pill-btn" + (state.step === s.id ? " active" : "");
        b.textContent = `S${s.id}`;
        b.addEventListener("click", () => setStep(s.id));
        container.appendChild(b);
      });
    });
  };

  const setStep = (num) => {
    state.step = Math.max(1, Math.min(STEPS.length, num));
    const info = STEPS[state.step - 1];
    document.getElementById("stepHeading").textContent = `Step ${info.id} of ${STEPS.length}`;
    document.getElementById("stepSubtitle").textContent = info.title;
    document.getElementById("stepInstruction").textContent = info.tip;
    document.getElementById("stepProgress").style.width = `${(info.id / STEPS.length) * 100}%`;
    renderStepPills();
    renderStepCanvas();
    renderCameraOverlay();
  };

  document.getElementById("prevStepBtn").addEventListener("click", () => setStep(state.step - 1));
  document.getElementById("nextStepBtn").addEventListener("click", () => setStep(state.step + 1));

  // Drawing Helpers
  const drawGrid = (ctx, w, h, size, color, alpha, labels, diagonals) => {
    if (!size || size < 2) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.2, w * 0.0028);

    const stepX = w / size;
    const stepY = h / size;
    for (let i = 1; i < size; i++) {
      ctx.beginPath();
      ctx.moveTo(i * stepX, 0);
      ctx.lineTo(i * stepX, h);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i * stepY);
      ctx.lineTo(w, i * stepY);
      ctx.stroke();
    }

    if (diagonals) {
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w, h);
      ctx.moveTo(w, 0);
      ctx.lineTo(0, h);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (labels) {
      ctx.fillStyle = color;
      ctx.font = `700 ${Math.max(12, Math.round(w * 0.028))}px system-ui,sans-serif`;
      for (let i = 0; i < size; i++) {
        const letter = String.fromCharCode(65 + i);
        ctx.fillText(letter, i * stepX + 8, 22);
        ctx.fillText(String(i + 1), 8, i * stepY + 22);
      }
    }
    ctx.restore();
  };

  const drawManualCircle = (ctx, w, h) => {
    if (!state.circle.on) return;
    ctx.save();
    ctx.translate(w * 0.5 + state.circle.x, h * 0.43 + state.circle.y);
    ctx.rotate((state.circle.tilt * Math.PI) / 180);
    const r = Math.min(w, h) * 0.25;
    ctx.strokeStyle = "#e53955";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.2);
    ctx.lineTo(0, r * 1.5);
    ctx.moveTo(-r * 1.15, 0);
    ctx.lineTo(r * 1.15, 0);
    ctx.stroke();
    ctx.restore();
  };

  const drawImageFit = (ctx, img, w, h) => {
    if (!img.naturalWidth) return;
    const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
  };

  const renderStepCanvas = () => {
    const canvas = document.getElementById("stepCanvas");
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    if (state.step === 1) ctx.filter = "grayscale(1) contrast(0.95) opacity(0.32)";
    else if (state.step === 2) ctx.filter = "grayscale(1) contrast(1.05) opacity(0.5)";
    else if (state.step === 3) ctx.filter = "grayscale(1) contrast(1.15) opacity(0.68)";
    else if (state.step === 4) ctx.filter = "grayscale(1) contrast(1.25) opacity(0.82)";
    else if (state.step === 5) ctx.filter = "grayscale(1) contrast(1.45) brightness(1.08)";
    else ctx.filter = "grayscale(1) contrast(1.25)";
    drawImageFit(ctx, loadedImg, w, h);
    ctx.restore();

    drawGrid(ctx, w, h, state.gridSize, state.gridColor, state.gridAlpha, state.showLabels, state.showDiagonals);
    drawManualCircle(ctx, w, h);
  };

  // Home Animated Preview Card
  let homeAnimStep = 1;
  const renderHomeAnim = () => {
    const c = document.getElementById("homeAnimCanvas");
    const ctx = c.getContext("2d");
    const w = c.width;
    const h = c.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.filter = homeAnimStep <= 2 ? "grayscale(1) opacity(0.35)" : homeAnimStep === 5 ? "grayscale(1) contrast(1.45)" : "grayscale(1)";
    drawImageFit(ctx, loadedImg, w, h);
    ctx.restore();
    drawGrid(ctx, w, h, 4, "#2563eb", 0.5, false, homeAnimStep === 1);
    document.getElementById("homeAnimLabel").textContent = `Step ${homeAnimStep}`;
  };
  setInterval(() => {
    homeAnimStep = homeAnimStep >= 6 ? 1 : homeAnimStep + 1;
    renderHomeAnim();
  }, 1100);

  // Grid Controls
  document.querySelectorAll("#gridSizeRow .chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.querySelectorAll("#gridSizeRow .chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      state.gridSize = Number(chip.dataset.grid);
      renderStepCanvas();
      renderCameraOverlay();
    });
  });

  document.getElementById("toggleLabelsBtn").addEventListener("click", (e) => {
    state.showLabels = !state.showLabels;
    e.currentTarget.classList.toggle("active-toggle", state.showLabels);
    renderStepCanvas();
    renderCameraOverlay();
  });

  document.getElementById("toggleDiagBtn").addEventListener("click", (e) => {
    state.showDiagonals = !state.showDiagonals;
    e.currentTarget.classList.toggle("active-toggle", state.showDiagonals);
    renderStepCanvas();
    renderCameraOverlay();
  });

  document.querySelectorAll("#gridColorRow .dot-btn").forEach((dot) => {
    dot.addEventListener("click", () => {
      document.querySelectorAll("#gridColorRow .dot-btn").forEach((d) => d.classList.remove("active"));
      dot.classList.add("active");
      state.gridColor = dot.dataset.color;
      renderStepCanvas();
      renderCameraOverlay();
    });
  });

  document.getElementById("gridAlphaSlider").addEventListener("input", (e) => {
    state.gridAlpha = Number(e.target.value);
    document.getElementById("gridAlphaVal").textContent = `${Math.round(state.gridAlpha * 100)}%`;
    renderStepCanvas();
    renderCameraOverlay();
  });

  // Manual Circle Guide
  const updateCircleButtons = () => {
    const toggle = document.getElementById("toggleCircleBtn");
    toggle.textContent = `Manual Circle Guide: ${state.circle.on ? "ON" : "OFF"}`;
    toggle.classList.toggle("active-toggle", state.circle.on);
    ["circleTiltMinus", "circleTiltPlus", "circleResetBtn"].forEach((id) => {
      document.getElementById(id).classList.toggle("hidden", !state.circle.on);
    });
  };
  document.getElementById("toggleCircleBtn").addEventListener("click", () => {
    state.circle.on = !state.circle.on;
    updateCircleButtons();
    renderStepCanvas();
  });
  document.getElementById("circleTiltMinus").addEventListener("click", () => { state.circle.tilt -= 5; renderStepCanvas(); });
  document.getElementById("circleTiltPlus").addEventListener("click", () => { state.circle.tilt += 5; renderStepCanvas(); });
  document.getElementById("circleResetBtn").addEventListener("click", () => {
    state.circle.x = 0; state.circle.y = 0; state.circle.tilt = 0; renderStepCanvas();
  });

  // Drag Manual Circle on Step Canvas
  const stepCanvas = document.getElementById("stepCanvas");
  let draggingCircle = false, lastCX = 0, lastCY = 0;
  stepCanvas.addEventListener("pointerdown", (e) => {
    if (!state.circle.on) return;
    draggingCircle = true;
    lastCX = e.clientX;
    lastCY = e.clientY;
    stepCanvas.setPointerCapture(e.pointerId);
  });
  stepCanvas.addEventListener("pointermove", (e) => {
    if (!draggingCircle) return;
    const rect = stepCanvas.getBoundingClientRect();
    state.circle.x += ((e.clientX - lastCX) * stepCanvas.width) / rect.width;
    state.circle.y += ((e.clientY - lastCY) * stepCanvas.height) / rect.height;
    lastCX = e.clientX;
    lastCY = e.clientY;
    renderStepCanvas();
  });
  stepCanvas.addEventListener("pointerup", () => { draggingCircle = false; });

  // Download PNG & History
  document.getElementById("downloadStepBtn").addEventListener("click", () => {
    const link = document.createElement("a");
    link.download = `chitra-nama-step-${state.step}.png`;
    link.href = stepCanvas.toDataURL("image/png");
    link.click();
  });

  const STORAGE_KEY = "chitra_nama_sessions_v1";
  const loadSessions = () => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); }
    catch { return []; }
  };
  const renderHistory = () => {
    const list = document.getElementById("historyList");
    const sessions = loadSessions();
    if (!sessions.length) {
      list.innerHTML = `<div class="muted">No saved sessions yet. Save any step from Grid &amp; Steps.</div>`;
      return;
    }
    list.innerHTML = "";
    sessions.forEach((item) => {
      const row = document.createElement("div");
      row.className = "hist-item";
      row.innerHTML = `
        <img src="${item.src}" alt="${item.name}" />
        <div class="hist-meta">
          <strong>${item.name}</strong>
          <small>Step ${item.step} · ${item.gridSize ? `${item.gridSize}×${item.gridSize} grid` : "No grid"}</small>
        </div>
        <button class="btn small" type="button">Open</button>
      `;
      row.querySelector("button").addEventListener("click", () => {
        setReferenceImage(item.src, item.name);
        state.gridSize = item.gridSize ?? 4;
        setStep(item.step || 1);
        switchView("steps");
      });
      list.appendChild(row);
    });
  };
  document.getElementById("saveSessionBtn").addEventListener("click", () => {
    const sessions = loadSessions();
    sessions.unshift({
      name: state.imageName,
      src: state.imageSrc,
      step: state.step,
      gridSize: state.gridSize
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions.slice(0, 8)));
    renderHistory();
    alert("Session saved locally!");
  });
  document.getElementById("clearHistoryBtn").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    renderHistory();
  });

  // Camera & Lightbox Overlay
  const renderCameraOverlay = () => {
    const c = document.getElementById("cameraOverlay");
    const ctx = c.getContext("2d");
    const w = c.width;
    const h = c.height;
    ctx.clearRect(0, 0, w, h);

    ctx.save();
    ctx.globalAlpha = state.cam.opacity;
    ctx.translate(w / 2 + state.cam.tx, h / 2 + state.cam.ty);
    ctx.rotate((state.cam.rot * Math.PI) / 180);
    ctx.scale((state.cam.flipH ? -1 : 1) * state.cam.scale, state.cam.scale);
    ctx.translate(-w / 2, -h / 2);
    if (state.step === 5) ctx.filter = "grayscale(1) contrast(1.45)";
    else if (state.step <= 2) ctx.filter = "grayscale(1)";
    drawImageFit(ctx, loadedImg, w, h);
    ctx.restore();

    if (state.cam.showGrid && state.gridSize > 0) {
      drawGrid(ctx, w, h, state.gridSize, state.gridColor, state.gridAlpha, state.showLabels, state.showDiagonals);
    }
  };

  const stopCamera = () => {
    if (state.cam.stream) {
      state.cam.stream.getTracks().forEach((t) => t.stop());
      state.cam.stream = null;
      state.cam.track = null;
      state.cam.torch = false;
      document.getElementById("cameraVideo").srcObject = null;
      document.getElementById("startCamBtn").textContent = "Start Camera";
      document.getElementById("torchBtn").textContent = "Torch: OFF";
      document.getElementById("cameraStatus").textContent = "Lightbox mode active.";
    }
  };

  document.getElementById("startCamBtn").addEventListener("click", async () => {
    if (state.cam.stream) { stopCamera(); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      document.getElementById("cameraStatus").textContent = "Camera unavailable (open over HTTPS on mobile). Using Lightbox.";
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false
      });
      state.cam.stream = stream;
      state.cam.track = stream.getVideoTracks()[0] || null;
      document.getElementById("cameraVideo").srcObject = stream;
      document.getElementById("startCamBtn").textContent = "Stop Camera";
      document.getElementById("cameraStatus").textContent = "Live camera active. Drag or pinch to align.";
    } catch {
      document.getElementById("cameraStatus").textContent = "Camera permission blocked. Using Lightbox mode.";
    }
  });

  document.getElementById("torchBtn").addEventListener("click", async (e) => {
    if (!state.cam.track) {
      document.getElementById("cameraStatus").textContent = "Start camera first to use Torch.";
      return;
    }
    try {
      const next = !state.cam.torch;
      await state.cam.track.applyConstraints({ advanced: [{ torch: next }] });
      state.cam.torch = next;
      e.currentTarget.textContent = `Torch: ${next ? "ON" : "OFF"}`;
      e.currentTarget.classList.toggle("active-toggle", next);
    } catch {
      document.getElementById("cameraStatus").textContent = "Torch not supported on this browser/device.";
    }
  });

  document.getElementById("bgModeBtn").addEventListener("click", (e) => {
    state.cam.bgIdx = (state.cam.bgIdx + 1) % BG_MODES.length;
    const mode = BG_MODES[state.cam.bgIdx];
    const bg = document.getElementById("lightboxBg");
    bg.className = `lightbox-bg ${mode.key}`;
    e.currentTarget.textContent = `BG: ${mode.label}`;
  });

  document.getElementById("lockBtn").addEventListener("click", (e) => {
    state.cam.locked = !state.cam.locked;
    e.currentTarget.textContent = `Lock: ${state.cam.locked ? "ON" : "OFF"}`;
    e.currentTarget.classList.toggle("active-toggle", state.cam.locked);
  });

  document.getElementById("camGridBtn").addEventListener("click", (e) => {
    state.cam.showGrid = !state.cam.showGrid;
    e.currentTarget.textContent = `Grid: ${state.cam.showGrid ? "ON" : "OFF"}`;
    e.currentTarget.classList.toggle("active-toggle", state.cam.showGrid);
    renderCameraOverlay();
  });

  document.getElementById("flipBtn").addEventListener("click", (e) => {
    state.cam.flipH = !state.cam.flipH;
    e.currentTarget.classList.toggle("active-toggle", state.cam.flipH);
    renderCameraOverlay();
  });

  document.getElementById("resetTransformBtn").addEventListener("click", () => {
    state.cam.tx = 0; state.cam.ty = 0; state.cam.scale = 1; state.cam.rot = 0; state.cam.flipH = false;
    document.getElementById("flipBtn").classList.remove("active-toggle");
    renderCameraOverlay();
  });

  document.getElementById("focusBtn").addEventListener("click", () => {
    document.getElementById("camControls").classList.add("hidden");
    document.getElementById("exitFocusBtn").classList.remove("hidden");
  });
  document.getElementById("exitFocusBtn").addEventListener("click", () => {
    document.getElementById("camControls").classList.remove("hidden");
    document.getElementById("exitFocusBtn").classList.add("hidden");
  });

  const opSlider = document.getElementById("camOpacitySlider");
  const setOpacity = (val) => {
    state.cam.opacity = val;
    opSlider.value = String(val);
    document.getElementById("camOpacityVal").textContent = `${Math.round(val * 100)}%`;
    renderCameraOverlay();
  };
  opSlider.addEventListener("input", (e) => setOpacity(Number(e.target.value)));
  document.querySelectorAll(".preset-op").forEach((b) => {
    b.addEventListener("click", () => setOpacity(Number(b.dataset.op)));
  });

  // Touch & Mouse Transform on Camera Overlay
  const camCanvas = document.getElementById("cameraOverlay");
  let pointers = new Map();
  let startDist = 0, startScale = 1, startAngle = 0, startRot = 0;

  camCanvas.addEventListener("pointerdown", (e) => {
    if (state.cam.locked) return;
    camCanvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      const pts = [...pointers.values()];
      startDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      startAngle = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x);
      startScale = state.cam.scale;
      startRot = state.cam.rot;
    }
  });
  camCanvas.addEventListener("pointermove", (e) => {
    if (state.cam.locked || !pointers.has(e.pointerId)) return;
    const prev = pointers.get(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) {
      const rect = camCanvas.getBoundingClientRect();
      state.cam.tx += ((e.clientX - prev.x) * camCanvas.width) / rect.width;
      state.cam.ty += ((e.clientY - prev.y) * camCanvas.height) / rect.height;
    } else if (pointers.size === 2 && startDist > 0) {
      const pts = [...pointers.values()];
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const angle = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x);
      state.cam.scale = Math.max(0.3, Math.min(4, startScale * (dist / startDist)));
      state.cam.rot = startRot + ((angle - startAngle) * 180) / Math.PI;
    }
    renderCameraOverlay();
  });
  const endPtr = (e) => pointers.delete(e.pointerId);
  camCanvas.addEventListener("pointerup", endPtr);
  camCanvas.addEventListener("pointercancel", endPtr);
  camCanvas.addEventListener("wheel", (e) => {
    if (state.cam.locked) return;
    e.preventDefault();
    state.cam.scale = Math.max(0.3, Math.min(4, state.cam.scale + (e.deltaY < 0 ? 0.08 : -0.08)));
    renderCameraOverlay();
  }, { passive: false });

  // Init
  renderTemplates();
  setStep(1);
  renderHomeAnim();
  renderHistory();
})();
