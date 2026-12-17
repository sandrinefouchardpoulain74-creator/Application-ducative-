/*
 * Worker Cloudflare — comptes + synchronisation chiffrée de bout en bout (pseudo + mot de passe) et défis entre amis.
 *
 * LE SERVEUR NE PEUT JAMAIS LIRE LA PROGRESSION. Le mot de passe ne lui parvient jamais. Sur l'appareil, le mot de
 * passe + un sel dérivent (PBKDF2) DEUX secrets séparés : une clé de chiffrement (reste sur l'appareil) et une clé
 * d'authentification (seule son empreinte est envoyée). Le serveur ne garde que : l'identifiant = SHA-256(pseudo),
 * un sel, l'empreinte d'auth, et le blob CHIFFRÉ. Aucun email, aucun nom, aucune donnée scolaire ou Pronote.
 *
 * Stockage : un seul namespace KV lié sous le nom « SYNC » (celui déjà créé). Pas de base supplémentaire.
 *   a:<id>  -> { salt, authHash, maj, ver }      (compte ; ver = version de session, ++ à chaque changement de mot de passe)
 *   d:<id>  -> blob chiffré (progression)
 *   s:<token> -> { id, ver }                     (session, 30 jours ; révoquée si ver ne correspond plus au compte)
 *   r:<id>  -> nombre de tentatives de login     (anti-force-brute, 15 min ; blocage à 5 échecs)
 *   f:<codeAmi>  -> { pseudo, xp, maj }          (défis / classement, point 14 ; lecture publique)
 *   fw:<codeAmi> -> empreinte SHA-256 de la clé d'écriture (capability) du propriétaire du code ami ; SANS elle,
 *                   impossible d'écrire ou d'effacer l'enregistrement d'un autre joueur (en-tête « x-wk »).
 */
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,PUT,POST,DELETE,OPTIONS", "Access-Control-Allow-Headers": "Content-Type, x-wk", "Access-Control-Max-Age": "86400" };
const json = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: Object.assign({ "Content-Type": "application/json" }, CORS) });
const texte = (b, s) => new Response(b, { status: s || 200, headers: Object.assign({ "Content-Type": "text/plain" }, CORS) });
const estId = s => /^[0-9a-f]{64}$/.test(s || "");
const estTok = s => /^[0-9a-f]{64}$/.test(s || "");
const estAmi = s => /^[0-9a-f]{12}$/.test(s || "");
const court = s => typeof s === "string" && s.length <= 200;
const BLOB_MAX = 512 * 1024;
const jeton = () => Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, "0")).join("");

