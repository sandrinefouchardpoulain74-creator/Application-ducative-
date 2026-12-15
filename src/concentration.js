  // =====================================================================
  //  LOT 9 — MUSIQUE DE CONCENTRATION (Pomodoro)
  //  Une nappe sonore douce et discrète pendant les phases de TRAVAIL du
  //  minuteur de révision (pas en pause). Entièrement synthétisée (Web Audio) :
  //  0 fichier, 0 octet ajouté à l'APK, 100 % hors ligne. Optionnelle, réglable
  //  en volume. Désactivée par défaut (REGL.musique). Rien d'autre enregistré.
  // =====================================================================
  let musCtx = null, musNodes = null;
  function musActif() { return typeof regl === "function" ? regl().musique === true : false; }
  function musVol() { const v = (typeof regl === "function" ? regl().musiqueVol : 0.6); return (typeof v === "number" ? Math.max(0, Math.min(1, v)) : 0.6) * 0.13; }
  function musEnsure() { if (musCtx) return musCtx; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; try { musCtx = new AC(); } catch (e) { return null; } return musCtx; }

  function musStart() {
    if (musNodes) { musRefresh(); return; }
    const a = musEnsure(); if (!a) return;
    try { if (a.state === "suspended") a.resume(); } catch (e) {}
    try {
      const master = a.createGain(); master.gain.value = 0.0001; master.connect(a.destination);
      const filt = a.createBiquadFilter(); filt.type = "lowpass"; filt.frequency.value = 850; filt.Q.value = 0.6; filt.connect(master);
      // Accord doux et grave (La majeur) : des sinus/triangles qui respirent lentement.
      const freqs = [164.81, 220.0, 277.18, 329.63];   // E3, A3, C#4, E4
      const oscs = freqs.map((f, i) => {
        const o = a.createOscillator(); o.type = i % 2 ? "sine" : "triangle"; o.frequency.value = f;
        const g = a.createGain(); g.gain.value = 0.10 / (i + 1); o.connect(g); g.connect(filt);
        const lfo = a.createOscillator(); lfo.frequency.value = 0.04 + 0.025 * i; const lg = a.createGain(); lg.gain.value = 2.5;
        lfo.connect(lg); lg.connect(o.detune); lfo.start(); o.start();
        return { o: o, lfo: lfo };
      });
      // Léger balancement du volume (respiration) via un LFO très lent sur le filtre.
      const swell = a.createOscillator(); swell.frequency.value = 0.07; const sg = a.createGain(); sg.gain.value = 180;
      swell.connect(sg); sg.connect(filt.frequency); swell.start();
      master.gain.setTargetAtTime(musVol(), a.currentTime, 2.5);
      musNodes = { master: master, filt: filt, oscs: oscs, swell: swell };
    } catch (e) { musNodes = null; }
  }
  function musStop() {
    if (!musNodes || !musCtx) { musNodes = null; return; }
    const a = musCtx, n = musNodes; musNodes = null;
    try { n.master.gain.setTargetAtTime(0.0001, a.currentTime, 0.6); } catch (e) {}
    setTimeout(() => { try { n.oscs.forEach(x => { x.o.stop(); x.lfo.stop(); }); n.swell.stop(); n.master.disconnect(); } catch (e) {} }, 1500);
  }
  function musRefresh() {
    if (!musActif()) { musStop(); return; }
    if (musNodes && musCtx) { try { musNodes.master.gain.setTargetAtTime(musVol(), musCtx.currentTime, 0.4); } catch (e) {} }
  }
  // Appelée par le minuteur : joue seulement si l'option est active ET qu'on doit jouer (phase travail en cours).
  function musConcentration(doitJouer) { if (doitJouer && musActif()) musStart(); else musStop(); }

  /*TEST-DEV-DEBUT*/
  if (location.hash === "#test") window.__MUS = { actif: musActif, start: musStart, stop: musStop, conc: musConcentration, on: () => !!musNodes, vol: musVol };
  /*TEST-DEV-FIN*/
