// Jeux de poche : tous les jeux de l'iPhone à la même adresse (accueil = menu). Premier jeu : Lire, dès 4 ans. Aucun échec possible, aucune consigne à lire.
// RIEN DE PERSONNEL DANS CE DÉPÔT : prénom, progression et voix enregistrées restent dans le téléphone (localStorage + IndexedDB).
'use strict';
const VERSION = 27, app = document.getElementById('app'), $ = s => app.querySelector(s), $$ = s => [...app.querySelectorAll(s)];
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
// lettre : [son de secours pour la voix de synthèse, mot repère]
const LETTRES = {
  a:['a','avion'], i:['i','île'], o:['o','orange'], m:['meu','moto'], s:['seu','soleil'], l:['leu','lune']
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
const CLIPS = [['bravo1','Félicitation 1','par exemple « Bravo ma chérie ! »'], ['bravo2','Félicitation 2','par exemple « Super, tu es trop forte ! »'], ['bravo3','Félicitation 3','par exemple « Je suis fier de toi ! »'], ['bravo4','Félicitation 4','par exemple « Waouh, génial ! »'], ['presque','Encouragement 1','par exemple « Presque ! Essaie encore. »'], ['presque2','Encouragement 2','par exemple « Tu vas y arriver ! »']];

// ---------- Mémoire du téléphone ----------
const CLE = 'ile-aux-sons' /* ancien nom, gardé : c'est là que sont la progression et les voix */, vide = () => ({ prenom:'', faits:{}, items:{}, jours:{}, essai:'', voix:'', demo:0, tel:0, lmarche:-1, lsuite:[], emarche:0, esuite:[], ev:0, lumi:null, marche:0, suite:[], cmarche:0, csuite:[], ouies:[] });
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
async function chargeDouce(f = 'voix-douce.bin?v=5'){ for (let e = 0; e < 3; e++) { try { const rep = await fetch(f); if (!rep.ok) throw 0; const b = await rep.arrayBuffer(), n = new DataView(b).getUint32(0, true), x = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); for (const t in x) DOUCE[t] = URL.createObjectURL(new Blob([new Uint8Array(b, 4 + n + x[t][0], x[t][1])], { type:'audio/mp4' })); return; } catch(_) { await new Promise(r => setTimeout(r, 2000)); } } }
let phrase = null;                               // gardée en variable : sinon iOS peut l'oublier et ne jamais signaler la fin
function synthese(txt, lent = .9, tel = D.tel){ if (!tel && !window.__vite && DOUCE[sansNom(txt)]) return joue(DOUCE[sansNom(txt)]); return new Promise(r => { if (window.__vite) return r(); let f = 0; const fin = () => { if (!f) { f = 1; clearTimeout(m); r(); } }, m = setTimeout(fin, 1800 + txt.length * 120); try { phrase = new SpeechSynthesisUtterance(txt); phrase.lang = 'fr-FR'; if (voix) phrase.voice = voix; phrase.rate = lent; phrase.onend = phrase.onerror = fin; speechSynthesis.speak(phrase); } catch(_) { fin(); } }); }
const dis = async (txt, cle, lent) => { const n = tour; if (cle && clips[cle]) await joue(clips[cle].url); else await synthese(txt, lent); return n === tour; };   // faux si l'écran a changé
const son = l => dis(!D.tel && DOUCE['chant:' + l] ? 'chant:' + l : LETTRES[l][0], '', .7);
function silence(){ tour++; try { speechSynthesis.cancel(); } catch(_){} try { lecteur.pause(); } catch(_){} if (finSon) finSon(); coupeMicro(); return tour; }
const BRAVOS = ['Bravo !', 'Super !', 'Génial !', 'Oui, c\'est ça !', 'Magnifique !', 'Youpi !', 'Quel talent !', 'Waouh !', 'Bien joué !', 'Tu y arrives très bien !'], ENCORE = ['Presque ! Écoute encore.', 'Pas tout à fait. Écoute bien !', 'Oh, presque ! On réessaie ?', 'Tu y es presque. Écoute !'];
let dernier = '';
const varie = l => dernier = hasard(l.filter(x => x !== dernier));                      // jamais deux fois la même phrase de suite
// une fois sur deux, c'est la voix enregistrée par les parents (s'il y en a une)
const aMoi = { bravo:Math.random() < .5, presque:Math.random() < .5 }; let dernierClip = '';
function parent(g){ const l = CLIPS.map(c => c[0]).filter(k => k.startsWith(g) && clips[k]); if (!l.length) return ''; aMoi[g] = !aMoi[g]; if (!aMoi[g]) return ''; return dernierClip = hasard(l.length > 1 ? l.filter(k => k !== dernierClip) : l); }
const bravo = () => { const k = parent('bravo'); if (k) return dis('', k); const t = varie(BRAVOS); return dis(D.prenom && Math.random() < .25 ? 'Bravo ' + D.prenom + ' !' : t, '', 1); };
const presque = () => { const k = parent('presque'); return k ? dis('', k) : dis(varie(ENCORE)); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { compteTemps(); coupeMicro(); try { speechSynthesis.cancel(); lecteur.pause(); } catch(_){} if (finSon) finSon(); } else { debut = Date.now(); if ($('#maj')) miseAJour(); } });

// ---------- Micro : le jeu Micro et les félicitations des parents ----------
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

// elle aime s'entendre avant la réponse : on rejoue sa voix, sans les blancs et assez fort
async function rejoue(v){ const mi = $('.micro'); if (mi) { mi.classList.remove('rec'); mi.textContent = '🔊'; } let b; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); b = await ac.decodeAudioData(v.data.slice(0)); } catch(_) { return; }
  const d = b.getChannelData(0), sr = b.sampleRate, p = Math.floor(sr / 50), t0 = Math.floor(sr * .12), e = []; for (let i = t0; i + p < d.length; i += p) { let x = 0; for (let j = 0; j < p; j++) x += d[i + j] * d[i + j]; e.push(Math.sqrt(x / p)); }
  const m = Math.max(0, ...e); if (m < .012) return; const on = e.map(x => x > Math.max(.006, m / 14)), a = Math.max(t0, t0 + (on.indexOf(true) - 8) * p), z = Math.min(d.length, t0 + (on.lastIndexOf(true) + 10) * p), n = z - a; let fort = 0; for (let i = a; i < z; i++) fort = Math.max(fort, Math.abs(d[i])); const g = Math.min(12, .9 / fort);
  const w = new DataView(new ArrayBuffer(44 + n * 2)), t = (o, x) => [...x].forEach((c, i) => w.setUint8(o + i, c.charCodeAt(0))); t(0, 'RIFF'); w.setUint32(4, 36 + n * 2, true); t(8, 'WAVEfmt '); w.setUint32(16, 16, true); w.setUint16(20, 1, true); w.setUint16(22, 1, true); w.setUint32(24, sr, true); w.setUint32(28, sr * 2, true); w.setUint16(32, 2, true); w.setUint16(34, 16, true); t(36, 'data'); w.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) w.setInt16(44 + i * 2, d[a + i] * g * 32767, true); const u = URL.createObjectURL(new Blob([w.buffer], { type:'audio/wav' })); await joue(u); URL.revokeObjectURL(u); await attends(250); }
