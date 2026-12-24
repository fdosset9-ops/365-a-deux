import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import * as CFG from './config.js';
const { SUPABASE_URL, SUPABASE_ANON_KEY, DATE_DEBUT, NB_JOURS } = CFG;
const VAPID_PUBLIC = CFG.VAPID_PUBLIC || '';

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
const fmtMoisCourt = new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', month: 'short' });
const moisCourt = (s) => fmtMoisCourt.format(versDate(s));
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
  galerie: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1E1A1B" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.7"/><path d="M4 17l5-4 3.5 3 3-2.5 5 4"/></svg>`,
  tourner: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1E1A1B" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11a8 8 0 0 1 14-4.5L20 9M20 4v5h-5M20 13a8 8 0 0 1-14 4.5L4 15M4 20v-5h5"/></svg>`,
  croix: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1E1A1B" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>`
};

/* ---------- État ---------- */
const S = { session: null, moi: null, autre: null, duo: [], photos: [], parJour: new Map(), autreAujourdhui: null, mois: null, cible: null, fichier: null, enDirect: true, urls: new Map(), tetes: {} };
const configOk = !SUPABASE_URL.includes('XXXX') && !SUPABASE_ANON_KEY.startsWith('colle');
const sb = configOk ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } }) : null;

const couleur = (m) => m?.couleur || '#777';
const coeurDuo = () => coeurMoitie(couleur(S.duo[0]), couleur(S.duo[1]));
const fondDeux = () => `linear-gradient(90deg, ${couleur(S.duo[0])} 50%, ${couleur(S.duo[1])} 50%)`;

async function chargerTout() {
  const [ph, st] = await Promise.all([
    sb.from('photos').select('id,auteur,jour,chemin,legende,en_direct,cree_le,couleur,lat,lon').gte('jour', DATE_DEBUT).order('jour'),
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

/* ---------- Les têtes (stockage privé « tetes » : francois.png, jeanne.png) ---------- */
const CACHE_TETES = '365-a-deux-tetes';
async function chargerTetes() {
  const boite = window.caches ? await caches.open(CACHE_TETES).catch(() => null) : null;
  await Promise.all(S.duo.map(async (m) => {
    try {
      const f = m.prenom.normalize('NFD').replace(/[^a-z]/gi, '').toLowerCase() + '.png';
      const cle = new URL(`tete/${aujourdhui()}/${f}`, location.href).href; // relue une fois par jour
      const vu = boite && await boite.match(cle);
      let b = vu && await vu.blob();
      if (!b) {
        const { data, error } = await sb.storage.from('tetes').download(f);
        if (error) return;
        b = data;
        if (boite) { for (const q of await boite.keys()) if (q.url.endsWith('/' + f)) await boite.delete(q); await boite.put(cle, new Response(b)); }
      }
      S.tetes[m.email] = URL.createObjectURL(b);
    } catch { /* pas de tête : l'app marche sans */ }
  }));
}
const tete = (m, classe = '') => (S.tetes[m.email] ? `<img class="tete ${classe}" src="${S.tetes[m.email]}" alt="">` : '');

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
    <div class="cadre">${dedans}</div>${tete(m, 'collee' + (photo || cache ? '' : ' grise'))}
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
  // première fois qu'on découvre la photo de l'autre aujourd'hui : on la retourne
  const aReveler = !!(mienne && sienne) && lireReglage('revele_' + t, '0') !== '1';
  if (aReveler) ecrireReglage('revele_' + t, '1');
  const rattrapage = hier >= DATE_DEBUT && !posteur(hier, S.moi);
  app.className = '';
  app.innerHTML = `${marque}
    <div class="pile">
      <div class="ligne"><h1 class="h-jour">Jour ${numeroJour(t)}</h1><span class="sur">/ ${NB_JOURS}</span></div>
      <p class="sous">${n > 1 ? `${n} jours d'affilée à deux` : n === 1 ? '1 jour à deux, la série commence' : 'Une photo chacun, et la série démarre'}</p>
    </div>
    <div class="duo">
      ${polaroid(S.autre, { photo: sienne, url: lien(sienne?.chemin), cache: !mienne && !!S.autreAujourdhui, classe: 'g' + (aReveler ? ' revele' : '') })}
      ${polaroid(S.moi, { photo: mienne, url: lien(mienne?.chemin), classe: 'd' })}
    </div>
    <div class="actions">
      ${mienne
        ? `<p class="poste-ok">Ta photo du jour est postée.</p>
           <div class="rangee" style="justify-content:center;gap:4px"><button class="btn-lien" data-legende="${mienne.id}">${mienne.legende ? 'Modifier ma légende' : 'Ajouter une légende'}</button><button class="btn-lien" data-poster="${t}" data-mode="camera">Remplacer ma photo</button></div>`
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
  if (mode === 'camera' && Camera.possible()) { prendrePhoto(); return; }
  const input = mode === 'camera' ? inCamera : inGalerie;
  input.value = '';
  input.click();
}

// L'appareil photo de l'app : jamais de flash, et le selfie est enregistré comme dans un miroir
const Camera = {
  flux: null,
  avant: lireReglage('camera', 'arriere') === 'avant',
  possible: () => !!navigator.mediaDevices?.getUserMedia,
  arreter() { this.flux?.getTracks().forEach((p) => p.stop()); this.flux = null; },
  async allumer(video) {
    this.arreter();
    const f = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: this.avant ? 'user' : 'environment', width: { ideal: 1920 }, height: { ideal: 1440 } } });
    if (!video.isConnected) { f.getTracks().forEach((p) => p.stop()); return false; } // l'écran a été fermé entre-temps
    this.flux = f; video.srcObject = f; video.classList.toggle('miroir', this.avant);
    await video.play();
    return true;
  },
  // Enregistre exactement ce que montre le cadre 3/4
  prendre(video) {
    const L = video.videoWidth, H = video.videoHeight, l = Math.min(L, H * 0.75), h = l / 0.75;
    const c = document.createElement('canvas'); c.width = Math.round(l); c.height = Math.round(h);
    const x = c.getContext('2d');
    if (this.avant) { x.translate(c.width, 0); x.scale(-1, 1); }
    x.drawImage(video, (L - l) / 2, (H - h) / 2, l, h, 0, 0, c.width, c.height);
    return new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.95));
  },
  async retourner(blob) {
    const i = new Image(); const u = URL.createObjectURL(blob); i.src = u; await i.decode();
    const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight;
    const x = c.getContext('2d'); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(i, 0, 0);
    URL.revokeObjectURL(u);
    return new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.9));
  }
};

