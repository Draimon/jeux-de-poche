// Jeux de poche : tous les jeux de l'iPhone à la même adresse (accueil = menu). Premier jeu : Lire, dès 4 ans. Aucun échec possible, aucune consigne à lire.
// RIEN DE PERSONNEL DANS CE DÉPÔT : prénom, progression et voix enregistrées restent dans le téléphone (localStorage + IndexedDB).
'use strict';
const VERSION = 10, app = document.getElementById('app'), $ = s => app.querySelector(s), $$ = s => [...app.querySelectorAll(s)];
// Appli installée sur un iPhone à encoche : marge du haut garantie, même si iOS annonce 0 (sinon les boutons passent sous la barre d'état)
const POSE = !!(navigator.standalone || matchMedia('(display-mode: standalone)').matches);
if (POSE && Math.max(screen.width, screen.height) >= 812) document.documentElement.style.setProperty('--haut', '62px');
const attends = ms => new Promise(r => setTimeout(r, window.__vite ? 0 : ms));
const hasard = l => l[Math.floor(Math.random() * l.length)], melange = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const echappe = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));

// ---------- Contenu ----------
// mot : [dessin, syllabes à l'oral, rime (ou ''), premier son (ou '')]
const MOTS = {
  chat:['🐱',['chat'],'a',''], rat:['🐀',['rat'],'a',''], chocolat:['🍫',['cho','co','la'],'a',''], loup:['🐺',['loup'],'ou','l'], hibou:['🦉',['i','bou'],'ou','i'], kangourou:['🦘',['kan','gou','rou'],'ou',''],
  lapin:['🐰',['la','pin'],'in','l'], pain:['🍞',['pain'],'in',''], sapin:['🎄',['sa','pin'],'in','s'], main:['✋',['main'],'in','m'],
  mouton:['🐑',['mou','ton'],'on','m'], cochon:['🐷',['co','chon'],'on',''], poisson:['🐟',['poi','sson'],'on',''], ballon:['🎈',['ba','llon'],'on',''], hérisson:['🦔',['é','ri','sson'],'on',''], pantalon:['👖',['pan','ta','lon'],'on',''],
  souris:['🐭',['sou','ri'],'i','s'], lit:['🛏️',['lit'],'i','l'], fourmi:['🐜',['four','mi'],'i',''],
  gâteau:['🎂',['gâ','teau'],'o',''], bateau:['⛵',['ba','teau'],'o',''], cadeau:['🎁',['ca','deau'],'o',''], château:['🏰',['châ','teau'],'o',''], moto:['🏍️',['mo','to'],'o','m'],
  dent:['🦷',['dent'],'an',''], éléphant:['🐘',['é','lé','phant'],'an',''], serpent:['🐍',['ser','pent'],'an','s'],
  maison:['🏠',['mai','son'],'','m'], avion:['✈️',['a','vion'],'','a'], ananas:['🍍',['a','na','na'],'','a'], abeille:['🐝',null,'','a'], soleil:['☀️',['so','leil'],'','s'], lune:['🌙',null,'','l'], canapé:['🛋️',['ca','na','pé'],'',''], nez:['👃',['nez'],'',''], île:['🏝️',null,'','i'], orange:['🍊',null,'','']
};
// lettre : [son de secours pour la voix de synthèse, mot repère, traits à suivre du doigt dans un carré 100 x 100]
const LETTRES = {
  a:['a','avion',[[[50,10],[20,90]],[[50,10],[80,90]],[[31,62],[69,62]]]], i:['i','île',[[[50,10],[50,90]]]],
  o:['o','orange',[Array.from({ length:25 }, (_, k) => [50 - Math.sin(k / 24 * 6.283) * 36, 50 - Math.cos(k / 24 * 6.283) * 40])]],
  m:['meu','moto',[[[18,90],[18,10],[50,58],[82,10],[82,90]]]], s:['seu','soleil',[[[76,22],[62,12],[45,10],[29,17],[24,31],[34,44],[52,51],[69,59],[77,72],[69,85],[52,90],[35,88],[22,77]]]], l:['leu','lune',[[[28,10],[28,90],[76,90]]]]
};
const ILES = [
  { n:'L\'île des oreilles', e:'👂', c:'#ffcf8a', l:[
    { e:'🥁', q:[['syl',2,6]] }, { e:'🐰', q:[['rime',2,6]] }, { e:'🥁', q:[['syl',3,7]] }, { e:'☀️', q:[['prem',2,6]] }, { e:'⛵', q:[['rime',3,7]] }, { e:'🌙', q:[['prem',3,7]] }, { e:'🏆', q:[['syl',3,3],['rime',3,3],['prem',3,3]] } ] },
  { n:'L\'île des lettres', e:'🔤', c:'#a9e6c0', l:[
    { e:'A I', s:'ai', n:'ai' }, { e:'O', s:'aio', n:'o' }, { e:'M', s:'aiom', n:'m' }, { e:'S', s:'aioms', n:'s' }, { e:'L', s:'aiomsl', n:'l' }, { e:'🏆', s:'aiomsl', n:'' } ] },
  { n:'L\'île des syllabes', e:'🧩', c:'#c9c3f3', l:[
    { e:'MA', sy:['ma','mi','mo'], n:['ma','mi','mo'] }, { e:'SA', sy:['sa','si','so','ma','mi','mo'], n:['sa','si','so'] }, { e:'LA', sy:['la','li','lo','sa','si','so','ma','mi','mo'], n:['la','li','lo'] }, { e:'🏆', sy:['la','li','lo','sa','si','so','ma','mi','mo'], n:[] } ] }
];
// ce que la voix du téléphone doit lire pour bien prononcer
const SYLL = { ma:'ma', mi:'mi', mo:'mot', sa:'ça', si:'si', so:'seau', la:'la', li:'lit', lo:'lot', do:'deau', hi:'i', ch:'chant:ch' };
const ditSyl = x => SYLL[x] || x;
// mots à lire : syllabes, puis l'image qui apparaît quand elle a trouvé
const LUS = { ami:[['a','mi'],'🧑‍🤝‍🧑'], lama:[['la','ma'],'🦙'], mimi:[['mi','mi'],'😺'], solo:[['so','lo'],'🎤'], sali:[['sa','li'],'🧼'], papa:[['pa','pa'],'👨'], moto:[['mo','to'],'🏍️'], loto:[['lo','to'],'🎱'], tutu:[['tu','tu'],'🩰'], domino:[['do','mi','no'],'🎲'], lavabo:[['la','va','bo'],'🚰'], animal:[['a','ni','mal'],'🐾'] };
const LUS2 = { vélo:[['vé','lo'],'🚲'], tomate:[['to','mate'],'🍅'], robe:[['robe'],'👗'], lune:[['lune'],'🌙'], banane:[['ba','nane'],'🍌'], salade:[['sa','lade'],'🥗'], cabane:[['ca','bane'],'🛖'], école:[['é','cole'],'🏫'], pirate:[['pi','rate'],'🏴‍☠️'], tulipe:[['tu','lipe'],'🌷'], patate:[['pa','tate'],'🥔'], café:[['ca','fé'],'☕'] };
const SONS2 = ['ou','on','ch','an','oi'], LUS3 = { chou:[['chou'],'🥬'], hibou:[['hi','bou'],'🦉'], mouton:[['mou','ton'],'🐑'], cochon:[['co','chon'],'🐷'], ballon:[['ba','llon'],'🎈'], maman:[['ma','man'],'👩'], loup:[['loup'],'🐺'], chat:[['chat'],'🐱'], roi:[['roi'],'🤴'], poisson:[['poi','sson'],'🐟'] };
const TOUSLUS = { ...LUS, ...LUS2, ...LUS3 };
// phrases à lire : la bonne image prouve qu'elle a compris
const PHR = [['Papa a un vélo.','👨🚲'], ['Le chat a vu la lune.','🐱🌙'], ['Maman a une salade.','👩🥗'], ['Le lama a un ballon.','🦙🎈'], ['Le mouton a vu le loup.','🐑🐺'], ['Le cochon a une moto.','🐷🏍️'], ['Le hibou a un chou.','🦉🥬'], ['Le roi a un lama.','🤴🦙'], ['Maman a une tulipe.','👩🌷'], ['Le pirate a un chat.','🏴‍☠️🐱'], ['Papa a vu un poisson.','👨🐟'], ['Le loup a une robe.','🐺👗']];
const NOMS = { a:'a', b:'bé', c:'cé', d:'dé', e:'e', f:'effe', g:'gé', h:'ache', i:'i', j:'ji', k:'ka', l:'elle', m:'aime', n:'haine', o:'o', p:'pé', q:'ku', r:'erre', s:'esse', t:'té', u:'u', v:'vé', w:'double vé', x:'ixe', y:'i grec', z:'zède' };
const CADEAUX = ['🦄','🐬','🦋','🐙','🦊','🐧','🌈','🚀','🐢','🦜','🍭','👑','🐳','🦁','🎠','🐨','🐞'];
const CLIPS = [ ...Object.keys(LETTRES).map(l => ['son:' + l, 'Le son ' + l.toUpperCase(), { a:'« aaa »', i:'« iii »', o:'« ooo »', m:'« mmmm », pas « ème »', s:'« ssss », pas « esse »', l:'« llll », pas « elle »' }[l]]), ['bravo1','Bravo 1','par exemple « Bravo ! »'], ['bravo2','Bravo 2','par exemple « Super, ma chérie ! »'], ['presque','Encouragement','par exemple « Presque ! Écoute encore. »'] ];

// ---------- Mémoire du téléphone ----------
const CLE = 'ile-aux-sons' /* ancien nom, gardé : c'est là que sont la progression et les voix */, vide = () => ({ prenom:'', faits:{}, items:{}, jours:{}, essai:'', voix:'', demo:0, mesBravos:0, tel:0, marche:0, suite:[], cmarche:0, csuite:[], ouies:[] });
let D = vide(); try { D = Object.assign(vide(), JSON.parse(localStorage.getItem(CLE) || '{}')); } catch(_){}
const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(D)); } catch(_){} };
const clips = {}; let base = null;
const ouvreBase = () => new Promise(r => { try { const q = indexedDB.open(CLE, 1); q.onupgradeneeded = () => q.result.createObjectStore('voix'); q.onsuccess = () => r(q.result); q.onerror = () => r(null); } catch(_) { r(null); } });
const magasin = (mode, f) => new Promise(r => { if (!base) return r(null); const t = base.transaction('voix', mode), q = f(t.objectStore('voix')); t.oncomplete = () => r(q && q.result); t.onerror = t.onabort = () => r(null); });
function poseClip(k, v){ if (clips[k]) URL.revokeObjectURL(clips[k].url); if (v) clips[k] = { ...v, url:URL.createObjectURL(new Blob([v.data], { type:v.type })) }; else delete clips[k]; }
async function chargeClips(){ base = await ouvreBase(); const ks = await magasin('readonly', s => s.getAllKeys()) || [], vs = await magasin('readonly', s => s.getAll()) || []; ks.forEach((k, i) => poseClip(k, vs[i])); }
async function gardeClip(k, v){ const ok = await magasin('readwrite', s => v ? s.put(v, k) : s.delete(k)); poseClip(k, v); return !v || ok !== null; }