const SEUIL = .008;   // question fermée : on accepte dès que c'est plausible, mieux vaut un bravo de trop qu'un refus à tort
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
const JEUX_MENU = [{ n:'Lire', e:'📖', c:'#ffcf8a', f:() => accueil(true) }, { n:'Lettres', e:'🔤', c:'#f7b6c8', f:() => lettres() }, { n:'Écrire', e:'✏️', c:'#c9c3f3', f:() => ecrire() }, { n:'Compter', e:'🔢', c:'#a9e6c0', f:() => compter() }, { n:'Micro', e:'🎤', c:'#ffb3a0', f:() => micro() }, { n:'Lumi', e:'❄️', c:'#a8dcf7', f:() => lumi(true) }, { n:'Pêche', e:'🎣', c:'#8fd9c9', f:() => peche(true) }, { n:'Pitou', e:'🐻', c:'#e8c392', f:() => pitou(true) }];
const empreinte = c => [...c].reduce((a, x) => (a * 131 + x.charCodeAt(0) * 7919) % 1000003, 17);   // le code n'est pas écrit en clair : ce dépôt est public
function porte(suite = parents, titre = 'Pour les parents'){   // un code à quatre chiffres : le calcul à choix se devinait au hasard
  silence(); let c = '';
  app.innerHTML = `<div class="haut">${RETOUR}<div class="titre">${titre}</div></div><div class="scene"><div class="titre" style="flex:none">Tapez le code</div><div class="code"><i></i><i></i><i></i><i></i></div><div class="clavier">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(n => n === '' ? '<span></span>' : `<button data-c="${n}">${n}</button>`).join('')}</div></div>`;
  const peint = () => $$('.code i').forEach((e, n) => e.className = n < c.length ? 'plein' : '');
  $('#x').onclick = () => menu(); $$('[data-c]').forEach(b => b.onclick = () => { if (b.dataset.c === '⌫') c = c.slice(0, -1); else c += b.dataset.c; peint(); if (c.length < 4) return; if (empreinte(c) === 555059) return suite(); c = ''; bip(200, .25); peint(); $('.code').animate([{ transform:'translateX(-12px)' }, { transform:'translateX(12px)' }, { transform:'none' }], { duration:120, iterations:3 }); });
}
// Le Bâtisseur (jeu pour adulte, derrière le code) : ses fichiers ne sont chargés qu'à l'ouverture
async function batisseur(){
  silence(); app.innerHTML = '<div class="scene"><div class="titre" style="flex:none">Chargement…</div></div>'; const n = tour;
  const charge = f => new Promise((ok, non) => { const s = document.createElement('script'); s.src = f + '?v=' + VERSION; s.onload = ok; s.onerror = () => { s.remove(); non(); }; document.head.append(s); });
  try { if (!window.BatSon) await charge('batisseur-son.js'); if (!window.BatObjets) await charge('batisseur-objets.js'); if (!window.BatMeubles) await charge('batisseur-meubles.js'); if (!window.BatVie) await charge('batisseur-vie.js'); if (!window.BatVille) await charge('batisseur-ville.js'); if (!window.BatLigne) await charge('batisseur-ligne.js'); if (!window.Batisseur) await charge('batisseur.js'); if (n === tour) window.Batisseur.ouvre(() => menu()); } catch(_) { alert('Pas de réseau, réessayez.'); menu(); }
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
  app.innerHTML = `<div class="haut"><div class="titre">${echappe(D.prenom || 'Jeux de poche')}</div></div><div class="scene">${MASCOTTE}<div class="choix menu">${JEUX_MENU.map((J, i) => `<button class="carte jeu" data-m="${i}" style="background:${J.c}${J.f ? '' : ';opacity:.5'}"><span>${J.e}</span><b>${J.n}${J.f ? '' : ' 🔒'}</b></button>`).join('')}</div><div class="bas"><div class="duob"><button id="roue">⚙️ Parents</button><button id="batir">🏡 Jeux parents</button></div><button id="maj">Version ${VERSION} · Mettre à jour</button></div></div>`;
  $$('[data-m]').forEach(b => b.onclick = () => { const J = JEUX_MENU[+b.dataset.m]; if (J.f) J.f(); else { silence(); bip(220, .2); synthese('Ce jeu arrive bientôt !'); } });
  $('#roue').onclick = () => porte(); $('#batir').onclick = () => porte(batisseur, 'Jeux parents');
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

// ---------- Micro, les lettres : elle voit une lettre et la dit. Les lettres de son prénom d'abord, puis de nouvelles petit à petit ----------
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
  L = { i:0, j:0, def:{ libre:1, retour:micro }, q, k:0, vus:[] }; suite(); }
// elle monte avec 8 bonnes réponses sur les 10 dernières et 5 choses vraiment sues ; elle redescend, sans qu'on le lui dise, si presque rien ne passe
function avance(m, bien){ if (!L.def.libre || m !== D.marche) return; D.suite.push(bien ? 1 : 0); D.suite = D.suite.slice(-10); const b = D.suite.reduce((a, x) => a + x, 0); if (b >= 8 && D.marche < 6 && choixMarche(m).filter(x => (D.items[CLEM[m] + x] || { b:0 }).b >= 2).length >= 5) { D.marche++; D.suite = []; L.monte = MONTE[D.marche]; } else if (D.suite.length >= 8 && b <= 2 && D.marche) { D.marche--; D.suite = []; } sauver(); }

// Jeu Micro : le seul où elle parle. Trois choix, et elle s'entend toujours avant la réponse
function micro(){ silence(); enLecon = false; const T = [['🔤', 'Lettres', '#f7b6c8', parler], ['🔢', 'Chiffres', '#a9e6c0', () => auCompte('mchiffre', 'mch:')], ['🍓', 'Compter', '#ffcf8a', () => auCompte('mcompte', 'mco:')]];
  app.innerHTML = `<div class="haut">${RETOUR}<div class="titre">Micro</div></div><div class="scene">${MASCOTTE}<div class="choix">${T.map(([e, n, c], i) => `<button class="carte jeu" data-t="${i}" style="background:${c}"><span>${e}</span><b>${n}</b></button>`).join('')}</div></div>`;
  $('#x').onclick = () => menu(); $$('[data-t]').forEach(b => b.onclick = () => T[+b.dataset.t][3]()); }
function auCompte(t, p){ silence(); micMort = false; enLecon = true; debut = Date.now(); let l = []; for (const n of t === 'mcompte' ? [3, 5, 10] : [3, 5, 10, 20]) { l = Array.from({ length:n }, (_, i) => i + 1); if (l.filter(x => csu(p + x)).length < Math.ceil(n * .7)) break; }
  const q = []; let av = []; for (let k = 0; k < 6; k++) { const x = pioche(l, x => p + x, av); av = [...av, x].slice(l.length > 3 ? -3 : -1); q.push({ t, x }); } L = { i:0, j:0, def:{ libre:1, retour:micro }, q, k:0, vus:[] }; suite(); }

// ---------- Lettres : tout au doigt. Trouver, accrocher, fabriquer, lire, sons à deux lettres, phrases ----------
const LMARCHES = ['Trouver la lettre', 'Accrocher deux lettres', 'Fabriquer un mot', 'Lire un mot', 'Sons à deux lettres', 'Petites phrases'], LCLE = ['let:', 's:', 'fab:', 'lir:', 'son2:', 'phi:'];
const LMONTE = ['', 'Tu connais bien tes lettres ! On passe aux syllabes.', 'Tu sais lire des syllabes ! Maintenant, on fabrique des mots.', 'Tu fabriques bien les mots ! Maintenant, on va les lire.', 'Bravo ! Maintenant, on apprend les lettres qui se mettent ensemble pour faire un nouveau son.', 'Tu lis très bien ! On essaie des petites phrases ?'];
const FACILES = 'papa lama moto domino vélo tomate banane salade tulipe pirate lavabo cabane patate café robe lune tutu école'.split(' ');   // mots dont le dessin est sans ambiguïté
const solide = k => (D.items[k] || { b:0 }).b >= 2, combien = p => Object.keys(D.items).filter(k => k.startsWith(p) && solide(k)).length;
const nue = c => c.normalize('NFD')[0].toLowerCase(), prenomLettres = () => [...new Set([...D.prenom.normalize('NFD').toLowerCase().replace(/[^a-z]/g, '')])];
function lchoix(m){
  if (m === 0) return [...new Set([...prenomLettres(), ...'aiomsl', ...[...'eturnpdbvfjcgkhqzwxy'].slice(0, 2 + combien('let:'))])];
  if (m === 1) return ['ma','mi','mo','sa','si','so','la','li','lo','pa','pi','po','ta','ti','to'].slice(0, combien('s:') >= 5 ? 15 : 9);
  if (m === 2) return FACILES.filter(x => TOUSLUS[x][0].length > 1).slice(0, 5 + combien('fab:') * 2); if (m === 3) return FACILES.slice(0, 5 + combien('lir:') * 2);
  if (m === 4) return [...SONS2, ...Object.keys(LUS3).slice(0, combien('son2:') * 2)]; return PHR.map((_, i) => i).slice(0, 5 + combien('phi:') * 2); }
function lettres(){ silence(); enLecon = true; debut = Date.now(); const q = [], deja = [], M = D.lmarche;
  for (let k = 0; k < 6; k++) { const m = M && k === 1 ? M - 1 : M && k === 4 ? Math.floor(Math.random() * M) : M, x = pioche(lchoix(m), c => LCLE[m] + c, deja); deja.push(x);
    if (m === 1 && LETTRES[x[0]] && !solide('s:' + x)) q.push({ t:'fusion', x }); q.push({ t:m === 4 ? (LUS3[x] ? 'image' : 'duo') : ['trouve', 'lis', 'fabrique', 'image', '', 'phrase2'][m], x, m }); }
  L = { i:0, j:0, def:{ libre:1, sy:lchoix(1) }, q, k:0, vus:[] }; suite(); }