function prendrePhoto() {
  const feuille = document.createElement('div');
  feuille.className = 'feuille';
  feuille.innerHTML = `<div class="panneau" role="dialog" aria-modal="true" aria-label="Prendre ma photo">
    <div class="haut"><span class="tampon">${tampon(S.cible)}</span><button class="fleche" id="cam-fermer" aria-label="Annuler">${ic.croix}</button></div>
    <div class="viseur" style="--moi:${couleur(S.moi)}"><video playsinline muted autoplay></video><p role="status">J'allume l'appareil photo…</p></div>
    <div class="commandes" style="--moi:${couleur(S.moi)}">
      <button class="outil" id="cam-galerie">${ic.galerie}Galerie</button>
      <button class="declencheur" id="cam-photo" aria-label="Prendre la photo" disabled></button>
      <button class="outil" id="cam-tourner" disabled>${ic.tourner}<span></span></button>
    </div>
  </div>`;
  document.body.appendChild(feuille);
  const viseur = feuille.querySelector('.viseur'), video = feuille.querySelector('video'), texte = viseur.querySelector('p');
  const photo = feuille.querySelector('#cam-photo'), tourner = feuille.querySelector('#cam-tourner');
  const viser = async () => {
    viseur.classList.remove('pret'); photo.disabled = tourner.disabled = true;
    tourner.querySelector('span').textContent = Camera.avant ? 'Arrière' : 'Selfie';
    try {
      if (await Camera.allumer(video)) { viseur.classList.add('pret'); photo.disabled = tourner.disabled = false; }
    } catch (e) {
      if (!feuille.isConnected) return;
      tourner.disabled = false;
      texte.textContent = e.name === 'NotAllowedError'
        ? "L'appareil photo n'est pas autorisé. Autorise-le dans les réglages du téléphone, ou choisis une photo dans la galerie."
        : "L'appareil photo ne répond pas. Choisis une photo dans la galerie.";
    }
  };
  const visibilite = () => { if (document.hidden) Camera.arreter(); else viser(); }; // la caméra s'éteint quand on quitte l'app
  document.addEventListener('visibilitychange', visibilite);
  const fermer = () => { document.removeEventListener('visibilitychange', visibilite); Camera.arreter(); feuille.remove(); };
  feuille.querySelector('#cam-fermer').onclick = fermer;
  feuille.querySelector('#cam-galerie').onclick = () => { fermer(); choisir(S.cible, 'galerie'); };
  tourner.onclick = () => { Camera.avant = !Camera.avant; ecrireReglage('camera', Camera.avant ? 'avant' : 'arriere'); viser(); };
  photo.onclick = async () => {
    photo.disabled = true;
    const blob = await Camera.prendre(video);
    if (!feuille.isConnected) return;
    fermer(); apercu(blob);
  };
  viser();
}

async function compresser(file) {
  let src;
  try { src = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch {
    src = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = URL.createObjectURL(file); });
  }
  const w = src.width || src.naturalWidth; const h = src.height || src.naturalHeight;
  const k = Math.min(1, 2048 / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = Math.round(w * k); c.height = Math.round(h * k);
  c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  const blob = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.85));
  let couleur = null;
  try { couleur = couleurDominante(c); } catch { /* pas grave */ }
  return { blob, couleur };
}

// Couleur dominante : on range les pixels par teinte (12 familles + gris) et on garde la famille la plus présente
export function couleurDominante(canvas) {
  const t = document.createElement('canvas'); t.width = 32; t.height = 32;
  const ctx = t.getContext('2d'); ctx.drawImage(canvas, 0, 0, 32, 32);
  const d = ctx.getImageData(0, 0, 32, 32).data;
  return dominanteDepuisPixels(d);
}
export function dominanteDepuisPixels(d) {
  const bacs = Array.from({ length: 13 }, () => ({ p: 0, r: 0, g: 0, b: 0 }));
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 510;
    const s = mx === mn ? 0 : (mx - mn) / (255 - Math.abs(mx + mn - 255));
    let k = 12, poids = 0.25;
    if (s > 0.18 && l > 0.08 && l < 0.94) {
      let h;
      if (mx === r) h = ((g - b) / (mx - mn) + 6) % 6; else if (mx === g) h = (b - r) / (mx - mn) + 2; else h = (r - g) / (mx - mn) + 4;
      k = Math.floor(h * 2) % 12;
      poids = s * (1 - Math.abs(l - 0.5));
    }
    const bac = bacs[k]; bac.p += poids; bac.r += r * poids; bac.g += g * poids; bac.b += b * poids;
  }
  const couleurs = bacs.slice(0, 12);
  let meilleur = couleurs.reduce((a, x) => (x.p > a.p ? x : a));
  const totalCouleur = couleurs.reduce((a, x) => a + x.p, 0);
  if (totalCouleur < bacs[12].p * 0.15) meilleur = bacs[12];
  if (!meilleur.p) return null;
  const hex = (v) => Math.round(v / meilleur.p).toString(16).padStart(2, '0');
  return '#' + hex(meilleur.r) + hex(meilleur.g) + hex(meilleur.b);
}

