const COLORS = {
  forest: '#123c32',
  deep: '#0b261f',
  moss: '#4a9a70',
  mint: '#b7e1bc',
  sun: '#f0c36a',
  coral: '#e88967',
  paper: '#fffdf7',
  muted: '#a8c7b3',
  carbon: '#87d49a',
  purple: '#c6b5e8',
};

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function scheduleFrame(callback) {
  return reducedMotion.matches
    ? window.setTimeout(() => callback(performance.now()), 120)
    : requestAnimationFrame(callback);
}

function cancelFrame(handle) {
  if (reducedMotion.matches) window.clearTimeout(handle);
  else cancelAnimationFrame(handle);
}

function roundedRect(ctx, x, y, w, h, r, fill, stroke) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); }
}

function label(ctx, text, x, y, size = 15, color = COLORS.paper, weight = 600, align = 'center') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Manrope, system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

function arrow(ctx, x1, y1, x2, y2, color = COLORS.muted, width = 3, head = 9) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - head * Math.cos(angle - Math.PI / 6), y2 - head * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(x2 - head * Math.cos(angle + Math.PI / 6), y2 - head * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fill();
}

function pathArrow(ctx, points, color, width = 3, head = 9) {
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.stroke();
  const [x1, y1] = points[points.length - 2];
  const [x2, y2] = points[points.length - 1];
  const angle = Math.atan2(y2 - y1, x2 - x1);
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - head * Math.cos(angle - Math.PI / 6), y2 - head * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(x2 - head * Math.cos(angle + Math.PI / 6), y2 - head * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fill();
}

function electron(ctx, x, y, radius = 8) {
  ctx.save();
  ctx.shadowColor = COLORS.sun;
  ctx.shadowBlur = 18;
  ctx.fillStyle = COLORS.sun;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,253,247,.8)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, radius + 4, 0, Math.PI * 2);
  ctx.stroke();
}

