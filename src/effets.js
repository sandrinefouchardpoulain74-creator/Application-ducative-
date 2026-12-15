  // =====================================================================
  //  LOT 2 — EFFETS DE VICTOIRE (confettis / étoiles) + PETITS SONS
  //  - Confettis et étoiles dessinés sur un <canvas> plein écran (léger, 0 fichier).
  //  - Sons générés à la volée avec Web Audio (bonne réponse, victoire, level-up) :
  //    aucun fichier audio embarqué → 0 octet ajouté à l'APK, 100 % hors ligne.
  //  - Réglages séparés : « Effets de victoire » (REGL.effets) et « Sons » (REGL.sfx).
  //  - Respecte « animations réduites » ET prefers-reduced-motion (aucun confetti alors).
  //  Ces réglages sont dans REGL → déjà couverts par l'Export/Import ; purement
  //  cosmétiques, ils ne touchent ni la progression ni le « Réinitialiser ».
  // =====================================================================
  const FX_COULEURS = ["#f5c026", "#38bdf8", "#fb7185", "#34d399", "#a78bfa", "#fb923c"];
  function fxAnimReduite() {
    try { return regl().animReduites === true || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; }
  }
  function fxEffetsOn() { try { return regl().effets !== false && !fxAnimReduite(); } catch (e) { return !fxAnimReduite(); } }

  let fxCv = null, fxCtx = null, fxParts = [], fxRAF = 0, fxLast = 0;
  function fxInit() {
    if (fxCv) return;
    fxCv = document.createElement("canvas"); fxCv.className = "fx-canvas"; fxCv.setAttribute("aria-hidden", "true");
    fxCv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999";
    document.body.appendChild(fxCv); fxCtx = fxCv.getContext("2d");
    const resize = () => { const d = window.devicePixelRatio || 1; fxCv.width = Math.floor(innerWidth * d); fxCv.height = Math.floor(innerHeight * d); fxCtx.setTransform(d, 0, 0, d, 0, 0); };
    resize(); window.addEventListener("resize", resize);
  }
  function fxEtoile(ctx, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = Math.PI / 5 * i - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; ctx[i ? "lineTo" : "moveTo"](rr * Math.cos(a), rr * Math.sin(a)); }
    ctx.closePath();
  }
  function confettis(intensite) {
    if (!fxEffetsOn()) return; fxInit();
    const N = Math.round(70 * (intensite || 1)), W = innerWidth;
    for (let i = 0; i < N; i++) fxParts.push({
      x: W * (0.15 + 0.7 * Math.random()), y: -20 - Math.random() * 80,
      vx: (Math.random() - 0.5) * 4.5, vy: 2 + Math.random() * 4, g: 0.1 + Math.random() * 0.08,
      s: 5 + Math.random() * 7, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.3,
      col: FX_COULEURS[i % FX_COULEURS.length], star: Math.random() < 0.38, life: 0, max: 70 + Math.random() * 45
    });
    if (!fxRAF) { fxLast = performance.now(); fxRAF = requestAnimationFrame(fxLoop); }
  }
  function fxLoop(now) {
    const dt = Math.min(2.2, (now - fxLast) / 16.67); fxLast = now;
    fxCtx.clearRect(0, 0, fxCv.width, fxCv.height);
    for (let i = fxParts.length - 1; i >= 0; i--) {
      const p = fxParts[i]; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.life += dt;
      fxCtx.globalAlpha = Math.max(0, 1 - p.life / p.max);
      fxCtx.save(); fxCtx.translate(p.x, p.y); fxCtx.rotate(p.rot); fxCtx.fillStyle = p.col;
      if (p.star) { fxEtoile(fxCtx, p.s * 0.8); fxCtx.fill(); } else fxCtx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.62);
      fxCtx.restore();
      if (p.life >= p.max || p.y > innerHeight + 50) fxParts.splice(i, 1);
    }
    fxCtx.globalAlpha = 1;
    fxRAF = fxParts.length ? requestAnimationFrame(fxLoop) : 0;
  }

  // ----- Sons courts générés (Web Audio) -----
  let fxAC = null;
  function fxAudio() {
    try { if (!fxAC) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; fxAC = new C(); } if (fxAC.state === "suspended") fxAC.resume(); } catch (e) { fxAC = null; }
    return fxAC;
  }
  function fxTon(c, freq, t0, dur, type, vol) {
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.03);
  }
  function sfxJouer(name) {
    try { if (regl().sfx === false) return; } catch (e) {}
    const c = fxAudio(); if (!c) return; const t = c.currentTime;
    if (name === "bonne") { fxTon(c, 660, t, 0.12, "triangle", 0.16); fxTon(c, 990, t + 0.08, 0.14, "triangle", 0.16); }
    else if (name === "victoire") { [523, 659, 784, 1047].forEach((f, i) => fxTon(c, f, t + i * 0.1, 0.2, "triangle", 0.15)); }
    else if (name === "niveau") { [523, 659, 784, 1047, 1319].forEach((f, i) => fxTon(c, f, t + i * 0.085, 0.22, "triangle", 0.15)); fxTon(c, 1568, t + 0.52, 0.3, "triangle", 0.12); }
    else if (name === "erreur") { fxTon(c, 300, t, 0.16, "sine", 0.10); }
  }
  // Déclenche l'effet complet (visuel + son) selon le type de victoire.
  function celebrer(type) {
    if (type === "niveau") { confettis(1.4); sfxJouer("niveau"); }
    else if (type === "sansfaute") { confettis(1.1); sfxJouer("victoire"); }
    else if (type === "record") { confettis(1.0); sfxJouer("victoire"); }
    else if (type === "serie") { confettis(0.8); sfxJouer("victoire"); }
  }

  /*TEST-DEV-DEBUT*/
  if (location.hash === "#test") window.__FX = { confettis: confettis, sfx: sfxJouer, celebrer: celebrer, parts: () => fxParts.length };
  /*TEST-DEV-FIN*/