if (D.lmarche < 0) { D.lmarche = [0, 1, 1, 2, 3, 4, 5][D.marche] || 0; sauver(); }   // reprend là où elle en était au micro
// commun à Lettres et Écrire : elle monte avec 8 réussites sur 10 et assez de choses sues ; elle redescend, sans qu'on le lui dise, si presque rien ne passe
function monte(j, m, bien){ const c = j + 'marche', s = j + 'suite', K = j === 'l' ? LCLE : ECLE, T = j === 'l' ? LMONTE : EMONTE; if (m !== D[c]) return; D[s].push(bien ? 1 : 0); D[s] = D[s].slice(-10); const b = D[s].reduce((a, x) => a + x, 0);
  if (b >= (j === 'l' ? 8 : 9) && m < K.length - 1 && combien(K[m]) >= (j === 'l' ? 5 : m === 6 ? 6 : 10)) { D[c]++; D[s] = []; L.monte = T[D[c]]; } else if (D[s].length >= 8 && b <= 2 && m) { D[c]--; D[s] = []; } sauver(); }

// ---------- Écrire : le modèle s'efface tout doucement. Trait plein, pointillés, points à relier ; toute seule en dernier ----------
const EMARCHES = ['Majuscules', 'Majuscules en pointillés', 'Points à relier', 'Minuscules', 'Minuscules en pointillés', 'Sur les lignes', 'Des mots', 'Toute seule'], ECLE = ['maj:', 'majp:', 'rel:', 'min:', 'minp:', 'lig:', 'ecr:', 'seul:'];
const EMONTE = ['', 'Tu écris bien les grandes lettres ! Maintenant, on suit les pointillés.', 'Bravo ! Maintenant, on relie les points.', 'Tu écris bien les grandes lettres ! Maintenant, les petites.', 'Bravo ! Maintenant, les petites lettres en pointillés.', 'Bravo ! Maintenant, on écrit sur les lignes, comme à l\'école.', 'Tu écris comme une grande ! Maintenant, on écrit des mots.', 'Tu écris très bien ! Maintenant, tu vas écrire toute seule.'];
if (!D.ev) { D.ev = 1; if (D.emarche) D.emarche = 1; D.esuite = []; sauver(); }   // l'escalier de la version 12 montait trop vite : elle reprend aux pointillés
// tracés dans un carré 100 x 100, un trait par « | ». Point : x,y. Arc : a cx,cy,rx,ry,angle de départ,angle d'arrivée (0 = droite, 90 = bas)
const MAJ = { a:'50,10 20,90|50,10 80,90|31,62 69,62', b:'28,10 28,90|28,10 48,10 a48,29,20,19,-90,90 28,48 50,48 a50,69,22,21,-90,90 28,90', c:'a54,50,32,40,-45,-315', d:'26,10 26,90|26,10 44,10 a44,50,34,40,-90,90 26,90', e:'30,10 30,90|30,10 74,10|30,50 66,50|30,90 74,90', f:'30,10 30,90|30,10 74,10|30,50 66,50', g:'a54,50,32,40,-45,-360 60,50', h:'24,10 24,90|76,10 76,90|24,50 76,50', i:'50,10 50,90', j:'62,10 62,72 a44,72,18,18,0,150', k:'28,10 28,90|74,10 28,54|42,41 76,90', l:'28,10 28,90 76,90', m:'18,90 18,10 50,58 82,10 82,90', n:'24,90 24,10 76,90 76,10', o:'a50,50,36,40,-90,-450', p:'30,10 30,90|30,10 50,10 a50,31,23,21,-90,90 30,52', q:'a50,50,36,40,-90,-450|58,66 84,94', r:'30,10 30,90|30,10 50,10 a50,31,23,21,-90,90 30,52|46,52 76,90', s:'a50,30,24,20,-30,-270 a50,70,25,20,-90,150', t:'50,10 50,90|18,10 82,10', u:'24,10 24,62 a50,62,26,28,180,0 76,10', v:'20,10 50,90 80,10', w:'12,10 31,90 50,30 69,90 88,10', x:'22,10 78,90|78,10 22,90', y:'22,10 50,48|78,10 50,48 50,90', z:'24,10 76,10 24,90 76,90' };
// petites lettres d'imprimerie posées sur leurs lignes : haut 12, corps 42 à 72, bas 98
const MIN = { a:'a48,57,16,15,0,-360|64,42 64,72', b:'34,12 34,72|a50,57,16,15,180,540', c:'a52,57,17,15,-45,-315', d:'a48,57,16,15,0,-360|64,12 64,72', e:'34,57 66,57 a50,57,16,15,0,-310', f:'a60,24,12,12,-20,-180 48,72|36,42 62,42', g:'a48,57,16,15,0,-360|64,42 64,84 a50,84,14,13,0,140', h:'34,12 34,72|34,57 a49,57,15,15,180,360 64,72', i:'50,42 50,72|50,26 50,29', j:'54,42 54,84 a42,84,12,13,0,130|54,26 54,29', k:'36,12 36,72|62,42 36,60|45,54 64,72', l:'50,12 50,72', m:'22,42 22,72|22,56 a36,56,14,14,180,360 50,72|50,56 a64,56,14,14,180,360 78,72', n:'34,42 34,72|34,57 a49,57,15,15,180,360 64,72', o:'a50,57,17,15,-90,-450', p:'34,42 34,98|a50,57,16,15,180,540', q:'a48,57,16,15,0,-360|64,42 64,98', r:'40,42 40,72|40,57 a54,57,14,15,180,300', s:'a50,49.5,13,7.5,-30,-270 a50,64.5,14,7.5,-90,150', t:'48,22 48,63 a57,63,9,9,180,60|34,42 62,42', u:'34,42 34,57 a49,57,15,15,180,0 64,42|64,42 64,72', v:'34,42 50,72 66,42', w:'24,42 37,72 50,46 63,72 76,42', x:'35,42 65,72|65,42 35,72', y:'34,42 50,72|66,42 42,98', z:'36,42 64,42 36,72 64,72' };
// échauffements : [départ, arrivée, chemin]
const CHEMINS = [['🐝', '🌸', '10,50 90,50'], ['🍎', '🧺', '50,10 50,88'], ['🐸', '🪷', 'a23,58,14,30,180,360 a51,58,14,30,180,360 a79,58,14,30,180,360'], ['🐟', '🐚', 'a22,50,14,20,180,360 a50,50,14,20,180,0 a78,50,14,20,180,360'], ['🐐', '⛰️', '8,80 28,25 48,80 68,25 90,80'], ['🐌', '🥬', 'a50,50,8,8,180,360 a46,50,12,12,0,180 a50,50,16,16,180,360 a46,50,20,20,0,180 a50,50,24,24,180,360 a46,50,28,28,0,180 a50,50,32,32,180,360']];
const lisTrait = t => { const o = []; t.trim().split(' ').forEach(m => { if (m[0] !== 'a') return o.push(m.split(',').map(Number)); const [cx, cy, rx, ry, d, f] = m.slice(1).split(',').map(Number), n = Math.max(6, Math.ceil(Math.abs(f - d) * Math.PI / 180 * Math.max(rx, ry) / 4)); for (let i = 0; i <= n; i++) { const a = (d + (f - d) * i / n) * Math.PI / 180; o.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); } }); return o; };
const pas4 = p => { const o = [p[0]]; for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .3) continue; const n = Math.max(1, Math.round(l / 4)); for (let j = 1; j <= n; j++) o.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); } return o; };
function traits(c, lignes){   // lettre avec sa casse et son accent ; sur les lignes, ou agrandie pour remplir la feuille
  const g = c !== c.toLowerCase(), acc = c.normalize('NFD')[1]; let t = (g ? MAJ : MIN)[nue(c)].split('|').map(lisTrait);
  if (acc) { const A = { '\u0301':'44,30 58,20', '\u0300':'42,20 56,30', '\u0302':'40,32 50,20 60,32', '\u0308':'42,26 42,29|58,26 58,29' }[acc]; if (nue(c) === 'i') t = t.slice(0, 1); if (g) t = t.map(p => p.map(([x, y]) => [x, 26 + (y - 10) * .8])); if (A) t.push(...A.split('|').map(lisTrait).map(p => g ? p.map(([x, y]) => [x + 2, y - 13]) : p)); }
  if (lignes) { if (g) t = t.map(p => p.map(([x, y]) => [50 + (x - 50) * .75, 12 + (y - 10) * .75])); }
  else if (!g) { const X = t.flat().map(p => p[0]), Y = t.flat().map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), k = Math.min(1.9, 78 / Math.max(x1 - x0, y1 - y0)); t = t.map(p => p.map(([x, y]) => [50 + (x - (x0 + x1) / 2) * k, 50 + (y - (y0 + y1) / 2) * k])); }
  return t.map(pas4); }