// ---------- Voix et sons ----------
let tour = 0;                                    // change à chaque écran : les enchaînements en cours s'arrêtent d'eux-mêmes
const lecteur = new Audio(); lecteur.setAttribute('playsinline', '');
let finSon = null, debloque = false, ac = null;
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
addEventListener('click', () => { if (ac && ac.state !== 'running') ac.resume().catch(() => {}); if (debloque) return; debloque = true; if (!finSon) { lecteur.src = SILENCE; lecteur.play().catch(() => {}); } }, true);
function joue(url, vitesse = 1){ return new Promise(r => { const fin = () => { if (finSon === fin) finSon = null; clearTimeout(m); r(); }; if (finSon) finSon(); finSon = fin; const m = setTimeout(fin, 12000); lecteur.onended = lecteur.onerror = fin; lecteur.src = url; lecteur.preservesPitch = lecteur.webkitPreservesPitch = vitesse === 1; lecteur.playbackRate = vitesse; lecteur.play().catch(fin); }); }
function bip(f, d, t0 = 0){ try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(), q = ac.currentTime + t0; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.2, q); g.gain.exponentialRampToValueAtTime(.001, q + d); o.connect(g); g.connect(ac.destination); o.start(q); o.stop(q + d); } catch(_){} }
const sonBon = () => [659, 880, 1175].forEach((f, i) => bip(f, .25, i * .1));
// Voix du téléphone : les voix « gadget » très robotiques d'iOS passent en dernier, une voix de femme en premier
const GADGET = /eddy|flo\b|grand|reed|rocko|sandy|shelley|eloquence/i, FEMME = /audrey|aur[ée]lie|am[ée]lie|marie|virginie|c[ée]line|chantal|denise|vivienne|hortense|julie|[ée]lo[ïi]se/i;
let voix = null, VOIX = [];
const notesVoix = v => (GADGET.test(v.name + v.voiceURI) ? -20 : 0) + (FEMME.test(v.name) ? 8 : 0) + (/premium/i.test(v.name + v.voiceURI) ? 5 : /enhanced|améliorée|natural/i.test(v.name + v.voiceURI) ? 4 : 0) + (/fr.FR/i.test(v.lang) ? 2 : 0);
const choisitVoix = () => { try { VOIX = speechSynthesis.getVoices().filter(x => /^fr/i.test(x.lang)).sort((a, b) => notesVoix(b) - notesVoix(a)); voix = VOIX.find(x => x.voiceURI === D.voix) || VOIX[0] || null; } catch(_){} };
choisitVoix(); try { speechSynthesis.onvoiceschanged = choisitVoix; } catch(_){}
// Voix douce : phrases enregistrées à l'avance (voix-douce.bin, fabriqué par jeux-de-poche-outils/phrases.py). Jamais le prénom : il n'est que dans le téléphone.
const DOUCE = {}, sansNom = t => D.prenom ? t.split(' ' + D.prenom).join('') : t;
async function chargeDouce(){ for (let e = 0; e < 3; e++) { try { const rep = await fetch('voix-douce.bin?v=3'); if (!rep.ok) throw 0; const b = await rep.arrayBuffer(), n = new DataView(b).getUint32(0, true), x = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); for (const t in x) DOUCE[t] = URL.createObjectURL(new Blob([new Uint8Array(b, 4 + n + x[t][0], x[t][1])], { type:'audio/mp4' })); return; } catch(_) { await new Promise(r => setTimeout(r, 2000)); } } }
let phrase = null;                               // gardée en variable : sinon iOS peut l'oublier et ne jamais signaler la fin
function synthese(txt, lent = .9, tel = D.tel){ if (!tel && !window.__vite && DOUCE[sansNom(txt)]) return joue(DOUCE[sansNom(txt)]); return new Promise(r => { if (window.__vite) return r(); let f = 0; const fin = () => { if (!f) { f = 1; clearTimeout(m); r(); } }, m = setTimeout(fin, 1800 + txt.length * 120); try { phrase = new SpeechSynthesisUtterance(txt); phrase.lang = 'fr-FR'; if (voix) phrase.voice = voix; phrase.rate = lent; phrase.onend = phrase.onerror = fin; speechSynthesis.speak(phrase); } catch(_) { fin(); } }); }
const dis = async (txt, cle, lent) => { const n = tour; if (cle && clips[cle]) await joue(clips[cle].url); else await synthese(txt, lent); return n === tour; };   // faux si l'écran a changé
const son = l => dis(!D.tel && DOUCE['chant:' + l] ? 'chant:' + l : LETTRES[l][0], '', .7);
function silence(){ tour++; try { speechSynthesis.cancel(); } catch(_){} try { lecteur.pause(); } catch(_){} if (finSon) finSon(); coupeMicro(); return tour; }
const BRAVOS = ['Bravo !', 'Super !', 'Génial !', 'Oui, c\'est ça !', 'Magnifique !', 'Youpi !', 'Quel talent !', 'Waouh !', 'Bien joué !', 'Tu y arrives très bien !'], ENCORE = ['Presque ! Écoute encore.', 'Pas tout à fait. Écoute bien !', 'Oh, presque ! On réessaie ?', 'Tu y es presque. Écoute !'];
let dernier = '';
const varie = l => dernier = hasard(l.filter(x => x !== dernier));                      // jamais deux fois la même phrase de suite
const bravo = () => { const t = varie(BRAVOS); return dis(D.prenom && Math.random() < .25 ? 'Bravo ' + D.prenom + ' !' : t, '', 1); };
const presque = () => dis(varie(ENCORE));
document.addEventListener('visibilitychange', () => { if (document.hidden) { compteTemps(); coupeMicro(); try { speechSynthesis.cancel(); lecteur.pause(); } catch(_){} if (finSon) finSon(); } else { debut = Date.now(); if ($('#maj')) miseAJour(); } });

// ---------- Micro : enregistrer puis réécouter, jamais noter ----------
let flux = null, enreg = null, micMort = false;
function coupeMicro(){ if (enreg && enreg.state !== 'inactive') try { enreg.stop(); } catch(_){} if (flux) flux.getTracks().forEach(t => t.stop()); flux = null; }
async function enregistre(ms){   // rend { data, type } ou null ; le micro est toujours coupé avant la réécoute (sinon l'iPhone baisse le son)
  try { flux = await navigator.mediaDevices.getUserMedia({ audio:{ echoCancellation:false, noiseSuppression:true, autoGainControl:true } }); } catch(e) { enregistre.erreur = e.name || 'erreur'; return null; }
  try {
    const type = ['audio/mp4', 'audio/webm'].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || '', bouts = []; enreg = new MediaRecorder(flux, type ? { mimeType:type } : {});
    const fini = new Promise(r => { enreg.onstop = r; enreg.onerror = r; }); enreg.ondataavailable = e => e.data.size && bouts.push(e.data); enreg.start(); if ($('.micro')) { $('.micro').classList.remove('appel'); $('.micro').classList.add('rec'); } enregistre.demarre && enregistre.demarre();
    const m = setTimeout(coupeMicro, ms); await fini; clearTimeout(m); coupeMicro(); await attends(250);
    const b = new Blob(bouts, { type:enreg.mimeType || type }); return b.size ? { data:await b.arrayBuffer(), type:b.type } : null;
  } catch(e) { enregistre.erreur = e.name || 'erreur'; coupeMicro(); return null; }
}

const SEUIL = .05;   // question fermée : on accepte dès que c'est plausible, mieux vaut un bravo de trop qu'un refus à tort
async function comprend(v, attendu, m){ let b; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); b = await ac.decodeAudioData(v.data.slice(0)); } catch(_) { return { voix:true, bien:true }; }
  const d = b.getChannelData(0), p = Math.floor(b.sampleRate / 50); let fort = 0; for (let i = 0; i + p < d.length; i += p) { let e = 0; for (let j = 0; j < p; j++) e += d[i + j] * d[i + j]; fort = Math.max(fort, Math.sqrt(e / p)); } if (fort < .012) return { voix:false };
  const debutMic = Math.floor(b.sampleRate * .12), o = Oreille.entend(d.subarray(debutMic), b.sampleRate, attendu, GROUPES[m] || m); if (!o) return { voix:true, bien:true };   // sans le petit bruit d'ouverture du micro ; oreille pas chargée : on la croit
  D.ouies.push([attendu, o.mieux === '0' ? '?' : o.mieux, Math.round(o.p * 100), Math.round(fort * 1000)]); D.ouies = D.ouies.slice(-60); sauver(); return { voix:true, bien:o.p >= SEUIL }; }
function clignote(){ const m = $('.micro'); if (!m) return; m.classList.add('appel'); const n = tour; setTimeout(async () => { if (n === tour && $('.appel')) dis('Appuie sur le gros bouton rouge qui clignote, et parle !', '', .85); }, 9000); }
const ouvreMicro = court => court ? 'Appuie sur le micro, et dis-la !' : 'Pour répondre, tu vas parler dans le micro. Appuie une fois sur le gros bouton rouge qui clignote. Quand il devient vert, dis-la bien fort !';
async function duree(v){ try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const b = await ac.decodeAudioData(v.data.slice(0)), d = b.getChannelData(0), p = Math.floor(b.sampleRate / 50), e = []; for (let i = Math.floor(b.sampleRate * .12); i + p < d.length; i += p) { let x = 0; for (let j = 0; j < p; j++) x += d[i + j] * d[i + j]; e.push(Math.sqrt(x / p)); } const m = Math.max(...e); return m < .012 ? 0 : e.filter(x => x > Math.max(.006, m / 14)).length / 50; } catch(_) { return 9; } }   // secondes de parole
function sansMicro(){ silence(); enLecon = false; app.innerHTML = `<div class="haut">${RETOUR}<div class="titre">Parler</div></div><div class="scene">${MASCOTTE}<div class="titre" style="flex:none;text-align:center">🎤 Le micro est bloqué.<br><br>Parents : fermez puis rouvrez l'appli, et acceptez le micro.</div></div>`; $('#x').onclick = () => menu(); }

// ---------- Progression : ce qui est raté revient plus souvent, ce qui est su revient de temps en temps ----------
const jour = () => new Date().toLocaleDateString('sv');
let debut = Date.now(); function compteTemps(){ if (enLecon) D.jours[jour()] = (D.jours[jour()] || 0) + Math.min(600, (Date.now() - debut) / 1000); debut = Date.now(); sauver(); }
let enLecon = false;
function note(k, bien){ const i = D.items[k] || { b:0, n:0, r:0 }; i.n++; if (bien) i.r++; i.b = Math.max(0, Math.min(4, i.b + (bien ? 1 : -1))); i.t = Date.now(); D.items[k] = i; sauver(); }
function poids(k){ const i = D.items[k]; if (!i) return 1.2; return (1 / (1 + i.b)) * (1 + Math.min(8, (Date.now() - i.t) / 864e5 / Math.pow(2, i.b))); }
function pioche(l, cle, deja = []){ const c = l.filter(x => !deja.includes(x)), v = c.length ? c : l; let s = v.reduce((a, x) => a + poids(cle(x)), 0) * Math.random(); for (const x of v) if ((s -= poids(cle(x))) <= 0) return x; return v[v.length - 1]; }

// ---------- Dessins ----------
const RETOUR = '<button class="rond retour" id="x" aria-label="Retour"><svg viewBox="0 0 40 40"><path d="M22 7 L9 20 L22 33 M10 20 H33" fill="none" stroke="#fff" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';   // une page en arrière, toujours au même endroit
const MASCOTTE = '<svg class="mascotte" viewBox="0 0 100 100"><path d="M50 12 L57 3 L58 13 L70 8 L68 19 L81 19 L76 30 L90 36 L82 45 L94 55 L83 61 L90 74 L77 75 L77 88 L65 84 L58 95 L50 87 L42 95 L35 84 L23 88 L23 75 L10 74 L17 61 L6 55 L18 45 L10 36 L24 30 L19 19 L32 19 L30 8 L42 13 L43 3 Z" fill="#fff" stroke="#b7cbe0" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="50" cy="48" rx="28" ry="22" fill="#ffe3cf"/><circle cx="39" cy="44" r="6" fill="#27405e"/><circle cx="61" cy="44" r="6" fill="#27405e"/><circle cx="41" cy="42" r="2" fill="#fff"/><circle cx="63" cy="42" r="2" fill="#fff"/><path d="M40 54 H60 A10 9 0 0 1 40 54 Z" fill="#c0456b"/><circle cx="29" cy="53" r="4" fill="#ffb3a6"/><circle cx="71" cy="53" r="4" fill="#ffb3a6"/></svg>';
function confettis(l, n = 16){ for (let i = 0; i < n; i++) { const e = document.createElement('div'); e.className = 'confetti'; e.textContent = hasard(l); e.style.left = Math.random() * 95 + '%'; e.style.animationDelay = Math.random() * .8 + 's'; document.body.appendChild(e); setTimeout(() => e.remove(), 3600); } }