async function apercu(file) {
  const feuille = document.createElement('div');
  feuille.className = 'feuille';
  feuille.innerHTML = `<div class="panneau" role="dialog" aria-modal="true" aria-label="Poster ma photo"><p class="charge">Préparation de la photo…</p></div>`;
  document.body.appendChild(feuille);
  const lieuPromesse = !lieuActif() ? Promise.resolve(null) : S.enDirect ? positionActuelle() : lieuDansPhoto(file);
  let blob, couleurPhoto;
  try { ({ blob, couleur: couleurPhoto } = await compresser(file)); } catch { feuille.remove(); alert("Cette photo n'a pas pu être lue. Essaie avec une autre."); return; }
  let url = URL.createObjectURL(blob);
  const jour = S.cible;
  feuille.querySelector('.panneau').innerHTML = `
    <div class="haut"><span class="tampon">${tampon(jour)}${jour !== aujourdhui() ? ' · rattrapage' : ''}</span><button class="fleche" id="annuler" aria-label="Annuler">${ic.croix}</button></div>
    <img class="apercu" src="${url}" alt="Aperçu de ta photo">
    <div class="rangee" style="justify-content:center;gap:4px;margin:-8px 0">${S.enDirect ? '<button class="btn-lien" id="reprendre">Reprendre</button>' : ''}<button class="btn-lien" id="miroir">Effet miroir</button></div>
    <label for="leg">Une légende ? (facultatif)</label>
    <input id="leg" class="champ" maxlength="80" placeholder="Quelques mots…">
    <button class="btn" id="go" style="background:${couleur(S.moi)}">Poster</button>
    <p class="erreur" id="err"></p>`;
  feuille.querySelector('#annuler').onclick = () => { URL.revokeObjectURL(url); feuille.remove(); };
  const reprendre = feuille.querySelector('#reprendre');
  if (reprendre) reprendre.onclick = () => { URL.revokeObjectURL(url); feuille.remove(); choisir(jour, 'camera'); };
  const miroir = feuille.querySelector('#miroir');
  miroir.onclick = async () => {
    miroir.disabled = true;
    try { blob = await Camera.retourner(blob); URL.revokeObjectURL(url); url = URL.createObjectURL(blob); feuille.querySelector('.apercu').src = url; } catch { /* on garde la photo telle quelle */ }
    miroir.disabled = false;
  };
  feuille.querySelector('#go').onclick = async (e) => {
    const btn = e.currentTarget; btn.disabled = miroir.disabled = true; btn.textContent = 'Envoi…';
    try {
      const lieu = await lieuPromesse;
      await poster(jour, blob, feuille.querySelector('#leg').value.trim(), { couleur: couleurPhoto, lieu });
      URL.revokeObjectURL(url); feuille.remove();
      try { navigator.vibrate?.([18, 40, 18]); } catch { /* iPhone : pas de vibration */ }
      battement();
      await chargerTout(); router();
    } catch (err) {
      btn.disabled = miroir.disabled = false; btn.textContent = 'Réessayer';
      feuille.querySelector('#err').textContent = "L'envoi a échoué : " + (err.message || err);
    }
  };
}