function drawBase(ctx, mode) {
  const w = 1040, h = 400, membraneY = 192;
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#17493b');
  bg.addColorStop(1, '#0b2923');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(865, 32, 2, 865, 32, 270);
  glow.addColorStop(0, 'rgba(240,195,106,.15)');
  glow.addColorStop(1, 'rgba(240,195,106,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(580, 0, 460, 150);

  label(ctx, 'STROMA', 34, 34, 13, '#c1d7c8', 700, 'left');
  label(ctx, 'THYLAKOID LUMEN', 34, 360, 13, '#c1d7c8', 700, 'left');
  roundedRect(ctx, 50, membraneY - 19, 940, 38, 18, 'rgba(167,204,169,.18)', 'rgba(213,236,203,.23)');
  ctx.fillStyle = 'rgba(209,232,194,.17)';
  ctx.fillRect(65, membraneY - 5, 910, 10);
  label(ctx, 'THYLAKOID MEMBRANE', mode === 'chemiosmosis' ? 445 : 520, 150, 9, 'rgba(255,253,247,.58)', 700);

  if (mode === 'linear') label(ctx, 'LIGHT-DEPENDENT REACTIONS · LINEAR ELECTRON FLOW', 520, 72, 12, '#c1d7c8', 700);
  if (mode === 'cyclic') label(ctx, 'LIGHT-DEPENDENT REACTIONS · CYCLIC ELECTRON FLOW', 520, 72, 12, '#c1d7c8', 700);
  if (mode === 'chemiosmosis') label(ctx, 'CHEMIOSMOSIS · H⁺ GRADIENT TO ATP', 520, 20, 10, '#c1d7c8', 700);
}

function station(ctx, x, y, title, subtitle = '', active = false, width = 100) {
  roundedRect(ctx, x - width / 2, y - 30, width, 60, 15,
    active ? 'rgba(240,195,106,.21)' : 'rgba(255,253,247,.075)',
    active ? COLORS.sun : 'rgba(255,253,247,.28)');
  label(ctx, title, x, y - 5, 14, active ? COLORS.sun : COLORS.paper, 800);
  if (subtitle) label(ctx, subtitle, x, y + 14, 10, '#c1d7c8', 600);
}

const LIGHT_STEPS = {
  linear: [
    ['Photon absorbed', 'Light excites electrons in the PSII reaction centre, P680.'],
    ['Water is split', '2H₂O → O₂ + 4H⁺ + 4e⁻. Water replaces the electrons PSII lost.'],
    ['Electrons travel', 'Electrons pass from PSII through plastoquinone (PQ) and cytochrome b₆f.'],
    ['Protons collect', 'Electron transfer helps move H⁺ from the stroma into the thylakoid lumen.'],
    ['PSI re-excites', 'Light excites electrons again at P700 in PSI; ferredoxin receives them.'],
    ['NADPH forms', 'NADP⁺ reductase uses electrons and H⁺ to make NADPH on the stroma side.'],
  ],
  cyclic: [
    ['PSI absorbs light', 'Light excites an electron at PSI (P700).'],
    ['Ferredoxin receives it', 'The electron passes from PSI to ferredoxin.'],
    ['The route loops back', 'Electrons return through PQ, cytochrome b₆f and plastocyanin to PSI.'],
    ['Protons are pumped', 'Cytochrome b₆f transfers energy to H⁺ movement into the lumen.'],
    ['ATP only', 'Cyclic flow returns electrons to PSI; it makes no NADPH or O₂ and splits no water.'],
  ],
  chemiosmosis: [
    ['Build the gradient', 'Photolysis and electron transport raise H⁺ concentration in the lumen.'],
    ['H⁺ move down-gradient', 'Protons move from lumen to stroma through ATP synthase.'],
    ['ATP is made', 'The H⁺ flow powers ADP + Pᵢ → ATP on the stroma side of the membrane.'],
    ['Tune the gradient', 'Use the slider to change the lumen H⁺ level and watch the proton reservoir.'],
  ],
};

const LINEAR_NODES = [
  [125, 'PSII', 'P680'], [255, 'PQ', 'plastoquinone'], [390, 'Cyt b₆f', 'proton pump'],
  [525, 'PC', 'plastocyanin'], [660, 'PSI', 'P700'], [795, 'Fd', 'ferredoxin'], [925, 'FNR', 'NADP⁺ reductase'],
];

function drawLinear(ctx, state, now) {
  drawBase(ctx, 'linear');
  const y = 190;
  LINEAR_NODES.forEach(([x], i) => {
    if (i < LINEAR_NODES.length - 1) arrow(ctx, x + 51, y, LINEAR_NODES[i + 1][0] - 52, y, 'rgba(183,225,188,.65)', 3, 8);
  });
  LINEAR_NODES.forEach(([x, title, sub], i) => station(ctx, x, y, title, sub, i === [0, 1, 2, 2, 4, 6][state.step]));

  // Light excites both reaction centres; water supplies PSII's replacement electrons.
  arrow(ctx, 112, 104, 125, 151, COLORS.sun, 2.5, 8);
  arrow(ctx, 648, 104, 660, 151, COLORS.sun, 2.5, 8);
  label(ctx, 'LIGHT', 100, 91, 10, COLORS.sun, 700);
  label(ctx, 'LIGHT', 636, 91, 10, COLORS.sun, 700);
  label(ctx, 'H₂O', 63, 155, 13, COLORS.paper, 700, 'left');
  arrow(ctx, 90, 158, 111, 176, COLORS.mint, 2, 7);
  label(ctx, 'O₂ released', 68, 124, 10, COLORS.coral, 700, 'left');

  const protonCount = 13;
  for (let i = 0; i < protonCount; i++) {
    const x = 150 + (i * 61) % 770;
    const yy = 254 + ((i * 29) % 72);
    ctx.fillStyle = i % 3 === 0 ? COLORS.sun : 'rgba(240,195,106,.62)';
    ctx.beginPath(); ctx.arc(x, yy, i % 3 === 0 ? 6 : 4, 0, Math.PI * 2); ctx.fill();
  }
  arrow(ctx, 390, 225, 390, 268, COLORS.sun, 2.5, 8);
  label(ctx, 'H⁺ pumped in', 390, 290, 11, COLORS.sun, 700);
  label(ctx, 'ATP', 480, 354, 14, COLORS.mint, 800);
  label(ctx, 'NADPH', 926, 125, 13, COLORS.mint, 800);
  arrow(ctx, 925, 153, 925, 155, COLORS.mint, 2, 5);

  const segment = state.step % (LINEAR_NODES.length - 1);
  let t = state.playing && !reducedMotion.matches ? ((now / 1050) % 1) : .48;
  const x1 = LINEAR_NODES[segment][0], x2 = LINEAR_NODES[segment + 1][0];
  electron(ctx, x1 + (x2 - x1) * t, y, 7);
  label(ctx, 'WATER → PSII → ELECTRON CARRIERS → PSI → NADPH', 520, 388, 11, '#d5e5d6', 600);
}

const CYCLIC_POINTS = [[170, 192], [350, 99], [565, 99], [770, 192], [560, 294], [350, 294], [170, 192]];

function drawCyclic(ctx, state, now) {
  drawBase(ctx, 'cyclic');
  const names = [
    ['PSI', 'P700'], ['Fd', 'ferredoxin'], ['PQ', 'plastoquinone'], ['Cyt b₆f', 'proton pump'], ['PC', 'plastocyanin'],
  ];
  for (let i = 0; i < CYCLIC_POINTS.length - 1; i++) {
    const [x1, y1] = CYCLIC_POINTS[i], [x2, y2] = CYCLIC_POINTS[i + 1];
    const dx = x2 - x1, dy = y2 - y1, length = Math.hypot(dx, dy);
    arrow(ctx, x1 + dx / length * 54, y1 + dy / length * 34, x2 - dx / length * 57, y2 - dy / length * 36, 'rgba(183,225,188,.72)', 3, 9);
  }
  const stationPoints = [CYCLIC_POINTS[0], CYCLIC_POINTS[1], CYCLIC_POINTS[2], CYCLIC_POINTS[3], CYCLIC_POINTS[4]];
  stationPoints.forEach(([x, y], i) => station(ctx, x, y, names[i][0], names[i][1], i === [0, 1, 2, 3, 4][state.step]));
  arrow(ctx, 157, 114, 170, 154, COLORS.sun, 2.5, 8);
  label(ctx, 'LIGHT', 145, 100, 10, COLORS.sun, 700);
  for (let i = 0; i < 10; i++) {
    const x = 610 + (i % 5) * 56;
    const yy = 326 + Math.floor(i / 5) * 20;
    ctx.fillStyle = i % 2 ? 'rgba(240,195,106,.56)' : COLORS.sun;
    ctx.beginPath(); ctx.arc(x, yy, 4.5, 0, Math.PI * 2); ctx.fill();
  }
  arrow(ctx, 770, 224, 770, 264, COLORS.sun, 2.5, 8);
  label(ctx, 'H⁺ to lumen', 770, 286, 10, COLORS.sun, 700);
  label(ctx, 'EXTRA ATP', 525, 357, 13, COLORS.mint, 800);
  label(ctx, 'No water split · no O₂ · no NADPH', 520, 384, 11, '#f1d6c5', 600);

  const segment = state.step % (CYCLIC_POINTS.length - 1);
  const t = state.playing && !reducedMotion.matches ? ((now / 1050) % 1) : .48;
  const [x1, y1] = CYCLIC_POINTS[segment], [x2, y2] = CYCLIC_POINTS[segment + 1];
  electron(ctx, x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, 7);
}

function drawChemiosmosis(ctx, state) {
  drawBase(ctx, 'chemiosmosis');
  const intensity = state.gradient;
  const lumenCount = 3 + intensity * 3;
  for (let i = 0; i < lumenCount; i++) {
    const x = 105 + (i * 73) % 820;
    const y = 246 + ((i * 37) % 112);
    ctx.fillStyle = i % 3 === 0 ? COLORS.sun : 'rgba(240,195,106,.68)';
    ctx.beginPath(); ctx.arc(x, y, 4.5 + (i % 2), 0, Math.PI * 2); ctx.fill();
  }
  label(ctx, `LUMEN H⁺ LEVEL · ${intensity}/6`, 135, 232, 11, COLORS.sun, 700);
  label(ctx, 'LOWER H⁺', 875, 122, 11, '#c1d7c8', 700);
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = 'rgba(240,195,106,.5)'; ctx.beginPath(); ctx.arc(820 + i * 42, 150, 4, 0, Math.PI * 2); ctx.fill();
  }
  station(ctx, 520, 193, 'ATP synthase', 'H⁺ channel + enzyme', true, 150);
  // Proton path through the enzyme and into the stroma.
  arrow(ctx, 520, 310, 520, 115, COLORS.sun, 4, 12);
  electron(ctx, 520, state.playing && !reducedMotion.matches ? (270 - ((performance.now() / 7) % 150)) : 255, 7);
  label(ctx, 'ADP + Pᵢ', 520, 88, 15, COLORS.paper, 700);
  arrow(ctx, 520, 99, 520, 115, COLORS.mint, 2.5, 7);
  roundedRect(ctx, 449, 38, 142, 34, 16, 'rgba(74,154,112,.25)', 'rgba(183,225,188,.56)');
  label(ctx, `ATP ${state.atp ? `· ${state.atp}` : ''}`, 520, 55, 15, COLORS.mint, 800);
  arrow(ctx, 520, 72, 520, 80, COLORS.mint, 2, 6);
  label(ctx, 'H⁺ move down their electrochemical gradient', 520, 365, 12, '#e3eadb', 600);
  label(ctx, 'LUMEN → STROMA', 520, 386, 10, COLORS.sun, 800);
}