// ---------- Accueil ----------
const cleLecon = (i, j) => i + '-' + j, suivante = i => { const j = ILES[i].l.findIndex((_, k) => !D.faits[cleLecon(i, k)]); return j < 0 ? ILES[i].l.length : j; };
function depart(){   // un premier toucher est obligatoire sur iPhone avant tout son
  silence(); app.innerHTML = `<div class="scene">${MASCOTTE.replace('mascotte"', 'mascotte" style="width:55vw;max-width:300px"')}<button class="gros" style="font-size:54px;padding:20px 52px">▶️</button></div>`;
  $('.gros').onclick = async e => { if (e.currentTarget.disabled) return; e.currentTarget.disabled = true; const n = tour, ok = await autoriseMicro(); if (n !== tour) return; if (ok) entre(); else microRefuse(); };
  // mise à jour faite ici, avant le premier toucher : sinon la page se recharge au menu et l'iPhone redemande le micro
  const n = tour; fetch('version.json?' + Date.now(), { cache:'no-store' }).then(x => x.json()).then(({ v }) => { if (n === tour && !$('.gros').disabled && v > VERSION && sessionStorage.maj !== String(v)) { sessionStorage.maj = v; location.replace('./?m=' + v + '-' + Date.now()); } }).catch(() => {});
}
const entre = () => { if (!D.prenom && !D.essai && !Object.keys(D.faits).length) premiere(); else menu(true); };
// Le micro est demandé au lancement, quand un parent tient le téléphone, jamais au milieu du jeu
async function autoriseMicro(){ if (!(navigator.mediaDevices && window.MediaRecorder)) return true;
  try { if ((await navigator.permissions.query({ name:'microphone' })).state === 'granted') return true; } catch(_){}   // certains iPhone ne savent pas répondre
  app.innerHTML = `<div class="scene">${MASCOTTE}<div class="titre" style="flex:none;text-align:center">🎤 Pour les parents<br><br>Touchez « Autoriser » pour que l'appli puisse l'écouter.</div></div>`;
  try { (await navigator.mediaDevices.getUserMedia({ audio:true })).getTracks().forEach(t => t.stop()); return true; } catch(_) { return false; } }
function microRefuse(){ silence(); app.innerHTML = `<div class="scene">${MASCOTTE}<div class="titre" style="flex:none;text-align:center">🎤 Le micro est bloqué</div><p style="color:#fff;font-size:18px;line-height:1.5;text-align:center;max-width:420px;margin:0">Pour les parents : fermez complètement l'appli, rouvrez-la, puis touchez « Autoriser ».<br><br>Si rien ne s'affiche : Réglages de l'iPhone, Apps, Safari, Micro, puis « Demander » ou « Autoriser ».</p><div class="bas"><button class="gros" id="encore" style="font-size:22px">Réessayer</button><button id="sans" style="font-size:18px">Jouer sans le micro</button></div></div>`;
  $('#encore').onclick = async () => { const n = tour, ok = await autoriseMicro(); if (n === tour) ok ? entre() : microRefuse(); }; $('#sans').onclick = entre; }
function premiere(){
  silence(); const pose = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  app.innerHTML = `<div class="haut"><div class="titre">Pour les parents</div></div><div class="parents">${pose ? '' : '<p><b>D\'abord, installez l\'appli :</b> dans Safari, touchez Partager, puis « Sur l\'écran d\'accueil », et ouvrez-la depuis l\'icône. La progression faite ici ne suivrait pas.</p>'}<h3>Prénom de l'enfant</h3><p>Il reste dans ce téléphone.</p><input type="text" id="p" maxlength="20" autocomplete="off"> <p><button id="ok">Continuer</button></p></div>`;
  $('#ok').onclick = () => { D.prenom = $('#p').value.trim(); D.essai = D.essai || 'à faire'; sauver(); parents(); };
}
// Menu des jeux : pour en ajouter un, une ligne dans JEUX_MENU
const JEUX_MENU = [{ n:'Lire', e:'📖', c:'#ffcf8a', f:() => accueil(true) }, { n:'Parler', e:'🎤', c:'#f7b6c8', f:() => parler() }, { n:'Compter', e:'🔢', c:'#a9e6c0', f:() => compter() }];
function porte(){   // un simple toucher, puis un calcul : pas d'appui long, peu fiable et invisible sur iPhone
  silence(); const x = 6 + Math.floor(Math.random() * 4), y = 5 + Math.floor(Math.random() * 4), t = x + y;
  app.innerHTML = `<div class="haut">${RETOUR}<div class="titre">Pour les parents</div></div><div class="scene"><div class="titre" style="flex:none;font-size:44px">${x} + ${y} = ?</div><div class="choix">${melange([t, t - 2, t + 1, t + 3]).map(n => `<button class="carte" data-n="${n}" style="font-size:46px">${n}</button>`).join('')}</div></div>`;
  $('#x').onclick = () => menu(); $$('[data-n]').forEach(b => b.onclick = () => +b.dataset.n === t ? parents() : menu());
}
async function miseAJour(demande){   // seule au menu ; avec le bouton, dit toujours le résultat
  const b = () => $('#maj'); if (demande && b()) b().textContent = 'Je cherche…';
  try { const v = (await (await fetch('version.json?' + Date.now(), { cache:'no-store' })).json()).v; if (!b()) return;
    if (v > VERSION && (demande || sessionStorage.maj !== String(v))) { sessionStorage.maj = v; b().textContent = 'Mise à jour…'; location.replace('./?m=' + v + '-' + Date.now()); return; }
    if (demande) b().textContent = v > VERSION ? 'Version ' + v + ' disponible' : 'Version ' + VERSION + ' · À jour ✓';
  } catch(_) { if (demande && b()) b().textContent = 'Pas de réseau, réessayez'; }
}
function menu(salut){
  silence(); enLecon = false;
  app.innerHTML = `<div class="haut"><div class="titre">${echappe(D.prenom || 'Jeux de poche')}</div></div><div class="scene">${MASCOTTE}<div class="choix">${JEUX_MENU.map((J, i) => `<button class="carte jeu" data-m="${i}" style="background:${J.c}${J.f ? '' : ';opacity:.5'}"><span>${J.e}</span><b>${J.n}${J.f ? '' : ' 🔒'}</b></button>`).join('')}</div><div class="bas"><button id="roue">⚙️ Parents</button><button id="maj">Version ${VERSION} · Mettre à jour</button></div></div>`;
  $$('[data-m]').forEach(b => b.onclick = () => { const J = JEUX_MENU[+b.dataset.m]; if (J.f) J.f(); else { silence(); bip(220, .2); synthese('Ce jeu arrive bientôt !'); } });
  $('#roue').onclick = porte;
  if (salut) dis(`Bonjour ${D.prenom} ! À quoi on joue ?`);
  $('#maj').onclick = () => miseAJour(true); miseAJour();
}
function accueil(salut){
  silence(); enLecon = false;
  app.innerHTML = `<div class="haut">${RETOUR}<div class="titre">Lire</div><button class="rond" id="album">🎁</button></div><div class="voyage">` + ILES.map((I, i) => { const s = suivante(i); return `<div class="ile" style="background:${I.c}${I.l.length ? '' : ';opacity:.55'}"><h2>${I.e} ${I.n}</h2>` + (I.l.length ? I.l.map((L, j) => `<div class="pas" style="padding-left:${38 + Math.sin(j * 1.25) * 27}%"><button data-i="${i}" data-j="${j}" class="${j < s ? 'fait' : j === s ? 'suite' : 'ferme'}" style="margin-left:-39px${L.e.length === 3 ? ';font-size:28px' : ''}">${L.e}</button></div>`).join('') : '<p style="text-align:center;font-size:40px;margin:6px">🔒</p>') + '</div>'; }).join('') + '</div>';
  $$('.pas button').forEach(b => b.onclick = () => { const i = +b.dataset.i, j = +b.dataset.j; if (j <= suivante(i)) lecon(i, j); else { bip(220, .2); synthese('Pas encore ! Touche le rond qui bouge.'); } });
  $('#album').onclick = album;
  $('#x').onclick = () => menu();
  if (salut) dis('On joue avec les sons !');
}
function album(){ silence(); const n = Object.keys(D.faits).length; app.innerHTML = `<div class="haut">${RETOUR}<div class="titre">Mes cadeaux</div></div><div class="scene"><div class="choix" style="gap:14px">${CADEAUX.map((c, i) => `<div class="carte" style="width:20vw;max-width:96px;height:20vw;max-height:96px;font-size:min(12vw,54px);${i < n ? '' : 'filter:brightness(0);opacity:.2'}">${c}</div>`).join('')}</div></div>`; $('#x').onclick = () => accueil(); }

// ---------- Parler : elle voit une lettre et la dit. Les lettres de son prénom d'abord, puis de nouvelles petit à petit ----------
function lettresAParler(){ const p = D.prenom.normalize('NFD').toLowerCase().replace(/[^a-z]/g, ''), sues = Object.keys(D.items).filter(k => k.startsWith('dit:') && D.items[k].b >= 2).length; return [...new Set([...p, ...'aiomsl', ...[...'eturnpdbvfjcgkhqzwxy'].slice(0, 2 + sues)])]; }
const MARCHES = ['Lettres', 'Syllabes à répéter', 'Syllabes à lire', 'Mots à lire', 'Plus de mots', 'Sons à deux lettres', 'Petites phrases'], GROUPES = ['l', 's', 's', 'w', 'w2', 'w3'], CLEM = ['dit:', 'rep:', 'dit:', 'mot:', 'mot2:', 'duo:', 'phr:'], MONTE = ['', 'Tu connais bien tes lettres ! On passe aux syllabes.', 'Tu répètes très bien ! Maintenant, on va lire des syllabes.', 'Tu sais lire des syllabes ! On essaie des mots ?', 'Tu lis déjà des mots ! En voilà de nouveaux.', 'Bravo ! Maintenant, on apprend les lettres qui se mettent ensemble pour faire un nouveau son.', 'Tu lis très bien ! On essaie des petites phrases ?'];
const solides = p => Object.keys(D.items).filter(k => k.startsWith(p) && D.items[k].b >= 2).length;
function choixMarche(m){   // ce qu'on peut demander sur cette marche : de plus en plus de choses à mesure que c'est su
  if (m === 0) return lettresAParler(); if (m === 3) return Object.keys(LUS).slice(0, 5 + solides('mot:') * 2);
  if (m === 4) return Object.keys(LUS2).slice(0, 5 + solides('mot2:') * 2); if (m === 5) return [...SONS2, ...Object.keys(LUS3).slice(0, solides('duo:') * 2)]; if (m === 6) return PHR.map((_, i) => i).slice(0, 5 + solides('phr:') * 2);
  const sus = Object.keys(D.items).filter(k => /^(rep|dit):..$/.test(k) && D.items[k].b >= 2).length; return ['ma','mi','mo','sa','si','so','la','li','lo','pa','pi','po','ta','ti','to'].slice(0, 9 + Math.max(0, sus - 3));
}
function parler(){ silence(); micMort = false; enLecon = true; debut = Date.now(); const q = [], deja = [];
  for (let k = 0; k < 6; k++) { const M = D.marche, m = M && k === 1 ? M - 1 : M && k === 4 ? (M < 4 ? 0 : 2 + Math.floor(Math.random() * (M - 2))) : M, x = pioche(choixMarche(m), c => CLEM[m] + c, deja); deja.push(x); q.push({ t:m === 6 ? 'phrase' : 'dit', x, m }); }   // deux questions de révision par partie
  L = { i:0, j:0, def:{ libre:1 }, q, k:0, vus:[] }; suite(); }
