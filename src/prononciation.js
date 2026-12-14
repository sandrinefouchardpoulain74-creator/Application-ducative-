  // =====================================================================
  //  PRIORITÉ 6 — PRONONCIATION (reconnaissance vocale)
  //  L'élève voit un mot/une phrase, l'écoute (voix modèle), puis le DIT ; l'appli
  //  compare ce qu'elle entend à la cible et montre « ce que j'ai entendu ».
  //   - Reconnaissance SUR L'APPAREIL d'abord (pont Android « AndroidMicro »,
  //     SpeechRecognizer hors ligne) ; repli « nécessite Internet » clairement indiqué,
  //     ou Web Speech dans un navigateur. Jamais de français sensible, jamais Pronote, jamais le nom.
  //   - Micro : permission demandée au 1er usage ; exercice DÉSACTIVABLE (Réglages › Son).
  //   - Scores (meilleur %) dans « jeux-prononciation » : Export/Import (SAUV_MAX) + Réinitialiser.
  //   - Contenu 100 % original, tout hors ligne (hors reconnaissance si repli en ligne).
  // =====================================================================
  const PR_CLE = "jeux-prononciation";
  const PR = () => lsGet(PR_CLE, {});
  function prNote(cle, bons, total) {
    if (!total) return; const o = PR(), pct = Math.round(bons / total * 100), cur = o[cle] || { best: 0, done: 0 };
    o[cle] = { best: Math.max(cur.best || 0, pct), done: (cur.done || 0) + 1 }; lsSet(PR_CLE, o);
  }
  // [code BCP-47 pour la reconnaissance et la voix, étiquette, drapeau]
  const PR_LANGS = [["en-US", "Anglais", "🇬🇧"], ["es-ES", "Espagnol", "🇪🇸"], ["de-DE", "Allemand", "🇩🇪"], ["it-IT", "Italien", "🇮🇹"]];
  const PR_NIVS = [["facile", "Mots simples"], ["moyen", "Mots difficiles"], ["phrases", "Phrases"]];
  // Contenu original, gradué, par langue.
  const PR_LISTES = {
    "en-US": {
      facile: ["red", "blue", "dog", "cat", "house", "water", "apple", "school"],
      moyen: ["beautiful", "Wednesday", "favourite", "comfortable", "breakfast", "vegetable", "chocolate"],
      phrases: ["I would like some water", "She goes to school by bus", "The weather is nice today", "Can you help me please"]
    },
    "es-ES": {
      facile: ["rojo", "azul", "perro", "gato", "casa", "agua", "libro", "escuela"],
      moyen: ["desayuno", "biblioteca", "cumpleaños", "ciudad", "trabajar", "pequeño", "ventana"],
      phrases: ["Me gusta mucho el chocolate", "¿Dónde está la estación?", "Hoy hace buen tiempo", "Quiero un vaso de agua"]
    },
    "de-DE": {
      facile: ["rot", "blau", "Hund", "Katze", "Haus", "Wasser", "Buch", "Schule"],
      moyen: ["Frühstück", "Geburtstag", "Bibliothek", "gemütlich", "Entschuldigung", "Freundschaft"],
      phrases: ["Ich hätte gern ein Glas Wasser", "Wie geht es dir heute?", "Das Wetter ist heute schön", "Ich gehe gern zur Schule"]
    },
    "it-IT": {
      facile: ["rosso", "blu", "cane", "gatto", "casa", "acqua", "libro", "scuola"],
      moyen: ["colazione", "compleanno", "biblioteca", "simpatico", "finestra", "gentilezza"],
      phrases: ["Mi piace molto la pizza", "Dov'è la stazione?", "Oggi fa bel tempo", "Vorrei un bicchiere d'acqua"]
    }
  };

  // --- Disponibilité : matériel/moteur présent, et exercice non désactivé ---
  function prononcMateriel() {
    if (window.AndroidMicro && typeof AndroidMicro.dispo === "function") { try { return !!AndroidMicro.dispo(); } catch (e) { return false; } }
    return typeof window.SpeechRecognition !== "undefined" || typeof window.webkitSpeechRecognition !== "undefined";
  }
  function prononcDispo() { return regl().micro !== false && prononcMateriel(); }
  function prononcSurAppareil() {
    if (window.AndroidMicro && typeof AndroidMicro.surAppareil === "function") { try { return !!AndroidMicro.surAppareil(); } catch (e) { return false; } }
    return false;   // Web Speech : passe en général par le navigateur (Internet)
  }

  // --- Écoute : renvoie une fonction « annuler » ; onResult reçoit une chaîne (alternatives jointes par « | ») ---
  function prononcEcouter(langCode, onResult, onError) {
    if (window.AndroidMicro && typeof AndroidMicro.ecouter === "function") {
      const id = "m" + Date.now();
      window.__microRetour = (rid, texte, err) => { if (rid !== id) return; window.__microRetour = null; if (err) onError(err); else onResult(texte || ""); };
      try { AndroidMicro.ecouter(id, langCode); } catch (e) { onError("err"); }
      return () => { try { if (AndroidMicro.stop) AndroidMicro.stop(); } catch (e) {} };
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { onError("indispo"); return () => {}; }
    let r, fini = false;
    try { r = new SR(); } catch (e) { onError("err"); return () => {}; }
    r.lang = langCode; r.interimResults = false; r.maxAlternatives = 4;
    r.onresult = e => { fini = true; const a = []; const res = e.results[0]; for (let i = 0; i < res.length; i++) a.push(res[i].transcript); onResult(a.join(" | ")); };
    r.onerror = e => { if (!fini) onError(e.error || "err"); };
    r.onend = () => { if (!fini) onError("rien"); };
    try { r.start(); } catch (e) { onError("err"); }
    return () => { try { r.abort(); } catch (e) {} };
  }

  // --- Comparaison tolérante (accents/casse/ponctuation ignorés ; petite marge d'erreur par mot) ---
  function prDistance1(a, b) {   // vrai si distance d'édition ≤ 1
    if (a === b) return true;
    const la = a.length, lb = b.length; if (Math.abs(la - lb) > 1) return false;
    if (la === lb) { let d = 0; for (let i = 0; i < la; i++) if (a[i] !== b[i]) if (++d > 1) return false; return true; }
    const court = la < lb ? a : b, long = la < lb ? b : a;   // insertion/suppression d'un caractère
    for (let i = 0, j = 0, saut = 0; i < court.length;) { if (court[i] === long[j]) { i++; j++; } else { if (++saut > 1) return false; j++; } }
    return true;
  }
  function prMotProche(mot, ensemble) { return ensemble.some(m => prDistance1(mot, m)); }
  function prononcEval(cible, entendu) {
    const alts = String(entendu || "").split("|").map(s => norm(s).replace(/[^\p{L}\p{N}\s]/gu, " ").trim()).filter(Boolean);
    const cibleMots = norm(cible).replace(/[^\p{L}\p{N}\s]/gu, " ").trim().split(/\s+/).filter(Boolean);
    if (!alts.length || !cibleMots.length) return { ok: false, pct: 0, entendu: "", mots: cibleMots.map(() => false), cibleMots: cibleMots };
    let best = { pct: -1, entendu: alts[0], mots: [] };
    alts.forEach(a => {
      const motsA = a.split(/\s+/).filter(Boolean);
      const flags = cibleMots.map(m => prMotProche(m, motsA));
      const pct = Math.round(flags.filter(Boolean).length / cibleMots.length * 100);
      if (pct > best.pct) best = { pct: pct, entendu: a, mots: flags };
    });
    return { ok: best.pct >= 80, pct: best.pct, entendu: best.entendu, mots: best.mots, cibleMots: cibleMots };
  }

  // --- Vitesse de la voix modèle (réécoute) ---
  const PR_VIT = [["0.7", "🐢 Lente"], ["1", "Normale"]];
  let prVit = "1";
  function prBarreVitesse() { return '<div class="ec-vit" role="group" aria-label="Vitesse de la voix">' + PR_VIT.map(v => '<button type="button" class="ec-vit-b' + (v[0] === prVit ? " on" : "") + '" data-prvit="' + v[0] + '">' + v[1] + '</button>').join("") + '</div>'; }
  function prBrancherVitesse(box) { box.querySelectorAll("[data-prvit]").forEach(b => b.onclick = () => { prVit = b.dataset.prvit; box.querySelectorAll("[data-prvit]").forEach(x => x.classList.toggle("on", x === b)); }); }

  // --- Mélange simple ---
  function prMelange(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // ----- Menu : choix de la langue et du niveau -----
  function viewPrononcMenu() {
    stopSay(); st = null; T = null; nav = { view: "prononcer" }; show("cp"); enter("prononcer", viewPrononcMenu);
    cpTitle.textContent = "Prononciation"; cpSub.textContent = "Dis le mot, l'appli t'écoute";
    if (!prononcMateriel()) {
      cpBody.innerHTML = '<div class="qcard"><p>La reconnaissance vocale n\'est pas disponible sur cet appareil. Sur Android, elle fonctionne dans l\'application installée ; sur ordinateur, utilise un navigateur récent (Chrome).</p></div>';
      return;
    }
    if (regl().micro === false) {
      cpBody.innerHTML = '<div class="qcard"><p>L\'exercice de prononciation est désactivé. Tu peux le réactiver dans <b>Réglages › Son › Prononciation (micro)</b>.</p>' +
        '<button class="btn" id="prGoReg" type="button">Ouvrir les Réglages</button></div>';
      if ($("prGoReg")) $("prGoReg").onclick = () => viewReglages();
      return;
    }
    const sur = prononcSurAppareil(), scores = PR();
    cpBody.innerHTML =
      '<div class="qcard ec-rappel"><b>🎤 Comment ça marche</b><p>Appuie sur « Écouter », puis sur le micro et dis le mot. L\'appli te montre ce qu\'elle a entendu.</p>' +
      '<small>' + (sur ? "Reconnaissance sur l\'appareil (hors ligne)." : "Sur cet appareil, la reconnaissance peut nécessiter Internet. Rien de personnel n\'est enregistré.") + '</small></div>' +
      PR_LANGS.map(lg => {
        return '<section class="home-sec"><h2 class="eyebrow">' + lg[2] + ' ' + lg[1] + '</h2><div class="ec-grid">' +
          PR_NIVS.map(nv => {
            const sc = scores[lg[0] + "-" + nv[0]], n = (PR_LISTES[lg[0]] || {})[nv[0]] || [];
            if (!n.length) return "";
            return '<button class="ec-card" type="button" data-prlg="' + lg[0] + '" data-prnv="' + nv[0] + '">' +
              '<b>' + nv[1] + '</b><small>' + n.length + ' éléments</small>' + (sc ? '<span class="ec-best">Record ' + sc.best + ' %</span>' : '') + '</button>';
          }).join("") + '</div></section>';
      }).join("");
    cpBody.querySelectorAll("[data-prlg]").forEach(b => b.onclick = () => startPronc(b.dataset.prlg, b.dataset.prnv));
  }

  let prSession = null;
  function startPronc(langCode, nvId) {
    const items = prMelange(((PR_LISTES[langCode] || {})[nvId] || []));
    prSession = { lang: langCode, nv: nvId, items: items, i: 0, bons: 0 };
    showPronc();
  }
  function showPronc() {
    const s = prSession; if (!s) return viewPrononcMenu();
    stopSay(); st = null; T = null; nav = { view: "prononcer:ex" }; show("cp"); enter("prononcer:ex", showPronc);
    const lg = PR_LANGS.find(x => x[0] === s.lang) || PR_LANGS[0];
    cpTitle.textContent = lg[2] + " Prononciation";
    cpSub.textContent = "Mot " + (s.i + 1) + " / " + s.items.length;
    const cible = s.items[s.i];
    cpBody.innerHTML =
      '<div class="qcard pr-ex">' +
      '<div class="pr-cible" lang="' + s.lang.split("-")[0] + '">' + esc(cible) + '</div>' +
      prBarreVitesse() +
      '<div class="pr-actions"><button class="btn alt" id="prEcouter" type="button">🔊 Écouter</button>' +
      '<button class="btn" id="prParler" type="button">🎤 Parler</button></div>' +
      '<div class="pr-retour" id="prRetour" aria-live="polite"></div>' +
      '</div>' +
      '<div class="pr-nav"><button class="btn alt" id="prPasser" type="button">Passer</button></div>';
    prBrancherVitesse(cpBody);
    const dire = () => { try { say([[cible, s.lang]], true, null, +prVit); } catch (e) {} };
    $("prEcouter").onclick = dire;
    $("prPasser").onclick = () => prSuivant(false);
    let annuler = null;
    $("prParler").onclick = () => {
      const btn = $("prParler"), ret = $("prRetour");
      if (annuler) { annuler(); annuler = null; btn.textContent = "🎤 Parler"; btn.classList.remove("ecoute"); return; }
      btn.textContent = "⏹ J'écoute…"; btn.classList.add("ecoute"); ret.innerHTML = '<p class="muted">Parle maintenant…</p>';
      annuler = prononcEcouter(s.lang,
        texte => { annuler = null; btn.textContent = "🎤 Parler"; btn.classList.remove("ecoute"); prResultat(cible, texte); },
        err => { annuler = null; btn.textContent = "🎤 Parler"; btn.classList.remove("ecoute"); ret.innerHTML = '<p class="pr-err">' + prErreurTxt(err) + '</p>'; });
    };
    dire();   // lit le modèle dès l'arrivée
  }
  function prErreurTxt(err) {
    if (err === "perm") return "🎤 L\'accès au micro a été refusé. Tu peux l\'autoriser dans les réglages du téléphone.";
    if (err === "rien" || err === "no-speech") return "Je n\'ai rien entendu. Appuie sur le micro et réessaie.";
    if (err === "reseau" || err === "network") return "La reconnaissance a besoin d\'Internet sur cet appareil, et tu es hors ligne.";
    if (err === "indispo") return "La reconnaissance vocale n\'est pas disponible ici.";
    return "Oups, réessaie.";
  }
  function prResultat(cible, texte) {
    const r = prononcEval(cible, texte), ret = $("prRetour");
    const mots = r.cibleMots.map((m, k) => '<span class="' + (r.mots[k] ? "ec-ok" : "ec-ko") + '">' + esc(m) + '</span>').join(" ");
    ret.innerHTML =
      '<div class="pr-verdict ' + (r.ok ? "bon" : "moyen") + '">' + (r.ok ? "✅ Bravo !" : (r.pct >= 50 ? "🟡 Presque !" : "🔁 Réessaie")) + ' · ' + r.pct + ' %</div>' +
      '<div class="pr-mots">' + mots + '</div>' +
      '<div class="pr-entendu">Entendu : « ' + (esc(r.entendu) || "—") + ' »</div>' +
      '<div class="pr-apres"><button class="btn alt" id="prReessayer" type="button">🎤 Réessayer</button><button class="btn" id="prSuite" type="button">' + (prSession.i + 1 < prSession.items.length ? "Suivant ›" : "Terminer") + '</button></div>';
    prSession.compte = (prSession.compte || {}); // évite de compter deux fois le même item
    if (!prSession.compte[prSession.i]) { prSession.compte[prSession.i] = true; if (r.ok) prSession.bons++; }
    $("prReessayer").onclick = () => $("prParler").click();
    $("prSuite").onclick = () => prSuivant(true);
  }
  function prSuivant() {
    const s = prSession; if (!s) return;
    if (s.i + 1 < s.items.length) { s.i++; showPronc(); }
    else { prNote(s.lang + "-" + s.nv, s.bons, s.items.length); bilanPronc(); }
  }
  function bilanPronc() {
    const s = prSession, lg = PR_LANGS.find(x => x[0] === s.lang) || PR_LANGS[0], pct = Math.round(s.bons / s.items.length * 100);
    stopSay(); st = null; T = null; nav = { view: "prononcer:bilan" }; show("cp"); enter("prononcer:bilan", bilanPronc);
    cpTitle.textContent = "Résultat"; cpSub.textContent = lg[2] + " " + lg[1];
    cpBody.innerHTML = '<div class="qcard pr-bilan"><div class="pr-score">' + s.bons + ' / ' + s.items.length + '</div>' +
      '<div class="pr-bar"><i style="width:' + pct + '%"></i></div>' +
      '<p>' + (pct >= 80 ? "Excellente prononciation ! 🎉" : pct >= 50 ? "Bien, continue à t\'entraîner. 💪" : "Écoute le modèle et réessaie. 🔁") + '</p>' +
      '<div class="pr-actions"><button class="btn alt" id="prRefaire" type="button">Recommencer</button><button class="btn" id="prMenu" type="button">Autres langues</button></div></div>';
    $("prRefaire").onclick = () => startPronc(s.lang, s.nv);
    $("prMenu").onclick = () => viewPrononcMenu();
  }
