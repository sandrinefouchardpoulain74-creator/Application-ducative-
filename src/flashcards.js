  // =====================================================================
  //  MES FLASHCARDS (Lot B5) : cartes recto/verso créées par l'élève.
  //  - Rangées par matière, révisées en répétition espacée (Leitner, 5 boîtes).
  //  - Donnée persistante jeux-flashcards (FLASH) : liste de
  //    { id, mid, recto, verso, box, due, maj } — ajoutée à l'Export/Import
  //    et au bouton « Réinitialiser » (voir shell.js).
  //  Noms préfixés « fc » pour éviter toute collision dans l'IIFE partagée.
  // =====================================================================
  const FC_INTERV = [0, 1, 3, 7, 16];   // jours avant la prochaine révision selon la boîte (0 → 4)
  const fcLoad = () => { const a = lsGet(FLASH, []); return Array.isArray(a) ? a : []; };
  const fcSave = a => lsSet(FLASH, a);
  const fcDue = c => (c.due || 0) <= Date.now();
  const fcNewId = () => "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const fcState = { mid: "" };          // matière choisie par défaut dans le formulaire
  function fcMatOpts(sel) {
    const grp = s => PROGRAMME.matieres.filter(m => m.section === s).map(m => '<option value="' + m.id + '"' + (m.id === sel ? " selected" : "") + '>' + esc(m.nom) + '</option>').join("");
    return '<optgroup label="Matières">' + grp("matieres") + '</optgroup><optgroup label="Langues">' + grp("langues") + '</optgroup>';
  }

  function viewFlashcards() {
    st = null; T = null; nav = { view: "flashcards" }; show("cp"); enter("flashcards", viewFlashcards);
    cpTitle.textContent = "Mes flashcards"; cpSub.textContent = "Crée tes cartes et révise-les";
    const cards = fcLoad(), due = cards.filter(fcDue);
    if (!fcState.mid) { const cl = maClasse(); fcState.mid = (PROGRAMME.matieres.find(m => cl ? m.niveaux.includes(cl) : true) || PROGRAMME.matieres[0] || {}).id || ""; }
    const parMat = {};
    cards.forEach(c => (parMat[c.mid] = parMat[c.mid] || []).push(c));
    const groups = Object.keys(parMat).map(mid => ({ m: MAT(mid), list: parMat[mid] })).filter(g => g.m).sort((a, b) => a.m.nom.localeCompare(b.m.nom));

    cpBody.innerHTML =
      '<section class="home-sec first"><div class="qcard fc-rev">' +
        '<div class="fc-rev-txt"><b>' + (due.length ? "📚 " + due.length + " carte" + (due.length > 1 ? "s" : "") + " à réviser" : "✅ Rien à réviser pour l'instant") + '</b>' +
        '<small>' + cards.length + " carte" + (cards.length > 1 ? "s" : "") + " au total</small></div>" +
        '<button class="btn" id="fcGo" type="button"' + (due.length ? "" : " disabled") + '>Réviser</button></div></section>' +
      '<section class="home-sec"><h2 class="eyebrow">Nouvelle carte</h2><form class="qcard fc-form" id="fcForm" autocomplete="off">' +
        '<label class="fc-lab">Matière<select id="fcMat" class="fc-sel">' + fcMatOpts(fcState.mid) + '</select></label>' +
        '<label class="fc-lab">Recto (question)<textarea id="fcR" class="fc-in" rows="2" maxlength="300" placeholder="ex. Capitale de l\'Italie ?"></textarea></label>' +
        '<label class="fc-lab">Verso (réponse)<textarea id="fcV" class="fc-in" rows="2" maxlength="300" placeholder="ex. Rome"></textarea></label>' +
        '<button class="btn" type="submit">Ajouter la carte</button></form></section>' +
      '<section class="home-sec"><h2 class="eyebrow">Mes cartes par matière</h2>' +
        (groups.length ? groups.map(g => '<div class="qcard fc-grp"><div class="fc-grp-h">' + iconHTML(g.m, "fc-ico") + '<b>' + esc(g.m.nom) + '</b><span class="fc-cnt">' + g.list.length + '</span></div>' +
          g.list.sort((a, b) => (b.maj || 0) - (a.maj || 0)).map(c => '<div class="fc-row"><div class="fc-rv"><b>' + esc(c.recto) + '</b><small>' + esc(c.verso) + '</small></div>' +
          '<button class="fc-del" type="button" data-del="' + c.id + '" aria-label="Supprimer la carte">🗑</button></div>').join("") + '</div>').join("")
          : '<p class="lvl-empty">Tu n\'as pas encore de carte. Crée ta première ci-dessus !</p>') + '</section>';

    $("fcForm").onsubmit = e => {
      e.preventDefault();
      const r = $("fcR").value.trim(), v = $("fcV").value.trim(), mid = $("fcMat").value;
      if (!r || !v) return;
      fcState.mid = mid;
      const a = fcLoad(); a.push({ id: fcNewId(), mid: mid, recto: r, verso: v, box: 0, due: Date.now(), maj: Date.now() });
      fcSave(a); viewFlashcards();
    };
    cpBody.querySelectorAll("[data-del]").forEach(b => b.onclick = () => {
      if (b.dataset.armed) { fcSave(fcLoad().filter(c => c.id !== b.dataset.del)); viewFlashcards(); return; }
      b.dataset.armed = "1"; b.textContent = "Supprimer ?"; b.classList.add("armed");
      setTimeout(() => { if (b.isConnected) { b.textContent = "🗑"; b.classList.remove("armed"); delete b.dataset.armed; } }, 3000);
    });
    if ($("fcGo")) $("fcGo").onclick = () => fcReview();
    window.scrollTo(0, 0);
  }

  function fcReview() {
    const due = sh(fcLoad().filter(fcDue));
    if (!due.length) return viewFlashcards();
    fcStep(due, 0, { ok: 0, ko: 0 });
  }
  function fcStep(queue, i, tally) {
    if (i >= queue.length) return fcDone(tally);
    const c = queue[i], m = MAT(c.mid);
    st = null; nav = { view: "flashcards:review" }; enter("flashcards", null, true);
    cpTitle.textContent = "Révision des flashcards"; cpSub.textContent = "Carte " + (i + 1) + " sur " + queue.length;
    cpBody.innerHTML =
      '<div class="bar"><i style="width:' + (i / queue.length * 100) + '%"></i></div>' +
      '<div class="qcard fc-card">' + (m ? '<div class="tag" style="--tone:' + m.couleur + '">' + m.emoji + ' ' + esc(m.nom) + '</div>' : "") +
        '<div class="fc-face fc-front"><span class="fc-lbl">Question</span><p>' + esc(c.recto) + '</p></div>' +
        '<div class="fc-face fc-back" id="fcBack" hidden><span class="fc-lbl">Réponse</span><p>' + esc(c.verso) + '</p></div></div>' +
      '<button class="btn" id="fcShow" type="button">Voir la réponse</button>' +
      '<div class="fc-rate" id="fcRate" hidden><button class="btn fc-ko" id="fcKo" type="button">À revoir</button><button class="btn fc-ok" id="fcOk" type="button">Je savais ✓</button></div>' +
      '<button class="link" id="fcQuit" type="button">Arrêter la révision</button>';
    $("fcShow").onclick = () => { $("fcBack").hidden = false; $("fcShow").hidden = true; $("fcRate").hidden = false; };
    $("fcKo").onclick = () => fcGrade(c, false, queue, i, tally);
    $("fcOk").onclick = () => fcGrade(c, true, queue, i, tally);
    $("fcQuit").onclick = () => viewFlashcards();
    window.scrollTo(0, 0);
  }
  function fcGrade(c, good, queue, i, tally) {
    const a = fcLoad(), card = a.find(x => x.id === c.id);
    if (card) {
      card.box = good ? Math.min(FC_INTERV.length - 1, (card.box || 0) + 1) : 0;
      card.due = Date.now() + FC_INTERV[card.box] * 864e5;
      card.maj = Date.now();
      fcSave(a);
    }
    tally[good ? "ok" : "ko"]++;
    fcStep(queue, i + 1, tally);
  }
  function fcDone(tally) {
    const tot = tally.ok + tally.ko;
    enter("flashcards", null, true);
    cpTitle.textContent = "Révision terminée"; cpSub.textContent = "Bravo !";
    cpBody.innerHTML = '<div class="qcard fc-bilan"><div class="fc-big">' + tally.ok + " / " + tot + '</div><p>carte' + (tot > 1 ? "s" : "") + ' sue' + (tally.ok > 1 ? "s" : "") + ' du premier coup</p>' +
      '<p class="muted">Les cartes ratées reviendront bientôt ; les cartes réussies reviendront plus tard (révision espacée).</p>' +
      '<button class="btn" id="fcBack2" type="button">Retour à mes flashcards</button></div>';
    $("fcBack2").onclick = () => viewFlashcards();
    window.scrollTo(0, 0);
  }