function drawLight(ctx, state, now) {
  if (state.mode === 'linear') drawLinear(ctx, state, now);
  else if (state.mode === 'cyclic') drawCyclic(ctx, state, now);
  else drawChemiosmosis(ctx, state);
}

function initLightModule(root) {
  const canvas = root.querySelector('canvas');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  const state = { mode: 'linear', step: 0, playing: false, gradient: 4, atp: 0, lastTick: performance.now() };
  const feedback = root.querySelector('[data-sim-feedback]');
  const stepStatus = root.querySelector('[data-sim-step-status]');
  const playButton = root.querySelector('[data-sim-action="toggle"]');
  const gradientControl = root.querySelector('[data-gradient-control]');
  const slider = root.querySelector('[data-gradient-slider]');
  const output = root.querySelector('[data-gradient-output]');
  let raf = 0;

  function render(now = performance.now()) {
    ctx.clearRect(0, 0, 1040, 400);
    drawLight(ctx, state, now);
    const stages = LIGHT_STEPS[state.mode];
    const active = state.step % stages.length;
    root.dataset.mode = state.mode;
    canvas.setAttribute('aria-label', {
      linear: 'Non-cyclic electron flow: water is split at PSII; electrons travel through carriers to PSI and reduce NADP⁺ to NADPH. Proton pumping builds a gradient used to make ATP.',
      cyclic: 'Cyclic electron flow: PSI electrons pass through ferredoxin, plastoquinone, cytochrome b₆f and plastocyanin back to PSI, building a proton gradient for extra ATP without making NADPH or oxygen.',
      chemiosmosis: 'Chemiosmosis: H⁺ move from the thylakoid lumen through ATP synthase to the stroma, driving ATP formation.',
    }[state.mode]);
    root.querySelector('.sim-canvas-scroll')?.setAttribute('aria-labelledby', `light-sim-tab-${state.mode}`);
    root.querySelectorAll('[data-sim-mode]').forEach(btn => {
      const selected = btn.dataset.simMode === state.mode;
      btn.classList.toggle('is-active', selected);
      btn.setAttribute('aria-selected', String(selected));
      btn.tabIndex = selected ? 0 : -1;
    });
    feedback.textContent = stages[active][1];
    stepStatus.textContent = `${stages[active][0]} · ${active + 1} of ${stages.length}`;
    if (gradientControl) gradientControl.hidden = state.mode !== 'chemiosmosis';
    if (slider && output) { slider.value = String(state.gradient); output.value = `${state.gradient} / 6`; output.textContent = `${state.gradient} / 6`; }
    playButton.textContent = state.playing ? 'Pause' : 'Play';
    playButton.setAttribute('aria-pressed', String(state.playing));
  }

  function animate(now) {
    if (!state.playing) return;
    if (now - state.lastTick > 1750) {
      const stages = LIGHT_STEPS[state.mode];
      state.step = (state.step + 1) % stages.length;
      if (state.mode === 'chemiosmosis') state.atp += 1;
      state.lastTick = now;
    }
    render(now);
    raf = scheduleFrame(animate);
  }

  function stop() {
    state.playing = false;
    cancelFrame(raf);
    render();
  }

  root.querySelectorAll('[data-sim-mode]').forEach(btn => btn.addEventListener('click', () => {
    stop();
    state.mode = btn.dataset.simMode;
    state.step = 0;
    state.atp = 0;
    state.lastTick = performance.now();
    render();
    if (state.mode === 'chemiosmosis') {
      const viewport = root.querySelector('.sim-canvas-scroll');
      if (viewport && viewport.scrollWidth > viewport.clientWidth) {
        viewport.scrollLeft = Math.max(0, Math.min(520 - viewport.clientWidth / 2, viewport.scrollWidth - viewport.clientWidth));
      }
    }
  }));
  root.querySelector('[data-sim-action="toggle"]')?.addEventListener('click', () => {
    state.playing = !state.playing;
    state.lastTick = performance.now();
    if (state.playing) raf = scheduleFrame(animate);
    else cancelFrame(raf);
    render();
  });
  root.querySelector('[data-sim-action="step"]')?.addEventListener('click', () => {
    if (state.playing) stop();
    const stages = LIGHT_STEPS[state.mode];
    state.step = (state.step + 1) % stages.length;
    if (state.mode === 'chemiosmosis') state.atp += 1;
    render();
  });
  root.querySelector('[data-sim-action="reset"]')?.addEventListener('click', () => {
    stop(); state.step = 0; state.atp = 0; state.lastTick = performance.now(); render();
  });
  slider?.addEventListener('input', () => { state.gradient = Number(slider.value); render(); });
  root.querySelectorAll('[data-sim-mode]').forEach(btn => btn.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const tabs = [...root.querySelectorAll('[data-sim-mode]')];
    const index = tabs.indexOf(btn);
    const next = tabs[(index + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    next.focus(); next.click();
  }));
  render();
}

