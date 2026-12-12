import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { SUPABASE_URL, SUPABASE_ANON_KEY, DATE_DEBUT, NB_JOURS } from './config.js';

const app = document.getElementById('app');
const inCamera = document.getElementById('in-camera');
const inGalerie = document.getElementById('in-galerie');

/* ---------- Dates (toujours à l'heure de Paris) ---------- */
const fmtParis = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' });
export const aujourdhui = () => fmtParis.format(new Date());
const versDate = (s) => new Date(s + 'T00:00:00Z');
const versTexte = (d) => d.toISOString().slice(0, 10);
export const ajouterJours = (s, n) => { const d = versDate(s); d.setUTCDate(d.getUTCDate() + n); return versTexte(d); };
export const ecart = (a, b) => Math.round((versDate(b) - versDate(a)) / 86400000);
const DATE_FIN = ajouterJours(DATE_DEBUT, NB_JOURS - 1);
export const numeroJour = (s) => ecart(DATE_DEBUT, s) + 1;
const tampon = (s) => `'${s.slice(2, 4)} ${s.slice(5, 7)} ${s.slice(8, 10)}`;
const fmtLong = new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' });
const dateLongue = (s) => { const t = fmtLong.format(versDate(s)); return t.charAt(0).toUpperCase() + t.slice(1); };
const fmtCourt = new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', day: 'numeric', month: 'long' });
const dateCourte = (s) => fmtCourt.format(versDate(s));
const fmtMois = new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', month: 'long' });
const nomMois = (s) => { const t = fmtMois.format(versDate(s)); return t.charAt(0).toUpperCase() + t.slice(1); };
const heure = (iso) => new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- Icônes ---------- */
const coeurMoitie = (c1, c2) => `<path d="M12 20.6 3.7 12.3a5 5 0 0 1 7.07-7.07L12 6.46z" fill="${c1}"/><path d="M12 20.6V6.46l1.23-1.23a5 5 0 0 1 7.07 7.07z" fill="${c2}"/>`;
const COEUR = 'M12 20.6 3.7 12.3a5 5 0 0 1 7.07-7.07L12 6.46l1.23-1.23a5 5 0 0 1 7.07 7.07z';
const ic = {
  soleil: (c) => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M5.6 18.4l1.1-1.1M17.3 6.7l1.1-1.1"/></svg>`,
  cal: (c) => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>`,
  coeur: (c, plein) => `<svg width="22" height="22" viewBox="0 0 24 24" fill="${plein ? c : 'none'}" stroke="${c}" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="${COEUR}"/></svg>`,
  photo: (c) => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5A1.5 1.5 0 0 1 5 7h2.2l1.6-2.2h6.4L16.8 7H19a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5z"/><circle cx="12" cy="12.8" r="3.3"/></svg>`,
  verrou: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1E1A1B" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9.5" rx="2.5"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/></svg>`,
  plus: (c) => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`,
  gauche: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1E1A1B" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>`,
  droite: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1E1A1B" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>`,
  lecture: `<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.8v14.4a.8.8 0 0 0 1.2.7l11.6-7.2a.8.8 0 0 0 0-1.4L8.2 4.1a.8.8 0 0 0-1.2.7z" fill="#fff"/></svg>`,
  telecharger: (c) => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14"/></svg>`,
  croix: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1E1A1B" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>`
};

/* ---------- État ---------- */
const S = { session: null, moi: null, autre: null, duo: [], photos: [], parJour: new Map(), autreAujourdhui: null, mois: null, cible: null, fichier: null, enDirect: true, urls: new Map() };
const configOk = !SUPABASE_URL.includes('XXXX') && !SUPABASE_ANON_KEY.startsWith('colle');
const sb = configOk ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } }) : null;

const couleur = (m) => m?.couleur || '#777';
const coeurDuo = () => coeurMoitie(couleur(S.duo[0]), couleur(S.duo[1]));
const fondDeux = () => `linear-gradient(90deg, ${couleur(S.duo[0])} 50%, ${couleur(S.duo[1])} 50%)`;

async function chargerTout() {
  const [ph, st] = await Promise.all([
    sb.from('photos').select('id,auteur,jour,chemin,legende,en_direct,cree_le').order('jour'),
    sb.rpc('qui_a_poste', { d: aujourdhui() })
  ]);
  if (ph.error) throw ph.error;
  S.photos = ph.data || [];
  S.parJour = new Map();
  for (const p of S.photos) {
    if (!S.parJour.has(p.jour)) S.parJour.set(p.jour, {});
    S.parJour.get(p.jour)[p.auteur] = p;
  }
  S.autreAujourdhui = (st.data || []).find((r) => r.auteur === S.autre?.email) || null;
}