async function poster(jour, blob, legende, extra = {}) {
  const uid = S.session.user.id;
  const chemin = `${uid}/${jour}-${Date.now()}.jpg`;
  const ancienne = posteur(jour, S.moi);
  const up = await sb.storage.from('photos').upload(chemin, blob, { contentType: 'image/jpeg', upsert: false });
  if (up.error) throw up.error;
  if (ancienne) {
    const del = await sb.from('photos').delete().eq('id', ancienne.id);
    if (del.error) { await sb.storage.from('photos').remove([chemin]); throw del.error; }
  }
  const ins = await sb.from('photos').insert({ auteur: S.moi.email, user_id: uid, jour, chemin, legende: legende || null, en_direct: S.enDirect,
    couleur: extra.couleur || null, lat: extra.lieu?.lat ?? null, lon: extra.lieu?.lon ?? null });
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
      <div><b style="color:${couleur(S.duo[0])}">${S.duo[0] === S.moi ? nMoi : nAutre}</b><span>${esc(S.duo[0].prenom)}</span>${tete(S.duo[0], 'compteur')}</div>
      <div><b style="color:${couleur(S.duo[1])}">${S.duo[1] === S.moi ? nMoi : nAutre}</b><span>${esc(S.duo[1].prenom)}</span>${tete(S.duo[1], 'compteur')}</div>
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
    ${mienne ? `<div class="rangee" style="justify-content:center;gap:4px;margin-top:-8px"><button class="btn-lien" data-legende="${mienne.id}">${mienne.legende ? 'Modifier ma légende' : 'Ajouter une légende'}</button><button class="btn-lien" data-lieu="${mienne.id}">${mienne.lat != null ? 'Modifier le lieu' : 'Ajouter un lieu'}</button></div>` : ''}
    <div class="navjours">
      ${avant >= DATE_DEBUT ? `<a class="btn-contour" href="#/jour/${avant}" style="text-decoration:none;color:var(--encre)">${ic.gauche}${dateCourte(avant)}</a>` : '<span></span>'}
      ${apres <= t ? `<a class="btn-contour" href="#/jour/${apres}" style="text-decoration:none;color:var(--encre)">${dateCourte(apres)}${ic.droite}</a>` : '<span></span>'}
    </div>
    ${nav('cal')}`;
}

/* ---------- Écran : récap ---------- */
let coeurCache = null;
// Cœur géométrique : deux cercles + une pointe tangente (comme l'icône)
export function dansCoeur(x, y, f, marge = 0) {
  const R = 6.2 * f, cx1 = 7.1 * f, cx2 = 17.9 * f, cy = 7.4 * f, px = 12.5 * f, py = 21.5 * f;
  if (Math.hypot(x - cx1, y - cy) <= R - marge || Math.hypot(x - cx2, y - cy) <= R - marge) return true;
  // zone entre les deux centres et la pointe (bords à 45°, tangents aux cercles)
  return y >= cy && y <= py && Math.abs(x - px) <= (py - y) - marge * 1.414
    && x >= cx1 - (y - cy) && x <= cx2 + (y - cy);
}
export function grilleCoeur(n) {
  if (coeurCache?.n === n) return coeurCache.g;
  let meilleur = null;
  // nombre de colonnes impair : le cœur reste symétrique avec un nombre de jours impair
  for (let cols = 21; cols <= 35; cols += 2) {
    const f = cols / 25; const rows = Math.ceil(22 * f);
    for (let marge = 0; marge <= 1.5; marge += 0.01) {
      const dedans = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (dansCoeur(c + 0.5, r + 0.5, f, marge)) dedans.push(r * cols + c);
      if (dedans.length < n) break;
      if (!meilleur || dedans.length - n < meilleur.dedans.length - n) meilleur = { cols, rows, dedans };
      if (dedans.length === n) break;
    }
    if (meilleur && meilleur.dedans.length === n) break;
  }
  // s'il reste quelques points en trop, on les retire dans la colonne du milieu (creux du cœur) : la forme reste symétrique
  if (meilleur && meilleur.cols % 2 === 1) {
    const milieu = (meilleur.cols - 1) / 2;
    let enTrop = meilleur.dedans.length - n;
    for (let r = 0; r < meilleur.rows && enTrop > 0; r++) {
      const cell = r * meilleur.cols + milieu; const k = meilleur.dedans.indexOf(cell);
      if (k !== -1) { meilleur.dedans.splice(k, 1); enTrop--; }
    }
  }
  coeurCache = { n, g: meilleur };
  return meilleur;
}

// Mélange « aléatoire » reproductible : la graine dépend de la date de début
export function ordreMelange(liste, graineTexte) {
  let h = 2166136261;
  for (const ch of graineTexte) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  const rnd = () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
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
  const aDesCouleurs = S.photos.some((p) => p.couleur);
  const modePhotos = aDesCouleurs && lireReglage('couleurs', 'photos') === 'photos';
  const g = grilleCoeur(NB_JOURS);
  const taille = Math.floor(Math.min(342, (app.clientWidth || 390) - 48) / g.cols);
  // ordre des jours mélangé, mais toujours le même (et identique sur vos deux téléphones)
  const jourDe = new Map(ordreMelange(g.dedans, DATE_DEBUT).map((cell, i) => [cell, i]));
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
        const teinte = (m) => (modePhotos && posteur(j, m)?.couleur) || couleur(m);
        const fond2 = modePhotos ? `linear-gradient(90deg, ${teinte(S.duo[0])} 50%, ${teinte(S.duo[1])} 50%)` : fondDeux();
        st = e.deux ? `width:${gros}px;height:${gros}px;background:${fond2}`
          : e.moi ? `width:${petit}px;height:${petit}px;background:${teinte(S.moi)}`
          : e.autre ? `width:${petit}px;height:${petit}px;background:${teinte(S.autre)}`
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
      ${Object.keys(S.tetes).length ? `<div class="tetes-duo">${tete(S.duo[0])}${tete(S.duo[1])}</div>` : ''}
    </div>
    <div class="pile" style="align-items:center;gap:8px">
      <div class="coeur" style="grid-template-columns:repeat(${g.cols}, ${taille}px)">${pts}</div>
      <span class="note">un point = un jour</span>
      ${aDesCouleurs ? `<div class="segment" role="group" aria-label="Couleurs du cœur">
        <button type="button" data-couleurs="nous" aria-pressed="${!modePhotos}">Vos couleurs</button>
        <button type="button" data-couleurs="photos" aria-pressed="${modePhotos}">Couleurs des photos</button>
      </div>` : ''}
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
    <section class="pile" style="gap:10px">
      <div class="haut" style="min-height:0"><b style="font-family:var(--titre);font-size:14px">Notre carte</b><span class="tampon" style="font-size:11px">${(() => { const n = S.photos.filter((p) => p.lat != null).length; return n > 1 ? n + ' lieux' : n + ' lieu'; })()}</span></div>
      ${S.photos.some((p) => p.lat != null) ? controlesCarte() : ''}
      <div id="carte" class="carte" role="region" aria-label="Carte des lieux de vos photos"></div>
      ${S.photos.some((p) => p.lat != null)
        ? `<div class="carte-info" id="carte-info"></div>
           <div class="legende" style="justify-content:space-between"><span><i class="pastille" style="background:${fondDeux()}"></i>vous deux</span>${S.duo.map((m) => `<span><i class="pastille" style="background:${couleur(m)}"></i>${esc(m.prenom)}</span>`).join('')}<button type="button" class="btn-lien" id="trajets" style="padding:6px 0">${lireReglage('trajets', '0') === '1' ? 'Masquer les trajets' : 'Afficher les trajets'}</button></div>
           <p class="note" style="text-align:left">Plus le cercle est grand, plus vous y avez pris de photos.</p>`
        : '<p class="note">La carte se remplira avec les photos qui ont un lieu (réglage « Lieu de mes photos » ci-dessous).</p>'}
    </section>
    <section class="pile reglages" style="gap:4px">
      <b style="font-family:var(--titre);font-size:14px;margin-bottom:6px">Réglages</b>
      <div class="reglage"><div><span class="r1">Notifications</span><span class="r2">Quand l'autre poste, et vers 21 h si tu n'as pas posté</span></div><button type="button" class="switch" id="sw-rappel" role="switch" aria-checked="false" aria-label="Notifications"><i></i></button></div>
      <div class="reglage"><div><span class="r1">Lieu de mes photos</span><span class="r2">Pour la carte de l'année</span></div><button type="button" class="switch" id="sw-lieu" role="switch" aria-checked="${lieuActif()}" aria-label="Lieu de mes photos"><i></i></button></div>
      <p class="note" id="reglage-etat" style="text-align:left"></p>
    </section>
    <div class="deco"><button class="btn-lien" id="deco">Se déconnecter</button></div>
    ${nav('recap')}`;
  app.querySelectorAll('[data-couleurs]').forEach((b) => { b.onclick = () => { ecrireReglage('couleurs', b.dataset.couleurs); ecranRecap(); }; });
  brancherReglages();
  app.querySelectorAll('[data-carte-mois]').forEach((b) => { b.onclick = () => {
    ecrireReglage('carte_mois', b.dataset.carteMois);
    app.querySelectorAll('[data-carte-mois]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    dessinerCarte();
  }; });
  const bt = document.getElementById('trajets');
  if (bt) bt.onclick = () => { const on = lireReglage('trajets', '0') !== '1'; ecrireReglage('trajets', on ? '1' : '0'); bt.textContent = on ? 'Masquer les trajets' : 'Afficher les trajets'; dessinerCarte(); };
  if (document.getElementById('carte')) dessinerCarte().catch(() => { document.getElementById('carte').innerHTML = '<p class="note" style="padding:20px">La carte n\'a pas pu se charger.</p>'; });
  document.getElementById('film').onclick = film;
  document.getElementById('zip').onclick = toutTelecharger;
  document.getElementById('deco').onclick = async () => { await sb.auth.signOut(); if (window.caches) await caches.delete(CACHE_TETES); location.hash = '#/'; location.reload(); };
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

/* ---------- Modifier sa légende ---------- */
function editerLegende(id) {
  const photo = S.photos.find((p) => p.id === id && p.auteur === S.moi.email);
  if (!photo) return;
  const feuille = document.createElement('div');
  feuille.className = 'feuille';
  feuille.innerHTML = `<form class="panneau" role="dialog" aria-modal="true" aria-label="Modifier ma légende">
    <div class="haut"><span class="tampon">${tampon(photo.jour)}</span><button type="button" class="fleche" id="annuler" aria-label="Annuler">${ic.croix}</button></div>
    <label for="leg2">Ta légende</label>
    <input id="leg2" class="champ" maxlength="80" placeholder="Quelques mots…" value="${esc(photo.legende || '')}">
    <button class="btn" style="background:${couleur(S.moi)}">Enregistrer</button>
    <p class="erreur" id="err2"></p>
  </form>`;
  document.body.appendChild(feuille);
  const champ = feuille.querySelector('#leg2'); champ.focus();
  feuille.querySelector('#annuler').onclick = () => feuille.remove();
  feuille.querySelector('form').onsubmit = async (e) => {
    e.preventDefault();
    const btn = feuille.querySelector('.btn'); btn.disabled = true; btn.textContent = 'Enregistrement…';
    const legende = champ.value.trim() || null;
    const { error } = await sb.from('photos').update({ legende }).eq('id', photo.id);
    if (error) { btn.disabled = false; btn.textContent = 'Réessayer'; feuille.querySelector('#err2').textContent = "Impossible d'enregistrer : " + error.message; return; }
    photo.legende = legende; feuille.remove(); router();
  };
}

/* ---------- Ajouter ou corriger le lieu d'une photo ---------- */
async function editerLieu(id) {
  const photo = S.photos.find((p) => p.id === id && p.auteur === S.moi.email);
  if (!photo) return;
  const feuille = document.createElement('div');
  feuille.className = 'feuille';
  feuille.innerHTML = `<div class="panneau" role="dialog" aria-modal="true" aria-label="Lieu de la photo">
    <div class="haut"><span class="tampon">${tampon(photo.jour)}</span><button type="button" class="fleche" id="annuler" aria-label="Annuler">${ic.croix}</button></div>
    <h2 class="h-moyen" style="font-size:20px;margin:0">Où était prise cette photo ?</h2>
    <p class="sous" style="font-size:13px">Touche la carte pour placer le point, ou utilise ta position actuelle.</p>
    <div id="carte-lieu" class="carte" style="height:300px"></div>
    <button type="button" class="btn-contour" id="ici" style="align-self:center">Utiliser ma position actuelle</button>
    <button type="button" class="btn" id="ok" style="background:${couleur(S.moi)}" disabled>Enregistrer</button>
    ${photo.lat != null ? '<button type="button" class="btn-lien" id="retirer">Retirer le lieu</button>' : ''}
    <p class="erreur" id="err3"></p>
  </div>`;
  document.body.appendChild(feuille);
  const err = feuille.querySelector('#err3'); const ok = feuille.querySelector('#ok');
  feuille.querySelector('#annuler').onclick = () => feuille.remove();

  let choix = photo.lat != null ? { lat: photo.lat, lon: photo.lon } : null;
  let L, carte, repere;
  try { L = await chargerLeaflet(); } catch { err.textContent = "La carte n'a pas pu se charger."; return; }
  const depart = choix ? [choix.lat, choix.lon]
    : (() => { const d = [...S.photos].filter((p) => p.lat != null).sort((a, b) => (a.jour < b.jour ? 1 : -1))[0]; return d ? [d.lat, d.lon] : null; })();
  carte = L.map(feuille.querySelector('#carte-lieu'), { zoomControl: true, attributionControl: true });
  fondCarte(L).addTo(carte);
  carte.setView(depart || [46.6, 2.4], depart ? 14 : 5);
  const icone = () => L.divIcon({ className: 'rond-lieu', iconSize: [22, 22], iconAnchor: [11, 11], html: `<span style="width:22px;height:22px;background:${couleur(S.moi)}"></span>` });
  const placer = (lat, lon, centrer) => {
    choix = { lat: Math.round(lat * 1000) / 1000, lon: Math.round(lon * 1000) / 1000 };
    if (repere) repere.setLatLng([lat, lon]); else repere = L.marker([lat, lon], { icon: icone(), draggable: true }).addTo(carte);
    repere.off('dragend').on('dragend', () => { const p = repere.getLatLng(); placer(p.lat, p.lng, false); });
    if (centrer) carte.setView([lat, lon], 15);
    ok.disabled = false; err.textContent = '';
  };
  if (choix) { placer(choix.lat, choix.lon, false); ok.disabled = true; }
  carte.on('click', (e) => placer(e.latlng.lat, e.latlng.lng, false));
  setTimeout(() => carte.invalidateSize(), 250);

  feuille.querySelector('#ici').onclick = async () => {
    err.textContent = 'Recherche de ta position…';
    const p = await positionActuelle(15000);
    if (!p) { err.textContent = 'Position introuvable (autorise la localisation dans les réglages du téléphone).'; return; }
    placer(p.lat, p.lon, true);
  };
  const enregistrer = async (valeur) => {
    ok.disabled = true; err.textContent = 'Enregistrement…';
    const { error } = await sb.from('photos').update({ lat: valeur?.lat ?? null, lon: valeur?.lon ?? null }).eq('id', photo.id);
    if (error) { ok.disabled = false; err.textContent = "Impossible d'enregistrer : " + error.message; return; }
    photo.lat = valeur?.lat ?? null; photo.lon = valeur?.lon ?? null;
    carte.remove(); feuille.remove(); router();
  };
  ok.onclick = () => choix && enregistrer(choix);
  const retirer = feuille.querySelector('#retirer');
  if (retirer) retirer.onclick = () => enregistrer(null);
}

/* ---------- La photo de l'autre arrive en direct ---------- */
let empreinte = '';
const calculerEmpreinte = () => S.photos.map((p) => p.id + (p.legende || '')).join('|') + '#' + (S.autreAujourdhui?.cree_le || '') + aujourdhui();
setInterval(async () => {
  if (!S.moi || document.visibilityState !== 'visible' || document.querySelector('.feuille, .film')) return;
  const h = location.hash || '#/';
  if (!(h === '#/' || h === '#' || h.startsWith('#/jour/') || h.startsWith('#/calendrier'))) return;
  try {
    await chargerTout();
    const nouvelle = calculerEmpreinte();
    if (empreinte && nouvelle !== empreinte) router();
    empreinte = nouvelle;
  } catch { /* réseau capricieux : on réessaiera */ }
}, 20000);

/* ---------- Réglages : stockage local ---------- */
function lireReglage(cle, defaut) { try { return localStorage.getItem('365_' + cle) ?? defaut; } catch { return defaut; } }
function ecrireReglage(cle, val) { try { localStorage.setItem('365_' + cle, val); } catch { /* rien */ } }
const lieuActif = () => lireReglage('lieu', '0') === '1';

/* ---------- Lieu ---------- */
function positionActuelle(delai = 8000) {
  return new Promise((ok) => {
    if (!navigator.geolocation) return ok(null);
    navigator.geolocation.getCurrentPosition(
      (p) => ok({ lat: Math.round(p.coords.latitude * 1000) / 1000, lon: Math.round(p.coords.longitude * 1000) / 1000 }),
      () => ok(null),
      { enableHighAccuracy: false, timeout: delai, maximumAge: 10 * 60000 }
    );
  });
}

// Coordonnées GPS enregistrées dans la photo elle-même (si le téléphone les a gardées)
async function lieuDansPhoto(file) {
  try {
    const mod = await import('https://cdn.jsdelivr.net/npm/exifr@7.1.3/dist/lite.esm.mjs');
    const exifr = mod.default?.gps ? mod.default : mod;
    const g = await exifr.gps(file);
    if (g && Number.isFinite(g.latitude) && Number.isFinite(g.longitude)) {
      return { lat: Math.round(g.latitude * 1000) / 1000, lon: Math.round(g.longitude * 1000) / 1000 };
    }
  } catch { /* pas de GPS dans la photo */ }
  return null;
}

/* ---------- Carte de l'année ---------- */
const cleLieu = (p) => `${p.lat.toFixed(3)},${p.lon.toFixed(3)}`;
function distanceKm(a, b) {
  const R = 6371, rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b[0] - a[0]), dLon = rad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
// Regroupe les photos par lieu : nombre par personne, jours passés ensemble au même endroit
export function lieux(photos, duo) {
  const parLieu = new Map();
  for (const p of photos) {
    if (p.lat == null) continue;
    const k = cleLieu(p);
    if (!parLieu.has(k)) parLieu.set(k, { lat: p.lat, lon: p.lon, n: 0, par: {}, jours: new Map(), dernier: p.jour });
    const l = parLieu.get(k);
    l.n++; l.par[p.auteur] = (l.par[p.auteur] || 0) + 1;
    if (!l.jours.has(p.jour)) l.jours.set(p.jour, new Set());
    l.jours.get(p.jour).add(p.auteur);
    if (p.jour > l.dernier) l.dernier = p.jour;
  }
  return [...parLieu.values()].map((l) => ({
    ...l,
    ensemble: [...l.jours.values()].filter((qui) => duo.every((m) => qui.has(m.email))).length,
    deux: duo.every((m) => l.par[m.email])
  })).sort((x, y) => y.n - x.n);
}

async function chargerLeaflet() {
  if (!document.querySelector('link[data-leaflet]')) {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.leaflet = '1';
    l.href = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(l);
  }
  const mod = await import('https://cdn.jsdelivr.net/npm/leaflet@1.9.4/+esm');
  return mod.default?.map ? mod.default : mod;
}
const fondCarte = (L) => L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
  maxNativeZoom: 16, maxZoom: 18, attribution: 'Fond © Esri — Esri, HERE, Garmin, © OpenStreetMap'
});