const CYCLE_STEPS = [
  ['Ready for carbon', 'Choose a batch, then step through fixation, reduction, TP output and RuBP regeneration.'],
  ['Fix CO₂', 'Rubisco joins each CO₂ to RuBP. Each unstable six-carbon intermediate splits into two GP molecules.'],
  ['Reduce GP to TP', 'ATP supplies energy and NADPH supplies reducing power. For 3 CO₂, 6 GP become 6 TP.'],
  ['Export net TP', 'One TP leaves as net output. The other five TP stay in the cycle.'],
  ['Regenerate RuBP', 'Five TP are rearranged into three RuBP, using 3 ATP. The cycle can fix more CO₂.'],
  ['Cycle ready again', 'Three RuBP are ready for another batch. Two TP per 6 CO₂ can leave to form carbohydrate.'],
];

function carbonDot(ctx, x, y, r = 9, color = COLORS.carbon) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,253,247,.55)'; ctx.lineWidth = 1.2; ctx.stroke();
  label(ctx, 'C', x, y, Math.max(9, r + 1), '#123c32', 800);
}

function molecule(ctx, x, y, title, count, active, sub = '') {
  roundedRect(ctx, x - 84, y - 39, 168, 78, 18,
    active ? 'rgba(135,212,154,.2)' : 'rgba(255,253,247,.07)',
    active ? COLORS.carbon : 'rgba(255,253,247,.25)');
  label(ctx, title, x, y - 18, 14, active ? COLORS.carbon : COLORS.paper, 800);
  label(ctx, count, x, y + 6, 12, '#e2eadb', 700);
  if (sub) label(ctx, sub, x, y + 25, 10, '#b4cbb8', 600);
}