// Qui a posté tel jour (les photos de l'autre aujourd'hui sont cachées tant que je n'ai pas posté)
function etat(jour) {
  const j = S.parJour.get(jour) || {};
  const moi = !!j[S.moi.email];
  const autre = !!j[S.autre.email] || (jour === aujourdhui() && !!S.autreAujourdhui);
  return { moi, autre, deux: moi && autre, aucun: !moi && !autre };
}
const posteur = (jour, m) => (S.parJour.get(jour) || {})[m.email] || null;

async function urlsSignees(chemins) {
  const maintenant = Date.now();
  const manquants = chemins.filter((c) => c && !(S.urls.get(c)?.exp > maintenant));
  for (let i = 0; i < manquants.length; i += 100) {
    const lot = manquants.slice(i, i + 100);
    const { data } = await sb.storage.from('photos').createSignedUrls(lot, 3600);
    (data || []).forEach((r, k) => { if (r.signedUrl) S.urls.set(lot[k], { url: r.signedUrl, exp: maintenant + 50 * 60000 }); });
  }
  return (c) => S.urls.get(c)?.url || '';
}

/* ---------- Petits morceaux d'interface ---------- */
function nav(actif) {
  const lien = (cle, href, label, icone) => actif === cle
    ? `<a class="actif" href="${href}" aria-current="page">${icone('#FFFFFF', true)}${label}</a>`
    : `<a href="${href}" aria-label="${label}">${icone('#5E5558', false)}</a>`;
  return `<nav class="nav">${lien('auj', '#/', "Aujourd'hui", ic.soleil)}${lien('cal', '#/calendrier', 'Calendrier', ic.cal)}${lien('recap', '#/recap', 'Récap', ic.coeur)}</nav>`;
}

function polaroid(m, { photo, url, cache, classe = '', vide = 'pas encore' }) {
  let dedans;
  if (photo && url) {
    dedans = `<img src="${esc(url)}" alt="Photo de ${esc(m.prenom)} du ${dateCourte(photo.jour)}">${photo.en_direct ? '' : '<span class="badge-import">importée</span>'}`;
  } else if (cache) {
    dedans = `<span class="flou" style="width:90%;height:65%;left:-17%;top:3%;background:#B9CFC0"></span><span class="flou" style="width:83%;height:60%;right:-19%;bottom:-7%;background:#E7AEB9"></span>
      <div class="verrou">${ic.verrou}<span>Poste la tienne pour voir celle de ${esc(m.prenom)}</span></div>`;
  } else if (vide) {
    dedans = `<span class="plus" style="color:${couleur(m)}">${ic.plus(couleur(m))}</span><span class="pasencore">${esc(vide)}</span>`;
  } else {
    dedans = '';
  }
  const h = photo ? heure(photo.cree_le) : (cache && S.autreAujourdhui ? heure(S.autreAujourdhui.cree_le) : '--:--');
  return `<figure class="pola ${classe}" style="background:${couleur(m)};margin:0">
    <div class="cadre">${dedans}</div>
    <figcaption class="bande"><div class="l1"><span class="nom">${esc(m.prenom)}</span><span class="heure">${h}</span></div>${photo?.legende ? `<span class="leg">${esc(photo.legende)}</span>` : ''}</figcaption>
  </figure>`;
}

function serie(jusqua) {
  let n = 0; let j = jusqua;
  if (!etat(j).deux) j = ajouterJours(j, -1);
  while (j >= DATE_DEBUT && etat(j).deux) { n++; j = ajouterJours(j, -1); }
  return n;
}