let carteLeaflet = null;
async function dessinerCarte() {
  const L = await chargerLeaflet();
  const el = document.getElementById('carte'); if (!el) return;
  if (carteLeaflet) { carteLeaflet.remove(); carteLeaflet = null; }
  const carte = carteLeaflet = L.map(el, { zoomControl: false, attributionControl: true, scrollWheelZoom: false });
  // Fond Esri « Light Gray Canvas » sans libellés : doux, peu de tracés, pas de noms de rues
  fondCarte(L).addTo(carte);

  const mois = lireReglage('carte_mois', 'tout');
  const visibles = S.photos.filter((p) => p.lat != null && (mois === 'tout' || p.jour.startsWith(mois)));
  const liste = lieux(visibles, S.duo);

  // trajets (en option)
  if (lireReglage('trajets', '0') === '1') {
    for (const m of S.duo) {
      const trace = visibles.filter((p) => p.auteur === m.email).sort((x, y) => (x.jour < y.jour ? -1 : 1)).map((p) => [p.lat, p.lon]);
      if (trace.length > 1) L.polyline(trace, { color: couleur(m), weight: 1.5, opacity: 0.45 }).addTo(carte);
    }
  }
  // cercles proportionnels (les plus gros dessous)
  for (const l of liste) {
    const d = Math.round(Math.min(46, 10 + 4 * Math.sqrt(l.n - 1))); // 1 photo = 10 px, ~25 photos = 30 px, 80+ = 46 px
    const fond = l.deux ? fondDeux() : couleur(S.duo.find((m) => l.par[m.email]));
    const icone = L.divIcon({ className: 'rond-lieu', iconSize: [d, d], iconAnchor: [d / 2, d / 2],
      html: `<span style="width:${d}px;height:${d}px;background:${fond}"></span>` });
    const detail = S.duo.filter((m) => l.par[m.email]).map((m) => `${esc(m.prenom)} ${l.par[m.email]}`).join(' · ');
    L.marker([l.lat, l.lon], { icon: icone, zIndexOffset: -l.n, keyboard: true, title: `${l.n} photo${l.n > 1 ? 's' : ''}` })
      .bindPopup(`<b>${l.n} photo${l.n > 1 ? 's' : ''}</b><br>${detail}${l.ensemble ? `<br>${l.ensemble} jour${l.ensemble > 1 ? 's' : ''} ici ensemble` : ''}<br><a href="#/jour/${l.dernier}">Voir le ${dateCourte(l.dernier)}</a>`)
      .addTo(carte);
  }
  const pts = liste.map((l) => [l.lat, l.lon]);
  if (!pts.length) carte.setView([46.6, 2.4], 5);
  else if (pts.length === 1) carte.setView(pts[0], 13);
  else carte.fitBounds(pts, { padding: [30, 30], maxZoom: 14 });

  // chiffres sous la carte (sur toute l'année)
  const info = document.getElementById('carte-info');
  if (info) {
    const st = statsCarte(S.photos, S.duo);
    const km = (v) => (v == null ? '–' : v < 1 ? '< 1 km' : new Intl.NumberFormat('fr-FR').format(Math.round(v)) + ' km');
    info.innerHTML = !st.lieux ? '' : `
      <span><b>${st.lieux}</b> lieu${st.lieux > 1 ? 'x' : ''}</span>
      <span><b>${st.ensemble}</b> jour${st.ensemble > 1 ? 's' : ''} au même endroit</span>
      <span><b>${km(st.ecartMoyen)}</b> entre vous, en moyenne</span>
      <span title="${S.duo.map((m) => `${esc(m.prenom)} : ${km(st.parcouru[m.email])}`).join(' · ')}"><b>${km(st.parcouruTotal)}</b> parcourus à vous deux</span>`;
  }
}