function drawCalvin(ctx, state, now) {
  const w = 1040, h = 400;
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#17493b'); bg.addColorStop(1, '#0b2923');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  label(ctx, `CALVIN CYCLE · ${state.co2} CO₂ BATCH`, 520, 32, 13, '#c1d7c8', 800);
  label(ctx, 'STROMA · CARBON FIXATION DOES NOT USE LIGHT DIRECTLY', 520, 58, 10, '#b4cbb8', 600);

  const scale = state.co2 / 3;
  const counts = {
    ruBP: 3 * scale, gp: 6 * scale, tp: 6 * scale,
    net: 1 * scale, recycle: 5 * scale,
  };
  const active = [0, 1, 2, 3, 4, 4][state.step];
  const points = {
    input: [122, 145], rubisco: [350, 145], gp: [592, 145], reduce: [820, 240],
    tp: [615, 326], output: [917, 322], regen: [330, 326], ruBP: [130, 255],
  };

  // Flow arrows establish the carbon route and the regeneration loop.
  arrow(ctx, 207, 145, 263, 145, 'rgba(183,225,188,.72)', 3, 9);
  arrow(ctx, 437, 145, 505, 145, 'rgba(183,225,188,.72)', 3, 9);
  pathArrow(ctx, [[672, 166], [754, 196], [775, 220]], 'rgba(183,225,188,.72)', 3, 9);
  pathArrow(ctx, [[778, 275], [712, 300], [700, 317]], 'rgba(183,225,188,.72)', 3, 9);
  pathArrow(ctx, [[530, 326], [424, 326]], 'rgba(183,225,188,.72)', 3, 9);
  pathArrow(ctx, [[247, 304], [174, 280], [153, 239]], 'rgba(183,225,188,.72)', 3, 9);
  pathArrow(ctx, [[130, 214], [130, 187]], 'rgba(183,225,188,.72)', 3, 9);
  arrow(ctx, 701, 326, 828, 326, COLORS.sun, 3, 9);

  molecule(ctx, ...points.input, 'CO₂ IN', `${state.co2} molecules`, active === 0 || active === 1, 'carbon enters');
  molecule(ctx, ...points.rubisco, 'RuBP + RUBISCO', `${counts.ruBP} RuBP`, active === 1, 'carbon fixation');
  molecule(ctx, ...points.gp, 'GP', `${counts.gp} molecules`, active === 1 || active === 2, '3-carbon compound');
  molecule(ctx, ...points.reduce, 'REDUCTION', `${2 * state.co2} ATP · ${2 * state.co2} NADPH`, active === 2, 'energy + H');
  molecule(ctx, ...points.tp, 'TRIOSE PHOSPHATE', `${counts.tp} TP`, active === 2 || active === 3, 'TP');
  molecule(ctx, ...points.output, 'NET OUTPUT', `${counts.net} TP exits`, active === 3, 'to carbohydrates');
  molecule(ctx, ...points.regen, 'REGENERATION', `${counts.recycle} TP + ${state.co2} ATP`, active === 4, 'RuBP is rebuilt');
  molecule(ctx, ...points.ruBP, 'RuBP READY', `${counts.ruBP} molecules`, active === 4 || active === 5, 'CO₂ acceptor');

  // A small carbon token advances along the currently illuminated reaction.
  const tokenRoutes = [
    [[145, 145], [250, 145]], [[270, 145], [490, 145]], [[550, 160], [790, 230]],
    [[665, 326], [810, 326]], [[410, 326], [165, 257]], [[160, 257], [140, 160]],
  ];
  const [a, b] = tokenRoutes[state.step];
  const t = state.playing && !reducedMotion.matches ? (now / 1500) % 1 : .5;
  carbonDot(ctx, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 8, COLORS.sun);
  label(ctx, `${state.co2} CO₂ → ${counts.gp} GP → ${counts.tp} TP → ${counts.net} net TP`, 520, 384, 12, '#e1e9db', 700);
}