// son dessin libre est-il la bonne lettre ? Comparé à tout l'alphabet : la bonne doit être la plus proche, à peu de chose près. Taille, place et ordre des traits ne comptent pas
const centre = l => { const p = l.map(pas4).flat(), X = p.map(a => a[0]), Y = p.map(a => a[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), k = Math.max(x1 - x0, y1 - y0, 6); return p.map(([x, y]) => [(x - (x0 + x1) / 2) / k, (y - (y0 + y1) / 2) / k]); };
const versUn = (u, v) => u.reduce((t, p) => t + Math.min(...v.map(q => Math.hypot(p[0] - q[0], p[1] - q[1]))), 0) / u.length;
function ressemble(encre, c){ const e = centre(encre), ecart = x => { const m = centre(traits(x, true)); return Math.max(versUn(e, m), versUn(m, e)); }, d = ecart(c), g = c !== c.toLowerCase(); return d < .15 && Object.keys(MIN).every(x => d <= ecart(g ? x.toUpperCase() : x) + .04); }
const eDispo = p => { const l = [...new Set([...prenomLettres(), ...'iltoehfnvmacuxzdpbrsjkgqwy'])]; return l.slice(0, prenomLettres().length + 5 + combien(p)); };
const AECRIRE = ['papa', 'maman', 'lune', 'moto', 'chat', 'loup', 'lama', 'vélo', 'robe', 'roi', 'café', 'école'];
function echoix(m){ if (m === 6) return [...(prenomLettres().length ? ['*'] : []), ...AECRIRE.slice(0, 3 + combien('ecr:'))]; const l = eDispo(ECLE[m]), G = l.map(x => x.toUpperCase()); return m < 3 ? G : m < 5 ? l : m === 5 ? [...l, ...G.slice(0, 6)] : combien('seul:') < 8 ? G : [...G, ...l]; }
function ecrire(){ silence(); enLecon = true; debut = Date.now(); const q = [], deja = [], M = D.emarche, n = M === 6 ? 4 : 6;
  if (M === 0 || M === 3) q.push({ t:'chemin', x:Math.floor(Math.random() * (M ? 6 : Math.min(6, 3 + combien('maj:')))) });
  while (q.length < n) { const k = q.length, m = M && (k === 0 || (k === 1 && M === 3) || k === 3) ? (k === 3 ? Math.floor(Math.random() * M) : M - 1) : M, x = pioche(echoix(m), c => ECLE[m] + c, deja); deja.push(x); q.push({ t:m === 6 ? 'motecrit' : m === 7 ? 'seule' : 'ecris', x, m }); }   // toujours une ou deux plus faciles dans la partie
  L = { i:0, j:0, def:{ libre:1 }, q, k:0, vus:[] }; suite(); }
// points à relier : les bouts, les angles, et de quoi ne jamais laisser un grand vide
function reperes(p){ const o = [0]; for (let i = 1; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], t = Math.abs(Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0])), angle = Math.min(t, 2 * Math.PI - t) > .6; if (angle || (i - o[o.length - 1] >= 11 && p.length - 1 - i >= 7)) { if (angle && i - o[o.length - 1] < 4 && o.length > 1) o.pop(); o.push(i); } } o.push(p.length - 1); return o; }
// la feuille : o = { lignes, guide (flèche et trait large), pointilles, relier (points numérotés), tol, de, vers }. Le trait se remplit sous le doigt ; elle peut lever le doigt et reprendre
function feuille(c, T, tr, o, fini){ const R = devicePixelRatio || 1, g = c.getContext('2d'); c.width = c.height = T * R; const k = T * R / 100, large = o.pointilles || o.relier ? 8 : o.guide ? 13 : 8, rep = o.relier ? tr.map(reperes) : []; let vise = 0; let s = 0, i = 0, fin = false, appui = false;
  const ligne = (p, coul, l) => { if (p.length < 2) return; g.strokeStyle = coul; g.lineWidth = l * k; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach(([x, y], n) => n ? g.lineTo(x * k, y * k) : g.moveTo(x * k, y * k)); g.stroke(); };
  const signe = (e, [x, y]) => { g.font = 13 * k + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(e, x * k, y * k); };
  const peint = () => { g.clearRect(0, 0, c.width, c.height); if (o.lignes) cahier(g, k); if (o.pointilles || o.relier) { g.setLineDash([.1, (o.relier ? 5 : 8) * k]); tr.forEach(p => ligne(p, o.relier ? '#d5e1ed' : '#7ea3c8', o.relier ? 2 : 4.5)); g.setLineDash([]); } else tr.forEach(p => ligne(p, '#dbe6f1', large + 2)); tr.forEach((p, n) => ligne(n < s ? p : n === s ? p.slice(0, i + 1) : [], '#5fd07a', large)); if (o.vers) signe(o.vers, tr[0][tr[0].length - 1]); if (fin) return;
    if (o.relier) { const P = rep[s]; for (let n = P.length - 1; n >= vise; n--) { const [x, y] = tr[s][P[n]]; if (n !== vise && n && Math.hypot(x - tr[s][P[vise]][0], y - tr[s][P[vise]][1]) < 9) continue; g.fillStyle = n === vise ? '#e4572e' : '#2b6cb0'; g.beginPath(); g.arc(x * k, y * k, (n === vise ? 7.5 : 5.5) * k, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = 'bold ' + (n === vise ? 10 : 7.5) * k + 'px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n + 1, x * k, (y + .5) * k); } return; }
    const p = tr[s], [x, y] = p[i]; if (o.de) return signe(o.de, p[i]); g.fillStyle = '#e4572e'; g.beginPath(); g.arc(x * k, y * k, (o.guide ? 7 : 4.5) * k, 0, 7); g.fill(); if (!o.guide) return;
    const [u, v] = p[Math.min(i + 3, p.length - 1)]; g.save(); g.translate(x * k, y * k); g.rotate(Math.atan2(v - y, u - x)); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(4.5 * k, 0); g.lineTo(-2.5 * k, -3.5 * k); g.lineTo(-2.5 * k, 3.5 * k); g.fill(); g.restore(); };
  const suis = e => { if (fin) return; const b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 100, y = (e.clientY - b.top) / b.height * 100; let av = 0;
    if (o.relier) { const P = rep[s], [u, v] = tr[s][P[vise]]; if (Math.hypot(u - x, v - y) > 12) return; i = P[vise]; vise++; av = 1; bip(380 + vise * 45, .12); if (vise < P.length && P.length === 2 && tr[s].length < 4) i = tr[s].length - 1; }
    else for (let d = 0; d < 5 && i + 1 < tr[s].length; d++) { const [u, v] = tr[s][i + 1]; if (Math.hypot(u - x, v - y) > (o.tol || 13)) break; i++; av = 1; }
    if (i + 1 >= tr[s].length) { bip(520 + s * 120, .15); s++; i = 0; vise = 0; if (s >= tr.length) { fin = true; peint(); return fini(); } } if (av || !i) peint(); };
  c.onpointerdown = e => { appui = true; try { c.setPointerCapture(e.pointerId); } catch(_){} suis(e); }; c.onpointermove = e => { if (appui) (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(suis); }; c.onpointerup = c.onpointercancel = () => appui = false; peint(); }
function cahier(g, k){ [[12, '#c5dcf2'], [42, '#c5dcf2'], [72, '#e58c8c'], [98, '#c5dcf2']].forEach(([y, c]) => { g.strokeStyle = c; g.lineWidth = (y === 72 ? 1 : .6) * k; g.lineCap = 'butt'; g.beginPath(); g.moveTo(0, y * k); g.lineTo(100 * k, y * k); g.stroke(); }); }
const nomLettre = async c => await dis(`C'est la lettre ${NOMS[nue(c)]} !`) && (!LETTRES[nue(c)] || son(nue(c)));
const taille = f => Math.floor(Math.min(innerWidth * .88, innerHeight * f, 460)), toile = T => `<div class="carte" style="width:${T}px;height:${T}px;overflow:hidden"><canvas class="dessin" style="width:${T}px;height:${T}px"></canvas></div>`;
function ecran(q, cle, x, o, apres){ const T = taille(.52), nom = `Écris la lettre ${NOMS[nue(x)]} !`; cadre(toile(T) + MASCOTTE);
  const lance = async () => { silence(); if (await dis(nom, '', .85) && (L.k < 2 || o.lignes)) await dis(o.relier ? 'Relie les points avec ton doigt. Commence au numéro un !' : o.pointilles ? 'Suis les pointillés avec ton doigt.' : o.lignes ? 'Commence au point rouge.' : 'Suis la flèche avec ton doigt.', '', .85); };
  feuille($('canvas'), T, traits(x, o.lignes), o, () => { if (q.m !== undefined) monte('e', q.m, true); reussi(q, cle, true, apres); }); $('#re').onclick = lance; lance(); }

// ---------- Compter : même escalier. Les nombres vont jusqu'à 3, puis 5, 10, 20, à mesure qu'ils sont sus ----------
const NOMBRES = 'zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf vingt'.split(' ');
const CHOSES = [['🥕','les carottes'], ['🍎','les pommes'], ['🍓','les fraises'], ['🌸','les fleurs'], ['🐟','les poissons'], ['⭐','les étoiles']];
const GOURMANDS = [['🐰','🥕','Le lapin','carotte'], ['🐵','🍌','Le singe','banane'], ['🐭','🧀','La souris','fromage'], ['🐻','🍓','L\'ours','fraise']];
const veut = (g, n) => `${g[2]} veut ${n === 1 && g[3] !== 'fromage' ? 'une' : NOMBRES[n]} ${g[3]}${n > 1 ? 's' : ''}. Donne-lui !`;
const CMARCHES = ['Compter', 'Trouver le chiffre', 'Donner', 'Coup d\'œil', 'Plus, moins, après', 'Additions'], CJEUX = ['compte', 'chiffre', 'donne', 'oeil', 'range', 'ajoute'], CCLE = ['cpt:', 'chf:', 'don:', 'oeil:', 'ran:', 'add:'], CPLAFOND = [10, 20, 10, 6, 10, 10];
const CMONTE = ['', 'Tu comptes très bien ! Maintenant, on cherche les chiffres.', 'Tu connais tes chiffres ! Maintenant, on donne à manger aux animaux.', 'Tu donnes le bon nombre ! Maintenant, il faut regarder vite.', 'Quel œil ! Maintenant, on compare.', 'Tu es forte ! Maintenant, on ajoute.'];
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
// jeu Micro : deux essais, puis on donne la réponse ; sans micro, elle touche le chiffre
function auMicro(q, cle, attendu, nombre, lance, reponse){ let essais = 0, occupe = false;
  const secours = () => { $('#act').outerHTML = chiffres(voisins(nombre)); let premier = true; $$('[data-n]').forEach(b => b.onclick = async () => { if (+b.dataset.n === nombre) { b.classList.add('bon'); cavance(q.m, premier); return reussi(q, cle, premier, reponse); } premier = false; silence(); b.classList.add('non'); bip(260, .18); presque(); }); };
  const pret = () => { $('#act').innerHTML = '<button class="micro">🎤</button>'; $('.micro').onclick = async () => { if (occupe) return; occupe = true; const k = silence(), v = await enregistre(2800); if (k !== tour) return; const mi = $('.micro'); if (mi) { mi.classList.remove('rec'); mi.textContent = '👂'; } occupe = false;
    if (!v) { micMort = true; return secours(); } await rejoue(v); if (k !== tour) return; const o = await comprend(v, attendu, 'n'); if (k !== tour) return;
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
    q.push({ t:'lis', x:tire() }, { t:'lis', x:tire() }, { t:'lis', x:hasard(n) }, { t:'compose', x:tire() }, { t:'lis', x:tire() }, { t:'compose', x:tire() }); if (!def.n.length) q.push({ t:'lis', x:tire() }, { t:'compose', x:tire() });
  }
  else {
    const s = [...def.s], neuf = [...def.n], vis = neuf.length ? neuf : melange(s).slice(0, 2); neuf.forEach(l => q.push({ t:'decouvre', x:l }));
    q.push({ t:'ecoute', x:vis[0] }); vis.forEach(l => q.push({ t:'trace', x:l }));
    let av = ''; for (let k = 0; k < 4; k++) { av = k === 0 && neuf.length ? hasard(neuf) : pioche(s, l => 'l:' + l, [av]); q.push({ t:'ecoute', x:av }); } q.push({ t:'chasse', x:hasard(vis) });
    if (!neuf.length) { q.push({ t:'ecoute', x:pioche(s, l => 'l:' + l) }, { t:'chasse', x:pioche(s, l => 'l:' + l, vis) }); }
  }
  return melangeRevue(q, def);
}
const melangeRevue = (q, def) => def.q && def.q.length > 1 ? melange(q) : q;
function lecon(i, j){ silence(); enLecon = true; debut = Date.now(); const def = ILES[i].l[j]; L = { i, j, def, q:questions(def), k:0, faux:0 }; suite(); }
function suite(){ silence(); compteTemps(); if (L.k >= L.q.length) return fete(); const q = L.q[L.k]; JEUX[q.t](q); }
function cadre(html){ const n = silence(); gagne = false; app.innerHTML = `<div class="haut">${RETOUR}<div class="barre"><i style="width:${L.k / L.q.length * 100}%"></i></div><button class="rond" id="re">🔊</button></div><div class="scene">${html}</div>`; $('#x').onclick = () => { compteTemps(); L.def.retour ? L.def.retour() : L.def.libre ? menu() : accueil(); }; return n; }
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
  trace(q){ ecran(q, '', q.x.toUpperCase(), { guide:1 }, () => son(q.x)); },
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
  chiffre(q){ // elle entend le chiffre et le touche
    choisir(q, 'chf:' + q.x, voisins(q.x), q.x, n => `<span class="lettre">${n}</span>`, { html:MASCOTTE, dit:async () => await dis(q.x > 9 ? 'Touche le nombre' : 'Touche le chiffre', '', .85) && dis(NOMBRES[q.x], '', .8) }, null, async () => await dis('C\'est le', '', .85) && dis(NOMBRES[q.x], '', .8), b => cavance(1, b)); },
  mchiffre(q){ // jeu Micro : elle voit le chiffre et le dit
    const neuf = nouveau(q); cadre(`<div class="carte lettre" style="width:min(70vw,34vh);height:min(70vw,34vh);font-size:min(${q.x > 9 ? 38 : 52}vw,${q.x > 9 ? 20 : 26}vh)">${q.x}</div>${MASCOTTE}<div class="choix" id="act"></div>`);
    const lance = async () => { silence(); if (await dis(q.x > 9 ? 'Quel est ce nombre ?' : 'Quel est ce chiffre ?', '', .85) && (micMort || !neuf || await dis('Appuie sur le micro, et dis-le !', '', .85))) clignote(); };
    auMicro(q, 'mch:' + q.x, 'n' + q.x, q.x, lance, async () => await dis('C\'est le', '', .85) && dis(NOMBRES[q.x], '', .8)); lance(); },
  mcompte(q){ // jeu Micro : elle compte les objets et dit combien
    const [e] = hasard(CHOSES), neuf = nouveau(q); cadre(`<div class="carte panier" style="font-size:min(${cote(q.x)}vw,${cote(q.x) / 2.2}vh)">${tas(e, q.x)}</div>${MASCOTTE}<div class="choix" id="act"></div>`); const o = $$('.objet'); o.forEach(b => b.onclick = () => { b.classList.toggle('vu'); bip(420, .1); });
    const lance = async () => { silence(); if (await dis('Il y en a combien ?', '', .85) && (micMort || !neuf || await dis('Appuie sur le micro, et dis-le !', '', .85))) clignote(); };
    auMicro(q, 'mco:' + q.x, 'n' + q.x, q.x, lance, async () => { o.forEach(b => b.classList.remove('vu')); for (let i = 0; i < o.length; i++) { o[i].classList.add('vu'); if (!await dis(NOMBRES[i + 1], '', .85)) return false; } return true; }); lance(); },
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
    const cle = 'oeil:' + q.x; let premier = true, occupe = false; cadre(`<div class="carte lettre" id="de" style="width:min(64vw,32vh);height:min(64vw,32vh);font-size:min(40vw,20vh)">👀</div>${MASCOTTE}${chiffres(voisins(q.x, 6))}`);
    const lance = async () => { if (occupe) return; const n = silence(); $('#de').textContent = '👀'; if (!await dis('Regarde bien !', '', .85)) return; await attends(250); if (n !== tour) return; $('#de').innerHTML = points(q.x); await attends(700 + q.x * 260); if (n !== tour) return; $('#de').textContent = '❓'; dis('Combien de points ?', '', .85); };
    $$('[data-n]').forEach(b => b.onclick = async () => { if (occupe) return; if (+b.dataset.n === q.x) { b.classList.add('bon'); cavance(3, premier); silence(); $('#de').innerHTML = points(q.x); return reussi(q, cle, premier, () => dis(NOMBRES[q.x], '', .8)); } premier = false; occupe = true; const n = silence(); b.classList.add('non'); bip(260, .18); await presque(); if (n !== tour) return; occupe = false; lance(); });
    $('#re').onclick = lance; lance(); },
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
      await rejoue(v); if (k !== tour) return; const o = await comprend(v, q.x, m); if (k !== tour) return; occupe = false;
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
      await rejoue(v); if (k !== tour) return; const d = await duree(v); if (k !== tour) return; if (d < .7) { pret(); if (await dis('Je n\'ai pas entendu. Appuie encore sur le bouton rouge, attends qu\'il soit vert, et parle bien fort !', '', .85)) clignote(); return; } images(); }; };
    pret(); $('#re').onclick = lance; lance(); },
  trouve(q){ // elle entend le nom de la lettre (et son chant) et la touche
    const su = (D.items['let:' + q.x] || { b:0 }).b, autres = melange(lchoix(0).filter(l => l !== q.x)).slice(0, Math.min(3, su + 1)), petites = su >= 3 && Math.random() < .5;
    choisir(q, 'let:' + q.x, melange([q.x, ...autres]), q.x, l => `<span class="lettre">${petites ? l : l.toUpperCase()}</span>`, { html:MASCOTTE, dit:async () => await dis(`Où est la lettre ${NOMS[q.x]} ?`, '', .85) && (!LETTRES[q.x] || son(q.x)) }, null, () => nomLettre(q.x), b => monte('l', 0, b)); },
  fabrique(q){ // elle voit l'image, entend le mot, et pose les syllabes dans l'ordre
    const [w, img] = TOUSLUS[q.x], su = (D.items['fab:' + q.x] || { b:0 }).b, autres = melange([...new Set(FACILES.flatMap(m => TOUSLUS[m][0]))].filter(s => !w.includes(s))).slice(0, su ? 2 : 1), l = melange([...w, ...autres]); let k = 0, premier = true, fini = false;
    cadre(`<button class="carte image">${img}</button><div class="choix mots fentes">${w.map(() => '<div class="carte"></div>').join('')}</div><div class="choix mots" style="flex-wrap:wrap">${l.map((x, i) => `<button class="carte" data-s="${i}">${x.toUpperCase()}</button>`).join('')}</div>`); const f = $$('.fentes .carte');
    const lance = async () => { if (fini) return; silence(); if (await dis('Fabrique le mot', '', .85) && await dis(q.x, '', .8) && nouveau(q)) await dis('Touche les syllabes dans l\'ordre.', '', .85); }; $('#re').onclick = $('.image').onclick = lance;
    $$('[data-s]').forEach(b => b.onclick = async () => { if (fini) return; const x = l[+b.dataset.s]; silence(); if (x === w[k]) { f[k].textContent = x.toUpperCase(); f[k].classList.add('bon'); b.style.visibility = 'hidden'; k++; bip(440 + k * 110, .15); if (k < w.length) return dis(ditSyl(x), '', .75); fini = true; monte('l', 2, premier); return reussi(q, 'fab:' + q.x, premier, async () => await dis(ditSyl(x), '', .75) && dis(q.x, '', .8)); }
      premier = false; bip(240, .15); b.classList.add('non'); setTimeout(() => b.classList.remove('non'), 900); if (await dis(ditSyl(x), '', .75) && await presque()) dis(q.x, '', .7); }); lance(); },
  image(q){ // elle lit le mot et touche l'image. Toucher le mot fait entendre ses syllabes
    const [w, img] = TOUSLUS[q.x], m = q.m, cle = LCLE[m] + q.x, liste = m === 4 ? Object.keys(LUS3) : FACILES, su = (D.items[cle] || { b:0 }).b, peint = x => m !== 4 ? x.toUpperCase() : (q.x === 'loup' || q.x === 'chat' ? x.slice(0, -1) + '_' + x.slice(-1) : x).toUpperCase().replace(/OU|ON|CH|AN|OI/g, '<i class="duo">$&</i>').replace(/_(.)/, '<i class="muet">$1</i>');
    choisir(q, cle, melange([q.x, ...melange(liste.filter(x => x !== q.x)).slice(0, su ? 2 : 1)]), q.x, x => TOUSLUS[x][1], { html:`<button class="carte lettre" id="mot" style="width:90vw;max-width:520px;height:min(40vw,20vh);font-size:min(${Math.min(24, 104 / q.x.length)}vw,14vh)">${w.map(x => `<span class="bout">${peint(x)}</span>`).join('')}</button>`, dit:async () => await dis('Lis le mot, et touche la bonne image !', '', .85) && (!nouveau(q) || dis('Touche le mot pour entendre les syllabes.', '', .85)) }, null, () => dis(q.x, '', .8), b => monte('l', m, b));
    $('#mot').onclick = async () => { silence(); const b = $$('.bout'); b.forEach(e => e.classList.remove('vif')); for (let i = 0; i < w.length; i++) { b[i].classList.add('vif'); const ok = await dis(ditSyl(w[i]), '', .7); b[i].classList.remove('vif'); if (!ok) return; } }; },
  duo(q){ // deux lettres, un seul son
    choisir(q, 'son2:' + q.x, melange([q.x, ...melange(SONS2.filter(x => x !== q.x)).slice(0, 2)]), q.x, x => `<span class="lettre duo" style="font-size:.72em">${x.toUpperCase()}</span>`, { html:MASCOTTE, dit:async () => await dis('Trouve les lettres qui font', '', .85) && dis(ditSyl(q.x), '', .7) }, null, async () => await dis('Ces lettres ensemble font', '', .85) && dis(ditSyl(q.x), '', .7), b => monte('l', 4, b)); },
  phrase2(q){ // elle lit la phrase et touche l'image ; toucher un mot le fait entendre
    const [txt, img] = PHR[q.x], mel = melange(PHR.filter((_, i) => i !== q.x)), proche = mel.find(p => [...img][0] === [...p[1]][0]) || mel[0], autre = mel.find(p => p !== proche);
    choisir(q, 'phi:' + q.x, melange([img, proche[1], autre[1]]), img, x => x, { html:`<div class="carte lettre phrase">${txt}</div>`, dit:() => dis('Lis la phrase, et touche la bonne image !', '', .85) }, null, async () => await dis('La phrase, c\'est', '', .85) && dis(txt, '', .8), b => monte('l', 5, b)); $$('[data-k]').forEach(b => b.classList.add('duoimg')); },
  chemin(q){ // échauffement du doigt
    const [de, vers, p] = CHEMINS[q.x], T = taille(.52); cadre(toile(T) + MASCOTTE); const lance = () => { silence(); dis('Suis le chemin avec ton doigt !', '', .85); }; $('#re').onclick = lance; feuille($('canvas'), T, [pas4(lisTrait(p))], { guide:1, tol:15, de, vers }, () => reussi(q, '', true)); lance(); },
  ecris(q){ ecran(q, ECLE[q.m] + q.x, q.x, [{ guide:1 }, { guide:1, pointilles:1 }, { relier:1 }, { guide:1 }, { guide:1, pointilles:1 }, { lignes:1, tol:12 }][q.m], () => nomLettre(q.x)); },
  seule(q){ // elle regarde le modèle et écrit sans guide. Au premier raté on montre le modèle dessous, au deuxième on suit le trait ensemble
    const cle = 'seul:' + q.x, T = taille(.44), mod = traits(q.x, true); let encre = [], essais = 0, fini = false, appui = false;
    cadre(`<div class="carte lettre modele"><canvas></canvas></div>${toile(T)}<div class="rang"><button class="gros" id="gomme" style="background:#fff;box-shadow:0 6px 0 rgba(0,0,0,.16);padding:10px 24px">🧽</button><button class="gros" id="ok" style="padding:10px 44px">✓</button></div>`);
    const R = devicePixelRatio || 1, trace = (g, l, k, coul, e) => l.forEach(p => { g.strokeStyle = coul; g.lineWidth = e * k; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach(([x, y], n) => n ? g.lineTo(x * k, y * k) : g.moveTo(x * k, y * k)); if (p.length === 1) g.lineTo(p[0][0] * k + .1, p[0][1] * k); g.stroke(); });
    const mc = $('.modele canvas'), mt = Math.floor(mc.parentNode.clientWidth); mc.style.width = mc.style.height = mt + 'px'; mc.width = mc.height = mt * R; cahier(mc.getContext('2d'), mt * R / 100); trace(mc.getContext('2d'), mod, mt * R / 100, '#1d3557', 7);
    const c = $('.dessin'), g = c.getContext('2d'), k = T * R / 100; c.width = c.height = T * R; const peint = () => { g.clearRect(0, 0, c.width, c.height); cahier(g, k); if (essais) trace(g, mod, k, '#dbe6f1', 10); if (!encre.length) mod.forEach(p => { g.fillStyle = '#e4572e'; g.beginPath(); g.arc(p[0][0] * k, p[0][1] * k, 3.5 * k, 0, 7); g.fill(); }); trace(g, encre, k, '#2b6cb0', 6); }; peint();
    const long = l => l.reduce((t, p) => t + p.reduce((u, a, i) => i ? u + Math.hypot(a[0] - p[i - 1][0], a[1] - p[i - 1][1]) : 0, 0), 0), trop = Math.max(120, long(mod) * 2.6);
    const ou = e => { const b = c.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * 100, (e.clientY - b.top) / b.height * 100]; };
    c.onpointerdown = e => { if (fini) return; appui = true; try { c.setPointerCapture(e.pointerId); } catch(_){} encre.push([ou(e)]); peint(); }; c.onpointermove = e => { if (!appui || fini) return; encre[encre.length - 1].push(ou(e)); if (long(encre) > trop) { appui = false; return rate('Oh, ça fait beaucoup de traits ! On efface, et on va tout doucement.'); } peint(); }; c.onpointerup = c.onpointercancel = () => appui = false;
    const lance = async () => { silence(); if (await dis(`Écris la lettre ${NOMS[nue(q.x)]} !`, '', .85) && nouveau(q)) await dis('Regarde le modèle. Quand tu as fini, touche le bouton vert.', '', .85); }; $('#re').onclick = lance;
    $('#gomme').onclick = () => { if (fini) return; encre = []; bip(300, .1); peint(); };
    $('#ok').onclick = async () => { if (fini) return; if (!encre.length) return lance(); const bien = ressemble(encre, q.x); if (bien) { fini = true; monte('e', 7, !essais); return reussi(q, cle, !essais, () => nomLettre(q.x)); } rate(); };
    const rate = async mot => {   // premier raté : le modèle apparaît dessous ; deuxième : on suit le trait ensemble
      essais++; encre = []; bip(260, .18); silence(); if (essais < 2) { peint(); if (mot ? await dis(mot, '', .85) : await presque()) dis('Repasse sur le modèle.', '', .85); return; }
      fini = true; monte('e', 7, false); c.onpointerdown = c.onpointermove = null; $('.rang').style.visibility = 'hidden'; feuille(c, T, mod, { lignes:1, tol:12, guide:1 }, () => reussi(q, cle, false, () => nomLettre(q.x))); dis('On la fait ensemble. Suis la flèche avec ton doigt.', '', .85); }; lance(); },
  motecrit(q){ // un mot entier, lettre après lettre, sur les lignes ; son prénom vient en premier
    const nom = q.x === '*', mot = nom ? D.prenom.normalize('NFC').replace(/[^\p{L}]/gu, '') : q.x, l = [...mot].map((c, i) => nom ? (i ? c.toLowerCase() : c.toUpperCase()) : c).filter(c => MIN[nue(c)]), T = taille(.46); let i = 0;
    cadre(`<div class="rang">${nom ? '' : `<span style="font-size:min(17vw,9vh)">${TOUSLUS[q.x][1]}</span>`}<div class="carte motecrit">${l.map(c => `<span>${echappe(c)}</span>`).join('')}</div></div><div id="feuille">${toile(T)}</div>`); const sp = $$('.motecrit span');
    const lance = async () => { silence(); if (nom) return dis('On écrit ton prénom !', '', .85); if (await dis('On écrit le mot', '', .85)) dis(q.x, '', .8); }; $('#re').onclick = lance;
    const lettre = () => { sp.forEach((e, n) => e.className = n < i ? 'fait' : n === i ? 'ici' : ''); feuille($('.dessin'), T, traits(l[i], true), { lignes:1, tol:12 }, async () => { i++; sp[i - 1].className = 'fait'; if (i >= l.length) { monte('e', 6, true); return reussi(q, 'ecr:' + q.x, true, nom ? null : () => dis(q.x, '', .8)); } const n = silence(); dis(NOMS[nue(l[i - 1])], '', .85); await attends(600); if (n === tour) lettre(); }); };
    lettre(); lance(); },
  fusion(q){ // pousser la première lettre contre la deuxième
    const [a, b] = q.x; cadre(`<div class="piste"><div class="carte lettre tuile" id="ta">${a.toUpperCase()}</div><div class="carte lettre tuile" id="tb">${b.toUpperCase()}</div></div><div style="font-size:60px" id="main">👉</div>${MASCOTTE}`); const A = $('#ta'), B = $('#tb'); let x0 = null, dx = 0, fini = false; const max = () => B.offsetLeft - A.offsetLeft - A.offsetWidth;
    const lance = async () => { silence(); if (!await dis('Avec ces deux lettres, on fabrique une syllabe. Pousse la première lettre contre l\'autre !', '', .85)) return; if (await son(a)) son(b); };
    A.onpointerdown = e => { if (fini) return; x0 = e.clientX - dx; try { A.setPointerCapture(e.pointerId); } catch(_){} silence(); son(a); }; A.onpointerup = A.onpointercancel = () => { x0 = null; };
    A.onpointermove = e => { if (x0 === null || fini) return; dx = Math.max(0, Math.min(max(), e.clientX - x0)); A.style.transform = `translateX(${dx}px)`; if (dx >= max() - 6) { fini = true; A.style.transform = `translateX(${max()}px)`; A.classList.add('colle'); B.classList.add('colle'); $('#main').textContent = '✨'; reussi(q, '', true, async () => { if (await dis('Ensemble, elles font') && await dis(SYLL[q.x], '', .7)) await dis('C\'est une syllabe !'); }); } };
    B.onclick = () => { silence(); son(b); }; $('#re').onclick = lance; lance(); },
  lis(q){ const n = (D.items['s:' + q.x] || { b:0 }).b >= 1 ? 2 : 1, opts = melange([q.x, ...melange(L.def.sy.filter(x => x !== q.x)).slice(0, n)]);
    choisir(q, 's:' + q.x, opts, q.x, x => `<span class="lettre" style="font-size:.72em">${x.toUpperCase()}</span>`, { html:`<button class="carte image" style="background:none;box-shadow:none">${MASCOTTE.replace('mascotte"', 'mascotte" style="width:100%"')}</button>`, dit:async () => await dis('Trouve la syllabe') && await dis(ditSyl(q.x), '', .75) }, null, () => dis(ditSyl(q.x), '', .75), b => q.m === undefined || monte('l', q.m, b)); },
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
  if (L.lumi) return lumiFini();
  if (L.pitou) return L.pitou.fin();
  compteTemps(); enLecon = false; const libre = L.def.libre, cle = cleLecon(L.i, L.j), neuf = !libre && !D.faits[cle]; if (!libre) D.faits[cle] = (D.faits[cle] || 0) + 1; sauver(); const c = CADEAUX[(Object.keys(D.faits).length - 1) % CADEAUX.length], n = silence();
  app.innerHTML = `<div class="scene">${MASCOTTE}<div class="carte" style="width:60vw;max-width:300px;height:60vw;max-height:300px;font-size:min(38vw,190px);animation:pop .6s">${neuf ? c : '🌟'}</div><button class="gros" style="font-size:44px">🏠</button></div>`; $('.mascotte').classList.add('saute'); $('.gros').onclick = () => L.def.retour ? L.def.retour() : libre ? menu() : accueil(); confettis(['🎉', '⭐', '💛', '🎈', c], 26); [523, 659, 784, 1047].forEach((f, i) => bip(f, .3, i * .14)); await attends(700); if (n === tour) dis(libre && L.monte ? L.monte : neuf ? `Bravo ${D.prenom} ! Tu as gagné un cadeau !` : `Bravo ${D.prenom} !`);
}