// Stats de la carte : distance moyenne entre vous (jours où vous avez tous les deux un lieu)
// et kilomètres parcourus (d'une photo à la suivante, pour chacun)
export function statsCarte(photos, duo) {
  const avecLieu = photos.filter((p) => p.lat != null);
  const tous = lieux(avecLieu, duo);
  const parJour = new Map();
  for (const p of avecLieu) { if (!parJour.has(p.jour)) parJour.set(p.jour, {}); parJour.get(p.jour)[p.auteur] = p; }
  const ecarts = [];
  for (const j of parJour.values()) {
    const [a, b] = duo.map((m) => j[m.email]);
    if (a && b) ecarts.push(distanceKm([a.lat, a.lon], [b.lat, b.lon]));
  }
  const parcouru = {};
  for (const m of duo) {
    const suite = avecLieu.filter((p) => p.auteur === m.email).sort((x, y) => (x.jour < y.jour ? -1 : 1));
    parcouru[m.email] = suite.reduce((acc, p, i) => (i ? acc + distanceKm([suite[i - 1].lat, suite[i - 1].lon], [p.lat, p.lon]) : 0), 0);
  }
  return {
    lieux: tous.length,
    ensemble: tous.reduce((acc, l) => acc + l.ensemble, 0),
    ecartMoyen: ecarts.length ? ecarts.reduce((a, b) => a + b, 0) / ecarts.length : null,
    parcouru,
    parcouruTotal: Object.values(parcouru).reduce((a, b) => a + b, 0)
  };
}