function initCalvinModule(root) {
  const canvas = root.querySelector('canvas');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  const state = { step: 0, co2: 3, playing: false, lastTick: performance.now() };
  const feedback = root.querySelector('[data-sim-feedback]');
  const stepStatus = root.querySelector('[data-sim-step-status]');
  const playButton = root.querySelector('[data-sim-action="toggle"]');
  const slider = root.querySelector('[data-co2-slider]');
  const output = root.querySelector('[data-co2-output]');
  let raf = 0;

  function render(now = performance.now()) {
    ctx.clearRect(0, 0, 1040, 400);
    drawCalvin(ctx, state, now);
    feedback.textContent = CYCLE_STEPS[state.step][1];
    stepStatus.textContent = `${CYCLE_STEPS[state.step][0]} · ${state.step + 1} of ${CYCLE_STEPS.length}`;
    playButton.textContent = state.playing ? 'Pause' : 'Play sequence';
    playButton.setAttribute('aria-pressed', String(state.playing));
    if (slider && output) {
      slider.value = String(state.co2);
      output.value = `${state.co2} CO₂`;
      output.textContent = `${state.co2} CO₂`;
    }
    const scale = state.co2 / 3;
    const metrics = {
      'metric-fixed': state.step > 0 ? `${state.co2} CO₂` : '—',
      'metric-gp': state.step > 0 ? `${6 * scale} GP` : '—',
      'metric-tp': state.step > 1 ? `${6 * scale} TP` : '—',
      'metric-net': state.step > 2 ? `${scale} TP` : '—',
      'metric-rubp': state.step > 3 ? `${3 * scale} RuBP` : '—',
    };
    for (const [key, value] of Object.entries(metrics)) {
      const el = root.querySelector(`[data-${key}]`);
      if (el) el.textContent = value;
    }
  }

  function animate(now) {
    if (!state.playing) return;
    if (now - state.lastTick > 1850) {
      state.step = Math.min(state.step + 1, CYCLE_STEPS.length - 1);
      if (state.step === CYCLE_STEPS.length - 1) state.playing = false;
      state.lastTick = now;
    }
    render(now);
    if (state.playing) raf = scheduleFrame(animate);
  }
  function stop() { state.playing = false; cancelFrame(raf); render(); }

  root.querySelector('[data-sim-action="toggle"]')?.addEventListener('click', () => {
    if (state.step === CYCLE_STEPS.length - 1) state.step = 0;
    state.playing = !state.playing;
    state.lastTick = performance.now();
    if (state.playing) raf = scheduleFrame(animate);
    else cancelFrame(raf);
    render();
  });
  root.querySelector('[data-sim-action="step"]')?.addEventListener('click', () => {
    if (state.playing) stop();
    state.step = (state.step + 1) % CYCLE_STEPS.length;
    render();
  });
  root.querySelector('[data-sim-action="reset"]')?.addEventListener('click', () => {
    stop(); state.step = 0; state.lastTick = performance.now(); render();
  });
  slider?.addEventListener('input', () => { state.co2 = Number(slider.value); render(); });
  render();
}