// ---------- Espace parents ----------
function parents(){
  silence(); enLecon = false; const min = Object.entries(D.jours).sort().slice(-7);
  const jauge = (nom, ks) => { const v = ks.map(k => D.items[k]).filter(Boolean); return `<div class="ligne"><b>${nom}</b>${v.length ? `<span class="jauge"><i style="width:${v.reduce((a, x) => a + x.b, 0) / v.length * 25}%"></i></span><small>${v.reduce((a, x) => a + x.r, 0)}/${v.reduce((a, x) => a + x.n, 0)}</small>` : '<small>pas encore vu</small>'}</div>`; }, cles = p => Object.keys(D.items).filter(k => k.startsWith(p));
  app.innerHTML = `<div class="haut">${RETOUR}<div class="titre">Parents</div></div><div class="parents">
  ${D.essai && D.essai !== 'à faire' ? '' : '<p><b>1.</b> Faites d\'abord l\'essai du téléphone.</p>'}<button id="essai">Essai du son et du micro</button>
  <h3>Vos félicitations</h3><p>Enregistrez quelques mots : votre voix lui parlera une fois sur deux.</p>${CLIPS.map(([k, n, a]) => `<div class="ligne"><b>${clips[k] ? '✅ ' : ''}${n}<br><small style="font-weight:normal">${a}</small></b>${clips[k] ? `<button class="clair" data-lit="${k}">▶️</button><button class="clair" data-sup="${k}">🗑️</button>` : ''}<button data-rec="${k}">🎤</button></div>`).join('')}<p><small>Touchez 🎤, parlez, puis touchez ⏹. Vos voix restent dans ce téléphone.</small></p>
  <p>Dans chaque jeu, l'appli monte toute seule quand elle réussit. Vous pouvez aussi choisir son niveau.</p>
  ${[['Lettres', LMARCHES, 'lmarche'], ['Écrire', EMARCHES, 'emarche']].map(([t, l, c]) => `<h3>${t} : son niveau</h3><p class="niveaux">${l.map((n, i) => `<button ${i === D[c] ? '' : 'class="clair"'} data-niv="${c}" data-i="${i}">${i === D[c] ? '✅ ' : ''}${i + 1}. ${n}</button>`).join(' ')}</p>`).join('')}
  <h3>Lumi : tour ouvert</h3><p>Huit niveaux par tour. Le tour suivant s'ouvre quand elle a fini les huit.</p><p class="niveaux">${UTOURS.map((n, i) => `<button ${i === D.lumi.tour ? '' : 'class="clair"'} data-utour="${i}">${i === D.lumi.tour ? '✅ ' : ''}${i + 1}. ${n} <small>${ucombien(i)}/8</small></button>`).join(' ')}</p>
  <h3>Pêche : coin ouvert</h3><p>Six prises par coin. Le coin suivant s'ouvre après cinq poissons.</p><p class="niveaux">${PLIEUX.map(([e, n], i) => `<button ${i === PD().lieu ? '' : 'class="clair"'} data-ulieu="${i}">${i === PD().lieu ? '✅ ' : ''}${i + 1}. ${n} <small>${pcombien(i)}/6</small></button>`).join(' ')}</p>
  <h3>Micro, les lettres : son niveau</h3><p class="niveaux">${MARCHES.map((n, i) => `<button ${i === D.marche ? '' : 'class="clair"'} data-marche="${i}">${i === D.marche ? '✅ ' : ''}${i + 1}. ${n}</button>`).join(' ')}</p>
  <h3>Compter : son niveau</h3><p class="niveaux">${CMARCHES.map((n, i) => `<button ${i === D.cmarche ? '' : 'class="clair"'} data-cmarche="${i}">${i === D.cmarche ? '✅ ' : ''}${i + 1}. ${n}</button>`).join(' ')}</p>
  <h3>Voix qui parle</h3><p>Touchez ▶️ pour écouter, et le nom pour choisir.</p><div class="ligne"><b id="douce">${D.tel ? '⚪ ' : '✅ '}Douce <small>(conseillée)</small></b><button class="clair" id="essdouce">▶️</button></div>${VOIX.map((v, i) => `<div class="ligne"><b data-voix="${i}">${D.tel && voix === v ? '✅ ' : '⚪ '}${echappe(v.name)}${FEMME.test(v.name) ? ' <small>(femme)</small>' : ''}</b><button class="clair" data-dem="${i}">▶️</button></div>`).join('')}<p><small>Les autres sont les voix de votre téléphone, plus robotiques. La voix douce ne dit pas le prénom.</small></p>
  <h3>Sauvegarde</h3><p>Supprimer l'icône efface tout. La copie contient le prénom, la progression et vos voix.</p><button id="exp">Faire une copie</button><button class="clair" id="imp">Reprendre une copie</button><input type="file" id="fic" accept=".json,application/json" hidden>
  <h3>Ses progrès</h3><p>Jauge : ce qu'elle sait. Chiffres : réussites du premier coup / essais.</p>${jauge('Syllabes entendues', cles('syl:'))}${jauge('Rimes', cles('rime:'))}${jauge('Premier son du mot', cles('prem:'))}${Object.keys(LETTRES).map(l => jauge('Lettre ' + l.toUpperCase(), ['l:' + l])).join('')}${jauge('Syllabes lues', cles('s:'))}${LMARCHES.map((n, i) => i === 1 ? '' : jauge('Lettres : ' + n.toLowerCase(), cles(LCLE[i]))).join('')}${EMARCHES.map((n, i) => jauge('Écrire : ' + n.toLowerCase(), cles(ECLE[i]))).join('')}${jauge('Chiffres dits au micro', cles('mch:'))}${jauge('Comptés au micro', cles('mco:'))}${jauge('Lettres dites au micro', cles('dit:').filter(k => k.length === 5))}${jauge('Syllabes dites au micro', cles('dit:').filter(k => k.length > 5))}${jauge('Syllabes répétées', cles('rep:'))}${jauge('Mots lus', [...cles('mot:'), ...cles('mot2:')])}${jauge('Sons à deux lettres', cles('duo:'))}${jauge('Phrases', cles('phr:'))}${CMARCHES.map((n, i) => jauge('Compter : ' + n.toLowerCase(), cles(CCLE[i]))).join('')}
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
  $$('[data-niv]').forEach(b => b.onclick = () => { const y = $('.parents').scrollTop, c = b.dataset.niv; D[c] = +b.dataset.i; D[c[0] + 'suite'] = []; sauver(); parents(); $('.parents').scrollTop = y; });
  $$('[data-ulieu]').forEach(b => b.onclick = () => { const y = $('.parents').scrollTop, P = PD(); P.lieu = P.vu = +b.dataset.ulieu; sauver(); parents(); $('.parents').scrollTop = y; });
  $$('[data-utour]').forEach(b => b.onclick = () => { const y = $('.parents').scrollTop; D.lumi.tour = D.lumi.vu = +b.dataset.utour; sauver(); parents(); $('.parents').scrollTop = y; });
  $$('[data-lit]').forEach(b => b.onclick = () => { silence(); joue(clips[b.dataset.lit].url); });
  $$('[data-sup]').forEach(b => b.onclick = async () => { if (!confirm('Effacer cet enregistrement ?')) return; const y = $('.parents').scrollTop; await gardeClip(b.dataset.sup, null); parents(); $('.parents').scrollTop = y; });
  $$('[data-rec]').forEach(b => b.onclick = async () => { if (enreg && enreg.state === 'recording') { if (b.classList.contains('rouge')) coupeMicro(); return; } const n = silence(), y = $('.parents').scrollTop; b.textContent = '…'; enregistre.demarre = () => { b.textContent = '⏹'; b.classList.add('rouge'); }; const v = await enregistre(6000); enregistre.demarre = null; if (n !== tour) return; if (!v) { alert('Micro indisponible (' + enregistre.erreur + '). Fermez puis rouvrez l\'appli, et touchez « Autoriser ».'); return parents(); }
    if (!await gardeClip(b.dataset.rec, v)) alert('La voix n\'a pas pu être gardée dans le téléphone.'); parents(); $('.parents').scrollTop = y; if (clips[b.dataset.rec]) joue(clips[b.dataset.rec].url); });
  if ($('#ouies')) $('#ouies').onclick = async e => { const t = `v${VERSION} attendu/ressemble/confiance/volume : ` + D.ouies.map(x => x.join('/')).join(' '); try { await navigator.clipboard.writeText(t); e.target.textContent = 'Copié ✓'; } catch(_) { prompt('Copiez ce texte :', t); } };
  $$('[data-dem]').forEach(b => b.onclick = () => essaie(VOIX[+b.dataset.dem]));
  $$('[data-voix]').forEach(b => b.onclick = () => { const y = $('.parents').scrollTop; voix = VOIX[+b.dataset.voix]; D.voix = voix.voiceURI; D.tel = 1; sauver(); parents(); $('.parents').scrollTop = y; essaie(voix); });
  $('#raz').onclick = () => { if (confirm('Effacer toute la progression ? Vos voix sont gardées.')) { D = Object.assign(vide(), { prenom:D.prenom, essai:D.essai, lmarche:0, ev:1, lumi:{ tour:0, vu:0, faits:{}, reprise:null } }); sauver(); parents(); } };
  $('#exp').onclick = async () => { const f = new File([copie()], 'jeux-de-poche-' + jour() + '.json', { type:'application/json' }); try { if (navigator.canShare && navigator.canShare({ files:[f] })) return await navigator.share({ files:[f] }); } catch(e) { if (e.name === 'AbortError') return; } const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); };
  $('#imp').onclick = () => $('#fic').click(); $('#fic').onchange = async e => { const f = e.target.files[0]; if (!f || !confirm('Remplacer la progression de ce téléphone par cette copie ?')) return; alert(await reprend(await f.text()) ? 'C\'est repris.' : 'Ce fichier n\'est pas une copie des Jeux de poche.'); parents(); };
}
function copie(){ const v = {}; for (const k in clips) { let s = ''; new Uint8Array(clips[k].data).forEach(o => s += String.fromCharCode(o)); v[k] = { type:clips[k].type, b64:btoa(s) }; } return JSON.stringify({ appli:CLE, d:D, voix:v }); }
async function reprend(txt){ try { const o = JSON.parse(txt); if (o.appli !== CLE || !o.d) return false; const v = Object.entries(o.voix || {}).filter(([k]) => CLIPS.some(c => c[0] === k)).map(([k, x]) => [k, { type:/^audio\//.test(x.type) ? x.type : 'audio/mp4', data:Uint8Array.from(atob(x.b64), c => c.charCodeAt(0)).buffer }]); D = Object.assign(vide(), o.d); D.lumi = D.lumi || { tour:0, vu:0, faits:{}, reprise:null }; D.lmarche = Math.max(0, D.lmarche); D.ev = 1; D.prenom = String(D.prenom || '').slice(0, 20); sauver(); for (const [k, x] of v) await gardeClip(k, x); return true; } catch(_) { return false; } }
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
// la suite (lumi.js) lance depart()