// elle monte avec 8 bonnes réponses sur les 10 dernières et 5 choses vraiment sues ; elle redescend, sans qu'on le lui dise, si presque rien ne passe
function avance(m, bien){ if (!L.def.libre || m !== D.marche) return; D.suite.push(bien ? 1 : 0); D.suite = D.suite.slice(-10); const b = D.suite.reduce((a, x) => a + x, 0); if (b >= 8 && D.marche < 6 && choixMarche(m).filter(x => (D.items[CLEM[m] + x] || { b:0 }).b >= 2).length >= 5) { D.marche++; D.suite = []; L.monte = MONTE[D.marche]; } else if (D.suite.length >= 8 && b <= 2 && D.marche) { D.marche--; D.suite = []; } sauver(); }

// ---------- Compter : même escalier que Parler. Les nombres vont jusqu'à 3, puis 5, 10, 20, à mesure qu'ils sont sus ----------
const NOMBRES = 'zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf vingt'.split(' ');
const CHOSES = [['🥕','les carottes'], ['🍎','les pommes'], ['🍓','les fraises'], ['🌸','les fleurs'], ['🐟','les poissons'], ['⭐','les étoiles']];
const GOURMANDS = [['🐰','🥕','Le lapin','carotte'], ['🐵','🍌','Le singe','banane'], ['🐭','🧀','La souris','fromage'], ['🐻','🍓','L\'ours','fraise']];
const veut = (g, n) => `${g[2]} veut ${n === 1 && g[3] !== 'fromage' ? 'une' : NOMBRES[n]} ${g[3]}${n > 1 ? 's' : ''}. Donne-lui !`;
const CMARCHES = ['Compter', 'Dire le chiffre', 'Donner', 'Coup d\'œil', 'Plus, moins, après', 'Additions'], CJEUX = ['compte', 'chiffre', 'donne', 'oeil', 'range', 'ajoute'], CCLE = ['cpt:', 'chf:', 'don:', 'oeil:', 'ran:', 'add:'], CPLAFOND = [10, 20, 10, 6, 10, 10];
const CMONTE = ['', 'Tu comptes très bien ! Maintenant, tu vas dire les chiffres.', 'Tu connais tes chiffres ! Maintenant, on donne à manger aux animaux.', 'Tu donnes le bon nombre ! Maintenant, il faut regarder vite.', 'Quel œil ! Maintenant, on compare.', 'Tu es forte ! Maintenant, on ajoute.'];
const csu = k => (D.items[k] || { b:0 }).b >= 2;
function cniveau(m, n){ // tout ce qu'on peut demander quand on compte jusqu'à n
  const t = Array.from({ length:n }, (_, i) => i + 1); if (m < 4) return m === 1 && n >= 10 ? [0, ...t] : t;
  if (m === 4) return [...t.slice(0, -1).map(x => 'apres' + x), ...t.slice(1).flatMap(x => ['plus' + x, ...(x > 2 ? ['moins' + x] : [])])];
  const q = []; for (let a = 1; a < n; a++) for (let b = 1; b <= Math.min(a, 3) && a + b <= n; b++) q.push(a + '+' + b); return q; }
function cchoix(m){ let l = []; for (const n of [3, 5, 6, 10, 20]) { if (n > CPLAFOND[m] || (n === 6 && m !== 3)) continue; l = cniveau(m, n); if (l.filter(x => csu(CCLE[m] + x)).length < Math.ceil(l.length * .7)) break; } return l; }
function compter(){ silence(); micMort = false; enLecon = true; debut = Date.now(); const q = [], deja = [], M = D.cmarche;
  for (let k = 0; k < 6; k++) { const m = M && k === 1 ? M - 1 : M && k === 4 ? Math.floor(Math.random() * M) : M, dejaM = deja.filter(d => d[0] === m).map(d => d[1]), l = cchoix(m), x = pioche(l, c => CCLE[m] + c, dejaM.length >= l.length ? dejaM.slice(-1) : dejaM); deja.push([m, x]); q.push({ t:CJEUX[m], x, m }); }
  L = { i:0, j:0, def:{ libre:1 }, q, k:0, vus:[], c:1 }; suite(); }
function cavance(m, bien){ if (m !== D.cmarche) return; D.csuite.push(bien ? 1 : 0); D.csuite = D.csuite.slice(-10); const b = D.csuite.reduce((a, x) => a + x, 0), sus = Object.keys(D.items).filter(k => k.startsWith(CCLE[m]) && csu(k)).length; if (b >= 8 && m < 5 && sus >= 5) { D.cmarche++; D.csuite = []; L.monte = CMONTE[D.cmarche]; } else if (D.csuite.length >= 8 && b <= 2 && m) { D.cmarche--; D.csuite = []; } sauver(); }
const cote = n => n <= 3 ? 22 : n <= 6 ? 17 : 14, tas = (e, n, plus = '') => Array.from({ length:n }, () => `<button class="objet ${plus}">${e}</button>`).join('');
const voisins = (x, max = 20) => { const v = [x - 1, x + 1, x - 2, x + 2, x + 3].filter(n => n > 0 && n <= max); return melange([x, ...melange(v.slice(0, 3)).slice(0, 2)]); };
const chiffres = l => `<div class="choix trois chiffres">${l.map(n => `<button class="carte" data-n="${n}">${n}</button>`).join('')}</div>`;
const points = n => `<svg class="de" viewBox="0 0 90 90">${[[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]][n].map(i => `<circle cx="${20 + i % 3 * 25}" cy="${20 + Math.floor(i / 3) * 25}" r="9.5" fill="#1d3557"/>`).join('')}</svg>`;
const nouveau = q => { const n = !L.vus.includes(q.t); L.vus.push(q.t); return n; };   // la consigne longue une seule fois par partie
// question au micro : deux essais, puis on donne la réponse ; sans micro, elle touche le chiffre
function auMicro(q, cle, attendu, nombre, lance, reponse){ let essais = 0, occupe = false;
  const secours = () => { $('#act').outerHTML = chiffres(voisins(nombre)); let premier = true; $$('[data-n]').forEach(b => b.onclick = async () => { if (+b.dataset.n === nombre) { b.classList.add('bon'); cavance(q.m, premier); return reussi(q, cle, premier, reponse); } premier = false; silence(); b.classList.add('non'); bip(260, .18); presque(); }); };
  const pret = () => { $('#act').innerHTML = '<button class="micro">🎤</button>'; $('.micro').onclick = async () => { if (occupe) return; occupe = true; const k = silence(), v = await enregistre(2800); if (k !== tour) return; const mi = $('.micro'); if (mi) { mi.classList.remove('rec'); mi.textContent = '👂'; } occupe = false;
    if (!v) { micMort = true; return secours(); } const o = await comprend(v, attendu, 'n'); if (k !== tour) return;
    if (!o.voix) { pret(); if (await dis('Je n\'ai pas entendu. Appuie encore sur le bouton rouge, attends qu\'il soit vert, et parle bien fort !', '', .85)) clignote(); return; }
    essais++; if (o.bien) { cavance(q.m, essais === 1); return reussi(q, cle, essais === 1, reponse); }
    if (essais < 2) { pret(); if (await dis('Je n\'ai pas bien entendu. Appuie encore sur le micro !', '', .85)) clignote(); return; }
    cavance(q.m, false); note(cle, false); if (!q.bis) L.q.push({ ...q, bis:1 }); const n = silence(); if (!await dis('Ce n\'est pas grave ! Écoute bien.', '', .85) || !await reponse()) return; await attends(700); if (n !== tour) return; L.k++; suite(); }; };
  if (micMort || !(navigator.mediaDevices && window.MediaRecorder)) secours(); else pret(); $('#re').onclick = () => { if (!occupe) lance(true); }; }