const LIGHT_MARKUP = `
  <section class="simulation-module light-simulation" data-simulation="light-reactions" aria-labelledby="light-sim-title">
    <div class="simulation-topline"><p class="section-kicker">CANVAS LAB · INTERACTIVE</p><span class="simulation-stamp">C1.3.12</span></div>
    <h4 id="light-sim-title">Follow the electrons. Feel the gradient.</h4>
    <p class="simulation-intro">Switch between the three routes, then step through what each one makes.</p>
    <div class="sim-tabs" role="tablist" aria-label="Choose a light-reaction simulation">
      <button id="light-sim-tab-linear" class="sim-tab is-active" type="button" role="tab" aria-selected="true" aria-controls="light-sim-canvas-panel" data-sim-mode="linear">01 · Non-cyclic</button>
      <button id="light-sim-tab-cyclic" class="sim-tab" type="button" role="tab" aria-selected="false" aria-controls="light-sim-canvas-panel" data-sim-mode="cyclic">02 · Cyclic</button>
      <button id="light-sim-tab-chemiosmosis" class="sim-tab" type="button" role="tab" aria-selected="false" aria-controls="light-sim-canvas-panel" data-sim-mode="chemiosmosis">03 · Chemiosmosis</button>
    </div>
    <div id="light-sim-canvas-panel" class="sim-canvas-scroll" role="tabpanel" aria-labelledby="light-sim-tab-linear" tabindex="0" aria-label="Scrollable light-reaction diagram">
      <canvas id="light-sim-canvas" class="sim-canvas" width="1040" height="400" role="img" aria-label="Animated linear electron flow from water through PSII and PSI to NADPH, with proton pumping across the thylakoid membrane.">
        Light-reaction diagram: non-cyclic flow moves electrons from water through PSII and PSI to NADP⁺; cyclic flow returns PSI electrons; chemiosmosis moves H⁺ through ATP synthase.
      </canvas>
    </div>
    <p class="sim-canvas-hint">The diagram is wider than this frame. Swipe or scroll sideways to follow the complete pathway.</p>
    <div class="sim-legend" aria-hidden="true"><span><i class="legend-electron"></i> electrons</span><span><i class="legend-proton"></i> H⁺ gradient</span><span><i class="legend-light"></i> light energy</span></div>
    <div class="sim-readout"><span class="sim-step-status" data-sim-step-status aria-live="polite"></span><p class="sim-feedback" data-sim-feedback aria-live="polite"></p></div>
    <div class="sim-control-row">
      <div class="sim-buttons">
        <button class="sim-button sim-button-primary" type="button" data-sim-action="toggle" aria-pressed="false">Play</button>
        <button class="sim-button" type="button" data-sim-action="step">Step</button>
        <button class="sim-button sim-button-quiet" type="button" data-sim-action="reset">Reset</button>
      </div>
      <label class="sim-range" data-gradient-control hidden><span>Lumen H⁺ level</span><input type="range" min="1" max="6" value="4" step="1" data-gradient-slider><output data-gradient-output>4 / 6</output></label>
    </div>
    <p class="sim-note">Gold dots are electrons or protons, as labeled. The diagram is a learning model and is not to scale.</p>
  </section>`;