/* ---------- Écran : connexion (email + mot de passe) ---------- */
function ecranConnexion(msg = '') {
  app.className = 'connexion';
  let creation = false;
  app.innerHTML = `
    <div class="marque"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">${coeurMoitie('#1F4D3A', '#8C1C32')}</svg>365 à deux</div>
    <h1 class="h-moyen">Une photo par jour, chacun, pendant un an.</h1>
    <form id="f-co" class="pile">
      <label for="email">Ton email</label>
      <input id="email" class="champ" type="email" autocomplete="email" inputmode="email" required>
      <label for="mdp">Mot de passe</label>
      <input id="mdp" class="champ" type="password" autocomplete="current-password" minlength="6" required>
      <button class="btn" id="go" style="background:#1E1A1B">Se connecter</button>
      <button type="button" id="bascule" class="btn-lien">Première fois ? Créer mon compte</button>
    </form>
    <p class="erreur" id="msg">${esc(msg)}</p>`;
  const out = document.getElementById('msg');
  const go = document.getElementById('go');
  const bascule = document.getElementById('bascule');
  const mdp = document.getElementById('mdp');
  bascule.onclick = () => {
    creation = !creation;
    go.textContent = creation ? 'Créer mon compte' : 'Se connecter';
    bascule.textContent = creation ? "J'ai déjà un compte" : 'Première fois ? Créer mon compte';
    mdp.autocomplete = creation ? 'new-password' : 'current-password';
    out.textContent = creation ? 'Choisis un mot de passe (6 caractères minimum).' : '';
  };
  document.getElementById('f-co').onsubmit = async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value.trim().toLowerCase();
    const password = mdp.value;
    go.disabled = true; out.textContent = creation ? 'Création…' : 'Connexion…';
    if (creation) {
      const { data, error } = await sb.auth.signUp({ email, password });
      go.disabled = false;
      if (error) { out.textContent = 'Création impossible : ' + error.message; return; }
      if (data.session) { demarrer(); return; }
      out.textContent = "Compte créé. Ouvre le mail de confirmation reçu, clique sur le lien, puis reviens ici et connecte-toi.";
      bascule.click(); out.textContent = "Compte créé. Ouvre le mail de confirmation reçu, clique sur le lien, puis reviens ici et connecte-toi.";
      return;
    }
    const { error } = await sb.auth.signInWithPassword({ email, password });
    go.disabled = false;
    if (error) {
      out.textContent = /confirm/i.test(error.message) ? "Ton email n'est pas encore confirmé : clique sur le lien reçu par mail." : 'Email ou mot de passe incorrect.';
      return;
    }
    demarrer();
  };
}