// ---------- Leçon ----------
let L = null, gagne = false;                      // gagne : pendant le « Bravo », seul le bouton maison répond
addEventListener('click', e => { if (gagne && enLecon && !(e.target.closest && e.target.closest('#x'))) { e.stopPropagation(); e.preventDefault(); } }, true);
function questions(def){
  const q = [];
  if (def.q) def.q.forEach(([t, niv, n]) => { const deja = []; for (let k = 0; k < n; k++) {
      let x; if (t === 'syl') x = pioche(Object.keys(MOTS).filter(m => MOTS[m][1] && MOTS[m][1].length <= niv), m => 'syl:' + m, deja);
      else if (t === 'rime') { x = pioche([...new Set(Object.values(MOTS).map(m => m[2]).filter(Boolean))], r => 'rime:' + r, deja); }
      else x = pioche(['m', 's', 'l', 'a'], s => 'prem:' + s, deja);
      deja.push(x); if (t !== 'syl' && deja.length >= (t === 'rime' ? 7 : 4)) deja.splice(0, deja.length - 1); q.push({ t, x, niv }); } });
  else if (def.sy) {
    const c = x => 's:' + x, n = def.n.length ? def.n : melange(def.sy).slice(0, 3); n.forEach(x => q.push({ t:'fusion', x })); let av = []; const tire = () => { const x = pioche(def.sy, c, av); av = [x]; return x; };
    q.push({ t:'lis', x:tire() }, { t:'lis', x:tire() }, { t:'dit', x:hasard(n) }, { t:'compose', x:tire() }, { t:'lis', x:tire() }, { t:'compose', x:tire() }); if (!def.n.length) q.push({ t:'dit', x:tire() }, { t:'compose', x:tire() });
  }
  else {
    const s = [...def.s], neuf = [...def.n], vis = neuf.length ? neuf : melange(s).slice(0, 2); neuf.forEach(l => q.push({ t:'decouvre', x:l }));
    q.push({ t:'ecoute', x:vis[0] }); vis.forEach(l => q.push({ t:'trace', x:l })); q.push({ t:'echo', x:hasard(vis) });
    let av = ''; for (let k = 0; k < 4; k++) { av = k === 0 && neuf.length ? hasard(neuf) : pioche(s, l => 'l:' + l, [av]); q.push({ t:'ecoute', x:av }); } q.push({ t:'chasse', x:hasard(vis) });
    if (!neuf.length) { q.push({ t:'ecoute', x:pioche(s, l => 'l:' + l) }, { t:'chasse', x:pioche(s, l => 'l:' + l, vis) }); }
  }
  return melangeRevue(q, def);
}
const melangeRevue = (q, def) => def.q && def.q.length > 1 ? melange(q) : q;
function lecon(i, j){ silence(); enLecon = true; debut = Date.now(); const def = ILES[i].l[j]; L = { i, j, def, q:questions(def), k:0, faux:0 }; suite(); }
function suite(){ silence(); compteTemps(); if (L.k >= L.q.length) return fete(); const q = L.q[L.k]; JEUX[q.t](q); }
function cadre(html){ const n = silence(); gagne = false; app.innerHTML = `<div class="haut">${RETOUR}<div class="barre"><i style="width:${L.k / L.q.length * 100}%"></i></div><button class="rond" id="re">🔊</button></div><div class="scene">${html}</div>`; $('#x').onclick = () => { compteTemps(); L.def.libre ? menu() : accueil(); }; return n; }
async function reussi(q, cle, premier, apres){   // tout finit toujours bien ; une erreur fait seulement revenir la question une fois plus loin
  gagne = true; const n = ++tour; try { speechSynthesis.cancel(); } catch(_){} sonBon(); confettis(['⭐', '✨', '💛'], 8); if (cle) note(cle, premier); if (cle && !premier && !q.bis) L.q.push({ ...q, bis:1 });
  await attends(450); if (n !== tour) return; if (apres) { await apres(); if (n !== tour) return; } if (!await bravo() || n !== tour) return; await attends(350); if (n !== tour) return; L.k++; suite();
}
function choisir(q, cle, options, bonne, dessine, consigne, relit, apres, fait){   // jeu commun : écouter, puis toucher la bonne image ou la bonne lettre
  const n = cadre(consigne.html + `<div class="choix ${options.length > 2 ? 'trois' : ''}">` + options.map((o, k) => `<button class="carte" data-k="${k}">${dessine(o)}</button>`).join('') + '</div>'); let premier = true, m = n;
  const lance = async () => { m = silence(); $$('[data-k]').forEach(e => e.disabled = false); if (!await consigne.dit()) return; if (relit) for (let k = 0; k < options.length; k++) { const b = $(`[data-k="${k}"]`); if (b.classList.contains('non')) continue; b.classList.add('dit'); const ok = await relit(options[k]); b.classList.remove('dit'); if (!ok) return; await attends(200); if (m !== tour) return; } };
  $('#re').onclick = lance; const im = $('.image'); if (im) im.onclick = lance;
  $$('[data-k]').forEach(b => b.onclick = async () => { const o = options[+b.dataset.k]; $$('.dit').forEach(e => e.classList.remove('dit')); $$('[data-k]').forEach(e => e.disabled = true);
    if (o === bonne) { b.classList.add('bon'); if (fait) fait(premier); return reussi(q, cle, premier, apres); }
    premier = false; silence(); b.classList.add('non'); bip(260, .18); if (!await presque()) return; $$('[data-k]').forEach(e => e.disabled = false); lance(); });
  lance();
}
const image = m => `<button class="carte image">${MOTS[m][0]}</button>`;
const JEUX = {
  syl(q){ // taper une fois par syllabe
    const w = MOTS[q.x][1]; let c = 0, m, premier = true, pret = true; cadre(image(q.x) + '<div class="points"></div><button class="tambour">🥁</button>'); const pts = $('.points');
    const montre = async () => { pts.innerHTML = ''; for (const s of w) { pts.insertAdjacentHTML('beforeend', '<i class="ok"></i>'); bip(330, .15); if (!await dis(s, '', .8)) return false; } return true; };
    const nb = n => ['', 'une syllabe', 'deux syllabes', 'trois syllabes'][n], coup = async x => { const t = $('.tambour'); if (!t) return false; t.classList.add('tape'); bip(190, .16); pts.insertAdjacentHTML('beforeend', '<i class="ok"></i>'); const ok = await dis(x, '', .75); t.classList.remove('tape'); if (ok) await attends(150); return ok; };
    const demo = async () => {   // un exemple complet, avec un autre mot
      const ex = q.x === 'moto' ? 'lapin' : 'moto', im = $('.image'), n = tour, w2 = MOTS[ex][1]; pret = false; im.textContent = MOTS[ex][0];
      const ok = await dis("On va couper les mots en petits morceaux. Un petit morceau, ça s'appelle une syllabe.", '', .85) && await dis('Regarde, je te montre avec ' + ex + '.', '', .85) && await coup(w2[0]) && await coup(w2[1]) && await dis('Dans ' + ex + ', il y a deux syllabes. Alors je tape deux fois !', '', .85);
      if (!ok || n !== tour) return false; await attends(400); if (n !== tour) return false;
      pts.innerHTML = ''; im.textContent = MOTS[q.x][0]; pret = true; D.demo = (D.demo || 0) + 1; sauver(); return dis('Maintenant, à toi !'); };
    const lance = async redemande => { clearTimeout(m); c = 0; pret = true; pts.innerHTML = ''; $('.image').textContent = MOTS[q.x][0]; silence(); if ((redemande || (L.k === 0 && (D.demo || 0) < 3)) && !await demo()) return; if (!await dis(q.x, '', .8)) return; await dis(redemande || L.k < 2 || !premier ? 'Tape sur le tambour une fois pour chaque syllabe.' : 'Tape les syllabes !', '', .85); };
    $('#re').onclick = () => lance(true); $('.image').onclick = () => { if (!pret) return; silence(); clearTimeout(m); c = 0; pts.innerHTML = ''; dis(q.x, '', .8); };
    $('.tambour').onclick = () => { if (!pret) return; if (!c) silence(); c++; bip(160 + c * 25, .16); if (c <= 6) pts.insertAdjacentHTML('beforeend', '<i></i>'); clearTimeout(m); const n = tour; m = setTimeout(async () => { if (n !== tour) return; pret = false;
        if (c === w.length) return reussi(q, 'syl:' + q.x, premier, async () => { if (await montre() && await dis(q.x)) await dis('Il y a ' + nb(w.length) + ' !'); });
        premier = false; if (!await presque()) return; if (!await montre()) return; if (!await dis('Il y a ' + nb(w.length) + '. À toi, tape ' + ['', 'une', 'deux', 'trois'][w.length] + ' fois !', '', .85)) return; c = 0; pret = true; pts.innerHTML = ''; }, window.__vite ? 5 : 1500); };
    lance(); },
  rime(q){ const fam = melange(Object.keys(MOTS).filter(m => MOTS[m][2] === q.x)), [a, b] = fam, autres = melange(Object.keys(MOTS).filter(m => MOTS[m][2] && MOTS[m][2] !== q.x)).slice(0, q.niv - 1);
    choisir(q, 'rime:' + q.x, melange([b, ...autres]), b, m => MOTS[m][0], { html:image(a), dit:() => dis(`${a}. Qu'est-ce qui finit pareil que ${a} ?`) }, m => dis(m), () => dis(`${a}, ${b} !`)); },
  prem(q){ const bon = hasard(Object.keys(MOTS).filter(m => MOTS[m][3] === q.x)), autres = melange(Object.keys(MOTS).filter(m => MOTS[m][3] !== q.x && m[0] !== q.x)).slice(0, q.niv - 1);
    choisir(q, 'prem:' + q.x, melange([bon, ...autres]), bon, m => MOTS[m][0], { html:`<button class="carte image" style="background:none;box-shadow:none">${MASCOTTE.replace('mascotte"', 'mascotte" style="width:100%"')}</button>`, dit:async () => await dis('Quel mot commence par') && await son(q.x) }, m => dis(m), async () => { await son(q.x); await dis(bon); }); },
  decouvre(q){ const [, mot] = LETTRES[q.x]; cadre(`<button class="carte lettre" id="g" style="width:min(74vw,38vh);height:min(74vw,38vh);font-size:min(56vw,29vh)">${q.x.toUpperCase()}</button><div class="choix"><div class="carte lettre" style="width:110px;height:110px;font-size:74px">${q.x}</div><div class="carte" style="width:110px;height:110px;font-size:64px">${MOTS[mot][0]}</div></div><button class="gros" style="visibility:hidden">👍</button>`);
    const lance = async () => { silence(); if (!await dis('Cette lettre chante')) return; if (!await son(q.x)) return; await attends(300); if (!await son(q.x)) return; if (!await dis(`comme dans ${mot} !`) || !$('.gros')) return; $('.gros').style.visibility = 'visible'; dis('Touche la lettre pour l\'écouter encore.'); };
    $('#re').onclick = lance; $('#g').onclick = () => { silence(); son(q.x); $('.gros').style.visibility = 'visible'; }; $('.gros').onclick = () => { L.k++; suite(); }; lance(); },
  ecoute(q){ const niv = (D.items['l:' + q.x] || { b:0 }).b, petites = niv >= 3 && Math.random() < .5, pool = [...L.def.s].filter(l => l !== q.x), opts = melange([q.x, ...melange(pool).slice(0, niv >= 1 ? 2 : 1)]);
    choisir(q, 'l:' + q.x, opts, q.x, l => `<span class="lettre">${petites ? l : l.toUpperCase()}</span>`, { html:`<button class="carte image" style="background:none;box-shadow:none">${MASCOTTE.replace('mascotte"', 'mascotte" style="width:100%"')}</button>`, dit:async () => await dis('Où est la lettre qui chante') && await son(q.x) }, null, () => son(q.x)); },
  trace(q){ const T = Math.min(innerWidth * .84, innerHeight * .5, 440); cadre(`<div class="carte" style="width:${T}px;height:${T}px"><canvas style="width:${T}px;height:${T}px;touch-action:none"></canvas></div>${MASCOTTE}`);
    const c = $('canvas'), r = devicePixelRatio || 1, g = c.getContext('2d'); c.width = c.height = T * r; const k = T * r / 100;
    const traits = LETTRES[q.x][2].map(p => { const o = []; for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4)); for (let j = i > 1 ? 1 : 0; j <= n; j++) o.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); } return o; }); let s = 0, i = 0, fini = false;
    const ligne = (p, coul, l) => { if (p.length < 2) return; g.strokeStyle = coul; g.lineWidth = l * k; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach(([x, y], n) => n ? g.lineTo(x * k, y * k) : g.moveTo(x * k, y * k)); g.stroke(); };
    const peint = () => { g.clearRect(0, 0, c.width, c.height); traits.forEach(p => ligne(p, '#dbe6f1', 15)); traits.forEach((p, n) => ligne(n < s ? p : n === s ? p.slice(0, i + 1) : [], '#5fd07a', 13)); if (!fini) { const p = traits[s], [x, y] = p[i], [u, v] = p[Math.min(i + 3, p.length - 1)], a = Math.atan2(v - y, u - x); g.fillStyle = '#e4572e'; g.beginPath(); g.arc(x * k, y * k, 7 * k, 0, 7); g.fill(); g.save(); g.translate(x * k, y * k); g.rotate(a); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(4.5 * k, 0); g.lineTo(-2.5 * k, -3.5 * k); g.lineTo(-2.5 * k, 3.5 * k); g.fill(); g.restore(); } };
    const suis = e => { if (fini) return; const b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 100, y = (e.clientY - b.top) / b.height * 100; let av = 0; for (let d = 0; d < 4 && i + 1 < traits[s].length; d++) { const [u, v] = traits[s][i + 1]; if (Math.hypot(u - x, v - y) > 13) break; i++; av = 1; } if (i + 1 >= traits[s].length) { bip(520 + s * 120, .15); s++; i = 0; if (s >= traits.length) { fini = true; peint(); return reussi(q, '', true, () => son(q.x)); } } if (av || !i) peint(); };
    let appui = false; c.onpointerdown = e => { appui = true; try { c.setPointerCapture(e.pointerId); } catch(_){} suis(e); }; c.onpointermove = e => appui && suis(e); c.onpointerup = c.onpointercancel = () => appui = false; peint();
    const lance = async () => { silence(); if (await dis('Suis la flèche avec ton doigt pour écrire')) son(q.x); }; $('#re').onclick = lance; lance(); },
  echo(q){ if (micMort || !(navigator.mediaDevices && window.MediaRecorder)) { L.k++; return suite(); }
    cadre(`<div class="carte lettre" style="width:min(50vw,26vh);height:min(50vw,26vh);font-size:min(38vw,20vh)">${q.x.toUpperCase()}</div>${MASCOTTE}<button class="micro">🎤</button>`); let occupe = false;
    const lance = async () => { if (occupe) return; silence(); if (!await dis('À toi de chanter ! Écoute')) return; if (!await son(q.x)) return; if (await dis('Appuie sur le gros bouton rouge qui clignote. Quand il est vert, chante !', '', .85)) clignote(); }; $('#re').onclick = lance;
    $('.micro').onclick = async () => { if (occupe) return; occupe = true; const n = silence(), v = await enregistre(2600); if (n !== tour) return; $('.micro') && $('.micro').classList.remove('rec'); if (!v) { micMort = true; L.k++; return suite(); }   // micro refusé : on passe, sans rien dire à l'enfant
      const u = URL.createObjectURL(new Blob([v.data], { type:v.type })); await joue(u); if (n !== tour) return URL.revokeObjectURL(u); $('.mascotte').classList.add('saute'); await joue(u, 1.45); URL.revokeObjectURL(u); if (n === tour) reussi(q, '', true); }; lance(); },
  compte(q){ // elle touche chaque objet, la voix compte avec elle, puis elle touche le chiffre
    const cle = 'cpt:' + q.x, [e, nom] = hasard(CHOSES), neuf = nouveau(q); let c = 0, premier = true, choix = false, occupe = false;
    cadre(`<div class="carte panier" style="font-size:min(${cote(q.x)}vw,${cote(q.x) / 2}vh)">${tas(e, q.x)}</div><div class="total"></div><div id="act">${MASCOTTE}</div>`); const o = $$('.objet');
    const lance = async () => { if (occupe) return; silence(); await dis(choix ? 'Touche le bon chiffre !' : c ? 'Continue de compter !' : `Compte ${nom}. Touche tout, en comptant avec moi !`, '', .85); };
    const recompte = async () => { occupe = true; const n = silence(); o.forEach(b => b.classList.remove('vu')); $('.total').textContent = ''; for (let i = 0; i < o.length; i++) { o[i].classList.add('vu'); if (!await dis(NOMBRES[i + 1], '', .85)) return false; } occupe = false; return n === tour; };
    const fin = async () => { choix = true; $('.total').textContent = ''; $('#act').innerHTML = chiffres(voisins(q.x, 10)); $$('[data-n]').forEach(b => b.onclick = async () => { if (occupe) return; if (+b.dataset.n === q.x) { b.classList.add('bon'); cavance(0, premier); return reussi(q, cle, premier, () => dis(NOMBRES[q.x], '', .85)); }
        premier = false; silence(); b.classList.add('non'); bip(260, .18); if (!await dis('Presque ! On recompte ensemble.', '', .85)) return; if (await recompte()) dis('Touche le bon chiffre !', '', .85); });
      await dis(neuf ? 'Il y en a combien ? Touche le bon chiffre !' : 'Il y en a combien ?', '', .85); };
    o.forEach(b => b.onclick = async () => { if (choix || b.classList.contains('vu')) return; b.classList.add('vu'); c++; $('.total').textContent = c; const der = c === q.x; if (der) choix = true; silence(); if (await dis(NOMBRES[c], '', .85) && der) { await attends(250); if ($('.total')) fin(); } });
    $('#re').onclick = lance; lance(); },
  chiffre(q){ // elle voit le chiffre et le dit
    const cle = 'chf:' + q.x, neuf = nouveau(q); cadre(`<div class="carte lettre" style="width:min(70vw,34vh);height:min(70vw,34vh);font-size:min(${q.x > 9 ? 38 : 52}vw,${q.x > 9 ? 20 : 26}vh)">${q.x}</div>${MASCOTTE}<div class="choix" id="act"></div>`);
    const lance = async () => { silence(); if (await dis(q.x > 9 ? 'Quel est ce nombre ?' : 'Quel est ce chiffre ?', '', .85) && (micMort || !neuf || await dis('Appuie sur le micro, et dis-le !', '', .85))) clignote(); };
    auMicro(q, cle, 'n' + q.x, q.x, lance, async () => await dis('C\'est le', '', .85) && dis(NOMBRES[q.x], '', .8)); lance(); },
  donne(q){ // elle donne le nombre demandé : c'est elle qui décide de s'arrêter
    const cle = 'don:' + q.x, g = hasard(GOURMANDS), neuf = nouveau(q), reste = Math.min(12, q.x + 3), f = `font-size:min(${cote(reste)}vw,${cote(reste) / 2.4}vh)`; let premier = true, fini = false;
    cadre(`<div class="convive"><span>${g[0]}</span><b>${q.x}</b></div><div class="carte panier assiette" style="${f}"></div><div class="panier reserve" style="${f}">${tas(g[1], reste)}</div><button class="gros" id="ok" style="font-size:34px;padding:10px 40px">✓</button>`);
    const as = $('.assiette'), re = $('.reserve'), mis = () => as.children.length;
    const lance = async () => { silence(); if (await dis(veut(g, q.x), '', .85) && neuf) await dis('Quand il y en a assez, touche le bouton vert.', '', .85); };
    $$('.objet').forEach(b => b.onclick = () => { if (fini) return; const la = b.parentNode === as; (la ? re : as).appendChild(b); silence(); bip(la ? 240 : 420, .12); if (!la && mis() <= 10 && (D.items[cle] || { b:0 }).b < 2) dis(NOMBRES[mis()], '', .85); });   // la voix compte tant que ce nombre n'est pas bien su
    $('#ok').onclick = async () => { if (fini) return; const n = mis(); if (!n) return lance(); if (n === q.x) { fini = true; cavance(2, premier); return reussi(q, cle, premier, async () => { const t = $('.convive span'); if (t) t.classList.add('miam'); await dis('Miam ! Merci !'); }); }
      premier = false; bip(260, .18); silence(); if (!await dis(n < q.x ? 'Il n\'y en a pas assez. Ajoutes-en encore !' : 'Il y en a trop. Touche pour en enlever !', '', .85)) return; dis(veut(g, q.x), '', .85); };
    $('#re').onclick = lance; lance(); },
  oeil(q){ // des points montrés un instant, sans avoir le temps de compter un par un
    const cle = 'oeil:' + q.x, neuf = nouveau(q); cadre(`<div class="carte lettre" id="de" style="width:min(64vw,32vh);height:min(64vw,32vh);font-size:min(40vw,20vh)">👀</div>${MASCOTTE}<div class="choix" id="act"></div>`);
    const lance = async () => { const n = silence(); $('#de').textContent = '👀'; if (!await dis('Regarde bien !', '', .85)) return; await attends(250); if (n !== tour) return; $('#de').innerHTML = points(q.x); await attends(700 + q.x * 260); if (!$('#de')) return; $('#de').textContent = '❓'; if (n !== tour) return; if (await dis('Combien de points ?', '', .85) && (micMort || !neuf || await dis('Appuie sur le micro, et dis-le !', '', .85))) clignote(); };
    auMicro(q, cle, 'n' + q.x, q.x, lance, async () => { $('#de').innerHTML = points(q.x); return dis(NOMBRES[q.x], '', .8); }); lance(); },
  range(q){ // le plus, le moins, ce qui vient après
    const cle = 'ran:' + q.x, [, t, z] = q.x.match(/([a-z]+)(\d+)/), x = +z, fait = b => cavance(4, b);
    if (t === 'apres') { const l = [x - 2, x - 1, x].filter(n => n > 0); return choisir(q, cle, voisins(x + 1, 12), x + 1, n => n, { html:`<div class="carte suite">${l.join('&ensp;')}&ensp;<i>?</i></div>${MASCOTTE}`, dit:async () => { if (!await dis('Qu\'est-ce qui vient après ?', '', .85)) return false; for (const n of l) if (!await dis(NOMBRES[n], '', .85)) return false; return true; } }, null, () => dis(NOMBRES[x + 1], '', .85), fait); }
    const petit = Math.max(1, x - (x > 5 ? 2 : 1) - Math.floor(Math.random() * 2)), [e] = hasard(CHOSES), bon = t === 'plus' ? x : petit;
    choisir(q, cle, melange([x, petit]), bon, n => `<span class="pile" style="font-size:min(${n > 6 ? 9 : n > 4 ? 11 : 14}vw,${n > 6 ? 5 : n > 4 ? 6 : 7}vh)">${e.repeat(n)}</span>`, { html:MASCOTTE, dit:() => dis(t === 'plus' ? 'Où est-ce qu\'il y en a le plus ?' : 'Où est-ce qu\'il y en a le moins ?', '', .85) }, null, () => dis(NOMBRES[bon], '', .85), fait); },
  ajoute(q){ // deux petits tas, combien en tout ? Elle peut toucher pour compter
    const cle = 'add:' + q.x, [a, b] = q.x.split('+').map(Number), t = a + b, [e] = hasard(CHOSES), neuf = nouveau(q), f = `font-size:min(${t > 6 ? 11 : 14}vw,${t > 6 ? 5.6 : 7}vh)`; let c = 0, premier = true, occupe = false;
    cadre(`<div class="deux"><div class="carte panier" style="${f};flex:${Math.max(a, 2)}">${tas(e, a)}</div><b>+</b><div class="carte panier" style="${f};flex:${Math.max(b, 2)}">${tas(e, b)}</div></div><div class="total">${a} + ${b} = ?</div>${chiffres(voisins(t, 12))}`); const o = $$('.objet');
    const lance = async () => { if (occupe) return; silence(); c = 0; o.forEach(x => x.classList.remove('vu')); if (await dis(NOMBRES[a], '', .85) && await dis('et encore', '', .85) && await dis(NOMBRES[b], '', .85) && await dis('Combien en tout ?', '', .85) && neuf) await dis('Tu peux les toucher pour compter.', '', .85); };
    o.forEach(x => x.onclick = () => { if (occupe || x.classList.contains('vu')) return; x.classList.add('vu'); c++; silence(); dis(NOMBRES[c], '', .85); });
    $$('[data-n]').forEach(x => x.onclick = async () => { if (occupe) return; if (+x.dataset.n === t) { x.classList.add('bon'); $('.total').textContent = `${a} + ${b} = ${t}`; cavance(5, premier); return reussi(q, cle, premier, async () => await dis(NOMBRES[a], '', .85) && await dis('et encore', '', .85) && await dis(NOMBRES[b], '', .85) && await dis('ça fait', '', .85) && dis(NOMBRES[t], '', .85)); }
      premier = false; occupe = true; silence(); x.classList.add('non'); bip(260, .18); o.forEach(y => y.classList.remove('vu')); if (!await dis('Presque ! On recompte ensemble.', '', .85)) return; for (let i = 0; i < o.length; i++) { o[i].classList.add('vu'); if (!await dis(NOMBRES[i + 1], '', .85)) return; } occupe = false; c = t; dis('Touche le bon chiffre !', '', .85); });
    $('#re').onclick = lance; lance(); },
  dit(q){ // elle voit, elle dit, l'oreille vérifie. Jamais « c'est faux » : au pire on redonne la réponse et on continue
    const m = q.m === undefined ? 2 : q.m, mot = m >= 3 && !!TOUSLUS[q.x], duo = m === 5 && !mot, cle = CLEM[m] + q.x, su = (D.items[cle] || { b:0 }).b, morceaux = mot ? TOUSLUS[q.x][0] : [q.x], peint = x => m !== 5 ? x.toUpperCase() : (q.x === 'loup' || q.x === 'chat' ? x.slice(0, -1) + '_' + x.slice(-1) : x).toUpperCase().replace(/OU|ON|CH|AN|OI/g, '<i class="duo">$&</i>').replace(/_(.)/, '<i class="muet">$1</i>');
    if (micMort || !(navigator.mediaDevices && window.MediaRecorder)) { if (L.def.libre) return sansMicro(); L.k++; return suite(); }
    const n = morceaux.join('').length, t = n === 1 ? [52, 27] : n === 2 ? [34, 18] : [Math.min(24, 104 / n), 18];
    cadre(`<div class="carte lettre" style="width:${mot ? '90vw' : 'min(70vw,36vh)'};max-width:520px;height:min(70vw,${mot ? 26 : 36}vh);font-size:min(${t[0]}vw,${t[1]}vh)">${morceaux.map(x => `<span class="bout">${peint(x)}</span>`).join('')}</div>${MASCOTTE}<div class="choix" id="act"><button class="micro">🎤</button></div>`);
    let essais = 0, occupe = false; const bouts = $$('.bout');
    const lettre = async () => await dis(`C'est la lettre ${NOMS[q.x]} !`) && (!'msl'.includes(q.x) || (await dis('Elle chante') && await son(q.x)));
    const allume = async parle => { for (let i = 0; i < bouts.length; i++) { bouts[i].classList.add('vif'); const ok = parle ? await dis(ditSyl(morceaux[i]), '', .7) : (await attends(650), tour === n0); if (!ok) return false; await attends(180); bouts[i].classList.remove('vif'); if (tour !== n0) return false; } return true; };
    const reponse = async () => mot ? await allume(true) && await dis('Le mot, c\'est') && await dis(q.x, '', .8) : duo ? await dis('Ces lettres ensemble font', '', .85) && await dis(ditSyl(q.x), '', .7) : m === 0 ? lettre() : await dis('C\'est la syllabe') && await dis(ditSyl(q.x), '', .75);
    let n0 = tour;
    const lance = async redemande => { if (occupe) return; n0 = silence(); bouts.forEach(b => b.classList.remove('vif')); const court = !redemande && L.vus && L.vus.filter(x => x === m).length > 1, tout = !redemande && L.vus && L.vus.length > 1;
      if (m === 0) { if (!await dis('Quelle est cette lettre ?', '', .85) || !await dis(ouvreMicro(tout), '', .85)) return; }
      else if (duo) { if (!await dis('Ces lettres ensemble font', '', .85) || !await dis(ditSyl(q.x), '', .7) || !await dis('Appuie sur le micro, et répète !', '', .85)) return; }
      else if (m === 1) { if (!await dis('Écoute, et répète après moi !', '', .85) || !await dis(ditSyl(q.x), '', .7)) return; if (!court && !await dis('Appuie sur le micro, et répète !', '', .85)) return; }
      else if (m === 2) { if (!await dis(L.def.libre ? 'À toi de lire cette syllabe !' : 'Quelle est cette syllabe ?', '', .85) || !await dis(ouvreMicro(tout), '', .85)) return; }
      else { if (!court && !await dis('On va lire un mot. Regarde les syllabes qui s\'allument.', '', .85)) return; if (!await allume(su < 2 || redemande)) return; if (!await dis('Maintenant, dis le mot entier !', '', .85) || (!court && !await dis('Appuie sur le micro, et dis le mot !', '', .85))) return; }   // mot déjà réussi : les syllabes s'allument sans la voix
      clignote(); };
    if (L.vus && !q.vu) { q.vu = 1; L.vus.push(m); }
    const fini = async bien => { avance(m, bien); if (bien) { if (mot) setTimeout(() => { const i = $('.mascotte'); if (i) i.outerHTML = `<div class="trouve">${TOUSLUS[q.x][1]}</div>`; }, 0); return reussi(q, cle, essais === 1, m === 1 || duo ? null : async () => { n0 = tour; await reponse(); }); }
      note(cle, false); if (!q.bis) L.q.push({ ...q, bis:1 }); n0 = silence(); if (!await dis('Ce n\'est pas grave ! Écoute bien.', '', .85) || !await reponse()) return; await attends(500); if (tour !== n0) return; L.k++; suite(); };
    const ecoute = async () => { if (occupe) return; occupe = true; const k = silence(); bouts.forEach(b => b.classList.remove('vif')); const v = await enregistre(mot ? 3400 : 2800); if (k !== tour) return; const mi = $('.micro'); if (mi) { mi.classList.remove('rec'); mi.textContent = '👂'; }
      if (!v) { micMort = true; if (L.def.libre) return sansMicro(); L.k++; return suite(); }
      const o = await comprend(v, q.x, m); if (k !== tour) return; occupe = false;
      if (!o.voix) { pret(); if (await dis('Je n\'ai pas entendu. Appuie encore sur le bouton rouge, attends qu\'il soit vert, et parle bien fort !', '', .85)) clignote(); return; }
      essais++; if (o.bien) return fini(true); if (essais > 1) return fini(false);
      pret(); if (await dis('Je n\'ai pas bien entendu. Appuie encore sur le micro !', '', .85)) clignote(); };
    const pret = () => { $('#act').innerHTML = '<button class="micro">🎤</button>'; $('.micro').onclick = ecoute; }; pret(); $('#re').onclick = () => lance(true); lance(); },
  phrase(q){ // elle lit la phrase à voix haute, puis touche l'image qui va avec : c'est l'image qui dit si elle a compris
    const [txt, img] = PHR[q.x], cle = 'phr:' + q.x, mots = txt.split(' '); if (micMort || !(navigator.mediaDevices && window.MediaRecorder)) return sansMicro();
    cadre(`<div class="carte lettre phrase">${mots.map(x => `<span class="bout">${x}</span>`).join(' ')}</div>${MASCOTTE}<div class="choix trois" id="act"></div>`); let occupe = false, premier = true, choix = false;
    const lance = async () => { if (occupe) return; silence(); if (choix) return dis('Maintenant, touche la bonne image !', '', .85); if (await dis('Lis la phrase. Appuie sur le micro, et prends ton temps !', '', .85)) clignote(); };
    const images = () => { choix = true; const mel = melange(PHR.filter((_, i) => i !== q.x)), proche = mel.find(p => [...img][0] === [...p[1]][0]) || mel[0], autre = mel.find(p => p !== proche);
      $('#act').innerHTML = melange([img, proche[1], autre[1]]).map(x => `<button class="carte duoimg" data-i="${x}">${x}</button>`).join('');
      $$('[data-i]').forEach(b => b.onclick = async () => { if (b.dataset.i === img) { b.classList.add('bon'); avance(6, premier); return reussi(q, cle, premier, async () => { if (await dis('La phrase, c\'est', '', .85)) await dis(txt, '', .8); }); } premier = false; silence(); b.classList.add('non'); bip(260, .18); if (await presque()) dis(txt, '', .75); }); lance(); };
    const pret = () => { $('#act').innerHTML = '<button class="micro">🎤</button>'; $('.micro').onclick = async () => { if (occupe) { coupeMicro(); return; } occupe = true; const k = silence(), v = await enregistre(9000); if (k !== tour) return; occupe = false; if (!v) { micMort = true; return sansMicro(); }   // retoucher le bouton vert arrête l'écoute
      const d = await duree(v); if (k !== tour) return; if (d < .7) { pret(); if (await dis('Je n\'ai pas entendu. Appuie encore sur le bouton rouge, attends qu\'il soit vert, et parle bien fort !', '', .85)) clignote(); return; } images(); }; };
    pret(); $('#re').onclick = lance; lance(); },
  fusion(q){ // pousser la première lettre contre la deuxième
    const [a, b] = q.x; cadre(`<div class="piste"><div class="carte lettre tuile" id="ta">${a.toUpperCase()}</div><div class="carte lettre tuile" id="tb">${b.toUpperCase()}</div></div><div style="font-size:60px" id="main">👉</div>${MASCOTTE}`); const A = $('#ta'), B = $('#tb'); let x0 = null, dx = 0, fini = false; const max = () => B.offsetLeft - A.offsetLeft - A.offsetWidth;
    const lance = async () => { silence(); if (!await dis('Avec ces deux lettres, on fabrique une syllabe. Pousse la première lettre contre l\'autre !', '', .85)) return; if (await son(a)) son(b); };
    A.onpointerdown = e => { if (fini) return; x0 = e.clientX - dx; try { A.setPointerCapture(e.pointerId); } catch(_){} silence(); son(a); }; A.onpointerup = A.onpointercancel = () => { x0 = null; };
    A.onpointermove = e => { if (x0 === null || fini) return; dx = Math.max(0, Math.min(max(), e.clientX - x0)); A.style.transform = `translateX(${dx}px)`; if (dx >= max() - 6) { fini = true; A.style.transform = `translateX(${max()}px)`; A.classList.add('colle'); B.classList.add('colle'); $('#main').textContent = '✨'; reussi(q, '', true, async () => { if (await dis('Ensemble, elles font') && await dis(SYLL[q.x], '', .7)) await dis('C\'est une syllabe !'); }); } };
    B.onclick = () => { silence(); son(b); }; $('#re').onclick = lance; lance(); },
  lis(q){ const n = (D.items['s:' + q.x] || { b:0 }).b >= 1 ? 2 : 1, opts = melange([q.x, ...melange(L.def.sy.filter(x => x !== q.x)).slice(0, n)]);
    choisir(q, 's:' + q.x, opts, q.x, x => `<span class="lettre" style="font-size:.72em">${x.toUpperCase()}</span>`, { html:`<button class="carte image" style="background:none;box-shadow:none">${MASCOTTE.replace('mascotte"', 'mascotte" style="width:100%"')}</button>`, dit:async () => await dis('Trouve la syllabe') && await dis(SYLL[q.x], '', .75) }, null, () => dis(SYLL[q.x], '', .75)); },
  compose(q){ // écrire la syllabe entendue avec deux lettres
    const cons = [...new Set(L.def.sy.map(x => x[0]))], autres = [...new Set([...cons, 'a', 'i', 'o'])].filter(l => !q.x.includes(l)), l = melange([...q.x, ...melange(autres).slice(0, 2)]); let k = 0, premier = true;
    cadre(`<div class="choix"><div class="carte lettre case"></div><div class="carte lettre case"></div></div><div class="choix">${l.map(x => `<button class="carte lettre" data-l="${x}" style="font-size:min(20vw,11vh)">${x.toUpperCase()}</button>`).join('')}</div>`); const c = $$('.case');
    const lance = async () => { silence(); if (await dis('Touche les deux lettres qui fabriquent la syllabe', '', .85)) dis(SYLL[q.x], '', .7); }; $('#re').onclick = lance; c.forEach(e => e.onclick = lance);
    $$('[data-l]').forEach(b => b.onclick = async () => { silence(); if (b.dataset.l === q.x[k]) { c[k].textContent = b.textContent; c[k].classList.add('bon'); b.style.visibility = 'hidden'; k++; bip(480 + k * 120, .15); if (k > 1) return reussi(q, 's:' + q.x, premier, () => dis(SYLL[q.x], '', .75)); son(b.dataset.l); } else { premier = false; bip(240, .15); b.classList.add('non'); setTimeout(() => b.classList.remove('non'), 900); if (await son(b.dataset.l) && await presque()) dis(SYLL[q.x], '', .6); } }); lance(); },
  chasse(q){ // attraper toutes les lettres qui chantent pareil
    cadre('<div class="chasse"></div>'); const z = $('.chasse'), autres = [...L.def.s].filter(l => l !== q.x), l = melange([q.x, q.x, q.x, q.x, ...Array.from({ length:5 }, () => hasard(autres))]); let reste = 4, premier = true;
    l.forEach((x, k) => { const b = document.createElement('button'); b.textContent = x.toUpperCase(); b.style.left = `calc(${(k % 3) * 33.3 + 16.6}% - 43px + ${Math.random() * 16 - 8}px)`; b.style.top = `calc(${Math.floor(k / 3) * 32 + 16}% - 43px + ${Math.random() * 20 - 10}px)`; b.style.animationDelay = -Math.random() * 2 + 's'; b.dataset.l = x; z.appendChild(b);
      b.onclick = () => { if (b.disabled) return; if (x === q.x) { b.disabled = true; b.style.opacity = 0; confettis(['✨'], 2); bip(500 + (4 - reste) * 110, .18); if (!--reste) reussi(q, 'l:' + q.x, premier, () => son(q.x)); else { silence(); son(q.x); } } else { premier = false; bip(240, .15); silence(); b.style.background = '#ffd9d0'; setTimeout(() => b.style.background = '', 700); son(x).then(ok => ok && dis('Cherche')).then(ok => ok && son(q.x)); } }; });
    const lance = async () => { silence(); if (await dis('Attrape toutes les lettres qui chantent')) son(q.x); }; $('#re').onclick = lance; lance(); }
};
async function fete(){
  compteTemps(); enLecon = false; const libre = L.def.libre, cle = cleLecon(L.i, L.j), neuf = !libre && !D.faits[cle]; if (!libre) D.faits[cle] = (D.faits[cle] || 0) + 1; sauver(); const c = CADEAUX[(Object.keys(D.faits).length - 1) % CADEAUX.length], n = silence();
  app.innerHTML = `<div class="scene">${MASCOTTE}<div class="carte" style="width:60vw;max-width:300px;height:60vw;max-height:300px;font-size:min(38vw,190px);animation:pop .6s">${neuf ? c : '🌟'}</div><button class="gros" style="font-size:44px">🏠</button></div>`; $('.mascotte').classList.add('saute'); $('.gros').onclick = () => libre ? menu() : accueil(); confettis(['🎉', '⭐', '💛', '🎈', c], 26); [523, 659, 784, 1047].forEach((f, i) => bip(f, .3, i * .14)); await attends(700); if (n === tour) dis(libre && L.monte ? L.monte : neuf ? `Bravo ${D.prenom} ! Tu as gagné un cadeau !` : `Bravo ${D.prenom} !`);
}