const CALVIN_MARKUP = `
  <section class="simulation-module calvin-simulation" data-simulation="calvin-cycle" aria-labelledby="calvin-sim-title">
    <div class="simulation-topline"><p class="section-kicker">CANVAS LAB · CARBON TRACKER</p><span class="simulation-stamp">C1.3.15–17</span></div>
    <h4 id="calvin-sim-title">Run a Calvin-cycle batch</h4>
    <p class="simulation-intro">Choose 3 or 6 CO₂, then play or step through fixation, reduction, TP output and RuBP regeneration.</p>
    <div class="sim-canvas-scroll" tabindex="0" aria-label="Scrollable Calvin-cycle diagram">
      <canvas id="calvin-sim-canvas" class="sim-canvas" width="1040" height="400" role="img" aria-label="Animated Calvin cycle tracing carbon from carbon dioxide and RuBP to GP, TP, net carbohydrate, and regenerated RuBP.">
        Calvin cycle: Rubisco fixes CO₂ to RuBP, forming GP; ATP and NADPH reduce GP to TP; some TP exits and the rest regenerates RuBP using ATP.
      </canvas>
    </div>
    <p class="sim-canvas-hint">Swipe or scroll sideways to follow each carbon step around the cycle.</p>
    <div class="sim-metrics" aria-label="Calvin-cycle molecule counts">
      <span><small>CO₂ fixed</small><b data-metric-fixed>—</b></span>
      <span><small>GP formed</small><b data-metric-gp>—</b></span>
      <span><small>TP formed</small><b data-metric-tp>—</b></span>
      <span><small>Net TP out</small><b data-metric-net>—</b></span>
      <span><small>RuBP back</small><b data-metric-rubp>—</b></span>
    </div>
    <div class="sim-readout"><span class="sim-step-status" data-sim-step-status aria-live="polite"></span><p class="sim-feedback" data-sim-feedback aria-live="polite"></p></div>
    <div class="sim-control-row">
      <div class="sim-buttons">
        <button class="sim-button sim-button-primary" type="button" data-sim-action="toggle" aria-pressed="false">Play sequence</button>
        <button class="sim-button" type="button" data-sim-action="step">Step</button>
        <button class="sim-button sim-button-quiet" type="button" data-sim-action="reset">Reset</button>
      </div>
      <label class="sim-range"><span>Batch size</span><input type="range" min="3" max="6" value="3" step="3" data-co2-slider><output data-co2-output>3 CO₂</output></label>
    </div>
    <p class="sim-note">Per 3 CO₂: 6 GP → 6 TP; 1 TP is net output, 5 TP regenerate 3 RuBP using 3 ATP. Counts double for 6 CO₂.</p>
  </section>`;

function addSimulationAfterPoint(code, markup) {
  const point = [...document.querySelectorAll('.syllabus-point')].find(el => el.querySelector('.syllabus-code')?.textContent.trim() === code);
  if (!point || point.querySelector('[data-simulation]')) return;
  point.querySelector(':scope > p')?.insertAdjacentHTML('afterend', markup);
}

export function initPhotosynthesisSimulations() {
  addSimulationAfterPoint('C1.3.12', LIGHT_MARKUP);
  addSimulationAfterPoint('C1.3.17', CALVIN_MARKUP);
  document.querySelectorAll('[data-simulation="light-reactions"]').forEach(initLightModule);
  document.querySelectorAll('[data-simulation="calvin-cycle"]').forEach(initCalvinModule);
}