/* ---------- Écran : aujourd'hui ---------- */
async function ecranAujourdhui() {
  const t = aujourdhui();
  app.className = '';
  const marque = `<div class="haut"><div class="marque"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">${coeurDuo()}</svg>365 à deux</div><div class="tampon">${tampon(t)}</div></div>`;
  if (t < DATE_DEBUT) {
    const n = ecart(t, DATE_DEBUT);
    app.innerHTML = `${marque}<div class="pile"><h1 class="h-jour">J-${n}</h1><p class="sous">Votre année commence le ${dateLongue(DATE_DEBUT).toLowerCase()}.</p></div>${nav('auj')}`;
    return;
  }
  if (t > DATE_FIN) {
    app.innerHTML = `${marque}<div class="pile"><h1 class="h-moyen">Votre année est terminée.</h1><p class="sous">Tout est dans le récap.</p></div><div class="actions"><a class="btn" href="#/recap" style="background:#1E1A1B;text-decoration:none">Voir notre année</a></div>${nav('auj')}`;
    return;
  }
  const mienne = posteur(t, S.moi);
  const sienne = posteur(t, S.autre);
  const lien = await urlsSignees([mienne?.chemin, sienne?.chemin]);
  const n = serie(t);
  const hier = ajouterJours(t, -1);
  const rattrapage = hier >= DATE_DEBUT && !posteur(hier, S.moi);
  app.className = '';
  app.innerHTML = `${marque}
    <div class="pile">
      <div class="ligne"><h1 class="h-jour">Jour ${numeroJour(t)}</h1><span class="sur">/ ${NB_JOURS}</span></div>
      <p class="sous">${n > 1 ? `${n} jours d'affilée à deux` : n === 1 ? '1 jour à deux, la série commence' : 'Une photo chacun, et la série démarre'}</p>
    </div>
    <div class="duo">
      ${polaroid(S.autre, { photo: sienne, url: lien(sienne?.chemin), cache: !mienne && !!S.autreAujourdhui, classe: 'g' })}
      ${polaroid(S.moi, { photo: mienne, url: lien(mienne?.chemin), classe: 'd' })}
    </div>
    <div class="actions">
      ${mienne
        ? `<p class="poste-ok">Ta photo du jour est postée.</p><button class="btn-lien" data-poster="${t}" data-mode="galerie">Remplacer ma photo</button>`
        : `<button class="btn" style="background:${couleur(S.moi)}" data-poster="${t}" data-mode="camera">${ic.photo('#FFFFFF')}Prendre ma photo</button>
           <button class="btn-lien" data-poster="${t}" data-mode="galerie">ou choisir dans la galerie</button>`}
      ${rattrapage ? `<button class="btn-lien" data-poster="${hier}" data-mode="galerie">Tu as oublié hier ? Rattraper le ${dateCourte(hier)}</button>` : ''}
    </div>
    ${nav('auj')}`;
}

/* ---------- Poster une photo ---------- */
function choisir(jour, mode) {
  S.cible = jour;
  S.enDirect = mode === 'camera';
  const input = mode === 'camera' ? inCamera : inGalerie;
  input.value = '';
  input.click();
}

async function compresser(file) {
  let src;
  try { src = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch {
    src = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = URL.createObjectURL(file); });
  }
  const w = src.width || src.naturalWidth; const h = src.height || src.naturalHeight;
  const k = Math.min(1, 1600 / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = Math.round(w * k); c.height = Math.round(h * k);
  c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  return await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.82));
}

async function apercu(file) {
  const feuille = document.createElement('div');
  feuille.className = 'feuille';
  feuille.innerHTML = `<div class="panneau" role="dialog" aria-modal="true" aria-label="Poster ma photo"><p class="charge">Préparation de la photo…</p></div>`;
  document.body.appendChild(feuille);
  let blob;
  try { blob = await compresser(file); } catch { feuille.remove(); alert("Cette photo n'a pas pu être lue. Essaie avec une autre."); return; }
  const url = URL.createObjectURL(blob);
  const jour = S.cible;
  feuille.querySelector('.panneau').innerHTML = `
    <div class="haut"><span class="tampon">${tampon(jour)}${jour !== aujourdhui() ? ' · rattrapage' : ''}</span><button class="fleche" id="annuler" aria-label="Annuler">${ic.croix}</button></div>
    <img class="apercu" src="${url}" alt="Aperçu de ta photo">
    <label for="leg">Une légende ? (facultatif)</label>
    <input id="leg" class="champ" maxlength="80" placeholder="Quelques mots…">
    <button class="btn" id="go" style="background:${couleur(S.moi)}">Poster</button>
    <p class="erreur" id="err"></p>`;
  feuille.querySelector('#annuler').onclick = () => { URL.revokeObjectURL(url); feuille.remove(); };
  feuille.querySelector('#go').onclick = async (e) => {
    const btn = e.currentTarget; btn.disabled = true; btn.textContent = 'Envoi…';
    try {
      await poster(jour, blob, feuille.querySelector('#leg').value.trim());
      URL.revokeObjectURL(url); feuille.remove();
      await chargerTout(); router();
    } catch (err) {
      btn.disabled = false; btn.textContent = 'Réessayer';
      feuille.querySelector('#err').textContent = "L'envoi a échoué : " + (err.message || err);
    }
  };
}

async function poster(jour, blob, legende) {
  const uid = S.session.user.id;
  const chemin = `${uid}/${jour}-${Date.now()}.jpg`;
  const ancienne = posteur(jour, S.moi);
  const up = await sb.storage.from('photos').upload(chemin, blob, { contentType: 'image/jpeg', upsert: false });
  if (up.error) throw up.error;
  if (ancienne) {
    const del = await sb.from('photos').delete().eq('id', ancienne.id);
    if (del.error) { await sb.storage.from('photos').remove([chemin]); throw del.error; }
  }
  const ins = await sb.from('photos').insert({ auteur: S.moi.email, user_id: uid, jour, chemin, legende: legende || null, en_direct: S.enDirect });
  if (ins.error) { await sb.storage.from('photos').remove([chemin]); throw ins.error; }
  if (ancienne) await sb.storage.from('photos').remove([ancienne.chemin]);
}

/* ---------- Écran : calendrier ---------- */
const moisDe = (s) => s.slice(0, 7) + '-01';
function moisSuivant(m, n) { const d = versDate(m); d.setUTCMonth(d.getUTCMonth() + n); return versTexte(d); }

function ecranCalendrier() {
  const t = aujourdhui();
  const premierMois = moisDe(DATE_DEBUT); const dernierMois = moisDe(DATE_FIN);
  if (!S.mois) S.mois = moisDe(t < DATE_DEBUT ? DATE_DEBUT : t > DATE_FIN ? DATE_FIN : t);
  const m = S.mois;
  const fin = ajouterJours(moisSuivant(m, 1), -1);
  const decalage = (versDate(m).getUTCDay() + 6) % 7;
  let deux = 0, nMoi = 0, nAutre = 0, cases = '';
  for (let i = 0; i < decalage; i++) cases += '<span class="case hors"></span>';
  for (let j = m; j <= fin; j = ajouterJours(j, 1)) {
    const num = Number(j.slice(8));
    const dansAnnee = j >= DATE_DEBUT && j <= DATE_FIN;
    const auj = j === t ? ' auj' : '';
    if (!dansAnnee || j > t) { cases += `<span class="case${auj}" style="${dansAnnee ? '' : 'opacity:.35'}"><span>${num}</span></span>`; continue; }
    const e = etat(j);
    if (e.moi) nMoi++; if (e.autre) nAutre++; if (e.deux) deux++;
    const label = `${dateCourte(j)}, ${e.deux ? 'à deux' : e.moi ? S.moi.prenom + ' seul·e' : e.autre ? S.autre.prenom + ' seul·e' : 'personne'}`;
    if (e.deux) cases += `<a class="case deux${auj}" href="#/jour/${j}" aria-label="${esc(label)}"><svg viewBox="0 0 24 24" aria-hidden="true">${coeurDuo()}</svg><span>${num}</span></a>`;
    else if (e.aucun) cases += `<span class="case rien${auj}" aria-label="${esc(label)}"><span>${num}</span></span>`;
    else cases += `<a class="case seul${auj}" href="#/jour/${j}" aria-label="${esc(label)}" style="background:${couleur(e.moi ? S.moi : S.autre)}"><span>${num}</span></a>`;
  }
  // mini-année
  let annee = '';
  for (let mm = premierMois; mm <= dernierMois; mm = moisSuivant(mm, 1)) {
    const fm = ajouterJours(moisSuivant(mm, 1), -1); let pts = '';
    for (let j = mm; j <= fm; j = ajouterJours(j, 1)) {
      let st = 'background:var(--futur)';
      if (j < DATE_DEBUT || j > DATE_FIN) st = 'visibility:hidden';
      else if (j <= t) { const e = etat(j); st = e.deux ? `background:${fondDeux()}` : e.moi ? `background:${couleur(S.moi)}` : e.autre ? `background:${couleur(S.autre)}` : 'border:1px solid var(--vide)'; }
      pts += `<i class="pt" style="${st}"></i>`;
    }
    annee += `<div class="mrow"><span class="ml">${nomMois(mm).charAt(0)}</span><div class="pts">${pts}</div></div>`;
  }
  const n = Math.max(0, Math.min(numeroJour(t), NB_JOURS));
  app.className = '';
  app.innerHTML = `
    <div class="haut">
      <div class="ligne"><h1 class="h-mois">${nomMois(m)}</h1><span class="tampon">${m.slice(0, 4)}</span></div>
      <div class="mois-nav">
        <button class="fleche" data-mois="-1" aria-label="Mois précédent" ${m <= premierMois ? 'disabled' : ''}>${ic.gauche}</button>
        <button class="fleche" data-mois="1" aria-label="Mois suivant" ${m >= dernierMois ? 'disabled' : ''}>${ic.droite}</button>
      </div>
    </div>
    <div class="stats">
      <div><b>${deux}</b><span>à deux</span></div>
      <div><b style="color:${couleur(S.duo[0])}">${S.duo[0] === S.moi ? nMoi : nAutre}</b><span>${esc(S.duo[0].prenom)}</span></div>
      <div><b style="color:${couleur(S.duo[1])}">${S.duo[1] === S.moi ? nMoi : nAutre}</b><span>${esc(S.duo[1].prenom)}</span></div>
    </div>
    <div class="pile" style="gap:8px">
      <div class="semaine"><span>L</span><span>M</span><span>M</span><span>J</span><span>V</span><span>S</span><span>D</span></div>
      <div class="grille">${cases}</div>
    </div>
    <div class="legende">
      <span><svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true">${coeurDuo()}</svg>à deux</span>
      ${S.duo.map((p) => `<span><i class="pastille" style="background:${couleur(p)}"></i>${esc(p.prenom)}</span>`).join('')}
      <span><i class="pastille" style="border:1px solid var(--vide)"></i>personne</span>
    </div>
    <div class="pile" style="gap:10px">
      <div class="haut" style="min-height:0"><b style="font-family:var(--titre);font-size:14px">L'année</b><span class="tampon" style="font-size:11px">${n} / ${NB_JOURS}</span></div>
      <div class="annee">${annee}</div>
    </div>
    ${nav('cal')}`;
}

/* ---------- Écran : un jour ---------- */
async function ecranJour(jour) {
  const t = aujourdhui();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(jour) || jour < DATE_DEBUT || jour > t) { location.hash = '#/calendrier'; return; }
  const mienne = posteur(jour, S.moi); const sienne = posteur(jour, S.autre);
  const lien = await urlsSignees([mienne?.chemin, sienne?.chemin]);
  const e = etat(jour);
  const avant = ajouterJours(jour, -1); const apres = ajouterJours(jour, 1);
  app.className = '';
  app.innerHTML = `
    <div class="haut"><a class="retour" href="#/calendrier">${ic.gauche}Calendrier</a><span class="tampon">${tampon(jour)}</span></div>
    <div class="pile" style="gap:8px">
      <h1 class="h-moyen">${dateLongue(jour)}</h1>
      <p class="sous" style="display:flex;align-items:center;gap:8px;font-size:14px">${e.deux ? `<svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true">${coeurDuo()}</svg>` : ''}Jour ${numeroJour(jour)} · ${e.deux ? 'à deux' : e.aucun ? 'personne' : 'un seul'}</p>
    </div>
    <div class="scene">
      ${polaroid(S.autre, { photo: sienne, url: lien(sienne?.chemin), cache: jour === t && !mienne && !!S.autreAujourdhui, classe: 'a', vide: 'pas de photo' })}
      ${polaroid(S.moi, { photo: mienne, url: lien(mienne?.chemin), classe: 'b', vide: 'pas de photo' })}
    </div>
    <div class="navjours">
      ${avant >= DATE_DEBUT ? `<a class="btn-contour" href="#/jour/${avant}" style="text-decoration:none;color:var(--encre)">${ic.gauche}${dateCourte(avant)}</a>` : '<span></span>'}
      ${apres <= t ? `<a class="btn-contour" href="#/jour/${apres}" style="text-decoration:none;color:var(--encre)">${dateCourte(apres)}${ic.droite}</a>` : '<span></span>'}
    </div>
    ${nav('cal')}`;
}

/* ---------- Écran : récap ---------- */
let coeurCache = null;
export function grilleCoeur(n) {
  if (coeurCache?.n === n) return coeurCache.g;
  // cherche la grille (et une légère marge) qui donne un cœur d'exactement n cases, ou juste au-dessus
  let meilleur = null;
  for (let cols = 22; cols <= 34; cols++) {
    const f = cols / 25; const rows = Math.ceil(22 * f);
    const R = 6.2 * f, cx1 = 7.1 * f, cx2 = 17.9 * f, cy = 7.4 * f, py = 21.5 * f, px = 12.5 * f;
    for (let marge = 0; marge <= 1.5; marge += 0.02) {
      const dedans = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const x = c + 0.5, y = r + 0.5;
        const ok = Math.hypot(x - cx1, y - cy) <= R - marge || Math.hypot(x - cx2, y - cy) <= R - marge
          || (y >= cy && y <= py - marge * 1.41 && Math.abs(x - px) <= (py - y) - marge * 1.41);
        if (ok) dedans.push(r * cols + c);
      }
      if (dedans.length < n) break;
      if (!meilleur || dedans.length - n < meilleur.dedans.length - n) meilleur = { cols, rows, dedans };
      if (dedans.length === n) break;
    }
    if (meilleur && meilleur.dedans.length === n) break;
  }
  coeurCache = { n, g: meilleur };
  return meilleur;
}

function stats() {
  const t = aujourdhui(); let deux = 0, record = 0, courant = 0;
  for (let j = DATE_DEBUT; j <= DATE_FIN && j <= t; j = ajouterJours(j, 1)) {
    if (etat(j).deux) { deux++; courant++; record = Math.max(record, courant); } else if (j !== t) courant = 0;
  }
  return { deux, record, photos: S.photos.length };
}

function ecranRecap() {
  const t = aujourdhui();
  const g = grilleCoeur(NB_JOURS);
  const taille = Math.floor(Math.min(342, (app.clientWidth || 390) - 48) / g.cols);
  const jourDe = new Map(g.dedans.map((cell, i) => [cell, i]));
  let pts = '';
  for (let cell = 0; cell < g.cols * g.rows; cell++) {
    const i = jourDe.get(cell);
    let st;
    if (i === undefined || i >= NB_JOURS) st = 'width:2px;height:2px;background:#EFEAEB';
    else {
      const j = ajouterJours(DATE_DEBUT, i);
      if (j > t) st = `width:${Math.round(taille * .42)}px;height:${Math.round(taille * .42)}px;background:#D9D0D2`;
      else {
        const e = etat(j); const gros = Math.round(taille * .78), petit = Math.round(taille * .55);
        st = e.deux ? `width:${gros}px;height:${gros}px;background:${fondDeux()}`
          : e.moi ? `width:${petit}px;height:${petit}px;background:${couleur(S.moi)}`
          : e.autre ? `width:${petit}px;height:${petit}px;background:${couleur(S.autre)}`
          : `width:${petit}px;height:${petit}px;border:1px solid var(--vide);box-sizing:border-box`;
      }
    }
    pts += `<span style="width:${taille}px;height:${taille}px"><i style="${st}"></i></span>`;
  }
  const s = stats();
  app.className = '';
  app.innerHTML = `
    <div class="pile">
      <span class="tampon" style="font-size:12px">${tampon(DATE_DEBUT)} — ${tampon(DATE_FIN)}</span>
      <h1 class="h-moyen" style="font-size:28px">${esc(S.duo[0].prenom)} &amp; ${esc(S.duo[1].prenom)}, notre année</h1>
    </div>
    <div class="pile" style="align-items:center;gap:8px">
      <div class="coeur" style="grid-template-columns:repeat(${g.cols}, ${taille}px)">${pts}</div>
      <span class="note">un point = un jour</span>
    </div>
    <div class="stats">
      <div><b>${s.deux}</b><span>jours à deux</span></div>
      <div><b style="color:${couleur(S.duo[1])}">${s.record}</b><span>série record</span></div>
      <div><b style="color:${couleur(S.duo[0])}">${s.photos}</b><span>photos</span></div>
    </div>
    <div class="rangee" style="margin-top:auto">
      <button class="btn" id="film" style="background:${couleur(S.duo[0])};flex-grow:1" ${s.photos ? '' : 'disabled'}>${ic.lecture}Le film de l'année</button>
      <button class="btn-rond" id="zip" aria-label="Tout télécharger" style="border:1.5px solid ${couleur(S.duo[1])}" ${s.photos ? '' : 'disabled'}>${ic.telecharger(couleur(S.duo[1]))}</button>
    </div>
    <p class="note" id="zip-etat"></p>
    <div class="deco"><button class="btn-lien" id="deco">Se déconnecter</button></div>
    ${nav('recap')}`;
  document.getElementById('film').onclick = film;
  document.getElementById('zip').onclick = toutTelecharger;
  document.getElementById('deco').onclick = async () => { await sb.auth.signOut(); location.hash = '#/'; location.reload(); };
}