async function corps(request) { try { return await request.json(); } catch (e) { return {}; } }
async function sha256hex(txt) { const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(txt))); return Array.from(new Uint8Array(h), b => b.toString(16).padStart(2, "0")).join(""); }
// Comparaison en temps constant (évite les attaques temporelles sur l'empreinte d'auth).
function eqConst(a, b) { if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }
// Rend l'id du compte si le jeton est valide ET si sa version correspond encore au compte (révocation au changement de mot de passe / suppression).
async function idDuJeton(kv, token) {
  if (!estTok(token)) return null;
  const s = await kv.get("s:" + token); if (s === null) return null;
  let sess; try { sess = JSON.parse(s); } catch (e) { return null; }
  if (!sess || !estId(sess.id)) return null;
  const a = await kv.get("a:" + sess.id); if (a === null) return null;
  let compte; try { compte = JSON.parse(a); } catch (e) { return null; }
  if ((compte.ver || 1) !== (sess.ver || 1)) { await kv.delete("s:" + token); return null; }
  return sess.id;
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    const kv = env.SYNC; if (!kv) return json({ erreur: "KV « SYNC » non lié" }, 500);
    const url = new URL(request.url), parts = url.pathname.split("/").filter(Boolean);
    try {
      // ---------- Comptes (pseudo + chiffrement de bout en bout) ----------
      if (parts[0] === "c") {
        const b = await corps(request), route = parts[1];
        if (route === "register") {
          if (!estId(b.id) || !court(b.salt) || !court(b.authHash) || typeof b.blob !== "string" || b.blob.length > BLOB_MAX) return json({ erreur: "requête invalide" }, 400);
          if (await kv.get("a:" + b.id) !== null) return json({ erreur: "pseudo-pris" }, 409);
          await kv.put("a:" + b.id, JSON.stringify({ salt: b.salt, authHash: b.authHash, maj: Date.now(), ver: 1 }));
          await kv.put("d:" + b.id, b.blob);
          const t = jeton(); await kv.put("s:" + t, JSON.stringify({ id: b.id, ver: 1 }), { expirationTtl: 30 * 86400 });
          return json({ ok: true, token: t });
        }
        if (route === "salt") {
          if (!estId(b.id)) return json({ erreur: "requête invalide" }, 400);
          const a = await kv.get("a:" + b.id); if (a === null) return json({ erreur: "compte-inconnu" }, 422);
          return json({ salt: JSON.parse(a).salt });
        }
        if (route === "login") {
          if (!estId(b.id) || !court(b.authHash)) return json({ erreur: "requête invalide" }, 400);
          const rk = "r:" + b.id, n = parseInt(await kv.get(rk) || "0", 10);
          if (n >= 5) return json({ erreur: "trop-de-tentatives" }, 429);
          const a = await kv.get("a:" + b.id); if (a === null) return json({ erreur: "compte-inconnu" }, 422);
          const compte = JSON.parse(a);
          if (!eqConst(compte.authHash, b.authHash)) { await kv.put(rk, String(n + 1), { expirationTtl: 900 }); return json({ erreur: "mot-de-passe-incorrect" }, 401); }
          await kv.delete(rk);
          const ver = compte.ver || 1, t = jeton(); await kv.put("s:" + t, JSON.stringify({ id: b.id, ver }), { expirationTtl: 30 * 86400 });
          return json({ ok: true, token: t, blob: await kv.get("d:" + b.id) || "" });
        }
        if (route === "pull") {
          const id = await idDuJeton(kv, b.token); if (!id || id !== b.id) return json({ erreur: "session-expiree" }, 401);
          return json({ blob: await kv.get("d:" + id) || "" });
        }
        if (route === "push") {
          const id = await idDuJeton(kv, b.token); if (!id || id !== b.id) return json({ erreur: "session-expiree" }, 401);
          if (typeof b.blob !== "string" || b.blob.length > BLOB_MAX) return json({ erreur: "requête invalide" }, 400);
          await kv.put("d:" + id, b.blob); return json({ ok: true });
        }
        if (route === "password") {
          const id = await idDuJeton(kv, b.token); if (!id || id !== b.id) return json({ erreur: "session-expiree" }, 401);
          if (!court(b.salt) || !court(b.authHash) || typeof b.blob !== "string" || b.blob.length > BLOB_MAX) return json({ erreur: "requête invalide" }, 400);
          const a = await kv.get("a:" + id); if (a === null) return json({ erreur: "compte-inconnu" }, 422);
          const ver = ((JSON.parse(a).ver || 1) + 1);   // nouvelle version : toutes les anciennes sessions (autres appareils) deviennent invalides
          await kv.put("a:" + id, JSON.stringify({ salt: b.salt, authHash: b.authHash, maj: Date.now(), ver }));
          await kv.put("d:" + id, b.blob);
          const t = jeton(); await kv.put("s:" + t, JSON.stringify({ id, ver }), { expirationTtl: 30 * 86400 });   // jeton rafraîchi pour cet appareil
          await kv.delete("s:" + b.token);
          return json({ ok: true, token: t });
        }
        if (route === "logout") {
          if (!estTok(b.token)) return json({ erreur: "requête invalide" }, 400);
          await kv.delete("s:" + b.token); return json({ ok: true });
        }
        if (route === "delete") {
          const id = await idDuJeton(kv, b.token); if (!id || id !== b.id) return json({ erreur: "session-expiree" }, 401);
          await kv.delete("a:" + id); await kv.delete("d:" + id); await kv.delete("s:" + b.token); return json({ ok: true });
        }
        return texte("", 404);
      }
      // ---------- Défis / amis (point 14) : pseudo + score seulement ----------
      if (parts[0] === "f" && estAmi(parts[1])) {
        const code = parts[1], id = "f:" + code, idw = "fw:" + code;
        // Lecture : PUBLIQUE (pseudo + score, aucune donnée sensible) — c'est ainsi qu'un ami voit mon classement.
        if (request.method === "GET") { const v = await kv.get(id); return v === null ? texte("{}", 404) : texte(v); }
        // Écriture / suppression : AUTHENTIFIÉES par la clé d'écriture (capability) du propriétaire du code.
        // Le serveur n'en garde que l'empreinte ; sans la clé, impossible d'écrire ou d'effacer le profil d'autrui.
        const wk = request.headers.get("x-wk") || "";
        if (!/^[0-9a-f]{16,64}$/.test(wk)) return json({ erreur: "cle-requise" }, 401);
        const emp = await sha256hex(wk), cur = await kv.get(idw);
        if (cur !== null && !eqConst(cur, emp)) return json({ erreur: "code-pris" }, 403);
        if (request.method === "PUT") {
          let rec; try { rec = JSON.parse(await request.text()); } catch (e) { rec = null; }
          if (!rec || typeof rec !== "object") return json({ erreur: "requête invalide" }, 400);
          // On NE STOCKE QUE des champs connus, nettoyés : jamais de HTML ni de clé inattendue n'atteint un lecteur.
          const pseudo = String(rec.pseudo == null ? "" : rec.pseudo).replace(/[\u0000-\u001f]/g, " ").slice(0, 24);
          const xp = Math.min(1e9, Math.max(0, Math.floor(Number(rec.xp)) || 0));
          await kv.put(idw, emp, { expirationTtl: 400 * 86400 });
          await kv.put(id, JSON.stringify({ pseudo, xp, maj: Date.now() }), { expirationTtl: 400 * 86400 });
          return json({ ok: true });
        }
        if (request.method === "DELETE") { await kv.delete(id); await kv.delete(idw); return json({ ok: true }); }
      }
      return texte("", 404);
    } catch (e) { return json({ erreur: String(e) }, 500); }
  }
};