// ---------- Espace parents ----------
function parents(){
  silence(); enLecon = false; const min = Object.entries(D.jours).sort().slice(-7);
  const jauge = (nom, ks) => { const v = ks.map(k => D.items[k]).filter(Boolean); return `<div class="ligne"><b>${nom}</b>${v.length ? `<span class="jauge"><i style="width:${v.reduce((a, x) => a + x.b, 0) / v.length * 25}%"></i></span><small>${v.reduce((a, x) => a + x.r, 0)}/${v.reduce((a, x) => a + x.n, 0)}</small>` : '<small>pas encore vu</small>'}</div>`; }, cles = p => Object.keys(D.items).filter(k => k.startsWith(p));
  app.innerHTML = `<div class="haut">${RETOUR}<div class="titre">Parents</div></div><div class="parents">
  ${D.essai && D.essai !== 'à faire' ? '' : '<p><b>1.</b> Faites d\'abord l\'essai du téléphone.</p>'}<button id="essai">Essai du son et du micro</button>
  <h3>Parler : son niveau</h3><p>L'appli monte toute seule quand elle réussit. Vous pouvez aussi choisir.</p><p class="niveaux">${MARCHES.map((n, i) => `<button ${i === D.marche ? '' : 'class="clair"'} data-marche="${i}">${i === D.marche ? '✅ ' : ''}${i + 1}. ${n}</button>`).join(' ')}</p>
  <h3>Compter : son niveau</h3><p class="niveaux">${CMARCHES.map((n, i) => `<button ${i === D.cmarche ? '' : 'class="clair"'} data-cmarche="${i}">${i === D.cmarche ? '✅ ' : ''}${i + 1}. ${n}</button>`).join(' ')}</p>
  <h3>Voix qui parle</h3><p>Touchez ▶️ pour écouter, et le nom pour choisir.</p><div class="ligne"><b id="douce">${D.tel ? '⚪ ' : '✅ '}Douce <small>(conseillée)</small></b><button class="clair" id="essdouce">▶️</button></div>${VOIX.map((v, i) => `<div class="ligne"><b data-voix="${i}">${D.tel && voix === v ? '✅ ' : '⚪ '}${echappe(v.name)}${FEMME.test(v.name) ? ' <small>(femme)</small>' : ''}</b><button class="clair" data-dem="${i}">▶️</button></div>`).join('')}<p><small>Les autres sont les voix de votre téléphone, plus robotiques. La voix douce ne dit pas le prénom.</small></p>
  <h3>Sauvegarde</h3><p>Supprimer l'icône efface tout. La copie contient le prénom et la progression.</p><button id="exp">Faire une copie</button><button class="clair" id="imp">Reprendre une copie</button><input type="file" id="fic" accept=".json,application/json" hidden>
  <h3>Ses progrès</h3><p>Jauge : ce qu'elle sait. Chiffres : réussites du premier coup / essais.</p>${jauge('Syllabes entendues', cles('syl:'))}${jauge('Rimes', cles('rime:'))}${jauge('Premier son du mot', cles('prem:'))}${Object.keys(LETTRES).map(l => jauge('Lettre ' + l.toUpperCase(), ['l:' + l])).join('')}${jauge('Syllabes lues', cles('s:'))}${jauge('Lettres dites au micro', cles('dit:').filter(k => k.length === 5))}${jauge('Syllabes dites au micro', cles('dit:').filter(k => k.length > 5))}${jauge('Syllabes répétées', cles('rep:'))}${jauge('Mots lus', [...cles('mot:'), ...cles('mot2:')])}${jauge('Sons à deux lettres', cles('duo:'))}${jauge('Phrases', cles('phr:'))}${CMARCHES.map((n, i) => jauge('Compter : ' + n.toLowerCase(), cles(CCLE[i]))).join('')}
  <h3>Ce que l'appli a entendu</h3>${D.ouies.length ? `<p>${D.ouies.slice(-12).reverse().map(([a, b, p]) => `${a.toUpperCase()} : ${p >= SEUIL * 100 ? '✅' : '❔'} ${p} %${a === b ? '' : `, ressemble à ${b.toUpperCase()}`}`).join('<br>')}</p><p><button class="clair" id="ouies">Copier pour Claude</button></p>` : '<p>Rien pour l\'instant.</p>'}<p><small>Sa voix est analysée dans le téléphone, puis oubliée. Si l'appli accepte trop facilement ou refuse trop souvent, copiez cette liste pour Claude.</small></p>
  <p>Temps de jeu : ${min.length ? min.map(([d, s]) => `${d.slice(8)}/${d.slice(5, 7)} : ${Math.max(1, Math.round(s / 60))} min`).join(' · ') : 'rien pour l\'instant'}</p>
  <h3>Prénom</h3><input type="text" id="p" maxlength="20" autocomplete="off" value="${echappe(D.prenom)}">
  <h3>Bloquer l'iPhone sur le jeu</h3><p>Réglages, Accessibilité, Accès guidé. Ensuite, trois appuis sur le bouton latéral dans le jeu.</p>
  <h3>Tout recommencer</h3><button class="rouge" id="raz">Effacer la progression</button><p><small>Version ${VERSION}</small></p></div>`;
  $('#x').onclick = () => menu(); $('#essai').onclick = essai; $('#p').oninput = e => { D.prenom = e.target.value.trim(); sauver(); };
  const essaie = v => { silence(); const av = voix; voix = v; synthese(`Bonjour ${D.prenom} ! Tape une fois pour chaque syllabe.`, .9, 1); voix = av; };
  const essaieDouce = () => { silence(); synthese('Bonjour ! Tape une fois pour chaque syllabe.', .9, 0); }; $('#essdouce').onclick = essaieDouce;
  $('#douce').onclick = () => { const y = $('.parents').scrollTop; D.tel = 0; sauver(); parents(); $('.parents').scrollTop = y; essaieDouce(); };
  $$('[data-cmarche]').forEach(b => b.onclick = () => { const y = $('.parents').scrollTop; D.cmarche = +b.dataset.cmarche; D.csuite = []; sauver(); parents(); $('.parents').scrollTop = y; });
  $$('[data-marche]').forEach(b => b.onclick = () => { const y = $('.parents').scrollTop; D.marche = +b.dataset.marche; D.suite = []; sauver(); parents(); $('.parents').scrollTop = y; });
  if ($('#ouies')) $('#ouies').onclick = async e => { const t = `v${VERSION} attendu/ressemble/confiance/volume : ` + D.ouies.map(x => x.join('/')).join(' '); try { await navigator.clipboard.writeText(t); e.target.textContent = 'Copié ✓'; } catch(_) { prompt('Copiez ce texte :', t); } };
  $$('[data-dem]').forEach(b => b.onclick = () => essaie(VOIX[+b.dataset.dem]));
  $$('[data-voix]').forEach(b => b.onclick = () => { const y = $('.parents').scrollTop; voix = VOIX[+b.dataset.voix]; D.voix = voix.voiceURI; D.tel = 1; sauver(); parents(); $('.parents').scrollTop = y; essaie(voix); });
  $('#raz').onclick = () => { if (confirm('Effacer toute la progression ?')) { D = Object.assign(vide(), { prenom:D.prenom, essai:D.essai }); sauver(); parents(); } };
  $('#exp').onclick = async () => { const f = new File([copie()], 'jeux-de-poche-' + jour() + '.json', { type:'application/json' }); try { if (navigator.canShare && navigator.canShare({ files:[f] })) return await navigator.share({ files:[f] }); } catch(e) { if (e.name === 'AbortError') return; } const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); };
  $('#imp').onclick = () => $('#fic').click(); $('#fic').onchange = async e => { const f = e.target.files[0]; if (!f || !confirm('Remplacer la progression de ce téléphone par cette copie ?')) return; alert(await reprend(await f.text()) ? 'C\'est repris.' : 'Ce fichier n\'est pas une copie des Jeux de poche.'); parents(); };
}
function copie(){ const v = {}; for (const k in clips) { let s = ''; new Uint8Array(clips[k].data).forEach(o => s += String.fromCharCode(o)); v[k] = { type:clips[k].type, b64:btoa(s) }; } return JSON.stringify({ appli:CLE, d:D, voix:v }); }
async function reprend(txt){ try { const o = JSON.parse(txt); if (o.appli !== CLE || !o.d) return false; const v = Object.entries(o.voix || {}).filter(([k]) => CLIPS.some(c => c[0] === k)).map(([k, x]) => [k, { type:/^audio\//.test(x.type) ? x.type : 'audio/mp4', data:Uint8Array.from(atob(x.b64), c => c.charCodeAt(0)).buffer }]); D = Object.assign(vide(), o.d); D.prenom = String(D.prenom || '').slice(0, 20); sauver(); for (const [k, x] of v) await gardeClip(k, x); return true; } catch(_) { return false; } }
function essai(){
  silence(); const ios = (navigator.userAgent.match(/(?:OS |Version\/)([\d_.]+)/) || [])[1] || '?', pose = !!(navigator.standalone || matchMedia('(display-mode: standalone)').matches), R = {};
  const E = [['bip', 'Sons du jeu', 'Vous devez entendre trois notes.'], ['voix', 'Voix du téléphone', 'Vous devez entendre « Bonjour ».'], ['micro', 'Micro', 'Touchez, parlez 3 secondes, puis écoutez-vous.'], ['muet', 'Mode silencieux', 'Mettez l\'iPhone en silencieux, puis touchez : notes, puis voix.'], ['retour', 'Retour dans l\'appli', 'Quittez l\'appli, revenez, puis touchez.']];
  app.innerHTML = `<div class="haut">${RETOUR}<div class="titre">Essai</div></div><div class="parents"><p>${pose ? 'Ouvert depuis l\'icône.' : '<b>Ouvert dans Safari :</b> refaites l\'essai depuis l\'icône.'}</p>${E.map(([k, n, a]) => `<h3>${n}</h3><p>${a}</p><button data-e="${k}">Essayer</button><button class="clair" data-r="${k}" data-v="oui">Ça marche</button><button class="clair" data-r="${k}" data-v="NON">Non</button> <span id="r-${k}"></span>`).join('')}<h3>Résultat</h3><p id="res" style="user-select:text;-webkit-user-select:text"></p><button id="cop">Copier le résultat</button></div>`;
  const maj = () => { D.essai = `Jeux de poche v${VERSION}, iOS ${ios.replace(/_/g, '.')}, icône ${pose ? 'oui' : 'non'}, écran ${innerWidth}x${innerHeight}/${screen.height}, haut ${getComputedStyle(app).paddingTop}` + E.map(e => `, ${e[0]} ${R[e[0]] || '?'}`).join('') + (R.err ? ' (' + R.err + ')' : ''); $('#res').textContent = D.essai; if (Object.keys(R).length) sauver(); }; const av = D.essai; maj(); if (!Object.keys(R).length) D.essai = av;
  const notes = () => [523, 659, 784].forEach((f, i) => bip(f, .35, i * .25));
  const F = { bip:notes, voix:() => synthese('Bonjour ! La voix marche bien.'), muet:async () => { notes(); await attends(1100); await synthese('Bonjour ! La voix marche bien.'); }, retour:async () => { notes(); await attends(1100); await synthese('Me revoilà !'); }, micro:async b => { const n = tour; b.textContent = 'Parlez…'; const v = await enregistre(3000); b.textContent = 'Essayer'; if (n !== tour) return; if (!v) { R.err = enregistre.erreur || 'vide'; R.micro = 'NON'; $('#r-micro').textContent = '❌ ' + R.err; return maj(); } const u = URL.createObjectURL(new Blob([v.data], { type:v.type })); await joue(u); URL.revokeObjectURL(u); } };
  $$('[data-e]').forEach(b => b.onclick = () => { silence(); F[b.dataset.e](b); }); $$('[data-r]').forEach(b => b.onclick = () => { R[b.dataset.r] = b.dataset.v; $('#r-' + b.dataset.r).textContent = b.dataset.v === 'oui' ? '✅' : '❌'; maj(); });
  $('#cop').onclick = async () => { try { await navigator.clipboard.writeText($('#res').textContent); $('#cop').textContent = 'Copié'; } catch(_){} }; $('#x').onclick = parents;
}
addEventListener('contextmenu', e => e.preventDefault()); addEventListener('gesturestart', e => e.preventDefault());
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch(_){}
depart(); chargeClips(); chargeDouce(); Oreille.charge();