async function film() {
  const jours = [...S.parJour.keys()].sort();
  if (!jours.length) return;
  const lien = await urlsSignees(S.photos.map((p) => p.chemin));
  const ecran = document.createElement('div');
  ecran.className = 'film';
  ecran.setAttribute('role', 'dialog'); ecran.setAttribute('aria-label', "Le film de l'année");
  document.body.appendChild(ecran);
  let i = 0, pause = false;
  const prechargees = new Set();
  const precharger = (k) => { const j = jours[k]; if (!j) return; for (const p of Object.values(S.parJour.get(j))) { const u = lien(p.chemin); if (u && !prechargees.has(u)) { prechargees.add(u); new Image().src = u; } } };
  const afficher = () => {
    const j = jours[i];
    const a = posteur(j, S.autre), m = posteur(j, S.moi);
    ecran.innerHTML = `<button class="fleche fermer" aria-label="Fermer">${ic.croix}</button>
      <span class="tampon">${tampon(j)} · jour ${numeroJour(j)}</span>
      <div class="duo">${polaroid(S.autre, { photo: a, url: lien(a?.chemin), classe: 'g', vide: '' })}${polaroid(S.moi, { photo: m, url: lien(m?.chemin), classe: 'd', vide: '' })}</div>
      <span class="note">${pause ? 'en pause · touche pour reprendre' : 'touche pour mettre en pause'}</span>`;
    ecran.querySelector('.fermer').onclick = (e) => { e.stopPropagation(); clearInterval(minuteur); ecran.remove(); };
    precharger(i + 1); precharger(i + 2);
  };
  ecran.onclick = () => { pause = !pause; afficher(); };
  afficher();
  const minuteur = setInterval(() => { if (pause) return; if (i < jours.length - 1) { i++; afficher(); } else { pause = true; afficher(); } }, 900);
}