function controlesCarte() {
  if (!S.photos.some((p) => p.lat != null && p.jour.startsWith(lireReglage('carte_mois', 'tout')))) ecrireReglage('carte_mois', 'tout');
  const moisDispo = [...new Set(S.photos.filter((p) => p.lat != null).map((p) => p.jour.slice(0, 7)))].sort();
  const actuel = lireReglage('carte_mois', 'tout');
  const puce = (val, label) => `<button type="button" class="puce" data-carte-mois="${val}" aria-pressed="${actuel === val}">${label}</button>`;
  return `<div class="puces" role="group" aria-label="Mois affiché sur la carte">${puce('tout', "Toute l'année")}${moisDispo.map((m) => puce(m, moisCourt(m + '-01'))).join('')}</div>`;
}

/* ---------- Rappel du soir (notifications) ---------- */
function versOctets(b64) {
  const pad = '='.repeat((4 - (b64.length % 4)) % 4);
  const brut = atob((b64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from([...brut].map((c) => c.charCodeAt(0)));
}
const notifsPossibles = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && !!VAPID_PUBLIC;
const estInstallee = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

async function abonnementActuel() {
  if (!notifsPossibles()) return null;
  const reg = await navigator.serviceWorker.ready;
  return reg.pushManager.getSubscription();
}

async function activerRappel() {
  if (!VAPID_PUBLIC) throw new Error("il manque la ligne VAPID_PUBLIC dans config.js");
  if (!notifsPossibles()) throw new Error(/iPhone|iPad/.test(navigator.userAgent) && !estInstallee() ? "sur iPhone, installe d'abord l'app sur l'écran d'accueil puis ouvre-la depuis l'icône" : "ce navigateur ne gère pas les notifications");
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') throw new Error('notifications refusées (à autoriser dans les réglages du téléphone)');
  const reg = await navigator.serviceWorker.ready;
  let abo = await reg.pushManager.getSubscription();
  if (!abo) abo = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: versOctets(VAPID_PUBLIC) });
  const j = abo.toJSON();
  const { error } = await sb.from('push_abos').upsert({ endpoint: j.endpoint, auteur: S.moi.email, abo: j });
  if (error) throw error;
  reg.showNotification('Notifications activées', { body: "Un petit mot vers 21 h si tu n'as pas posté, et quand l'autre poste sa photo.", icon: 'icons/icon-192.png', tag: 'rappel' });
}

async function desactiverRappel() {
  const abo = await abonnementActuel();
  if (abo) { await sb.from('push_abos').delete().eq('endpoint', abo.endpoint); await abo.unsubscribe(); }
}

