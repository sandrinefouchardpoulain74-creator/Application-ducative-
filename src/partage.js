  // =====================================================================
  //  LOT 8 — CARTE DE RÉSULTAT À PARTAGER
  //  Après un bon score, génère une image (canvas) « J'ai eu 16/20 en Maths ! »
  //  avec la mascotte, aux couleurs de l'ambiance en cours. Partage via la
  //  feuille de partage Android (navigator.share avec fichier) ou enregistrement
  //  du PNG en repli. Aucune donnée personnelle hormis le prénom choisi.
  //  N'enregistre rien (action ponctuelle) : rien à ajouter à l'Export/Reset.
  //  Désactivable en Réglages (partage).
  // =====================================================================
  function partageActif() { return typeof regl === "function" ? regl().partage !== false : true; }
  function partageBoutonHTML() { return partageActif() ? '<button class="btn alt" id="partageRes" type="button">📤 Partager mon résultat</button>' : ""; }

  // Mascotte (SVG LOT 1) transformée en image chargeable sur un canvas.
  function partMascData(state, size) {
    let s = (typeof mascotteSVG === "function") ? mascotteSVG(state || "fete", { size: size || 300 }) : "";
    s = s.replace(/^<span[^>]*>/, "").replace(/<\/span>\s*$/, "");
    s = s.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ');
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
  }
  function partLoadImg(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }
  function partRR(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  async function partGenerer(o) {
    const W = 1080, H = 1080, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const ctx = cv.getContext("2d");
    const cs = getComputedStyle(document.documentElement);
    const brand = (cs.getPropertyValue("--brand").trim()) || "#4f46e5";
    const brand6 = (cs.getPropertyValue("--brand-600").trim()) || brand;
    const accent = (cs.getPropertyValue("--accent").trim()) || "#f59e0b";
    const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
    // Fond : dégradé de la marque + quelques points décoratifs
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, brand); g.addColorStop(1, brand6);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha = 0.14; ctx.fillStyle = "#ffffff";
    const pts = [[120, 180, 26], [960, 150, 18], [920, 420, 30], [150, 820, 22], [980, 880, 24], [90, 520, 16]];
    pts.forEach(p => { ctx.beginPath(); ctx.arc(p[0], p[1], p[2], 0, 7); ctx.fill(); }); ctx.restore();
    // Panneau blanc
    partRR(ctx, 70, 70, W - 140, H - 140, 56); ctx.fillStyle = "#ffffff"; ctx.fill();
    // Mascotte (fête)
    try { const img = await partLoadImg(partMascData("fete", 340)); ctx.drawImage(img, W / 2 - 170, 118, 340, 340 * 1.12); } catch (e) {}
    ctx.textAlign = "center";
    // Note principale
    const noteTxt = String(o.note).replace(".", ",") + "/20";
    ctx.fillStyle = brand; ctx.font = "800 150px " + FONT; ctx.fillText(noteTxt, W / 2, 648);
    // Matière
    ctx.fillStyle = "#161a2e"; ctx.font = "800 58px " + FONT; ctx.fillText("en " + (o.matiere || ""), W / 2, 724);
    // Étoiles selon la note
    const et = o.note >= 18 ? 3 : o.note >= 14 ? 2 : 1;
    ctx.fillStyle = accent; ctx.font = "60px " + FONT; ctx.fillText("★★★".slice(0, et) + "☆☆☆".slice(0, 3 - et), W / 2, 806);
    // Prénom + niveau
    ctx.fillStyle = "#6b7290"; ctx.font = "500 42px " + FONT;
    ctx.fillText((o.prenom ? o.prenom + " · " : "") + "Niveau " + (o.niveau || 1), W / 2, 884);
    // Pied
    ctx.fillStyle = brand; ctx.font = "800 42px " + FONT; ctx.fillText("Application éducative", W / 2, 964);
    return await new Promise(res => cv.toBlob(b => res({ blob: b, dataURL: cv.toDataURL("image/png") }), "image/png"));
  }

  async function partEnvoyer(blob, texte) {
    const file = new File([blob], "mon-resultat.png", { type: "image/png" });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: "Mon résultat", text: texte || "" }); return "partage"; }
    } catch (e) { if (e && e.name === "AbortError") return "annule"; }
    const url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = "mon-resultat.png"; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) {} }, 5000);
    return "telecharge";
  }

  // Ouvre un aperçu avec les boutons Partager / Enregistrer.
  async function ouvrirPartage(o) {
    if (!partageActif()) return;
    let data; try { data = await partGenerer(o); } catch (e) { return; }
    const texte = "J'ai eu " + String(o.note).replace(".", ",") + "/20 en " + (o.matiere || "") + " sur Application éducative !";
    const ov = document.createElement("div"); ov.className = "part-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "Partager mon résultat");
    ov.innerHTML = '<div class="part-box"><img class="part-img" alt="Ma carte de résultat" src="' + data.dataURL + '">' +
      '<div class="part-btns"><button class="btn" id="partGo" type="button">📤 Partager</button>' +
      '<button class="btn alt" id="partSave" type="button">💾 Enregistrer l\'image</button>' +
      '<button class="link" id="partClose" type="button">Fermer</button></div></div>';
    const fermer = () => { try { document.body.removeChild(ov); } catch (e) {} };
    ov.addEventListener("click", e => { if (e.target === ov) fermer(); });
    document.body.appendChild(ov);
    ov.querySelector("#partGo").onclick = () => partEnvoyer(data.blob, texte);
    ov.querySelector("#partSave").onclick = () => partEnvoyer(data.blob, texte);
    ov.querySelector("#partClose").onclick = fermer;
  }

  /*TEST-DEV-DEBUT*/
  if (location.hash === "#test") window.__PART = { generer: partGenerer, ouvrir: ouvrirPartage, actif: partageActif };
  /*TEST-DEV-FIN*/