async function toutTelecharger() {
  const etatZip = document.getElementById('zip-etat');
  const bouton = document.getElementById('zip'); bouton.disabled = true;
  try {
    const { default: JSZip } = await import('https://cdn.jsdelivr.net/npm/jszip@3.10.1/+esm');
    const zip = new JSZip();
    const lien = await urlsSignees(S.photos.map((p) => p.chemin));
    const nom = (email) => S.duo.find((m) => m.email === email)?.prenom || email;
    let k = 0; const lignes = ['jour;prenom;heure;legende'];
    for (const p of S.photos) {
      k++; etatZip.textContent = `Téléchargement ${k} / ${S.photos.length}…`;
      const r = await fetch(lien(p.chemin));
      if (r.ok) zip.file(`${p.jour}_${nom(p.auteur)}.jpg`, await r.blob());
      lignes.push(`${p.jour};${nom(p.auteur)};${heure(p.cree_le)};"${(p.legende || '').replace(/"/g, '""')}"`);
    }
    zip.file('legendes.csv', lignes.join('\n'));
    etatZip.textContent = 'Création du fichier…';
    const blob = await zip.generateAsync({ type: 'blob' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `365-a-deux_${aujourdhui()}.zip`;
    document.body.appendChild(a); a.click(); a.remove();
    etatZip.textContent = 'Sauvegarde téléchargée.';
  } catch (e) {
    etatZip.textContent = 'Le téléchargement a échoué : ' + (e.message || e);
  } finally { bouton.disabled = false; }
}

/* ---------- Navigation ---------- */
async function router() {
  const h = location.hash || '#/';
  try {
    if (h.startsWith('#/calendrier')) ecranCalendrier();
    else if (h.startsWith('#/jour/')) await ecranJour(h.slice(7));
    else if (h.startsWith('#/recap')) ecranRecap();
    else await ecranAujourdhui();
    window.scrollTo(0, 0);
  } catch (e) {
    app.innerHTML = `<p class="erreur">Oups : ${esc(e.message || e)}</p><button class="btn" style="background:#1E1A1B" onclick="location.reload()">Recharger</button>`;
  }
}

app.addEventListener('click', (e) => {
  const p = e.target.closest('[data-poster]');
  if (p) { choisir(p.dataset.poster, p.dataset.mode); return; }
  const m = e.target.closest('[data-mois]');
  if (m && !m.disabled) { S.mois = moisSuivant(S.mois, Number(m.dataset.mois)); ecranCalendrier(); }
});
inCamera.onchange = () => inCamera.files[0] && apercu(inCamera.files[0]);
inGalerie.onchange = () => inGalerie.files[0] && apercu(inGalerie.files[0]);
window.addEventListener('hashchange', router);
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState === 'visible' && S.moi && !document.querySelector('.feuille, .film')) { await chargerTout().catch(() => {}); router(); }
});

async function demarrer() {
  app.innerHTML = '<p class="charge">Chargement…</p>';
  const { data } = await sb.auth.getSession();
  S.session = data.session;
  if (!S.session) { ecranConnexion(); return; }
  const { data: membres, error } = await sb.from('membres').select('email,prenom,couleur,ordre').order('ordre');
  const email = S.session.user.email.toLowerCase();
  S.moi = (membres || []).find((m) => m.email.toLowerCase() === email);
  if (error || !S.moi || membres.length < 2) {
    await sb.auth.signOut();
    ecranConnexion("Cet email n'est pas autorisé dans l'app.");
    return;
  }
  S.duo = membres;
  S.autre = membres.find((m) => m !== S.moi);
  await chargerTout();
  router();
}

if (!configOk) {
  app.innerHTML = '<h1 class="h-moyen">Presque prêt</h1><p class="sous">Il reste à remplir le fichier config.js avec l\'adresse et la clé de ton projet Supabase (voir le guide).</p>';
} else {
  demarrer().catch((e) => { app.innerHTML = `<p class="erreur">Connexion impossible : ${esc(e.message || e)}</p>`; });
}