async function brancherReglages() {
  const swR = document.getElementById('sw-rappel'); const swL = document.getElementById('sw-lieu');
  const etatR = document.getElementById('reglage-etat');
  if (!swR) return;
  abonnementActuel().then((a) => swR.setAttribute('aria-checked', String(!!a))).catch(() => {});
  swR.onclick = async () => {
    const actif = swR.getAttribute('aria-checked') === 'true';
    swR.disabled = true; etatR.textContent = actif ? 'Désactivation…' : 'Activation…';
    try {
      if (actif) { await desactiverRappel(); swR.setAttribute('aria-checked', 'false'); etatR.textContent = 'Notifications désactivées.'; }
      else { await activerRappel(); swR.setAttribute('aria-checked', 'true'); etatR.textContent = 'Notifications activées pour ce téléphone.'; }
    } catch (e) { etatR.textContent = 'Impossible : ' + (e.message || e); }
    swR.disabled = false;
  };
  swL.onclick = async () => {
    if (lieuActif()) { ecrireReglage('lieu', '0'); swL.setAttribute('aria-checked', 'false'); etatR.textContent = 'Le lieu ne sera plus enregistré.'; return; }
    etatR.textContent = 'Autorise la localisation quand le téléphone le demande…';
    const p = await positionActuelle(15000);
    if (!p) { etatR.textContent = 'Localisation refusée ou indisponible (à autoriser dans les réglages du téléphone).'; return; }
    ecrireReglage('lieu', '1'); swL.setAttribute('aria-checked', 'true');
    etatR.textContent = 'Le lieu sera enregistré pour tes prochaines photos (et pour les photos importées, si elles contiennent leur lieu).';
  };
}

/* ---------- Validation : le cœur bat une fois quand la photo est postée ---------- */
function battement() {
  const el = document.createElement('div');
  el.className = 'battement';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<svg width="96" height="96" viewBox="0 0 24 24">${coeurDuo()}</svg><span>Postée</span>`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1400);
}

/* ---------- Paliers : 30, 100, 200, 365 jours à deux ---------- */
const PALIERS = [30, 100, 200, 365];
async function verifierPalier() {
  const { deux } = stats();
  const palier = [...PALIERS].reverse().find((p) => deux >= p);
  if (!palier || lireReglage('palier_' + palier, '0') === '1' || document.querySelector('.feuille, .film')) return;
  ecrireReglage('palier_' + palier, '1');
  const recentes = [...S.photos].sort((a, b) => (a.jour < b.jour ? 1 : -1)).slice(0, 24);
  const lien = await urlsSignees(recentes.map((p) => p.chemin));
  const ecran = document.createElement('div');
  ecran.className = 'film palier';
  ecran.setAttribute('role', 'dialog'); ecran.setAttribute('aria-label', `${palier} jours à deux`);
  const coeurs = Array.from({ length: 14 }, (_, i) => `<i class="pluie" style="left:${(i * 7.3 + 3) % 100}%;animation-delay:${(i % 7) * 0.35}s;animation-duration:${3 + (i % 4) * 0.6}s"><svg width="${14 + (i % 3) * 6}" viewBox="0 0 24 24" aria-hidden="true">${coeurDuo()}</svg></i>`).join('');
  ecran.innerHTML = `${coeurs}
    <span class="tampon">${tampon(aujourdhui())}</span>
    <h1 class="h-jour" style="text-align:center">${palier}</h1>
    <p class="sous" style="text-align:center;font-size:17px;margin-top:-12px">${palier === 365 ? 'jours à deux. Votre année est complète.' : 'jours à deux'}</p>
    <div class="mosaique">${recentes.map((p) => `<img src="${esc(lien(p.chemin))}" alt="">`).join('')}</div>
    <button class="btn" style="background:#1E1A1B;max-width:320px">Continuer</button>`;
  document.body.appendChild(ecran);
  ecran.querySelector('.btn').onclick = () => ecran.remove();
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
    verifierPalier().catch(() => {});
  } catch (e) {
    app.innerHTML = `<p class="erreur">Oups : ${esc(e.message || e)}</p><button class="btn" style="background:#1E1A1B" onclick="location.reload()">Recharger</button>`;
  }
}

app.addEventListener('click', (e) => {
  const p = e.target.closest('[data-poster]');
  if (p) { choisir(p.dataset.poster, p.dataset.mode); return; }
  const li = e.target.closest('[data-lieu]');
  if (li) { editerLieu(li.dataset.lieu); return; }
  const lg = e.target.closest('[data-legende]');
  if (lg) { editerLegende(lg.dataset.legende); return; }
  const m = e.target.closest('[data-mois]');
  if (m && !m.disabled) { S.mois = moisSuivant(S.mois, Number(m.dataset.mois)); ecranCalendrier(); }
});
inCamera.onchange = () => inCamera.files[0] && apercu(inCamera.files[0]);
inGalerie.onchange = () => inGalerie.files[0] && apercu(inGalerie.files[0]);
window.addEventListener('hashchange', router);
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState === 'visible' && S.moi && !document.querySelector('.feuille, .film')) { await chargerTout().catch(() => {}); router(); }
});

const ecranDemarrage = () => `<div class="demarrage"><svg width="64" height="64" viewBox="0 0 24 24" aria-hidden="true">${coeurMoitie('#1F4D3A', '#8C1C32')}</svg><span>365 à deux</span></div>`;

async function demarrer() {
  if (!app.querySelector('.demarrage')) app.innerHTML = ecranDemarrage();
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
  // les têtes ne doivent jamais bloquer l'ouverture : 3 s maximum
  await Promise.all([chargerTout(), Promise.race([chargerTetes().catch(() => {}), new Promise((ok) => setTimeout(ok, 3000))])]);
  empreinte = calculerEmpreinte();
  router();
}

if (!configOk) {
  app.innerHTML = '<h1 class="h-moyen">Presque prêt</h1><p class="sous">Il reste à remplir le fichier config.js avec l\'adresse et la clé de ton projet Supabase (voir le guide).</p>';
} else {
  demarrer().catch((e) => { app.innerHTML = `<p class="erreur">Connexion impossible : ${esc(e.message || e)}</p>`; });
}
