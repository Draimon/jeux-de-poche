// Lumi : une aventure où il faut compter, lire et écrire pour avancer. 8 niveaux, 6 tours de plus en plus difficiles.
// Personnages et histoire originaux (repris du jeu Lumi du PC). Utilise les outils de app.js, chargé avant.
'use strict';

// ---------- Le monde dessiné ----------
const Monde = (() => {
  let g = null, t = 0, cv = null, niv = 0, tour_ = 0, k = 0, total = 5, lx = 40, eclat = -9, fini = false; const W = 390, H = 230, SOL = 160;
  const emoji = (e, x, y, s) => { g.font = s + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(e, x, y); };
  function ombre(r = 22){ g.fillStyle = 'rgba(0,0,0,.15)'; g.beginPath(); g.ellipse(0, 31, r, 6, 0, 0, 7); g.fill(); }
  function lumi(x, y, dir){
    g.save(); g.translate(x, y); g.scale(1.55, 1.55); ombre();
    g.fillStyle = 'rgba(190,233,255,.75)'; g.beginPath(); g.moveTo(-9, -6); g.lineTo(-30, 31); g.lineTo(30, 31); g.lineTo(9, -6); g.closePath(); g.fill();   // cape
    g.fillStyle = '#5fb8ea'; g.beginPath(); g.moveTo(-8, -6); g.lineTo(-20, 30); g.lineTo(20, 30); g.lineTo(8, -6); g.closePath(); g.fill();                    // robe
    g.fillStyle = '#fff'; [[-6, 8], [5, 14], [-3, 22], [9, 24], [0, 2]].forEach(p => { g.beginPath(); g.arc(p[0], p[1], 1.3, 0, 7); g.fill(); });
    g.fillStyle = '#ffe3d0'; [-11, 11].forEach(k => { g.beginPath(); g.arc(k, 3, 3, 0, 7); g.fill(); });
    g.fillStyle = '#f3e7b0'; g.beginPath(); g.arc(0, -19, 12.5, 0, 7); g.fill();                                                   // cheveux
    g.fillStyle = '#ffe3d0'; g.beginPath(); g.arc(0, -16, 9.5, 0, 7); g.fill();                                                     // visage
    g.fillStyle = '#f3e7b0'; g.beginPath(); g.ellipse(-2 * dir, -23, 10, 5, -.3 * dir, 0, 7); g.fill();                             // frange
    [[9, -8], [11, 0], [12, 8], [12, 15]].forEach(p => { g.beginPath(); g.arc(p[0] * dir, p[1], 4.2, 0, 7); g.fill(); });        // tresse
    g.fillStyle = '#2a3f6b'; [-3.5, 3.5].forEach(k => { g.beginPath(); g.arc(k, -16, 1.5, 0, 7); g.fill(); });
    g.strokeStyle = '#c2456f'; g.lineWidth = 1.2; g.beginPath(); g.arc(0, -12.5, 3, .3, 2.8); g.stroke();
    g.fillStyle = '#ff9ab8'; g.globalAlpha = .5; [-6, 6].forEach(k => { g.beginPath(); g.arc(k, -13, 2, 0, 7); g.fill(); }); g.globalAlpha = 1;
    g.restore();
  }
  function lila(x, y, gl){
    g.save(); g.translate(x, y); g.scale(1.35, 1.35); ombre(18);
    g.fillStyle = '#d4508a'; g.beginPath(); g.moveTo(-7, -6); g.lineTo(-17, 30); g.lineTo(17, 30); g.lineTo(7, -6); g.closePath(); g.fill();
    g.fillStyle = '#2d2d4a'; g.fillRect(-7, -6, 14, 9);
    g.fillStyle = '#ffe3d0'; [-10, 10].forEach(k => { g.beginPath(); g.arc(k, 3, 3, 0, 7); g.fill(); });
    g.fillStyle = '#a0482a'; g.beginPath(); g.arc(0, -19, 12, 0, 7); g.fill();
    [-1, 1].forEach(k => [[11, -6], [12, 2], [12, 9]].forEach(p => { g.beginPath(); g.arc(p[0] * k, p[1], 3.6, 0, 7); g.fill(); }));
    g.fillStyle = '#ffe3d0'; g.beginPath(); g.arc(0, -16, 9.5, 0, 7); g.fill();
    g.fillStyle = '#a0482a'; g.beginPath(); g.ellipse(0, -24, 10, 4.5, 0, 0, 7); g.fill();
    g.fillStyle = '#3b2a1a'; [-3.5, 3.5].forEach(k => { g.beginPath(); g.arc(k, -16, 1.5, 0, 7); g.fill(); });
    g.strokeStyle = '#c2456f'; g.lineWidth = 1.2; g.beginPath(); g.arc(0, -12.5, 3, gl > .5 ? 3.5 : .3, gl > .5 ? 5.9 : 2.8); g.stroke();
    if (gl > 0) { g.globalAlpha = gl * .75; g.fillStyle = '#bfe9ff'; g.beginPath(); g.roundRect(-22, -36, 44, 70, 12); g.fill();
      g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.stroke(); g.globalAlpha = 1; }
    g.restore();
  }
  function pompon(x, y, nez, joie){
    g.save(); g.translate(x, y - (joie > 0 ? Math.abs(Math.sin(t * 9)) * 12 : 0)); g.scale(1.45, 1.45); ombre(20);
    g.strokeStyle = '#7a4e2a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-12, -6); g.lineTo(-28, -18); g.moveTo(-22, -14); g.lineTo(-26, -24); g.moveTo(12, -6); g.lineTo(28, -18); g.moveTo(22, -14); g.lineTo(27, -23); g.stroke();
    g.fillStyle = '#ffffff'; g.strokeStyle = '#cfe3f0'; g.lineWidth = 1.5;
    [[0, 15, 18], [0, -6, 13], [0, -25, 11]].forEach(c => { g.beginPath(); g.arc(c[0], c[1], c[2], 0, 7); g.fill(); g.stroke(); });
    g.strokeStyle = '#7a4e2a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -36); g.lineTo(-3, -44); g.moveTo(0, -36); g.lineTo(3, -43); g.stroke();
    g.fillStyle = '#222'; [-4, 4].forEach(k => { g.beginPath(); g.arc(k, -28, 1.8, 0, 7); g.fill(); }); [-8, -2].forEach(k => { g.beginPath(); g.arc(0, k, 1.6, 0, 7); g.fill(); });
    g.strokeStyle = '#333'; g.lineWidth = 1.3; g.beginPath(); g.arc(0, -22, 4, .3, 2.8); g.stroke();
    if (nez) { g.fillStyle = '#ff8a1e'; g.beginPath(); g.moveTo(0, -27); g.lineTo(13, -24.5); g.lineTo(0, -23); g.closePath(); g.fill(); }
    g.restore();
  }
  function caramel(x, y, joie){
    g.save(); g.translate(x, y - (joie > 0 ? Math.abs(Math.sin(t * 8)) * 8 : 0)); g.scale(1.5, 1.5); ombre(26);
    g.strokeStyle = '#6d4a2a'; g.lineWidth = 3.5; [-16, -8, 10, 18].forEach(k => { g.beginPath(); g.moveTo(k, 6); g.lineTo(k, 28); g.stroke(); });
    g.fillStyle = '#b07440'; g.beginPath(); g.ellipse(0, 0, 26, 13, 0, 0, 7); g.fill();
    g.fillStyle = '#e8c9a0'; g.beginPath(); g.ellipse(2, 5, 15, 6, 0, 0, 7); g.fill();
    g.fillStyle = '#b07440'; g.beginPath(); g.moveTo(16, -6); g.lineTo(26, -22); g.lineTo(32, -16); g.lineTo(24, 2); g.closePath(); g.fill();
    g.beginPath(); g.ellipse(32, -22, 11, 8, .2, 0, 7); g.fill();
    g.fillStyle = '#e8c9a0'; g.beginPath(); g.ellipse(40, -19, 5, 4, 0, 0, 7); g.fill();
    g.fillStyle = '#3a2416'; g.beginPath(); g.arc(44, -20, 2.4, 0, 7); g.fill(); g.beginPath(); g.arc(31, -25, 1.7, 0, 7); g.fill();
    g.strokeStyle = '#7a5a3a'; g.lineWidth = 2.2; g.beginPath();
    g.moveTo(28, -29); g.lineTo(24, -44); g.moveTo(25, -38); g.lineTo(19, -42); g.moveTo(33, -29); g.lineTo(36, -45); g.moveTo(35, -39); g.lineTo(42, -42); g.stroke();
    g.fillStyle = '#e8c9a0'; g.beginPath(); g.arc(-26, -4, 4, 0, 7); g.fill();
    g.restore();
  }
  function patapouf(x, y, joie){
    const s = 1.7 + (joie > 0 ? Math.sin(t * 10) * .05 : 0);
    g.save(); g.translate(x, y); g.scale(s, s); ombre(32);
    g.fillStyle = '#f3f9ff'; g.strokeStyle = '#a9cbe6'; g.lineWidth = 1.5;
    g.beginPath(); g.ellipse(0, 6, 32, 27, 0, 0, 7); g.fill(); g.stroke();
    [-1, 1].forEach(k => { g.beginPath(); g.ellipse(k * 30, 4, 9, 15, k * .5, 0, 7); g.fill(); g.stroke(); });
    [-1, 1].forEach(k => { g.beginPath(); g.arc(k * 16, -42, 8, 0, 7); g.fill(); g.stroke(); });
    g.beginPath(); g.arc(0, -28, 20, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#bfe0f7'; [-9, -3, 3, 9].forEach((k, i) => { g.beginPath(); g.moveTo(k - 3, -46); g.lineTo(k, -54 - (i % 2) * 4); g.lineTo(k + 3, -46); g.closePath(); g.fill(); });
    g.fillStyle = '#222'; [-7, 7].forEach(k => { g.beginPath(); g.arc(k, -30, 2.4, 0, 7); g.fill(); });
    g.fillStyle = '#5a7a99'; g.beginPath(); g.ellipse(0, -23, 4, 3, 0, 0, 7); g.fill();
    g.strokeStyle = '#5a7a99'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, -19, 5, .3, 2.8); g.stroke();
    g.fillStyle = '#ffb3c7'; g.globalAlpha = .6; [-12, 12].forEach(k => { g.beginPath(); g.arc(k, -22, 3, 0, 7); g.fill(); }); g.globalAlpha = 1;
    g.restore();
  }
  function tourbillon(x, y, calme){
    g.save(); g.translate(x, y); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 5;
    for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(0, -18 - k * 22, 18 + k * 14, 6 + k * 3, 0, t * 6 + k, t * 6 + k + 4.2); g.stroke(); }
    g.restore();
    for (let i = 0; i < 6; i++) { const a = t * (calme ? 2 : 5) + i * 1.05; emoji(i % 2 ? '🍂' : '🍁', x + Math.cos(a) * (34 + i * 7), y - 30 - i * 15 + Math.sin(a) * 10, 30); }
  }
  function cheval(x, y, dir, joie){
    g.save(); g.translate(x, y - (joie > 0 ? Math.abs(Math.sin(t * 9)) * 10 : 0)); g.scale(1.5 * (dir < 0 ? -1 : 1), 1.5); g.globalAlpha = .88; ombre(28);
    g.strokeStyle = '#3f8cc4'; g.lineWidth = 4; g.lineCap = 'round'; [-18, -9, 10, 19].forEach((k, i) => { g.beginPath(); g.moveTo(k, 6); g.lineTo(k + Math.sin(t * 8 + i) * 3, 27); g.stroke(); });
    g.fillStyle = '#6fb6e6'; g.beginPath(); g.ellipse(0, 0, 28, 13, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(16, -6); g.lineTo(26, -26); g.lineTo(35, -22); g.lineTo(26, 2); g.closePath(); g.fill();
    g.beginPath(); g.ellipse(36, -26, 12, 7, .35, 0, 7); g.fill();
    g.fillStyle = '#1d3557'; g.beginPath(); g.arc(37, -29, 1.8, 0, 7); g.fill();
    g.strokeStyle = '#e8f7ff'; g.lineWidth = 3; g.beginPath();
    for (let k = 0; k < 4; k++) { const mx = 24 - k * 4, my = -30 + k * 7; g.moveTo(mx, my); g.quadraticCurveTo(mx - 9, my - 3 + Math.sin(t * 6 + k) * 2, mx - 6, my + 6); }
    g.moveTo(-27, -2); g.quadraticCurveTo(-40, -6 + Math.sin(t * 5) * 3, -36, 10); g.stroke();
    g.restore();
  }
  function cristal(x, y, s, lueur){
    g.save(); g.translate(x, y); g.scale(s, s);
    g.globalAlpha = .35 + lueur * .4; g.fillStyle = '#bfefff'; g.beginPath(); g.arc(0, -26, 34, 0, 7); g.fill(); g.globalAlpha = 1;
    g.fillStyle = '#d9f6ff'; g.strokeStyle = '#7cc4ec'; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(0, -62); g.lineTo(16, -30); g.lineTo(0, 6); g.lineTo(-16, -30); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.moveTo(0, -56); g.lineTo(0, 0); g.moveTo(-12, -30); g.lineTo(12, -30); g.stroke();
    g.restore();
  }
  function bouleau(x, y, s){
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = '#f4f0e6'; g.fillRect(-5, -70, 10, 84); g.fillStyle = '#3b3b3b'; [[-5, -50], [0, -30], [-5, -10]].forEach(p => g.fillRect(p[0], p[1], 6, 3));
    [['#e8913a', -14, -84, 22], ['#f2b84b', 12, -90, 20], ['#d9682b', 0, -104, 20]].forEach(c => { g.fillStyle = c[0]; g.beginPath(); g.arc(c[1], c[2], c[3], 0, 7); g.fill(); });
    g.restore();
  }
  function maison(m, ice){
    g.fillStyle = m.c; g.fillRect(m.x, m.y + 40, 140, 80);
    g.fillStyle = '#9c4a3a'; g.beginPath(); g.moveTo(m.x - 12, m.y + 44); g.lineTo(m.x + 70, m.y - 10); g.lineTo(m.x + 152, m.y + 44); g.closePath(); g.fill();
    g.fillStyle = '#6b4226'; g.fillRect(m.x + 55, m.y + 75, 30, 45);
    g.fillStyle = '#fff6c9'; g.fillRect(m.x + 15, m.y + 60, 26, 22); g.fillRect(m.x + 100, m.y + 60, 26, 22);
    if (ice > 0) {
      g.globalAlpha = ice; g.fillStyle = 'rgba(190,233,255,.8)'; g.fillRect(m.x, m.y + 40, 140, 80);
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(m.x - 12, m.y + 44); g.lineTo(m.x + 70, m.y - 10); g.lineTo(m.x + 152, m.y + 44); g.lineTo(m.x + 140, m.y + 36); g.lineTo(m.x + 70, m.y); g.lineTo(m.x, m.y + 36); g.closePath(); g.fill();
      g.fillStyle = '#d6f1ff'; for (let k = 0; k < 9; k++) { const xx = m.x + 4 + k * 16; g.beginPath(); g.moveTo(xx, m.y + 40); g.lineTo(xx + 5, m.y + 52 + (k % 3) * 5); g.lineTo(xx + 10, m.y + 40); g.closePath(); g.fill(); }
      g.globalAlpha = 1;
    }
  }
  function sapin(x, y, s = 1){
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = '#6b4226'; g.fillRect(-5, 0, 10, 14);
    [[0, -70, 26], [0, -45, 32], [0, -20, 38]].forEach(p => { g.fillStyle = '#2f6f4f'; g.beginPath(); g.moveTo(-p[2], p[1] + 28); g.lineTo(0, p[1]); g.lineTo(p[2], p[1] + 28); g.closePath(); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-p[2] * .45, p[1] + 12); g.lineTo(0, p[1]); g.lineTo(p[2] * .45, p[1] + 12); g.closePath(); g.fill(); });
    g.restore();
  }
  function bloc(x, y){
    g.fillStyle = '#c9ecff'; g.strokeStyle = '#7cc4ec'; g.lineWidth = 3; g.beginPath(); g.roundRect(x - 24, y - 20, 48, 40, 6); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 15, y - 10); g.lineTo(x - 2, y - 10); g.stroke();
  }
  const CIELS = [['#9fd8ff', '#eef8ff'], ['#63b8f2', '#fff1cf'], ['#ef8d6a', '#ffe3c4'], ['#14224a', '#4a6ba6'], ['#0d1b3f', '#2d5f80'], ['#55388a', '#f6be62']];
  const place = (x, y, s, f) => { g.save(); g.translate(x, y); g.scale(s, s); f(); g.restore(); };
  const montagnes = () => [[60, 120], [180, 95], [310, 130]].forEach(([x, h]) => { g.fillStyle = tour_ > 2 ? '#5f7fae' : '#a8c2d8'; g.beginPath(); g.moveTo(x - 95, SOL); g.lineTo(x, SOL - h); g.lineTo(x + 95, SOL); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - 28, SOL - h + 36); g.lineTo(x, SOL - h); g.lineTo(x + 28, SOL - h + 36); g.fill(); });
  function chateau(x, y, s, n){ place(x, y, s, () => { g.strokeStyle = '#7cc4ec'; g.lineWidth = 2; const mur = (a, b, l, h) => { g.fillStyle = '#d5efff'; g.fillRect(a, b, l, h); g.strokeRect(a, b, l, h); }, toit = (a, b, l, h) => { g.fillStyle = '#8fb8f0'; g.beginPath(); g.moveTo(a - 4, b); g.lineTo(a + l / 2, b - h); g.lineTo(a + l + 4, b); g.closePath(); g.fill(); g.stroke(); };
      mur(-70, -80, 34, 80); toit(-70, -80, 34, 34); mur(36, -80, 34, 80); toit(36, -80, 34, 34); mur(-36, -62, 72, 62); mur(-20, -112, 40, 50); toit(-20, -112, 40, 42); g.fillStyle = '#6fa8dc'; g.beginPath(); g.arc(0, -14, 13, Math.PI, 0); g.rect(-13, -14, 26, 14); g.fill();
      [[-53, -60], [53, -60], [-53, -30], [53, -30], [-22, -44], [22, -44], [0, -90], [0, -50]].forEach(([a, b], i) => { g.fillStyle = i < n ? '#ffd23f' : '#55708f'; if (i < n) { g.shadowColor = '#ffd23f'; g.shadowBlur = 14; } g.beginPath(); g.arc(a, b - 4, 6, Math.PI, 0); g.rect(a - 6, b - 4, 12, 12); g.fill(); g.shadowBlur = 0; }); }); }
  const DECORS = [
    () => { [['#e57373', 4], ['#f4b35e', 98], ['#7fb3e8', 192], ['#a5d66f', 286]].forEach(([c, x], i) => place(x + 6, 78, .62, () => maison({ x:0, y:0, c }, i < k ? 0 : .9))); place(345, 192, .72, () => lila(0, 0, k >= total ? 0 : .25)); },
    () => { montagnes(); place(30, 170, .7, () => sapin(0, 0)); place(365, 172, .8, () => sapin(0, 0)); place(285, 175, 1.05, () => { pompon(0, 0, k > 1, fini ? 1 : 0); if (k > 3) emoji('🎩', 0, -62, 30); if (k > 2) emoji('🧣', 0, -20, 24); }); },
    () => { [[20, .8], [75, .65], [180, .75], [250, .6], [375, .85]].forEach(([x, s]) => place(x, SOL + 4, s, () => sapin(0, 0))); place(310, 185, .85, () => caramel(0, 0, fini ? 1 : 0)); for (let i = 0; i < 6; i++) emoji('🐾', 90 + i * 32, 212 - (i % 2) * 9, 14); },
    () => { montagnes(); g.fillStyle = '#4d9ed6'; g.fillRect(110, SOL + 12, 170, H); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; for (let j = 0; j < 3; j++) { g.beginPath(); for (let x = 112; x < 280; x += 8) g.lineTo(x, 192 + j * 13 + Math.sin(x / 12 + t * 3 + j) * 2); g.stroke(); } const n = Math.max(1, total); for (let i = 0; i < n; i++) { g.globalAlpha = i < k ? 1 : .22; place(110 + 170 / n * (i + .5), SOL + 20, 170 / n / 50, () => bloc(0, 0)); } g.globalAlpha = 1; place(345, 190, .62, () => patapouf(0, 0, fini ? 1 : 0)); },
    () => { montagnes(); [[25, .6], [350, .7]].forEach(([x, s]) => place(x, SOL + 10, s, () => bouleau(0, 0, 1))); place(275 + (fini ? 0 : Math.sin(t * 1.7) * 35), 192, .8, () => tourbillon(0, 0, fini)); },
    () => { g.fillStyle = '#2a3d6b'; g.fillRect(0, 0, W, H); g.fillStyle = '#46619b'; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(i * 48 - 20, 0); g.lineTo(i * 48 + 4, 32 + (i % 3) * 18); g.lineTo(i * 48 + 28, 0); g.fill(); } g.fillStyle = '#8fb4de'; g.fillRect(0, SOL + 10, W, H); for (let i = 0; i < 5; i++) { g.globalAlpha = i < k ? 1 : .4; cristal(130 + i * 56, SOL + 18 + (i % 2) * 10, .85, i < k ? .7 + Math.sin(t * 4 + i) * .3 : 0); } g.globalAlpha = 1; },
    () => { g.fillStyle = '#2f79b8'; g.fillRect(0, 120, W, 60); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2.5; for (let j = 0; j < 3; j++) { g.beginPath(); for (let x = 0; x <= W; x += 10) g.lineTo(x, 132 + j * 15 + Math.sin(x / 22 + t * 2 + j) * 4); g.stroke(); } g.fillStyle = '#ecd7a5'; g.fillRect(0, 176, W, H); place(300, 170, .85, () => cheval(0, 0, -1, fini ? 1 : 0)); emoji('🐚', 200, 214, 18); emoji('⭐', 365, 212, 16); },
    () => { montagnes(); chateau(270, SOL + 22, 1.1, fini ? 8 : Math.round(k / total * 7)); if (fini) { place(112, 200, .55, () => pompon(0, 0, true, 1)); place(345, 205, .5, () => lila(0, 0, 0)); } }
  ];
  function peint(){ const c = CIELS[tour_], q = g.createLinearGradient(0, 0, 0, SOL); q.addColorStop(0, c[0]); q.addColorStop(1, c[1]); g.fillStyle = q; g.fillRect(0, 0, W, H);
    if (tour_ > 2) for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(255,255,255,${.5 + .5 * Math.sin(t * 2 + i)})`; g.fillRect(i * 67 % W, i * 41 % 95, 2, 2); }
    if (tour_ === 4) ['rgba(90,255,180,.28)', 'rgba(150,140,255,.25)'].forEach((co, j) => { g.fillStyle = co; g.beginPath(); for (let x = 0; x <= W; x += 15) g.lineTo(x, 25 + j * 18 + Math.sin(x / 45 + t + j) * 14); for (let x = W; x >= 0; x -= 15) g.lineTo(x, 70 + j * 18 + Math.sin(x / 50 + t * .8 + j) * 12); g.fill(); });
    if (tour_ === 1) { g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(345, 34, 20, 0, 7); g.fill(); } if (tour_ === 3) { g.fillStyle = '#fdf3c4'; g.beginPath(); g.arc(340, 34, 16, 0, 7); g.fill(); }
    g.fillStyle = tour_ > 2 ? '#c9dcf2' : '#f4f9fc'; g.fillRect(0, SOL, W, H - SOL); DECORS[niv]();
    g.fillStyle = tour_ === 5 ? '#ffe27a' : '#fff'; for (let i = 0; i < 18 + tour_ * 5; i++) { g.beginPath(); g.arc((i * 53 + Math.sin(t + i) * 12 + W) % W, (i * 37 + t * (18 + i % 5 * 6)) % H, 1.6 + i % 3 * .6, 0, 7); g.fill(); } }
  function boucle(now){ if (!cv || !cv.isConnected) return; const nt = now / 1000, dt = Math.min(.05, Math.abs(nt - t)); t = nt; const but = niv === 6 && fini ? 285 : 36 + (niv === 3 ? 260 : 150) * Math.min(1, k / total); lx += Math.max(-dt * 90, Math.min(dt * 90, but - lx)); peint();
    place(lx, 188 - Math.abs(Math.sin(t * 9)) * (Math.abs(but - lx) > 2 ? 5 : 0), .82, () => lumi(0, 0, 1)); const e = t - eclat; if (e < 1.6) for (let i = 0; i < 16; i++) { g.globalAlpha = 1 - e / 1.6; emoji(i % 3 ? '✨' : '❄️', lx + 20 + Math.cos(i * 2.4) * e * 90 + e * 60, 160 + Math.sin(i * 2.4) * e * 60, 15); } g.globalAlpha = 1; requestAnimationFrame(boucle); }
  function pose(c, n, tr, pas, tot, fin){ cv = c; g = c.getContext('2d'); const r = Math.min(3, devicePixelRatio || 1); c.width = W * r; c.height = H * r; g.scale(r, r); if (n !== niv || pas === 0) lx = 36; niv = n; tour_ = tr; k = pas; total = tot; fini = !!fin; requestAnimationFrame(boucle); }
  function vitrine(c, tr, n){ const r = Math.min(3, devicePixelRatio || 1); g = c.getContext('2d'); c.width = W * r; c.height = 150 * r; g.scale(r, r); const s = niv; tour_ = tr; t = 1; g.save(); g.translate(0, -48); const q = g.createLinearGradient(0, 48, 0, SOL); q.addColorStop(0, CIELS[tr][0]); q.addColorStop(1, CIELS[tr][1]); g.fillStyle = q; g.fillRect(0, 0, W, H); montagnes(); g.fillStyle = '#f4f9fc'; g.fillRect(0, SOL, W, H); chateau(195, 190, .92, n); place(75, 176, .72, () => lumi(0, 0, 1)); place(315, 176, .7, () => lila(0, 0, 0)); g.restore(); niv = s; }
  const maisonnette = () => maison({ x:0, y:0, c:'#f4b35e' }, 0);
  function dessine(c2, u, f, x, y, s, ...a){ const G = g, T = t; g = c2; t = u; place(x, y, s, () => f === 'chateau' || f === 'cristal' ? ({ chateau, cristal })[f](0, 0, 1, ...a) : ({ lumi, lila, pompon, caramel, tourbillon, cheval, sapin, bouleau, cristal, maisonnette })[f](0, 0, ...a)); g = G; t = T; }
  return { pose, vitrine, dessine, ciel:i => CIELS[i], eclat:() => { eclat = t; k++; } };
})();

// ---------- Les questions : des données tirées au hasard selon le niveau n et le tour d (0 très facile, 5 champion) ----------
const UTOURS = ['Très facile', 'Facile', 'Moyen', 'Plus dur', 'Difficile', 'Champion'], UNIV = [['🏘️', 'Le village'], ['⛄', 'Pompon'], ['🦌', 'La forêt'], ['🧊', 'Le pont'], ['🌪️', 'Tourbillon'], ['💎', 'La grotte'], ['🌊', 'La mer'], ['🏰', 'Le château']];
const UDEBUT = ['La tempête a éparpillé les flocons magiques, et le château s\'est éteint. Aide Lumi à tout rallumer !', 'Le soleil est là ! Mais le vent a encore caché les flocons. On repart avec Lumi !', 'Le soir arrive. Vite, il faut allumer le château avant la nuit !', 'Il fait nuit. Les amis de Lumi ont besoin de toi pour retrouver leur chemin.', 'Regarde, des lumières dansent dans le ciel ! Lumi veut les attraper.', 'C\'est la grande fête des flocons d\'or. Montre à tous ce que tu sais faire !'];
const UINTRO = ['Le village est tout gelé ! Aide Lumi à réchauffer les maisons.', 'Pompon le bonhomme de neige s\'est endormi. Il faut le réveiller !', 'Caramel le renne s\'est perdu dans la forêt. Suivons ses traces !', 'Le pont est cassé ! Il faut poser des blocs de glace pour traverser.', 'Oh ! Tourbillon le vent a mélangé tous les nombres. Aide-nous à les ranger !', 'Voici la grotte aux cristaux. Des mots sont gravés sur les murs. Lis-les pour les allumer !', 'Voici la mer. Vague, le cheval d\'eau, veut jouer avec toi !', 'Le château est là ! Il faut toute ta magie pour le rallumer.'];
const UFIN = ['Bravo ! Toutes les maisons sont réchauffées. Tu gagnes un flocon magique !', 'Bravo ! Pompon est réveillé, et il est tout content. Tu gagnes un flocon magique !', 'Bravo ! Caramel a retrouvé son chemin. Tu gagnes un flocon magique !', 'Bravo ! Le pont est réparé. Tu gagnes un flocon magique !', 'Bravo ! Tous les nombres sont rangés. Tu gagnes un flocon magique !', 'Bravo ! Tous les cristaux brillent. Tu gagnes un flocon magique !', 'Bravo ! Vague est ton ami maintenant. Tu gagnes un flocon magique !', 'Bravo ! Le château brille de mille feux !'];
const UTOURFINI = 'Tu as rallumé tout le château ! Une nouvelle aventure t\'attend, un peu plus difficile.', UCHAMPION = 'Tu as fini toutes les aventures de Lumi ! Tu es une vraie championne !';
const LMOT = { a:'avion', b:'banane', c:'café', d:'domino', g:'gâteau', i:'île', k:'kangourou', l:'lune', m:'moto', n:'nez', o:'orange', p:'papa', r:'robe', s:'soleil', t:'tomate', v:'vélo' };
const PROCHES = { b:'dp', d:'bq', p:'qb', q:'pd', m:'nw', n:'mu', u:'nv', v:'uy', i:'lj', l:'it', f:'tl', t:'fl', e:'ca', a:'eo', o:'ac', c:'eo', w:'mv', h:'nk', s:'zc', z:'sn' };
const UMOTS = [['papa', 'lama', 'moto', 'vélo'], ['tomate', 'banane', 'robe', 'lune'], ['salade', 'tulipe', 'pirate', 'patate', 'domino'], ['cabane', 'école', 'café', 'lavabo', 'tutu'], ['chou', 'hibou', 'mouton', 'cochon', 'ballon', 'chat', 'loup', 'roi', 'poisson'], []];
// chiffres à tracer, même écriture que MAJ
const CHI = ['a50,50,28,40,-90,-450', '30,28 52,10 52,90', 'a50,32,24,22,180,390 26,90 76,90', 'a48,30,22,20,-150,90 a48,70,25,20,-90,150', '58,10 22,64 78,64|60,40 60,90', '34,10 30,46 a48,66,25,24,-125,140|34,10 72,10', '64,10 44,30 33,48 a52,66,24,24,-160,-520', '24,10 76,10 42,90|36,50 66,50', 'a50,30,20,20,-30,-270 a50,70,24,20,-90,270 a50,30,20,20,90,-30', 'a48,34,22,24,0,-360 70,60 58,90'];
const utraits = (x, l) => /\d/.test(x) ? CHI[+x].split('|').map(lisTrait).map(p => pas4(l ? p.map(([a, b]) => [50 + (a - 50) * .75, 12 + (b - 10) * .75]) : p)) : traits(x, l);
const entre2 = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), NC = [2, 3, 3, 3, 4, 4], LIM = [4, 6, 8, 10, 15, 20], UCRIT = [{ guide:1 }, { guide:1, pointilles:1 }, { relier:1 }, { guide:1, pointilles:1 }, { lignes:1, tol:12 }, { lignes:1, tol:11 }];
const umots = d => UMOTS.slice(d > 3 ? 2 : Math.max(0, d - 1), d + 1).flat(), casse = (x, d) => d > 3 ? x : x.toUpperCase();
const objets = (n, e, barre = 0) => `<div class="carte panier uobj" style="font-size:min(${n > 10 ? 9.5 : n > 5 ? 11 : 15}vw,${n > 10 ? 4.4 : n > 5 ? 5.4 : 7.5}vh)">${Array.from({ length:n }, (_, i) => `<span class="objet${i >= n - barre ? ' barre' : ''}">${e}</span>`).join('')}</div>`;
function unombre(dit, x, d, plus = {}){ const v = melange([1, 2, 3, 4].flatMap(k => [x - k, x + k]).filter(y => y > 0 && y <= 21)).sort((a, b) => Math.abs(a - x) - Math.abs(b - x)).slice(0, d < 2 ? 6 : 4); return { t:'utouche', dit, opts:melange([x, ...melange(v).slice(0, NC[d] - 1)]).map(y => ({ h:y, v:y })), bon:x, fin:[NOMBRES[x]], indice:x < 11 ? NOMBRES.slice(1, x + 1) : [NOMBRES[x]], ...plus }; }
const ulettres = d => { const p = prenomLettres(); return [...new Set([...p, ...(d === 0 ? 'aiomsl' : d === 1 ? 'aiomsletu' : d === 2 ? 'aiomsleturnpv' : 'abcdefghijlmnopqrstuvz')])]; };
const uind = x => [...(LETTRES[x] ? ['~' + x] : [NOMS[x]]), ...(LMOT[x] ? [`comme dans ${LMOT[x]} !`] : [])];
const UQ = {
  lettre(d){ const x = pioche(ulettres(d), c => 'let:' + c), l = ulettres(d).filter(y => y !== x), pr = d > 3 ? [...(PROCHES[x] || '')] : [], o = [...new Set([...pr, ...melange(l)])].slice(0, NC[d] - 1); return { t:'utouche', cle:'let:' + x, dit:[`Où est la lettre ${NOMS[x]} ?`, ...(LETTRES[x] ? ['~' + x] : [])], opts:melange([x, ...o]).map(y => ({ h:d < 3 ? y.toUpperCase() : y, v:y })), bon:x, fin:[`C'est la lettre ${NOMS[x]} !`], indice:uind(x) }; },
  debut(d){ if (d < 2) return UQ.lettre(d); const m = hasard(['banane', 'café', 'domino', 'lune', 'moto', 'papa', 'robe', 'salade', 'tomate', 'vélo', 'pirate', 'tulipe', 'lama']), x = m[0], o = melange('bcdlmprstvn'.replace(x, '').split('')).slice(0, NC[d] - 1); return { t:'utouche', html:`<div class="carte uimg">${TOUSLUS[m][1]}</div>`, dit:['Par quelle lettre commence ce mot ?', m], opts:melange([x, ...o]).map(y => ({ h:casse(y, d), v:y })), bon:x, fin:[`C'est la lettre ${NOMS[x]} !`, `comme dans ${LMOT[x] || m} !`], indice:[LETTRES[x] ? '~' + x : NOMS[x], m] }; },
  son(d){ if (d > 3) { const x = hasard(SONS2); return { t:'utouche', cle:'son2:' + x, dit:['Trouve les lettres qui font', ditSyl(x)], opts:melange([x, ...melange(SONS2.filter(y => y !== x)).slice(0, NC[d] - 1)]).map(y => ({ h:y, v:y })), bon:x, fin:['Ces lettres ensemble font', ditSyl(x)], indice:[ditSyl(x)] }; }
    const x = hasard(['m', 's', 'l', 'a']), b = hasard(Object.keys(MOTS).filter(m => MOTS[m][3] === x)), o = melange(Object.keys(MOTS).filter(m => MOTS[m][3] !== x && nue(m) !== x)).slice(0, NC[d] - 1); return { t:'utouche', cle:'prem:' + x, dit:['Quel mot commence par', '~' + x], opts:melange([b, ...o]).map(y => ({ h:MOTS[y][0], v:y, dit:y })), bon:b, fin:[b], indice:['~' + x] }; },
  syllabe(d){ const P = ['ma', 'mi', 'mo', 'sa', 'si', 'so', 'la', 'li', 'lo', 'pa', 'pi', 'po', 'ta', 'ti', 'to'].slice(0, d < 2 ? 9 : 15), x = pioche(P, y => 's:' + y), l = P.filter(y => y !== x), pr = d > 2 ? l.filter(y => y[0] === x[0] || y[1] === x[1]) : l.filter(y => y[0] !== x[0]); return { t:'utouche', cle:'s:' + x, dit:['Trouve la syllabe', ditSyl(x)], opts:melange([x, ...melange(pr).slice(0, NC[d] - 1)]).map(y => ({ h:casse(y, d), v:y })), bon:x, fin:[ditSyl(x)], indice:[...(LETTRES[x[0]] ? ['~' + x[0], '~' + x[1]] : []), ditSyl(x)] }; },
  mot(d){ if (d === 5 && Math.random() < .6) { const m = hasard(['lama', 'moto', 'papa', 'robe', 'lune', 'loup', 'chat', 'roi']); return { t:'uordre', image:TOUSLUS[m][1], items:[...m], extra:melange([...'bdnsvtu'].filter(y => !m.includes(y))).slice(0, 2), dit:['Écris le mot avec les lettres', m], voix:[...m].map(y => NOMS[y]), fin:[m] }; }
    const P = [['papa', 'lama', 'moto', 'vélo'], ['moto', 'vélo', 'lama', 'tomate', 'banane'], ['tomate', 'banane', 'salade', 'pirate', 'tulipe', 'café'], ['domino', 'lavabo', 'cabane', 'école', 'patate', 'pirate'], ['domino', 'lavabo', 'hibou', 'mouton', 'cochon', 'ballon'], ['domino', 'lavabo', 'animal', 'poisson', 'mouton', 'maman']][d], m = pioche(P, y => 'fab:' + y), w = TOUSLUS[m][0], a = melange([...new Set(FACILES.flatMap(y => TOUSLUS[y][0]))].filter(s => !w.includes(s))).slice(0, [0, 1, 1, 2, 2, 3][d]); return { t:'uordre', cle:'fab:' + m, image:TOUSLUS[m][1], items:w.map(y => casse(y, d)), extra:a.map(y => casse(y, d)), dit:['Fabrique le mot', m], voix:w.map(ditSyl), fin:[m] }; },
  combienSyl(d){ if (d < 1) return UQ.syllabe(d); const m = hasard(Object.keys(MOTS).filter(y => MOTS[y][1] && (d > 2 || MOTS[y][1].length < 3))), n = MOTS[m][1].length; return { t:'utouche', html:`<div class="carte uimg">${MOTS[m][0]}</div>`, dit:['Combien de syllabes dans ce mot ?', m], opts:[1, 2, 3].map(y => ({ h:y, v:y })), bon:n, fin:[`Il y a ${['', 'une syllabe', 'deux syllabes', 'trois syllabes'][n]} !`], indice:MOTS[m][1] }; },
  range(d){ const n = [3, 4, 5, 5, 6, 6][d], a = d < 2 ? 1 : d === 2 ? entre2(1, 4) : d === 3 ? entre2(3, 6) : d === 4 ? entre2(8, 14) : entre2(4, 14), l = Array.from({ length:n }, (_, i) => a + i); if (d === 5) l.reverse(); return { t:'uordre', items:l.map(String), extra:[], dit:[d === 5 ? 'Range les nombres du plus grand au plus petit.' : 'Range les nombres du plus petit au plus grand.'], voix:l.map(y => NOMBRES[y]), fin:[] }; },
  apres(d){ const m = LIM[d], av = d > 2 && Math.random() < .5, x = entre2(av ? 2 : Math.min(3, m - 1), Math.min(19, m)), l = av ? ['?', x, x + 1] : [x - 3, x - 2, x - 1, '?'].filter(y => y === '?' || y > 0), b = av ? x - 1 : x; return unombre([av ? 'Qu\'est-ce qui vient juste avant ?' : 'Qu\'est-ce qui vient après ?', ...l.filter(y => y !== '?').map(y => NOMBRES[y])], b, d, { html:`<div class="carte suite">${l.map(y => y === '?' ? '<i>?</i>' : y).join('&ensp;')}</div>`, indice:av ? [NOMBRES[b], NOMBRES[x]] : NOMBRES.slice(Math.max(1, b - 3), b + 1) }); },
  trou(d){ const s = d === 5 ? 2 : 1, a = d < 2 ? 1 : entre2(1, Math.max(1, LIM[d] - 4 * s)), l = [0, 1, 2, 3].map(i => a + i * s), i = entre2(1, 2); return unombre(['Quel nombre a disparu ?'], l[i], d, { html:`<div class="carte suite">${l.map((y, j) => j === i ? '<i>?</i>' : y).join('&ensp;')}</div>`, indice:l.map(y => NOMBRES[y]) }); },
  grand(d){ const m = LIM[d], pt = d > 2 && Math.random() < .5, l = melange(Array.from({ length:m }, (_, i) => i + 1)).slice(0, NC[d]), b = pt ? Math.min(...l) : Math.max(...l); return { t:'utouche', dit:[pt ? 'Quel est le plus petit nombre ?' : 'Quel est le plus grand nombre ?'], opts:l.map(y => ({ h:y, v:y, dit:NOMBRES[y] })), bon:b, fin:[NOMBRES[b]], indice:[...l].sort((a, c) => a - c).map(y => NOMBRES[y]) }; },
  donne(d, e, quoi, a){ const n = entre2([2, 3, 4, 5, 6, 8][d], [3, 5, 6, 8, 10, 12][d]); return { t:'udonne', cle:n < 11 ? 'don:' + n : '', n, e, dit:[udonneTexte(n, quoi, a)] }; },
  maison(d){ const x = entre2(d > 3 ? 8 : 1, LIM[d]); return unombre(['Réchauffe la maison numéro', NOMBRES[x]], x, d, { cle:'chf:' + x, maison:1 }); },
  compte(d, e, dit){ const n = entre2([2, 3, 4, 6, 8, 11][d], [4, 6, 8, 10, 12, 15][d]); return unombre([dit], n, d, { html:objets(n, e), compte:1, base:0, cle:n < 11 ? 'cpt:' + n : '' }); },
  plus(d, e){ const m = [4, 5, 6, 8, 10, 12][d], t = entre2(Math.max(2, m - 3), m), b = entre2(1, Math.min(t - 1, d < 3 ? 2 : 4)), a = t - b; return unombre([NOMBRES[a], 'et encore', NOMBRES[b], 'Combien en tout ?'], t, d, { html:`<div class="deux">${d > 3 ? `<div class="carte panier" style="font-size:min(15vw,7vh);font-weight:bold;flex:2">${a}</div>` : objets(a, e)}<b>+</b>${objets(b, e)}</div>`, compte:1, base:d > 3 ? a : 0 }); },
  moins(d){ if (d < 2) return UQ.compte(d, '🐚', 'Combien de coquillages ?'); const n = entre2(d + 1, [0, 0, 5, 6, 8, 10][d]), b = entre2(1, Math.min(n - 1, d)); return unombre(['La mer emporte des coquillages. Combien il en reste ?'], n - b, d, { html:objets(n, '🐚', b), compte:1, base:0 }); },
  pile(d){ const pt = d > 2 && Math.random() < .5, m = [5, 6, 7, 8, 9, 10][d], a = entre2(m - 2, m), b = Math.max(1, a - [3, 2, 2, 1, 1, 1][d]), [e] = hasard(CHOSES), bon = pt ? b : a; return { t:'utouche', dit:[pt ? 'Où est-ce qu\'il y en a le moins ?' : 'Où est-ce qu\'il y en a le plus ?'], opts:melange([a, b]).map(y => ({ h:`<span class="upile">${e.repeat(y)}</span>`, v:y, dit:NOMBRES[y] })), pile:1, bon, fin:[NOMBRES[bon]], indice:[] }; },
  lit(d){ const P = umots(d), x = pioche(P.length ? P : UMOTS.slice(1).flat(), y => 'lir:' + y), T = UMOTS.flat(), o = melange((d > 3 ? T.filter(y => y !== x && (nue(y) === nue(x) || Math.random() < .4)) : P).filter(y => y !== x)).slice(0, NC[d] - 1); while (o.length < NC[d] - 1) { const y = hasard(T); if (y !== x && !o.includes(y)) o.push(y); } return { t:'utouche', cle:FACILES.includes(x) ? 'lir:' + x : '', mot:TOUSLUS[x][0], html:`<button class="carte umot">${TOUSLUS[x][0].map(y => `<span class="bout">${casse(y, d)}</span>`).join('')}</button>`, dit:['Lis le mot, et touche la bonne image !'], opts:melange([x, ...o]).map(y => ({ h:TOUSLUS[y][1], v:y })), bon:x, fin:[x], indice:TOUSLUS[x][0].map(ditSyl) }; },
  mots(d){ const P = umots(d), x = hasard(P.length ? P : UMOTS.slice(1).flat()), T = UMOTS.flat(), pr = d > 2 ? T.filter(y => y !== x && y.length >= x.length - 1 && y.length <= x.length + 1) : T.filter(y => y !== x && nue(y) !== nue(x)); return { t:'utouche', html:`<div class="carte uimg">${TOUSLUS[x][1]}</div>`, dit:d > 3 ? ['Où est écrit ce mot ?'] : ['Touche le mot', x], opts:melange([x, ...melange(pr).slice(0, NC[d] - 1)]).map(y => ({ h:casse(y, d), v:y })), long:1, bon:x, fin:[x], indice:[x, ...TOUSLUS[x][0].map(ditSyl)] }; },
  phrase(d){ if (d < 3) return UQ.mot(d); const i = entre2(0, PHR.length - 1), [txt, img] = PHR[i], m = melange(PHR.filter((_, j) => j !== i)), p = m.find(y => [...y[1]][0] === [...img][0]) || m[0], o = [p, ...m.filter(y => y !== p)].slice(0, d === 3 ? 1 : 2); return { t:'utouche', cle:'phi:' + i, html:`<div class="carte uphrase">${txt}</div>`, dit:['Lis la phrase, et touche la bonne image !'], opts:melange([img, ...o.map(y => y[1])]).map(y => ({ h:y, v:y })), long:1, bon:img, fin:[txt], indice:[txt] }; },
  ecrit(d){ const l = d < 2 ? [...new Set([...prenomLettres(), ...'iltoehf'])] : ulettres(d), b = pioche(l, y => 'maj:' + y.toUpperCase()), x = d < 3 || (d === 5 && Math.random() < .4) ? b.toUpperCase() : b; return { t:'utrace', liste:[x], o:UCRIT[d], dit:[`Écris la lettre ${NOMS[b]} !`], fin:[`C'est la lettre ${NOMS[b]} !`, ...(LETTRES[b] ? ['~' + b] : [])] }; },
  chiffre(d){ const n = d < 4 ? [String(entre2(1, [4, 6, 9, 9][d]))] : [...String(entre2(10, 20))], x = +n.join(''); return { t:'utrace', liste:n, o:UCRIT[d], dit:[x > 9 ? 'Écris le nombre' : 'Écris le chiffre', NOMBRES[x]], fin:[NOMBRES[x]] }; },
  chemin(d){ return { t:'utrace', chemin:hasard([[0, 1], [0, 2, 3], [2, 3, 4], [3, 4, 5], [4, 5], [5, 2, 4]][d]), o:{ guide:1, tol:[16, 15, 14, 13, 12, 11][d] }, dit:['Suis les traces de Caramel avec ton doigt !'], fin:[] }; },
  prenom(d){ const p = [...D.prenom.normalize('NFC')].filter(c => MIN[nue(c)]), l = p.length ? p : [...'Lumi']; return { t:'utrace', liste:l.map((c, i) => d < 3 || !i ? c.toUpperCase() : c.toLowerCase()), o:UCRIT[d], dit:[p.length ? 'Pour rallumer le château, écris ton prénom !' : 'Pour rallumer le château, écris le nom de Lumi !'], fin:['Magnifique !'], mot:1 }; }
};
const udonneTexte = (n, quoi, a) => a ? `Donne ${NOMBRES[n]} ${quoi} à ${a} !` : `Vague veut sauter ${NOMBRES[n]} vagues. Mets-les devant lui !`;
const UPLAN = [
  d => [UQ.donne(d, '🍎', 'pommes', 'Lila'), UQ.maison(d), UQ.compte(d, '❄️', 'Combien de flocons sont tombés sur le toit ?'), UQ.chiffre(d), d < 3 ? UQ.pile(d) : UQ.maison(d)],
  d => [UQ.lettre(d), UQ.ecrit(d), UQ.donne(d, '🔵', 'boutons', 'Pompon'), UQ.debut(d), UQ.ecrit(d)],
  d => [UQ.chemin(d), UQ.son(d), UQ.donne(d, '🥕', 'carottes', 'Caramel'), UQ.lettre(d), UQ.son(Math.min(d, 3))],
  d => [UQ.syllabe(d), UQ.mot(d), UQ.syllabe(d), UQ.combienSyl(d), UQ.mot(d)],
  d => [UQ.range(d), UQ.apres(d), UQ.trou(d), UQ.grand(d), UQ.range(d)],
  d => [UQ.mots(d), UQ.lit(d), UQ.mots(d), UQ.phrase(d), UQ.lit(d)],
  d => [UQ.plus(d, '🐟'), UQ.donne(d, '🌊', '', ''), UQ.plus(d, '⭐'), UQ.moins(d), UQ.pile(d)],
  d => [hasard([UQ.lettre, UQ.debut])(d), UQ.plus(d, '❄️'), UQ.mot(d), hasard([UQ.apres, UQ.range])(d), hasard([UQ.lit, UQ.syllabe])(d), UQ.prenom(d)]
];

// ---------- La carte ----------
if (!D.lumi) { D.lumi = { tour:0, vu:0, faits:{}, reprise:null }; sauver(); }
const ufait = (d, n) => !!D.lumi.faits[d + '-' + n], ucombien = d => UNIV.filter((_, n) => ufait(d, n)).length;
function lumi(salut){ silence(); enLecon = false; const U = D.lumi, d = U.vu, fait = ucombien(d), suivant = UNIV.findIndex((_, n) => !ufait(d, n));
  app.innerHTML = `<div class="haut">${RETOUR}<div class="titre">Lumi</div></div><div class="scene ucarte"><div class="utours">${UTOURS.map((n, i) => `<button data-tour="${i}" class="${i === d ? 'ici' : ''} ${i > U.tour ? 'ferme' : ''}">${i > U.tour ? '🔒' : i + 1}</button>`).join('')}</div><canvas class="uvitrine"></canvas><div class="univ">${UNIV.map(([e, n], i) => `<button data-niv="${i}" class="${ufait(d, i) ? 'fait' : i === suivant ? 'suivant' : 'ferme'}"><span>${e}</span><b>${n}</b>${ufait(d, i) ? '<i>❄️</i>' : ''}</button>`).join('')}</div></div>`;
  Monde.vitrine($('.uvitrine'), d, fait); $('#x').onclick = () => menu();
  $$('[data-tour]').forEach(b => b.onclick = () => { const i = +b.dataset.tour; if (i > U.tour) { silence(); bip(220, .2); return dis('Finis d\'abord les huit niveaux !', '', .85); } U.vu = i; sauver(); lumi(true); });
  $$('[data-niv]').forEach(b => b.onclick = () => { const i = +b.dataset.niv; if (ufait(d, i) || i === suivant) ujoue(d, i); else { silence(); bip(220, .2); dis('Pas encore ! Touche l\'image qui bouge.', '', .85); } });
  if (salut) dis(fait ? 'Où va Lumi maintenant ?' : UDEBUT[d], '', .85); }
function ujoue(d, n){ silence(); enLecon = true; debut = Date.now(); const q = [{ t:'uintro', dit:[UINTRO[n]] }, ...uplan(n, d)].map(x => ({ ...x, bis:1 })), r = D.lumi.reprise, k = r && r.d === d && r.n === n && r.k < q.length ? r.k : 0;
  L = { i:0, j:0, def:{ libre:1, retour:lumi }, q, k, vus:[], lumi:{ d, n } }; suite(); }
const umonde = () => { const c = $('#monde'); if (c) Monde.pose(c, L.lumi.n, L.lumi.d, Math.max(0, L.k - 1), L.q.length - 1); };
function ucadre(html){ const n = cadre(`<canvas id="monde"></canvas>${html}`); $('.scene').classList.add('ujeu'); if (L.peche) { pmonde(); return n; } if (L.pitou) { bmonde(); return n; } umonde(); D.lumi.reprise = { ...L.lumi, k:L.k }; sauver(); return n; }
const udis = async l => { for (const x of l) if (!await (x[0] === '~' ? son(x[1]) : dis(x, '', .82))) return false; return true; };
function ugagne(q, premier){ (L.peche ? Etang : L.pitou ? Ourson : Monde).eclat(); return reussi(q, q.cle || '', premier, () => udis(q.fin || [])); }
async function lumiFini(){ compteTemps(); enLecon = false; const { d, n } = L.lumi, U = D.lumi, avant = ucombien(d); U.faits[d + '-' + n] = 1; U.reprise = null; const plein = avant < 8 && ucombien(d) === 8; if (plein && d === U.tour && d < 5) U.tour = d + 1; sauver();
  const m = silence(); app.innerHTML = `<div class="scene ujeu"><canvas id="monde"></canvas><div class="uflocon">${plein ? '🏆' : '❄️'}</div><button class="gros" style="font-size:44px">▶️</button></div>`; Monde.pose($('#monde'), n, d, L.q.length - 1, L.q.length - 1, true); $('.gros').onclick = () => { if (plein && d < 5) U.vu = d + 1; sauver(); lumi(plein); }; confettis(['❄️', '⭐', '💙', '✨'], plein ? 40 : 24); [523, 659, 784, 1047].forEach((f, i) => bip(f, .3, i * .14)); await attends(700); if (m !== tour) return; if (await dis(UFIN[n], '', .85) && plein) dis(d < 5 ? UTOURFINI : UCHAMPION, '', .85); }

// ---------- Les gestes : toucher, donner, ranger, tracer. L'aide vient en trois temps, l'histoire avance toujours ----------
Object.assign(JEUX, {
  uintro(q){ const n = ucadre('<button class="gros" style="font-size:44px;padding:16px 48px">▶️</button>'), lance = () => { silence(); udis(q.dit); }; $('.gros').onclick = () => { L.k++; suite(); }; $('#re').onclick = lance; lance(); return n; },
  utouche(q){ ucadre(`${q.html || ''}<div class="uopts n${q.opts.length} ${q.long ? 'long' : ''} ${q.pile ? 'pile' : ''} ${q.maison ? 'maisons' : ''}">${q.opts.map((o, i) => `<button class="carte" data-o="${i}">${q.maison ? '<em>🏠</em>' : ''}${o.h}</button>`).join('')}</div>`); let rates = 0, occupe = false; const B = $$('[data-o]'), O = $$('.uobj .objet:not(.barre)');
    const lance = async () => { if (occupe) return; silence(); O.forEach(e => e.classList.remove('vu')); await udis(q.dit); }; let c = 0; O.forEach(e => e.onclick = () => { if (occupe || e.classList.contains('vu')) return; if (!$('.uobj .vu')) c = q.base || 0; e.classList.add('vu'); silence(); dis(NOMBRES[++c], '', .85); });
    if (q.mot && $('.umot')) $('.umot').onclick = async () => { if (occupe) return; silence(); await uepelle(q.mot); };
    const recompte = async () => { O.forEach(e => e.classList.remove('vu')); let x = q.base || 0; if (x && !await dis(NOMBRES[x], '', .85)) return false; for (const e of O) { e.classList.add('vu'); if (!await dis(NOMBRES[++x], '', .85)) return false; } return true; };
    B.forEach(b => b.onclick = async () => { if (occupe) return; const o = q.opts[+b.dataset.o]; if (o.v === q.bon) { occupe = true; b.classList.add('bon'); return ugagne(q, !rates); }
      rates++; occupe = true; silence(); b.classList.add('non'); bip(260, .18); if (!await presque()) return; if (o.dit && !await dis(o.dit, '', .85)) return;   // 1 : l'indice ; 2 : il reste deux choix ; 3 : la réponse s'allume
      if (!await (q.compte ? recompte() : q.mot ? uepelle(q.mot) : udis(q.indice || []))) return; const reste = B.filter(x => !x.classList.contains('non') && q.opts[+x.dataset.o].v !== q.bon);
      if (rates > 1) reste.slice(1).forEach(x => x.classList.add('non')); if (rates > 2 || !reste.length) B.find(x => q.opts[+x.dataset.o].v === q.bon).classList.add('aide'); occupe = false; if (!q.compte) lance(); }); $('#re').onclick = lance; lance(); },
  udonne(q){ const reste = Math.min(14, q.n + 3), f = `font-size:min(${reste > 9 ? 10.5 : 13}vw,${reste > 9 ? 4.6 : 6}vh)`; ucadre(`<div class="rang ucombien"><b>${q.n}</b><div class="carte panier assiette" style="${f}"></div></div><div class="panier reserve" style="${f}">${tas(q.e, reste)}</div><button class="gros" id="ok" style="font-size:30px;padding:8px 40px">✓</button>`); const as = $('.assiette'), re = $('.reserve'); let rates = 0, occupe = false;
    const lance = async () => { if (occupe) return; silence(); if (await udis(q.dit) && nouveau(q)) await dis('Quand il y en a assez, touche le bouton vert.', '', .85); };
    $$('.objet').forEach(b => b.onclick = () => { if (occupe) return; const la = b.parentNode === as; if (!la && rates > 1 && as.children.length >= q.n) { bip(220, .15); $('#ok').classList.add('aide'); return; } (la ? re : as).appendChild(b); silence(); bip(la ? 240 : 420, .12); if (!la && ((L.lumi || L.peche || L.pitou).d < 3 || rates)) dis(NOMBRES[as.children.length], '', .85); });
    $('#ok').onclick = async () => { if (occupe) return; const n = as.children.length; if (!n) return lance(); if (n === q.n) { occupe = true; return ugagne(q, !rates); } rates++; occupe = true; bip(260, .18); silence(); if (!await dis(n < q.n ? 'Il n\'y en a pas assez. Ajoutes-en encore !' : 'Il y en a trop. Touche pour en enlever !', '', .85)) return; for (let i = 0; i < n; i++) { const e = as.children[i]; e.classList.add('vu'); if (!await dis(NOMBRES[i + 1], '', .85)) return; e.classList.remove('vu'); } occupe = false; }; $('#re').onclick = lance; lance(); },
  uordre(q){ const l = melange([...q.items, ...q.extra]), w = q.items, petit = Math.max(...l.map(x => x.length)) > 3 || w.length > 4; if (l.length > 1 && l.join() === w.join()) l.push(l.shift()); ucadre(`${q.image ? `<div class="carte uimg">${q.image}</div>` : ''}<div class="ucases">${w.map(() => '<div class="carte"></div>').join('')}</div><div class="utuiles">${l.map((x, i) => `<button class="carte" data-s="${i}">${x}</button>`).join('')}</div>`); $('.scene').classList.toggle('upetit', petit); const F = $$('.ucases .carte'), T = $$('[data-s]'); let k = 0, rates = 0, fini = false;
    const lance = async () => { if (fini) return; silence(); await udis(q.dit); }, aide = () => { T.forEach(b => b.classList.remove('aide')); if (rates > 1) { const b = T.find(b => b.style.visibility !== 'hidden' && l[+b.dataset.s] === w[k]); if (b) b.classList.add('aide'); } };
    T.forEach(b => b.onclick = async () => { if (fini) return; const x = l[+b.dataset.s]; silence(); if (x === w[k]) { F[k].textContent = x; F[k].classList.add('bon'); b.style.visibility = 'hidden'; const v = q.voix[k]; k++; bip(420 + k * 80, .15); if (k < w.length) { aide(); return dis(v, '', .8); } fini = true; if (!q.fin.length) q.fin = [v]; else q.fin = [v, ...q.fin]; return ugagne(q, !rates); }
      rates++; bip(240, .15); b.classList.add('non'); setTimeout(() => b.classList.remove('non'), 800); if (await presque()) { if (rates > 1) aide(); dis(q.voix[k], '', .75); } }); $('#re').onclick = lance; lance(); },
  utrace(q){ const T = Math.floor(Math.min(innerWidth * .84, innerHeight * (q.mot ? .33 : .37), 400)), l = q.liste || ['']; let i = 0, o = q.o, aide = 0, minuteur; ucadre(`${q.mot || l.length > 1 ? `<div class="carte motecrit">${l.map(c => `<span>${echappe(c)}</span>`).join('')}</div>` : ''}${toile(T)}`); const sp = $$('.motecrit span'), papier = $('.dessin');
    const phrase = () => o.relier ? 'Relie les points avec ton doigt. Commence au numéro un !' : o.pointilles ? 'Suis les pointillés avec ton doigt.' : o.lignes ? 'Commence au point rouge.' : 'Suis la flèche avec ton doigt.', lance = async () => { silence(); if (await udis(q.dit) && q.liste && nouveau(q)) await dis(phrase(), '', .85); };
    const lettre = () => { sp.forEach((e, n) => e.className = n < i ? 'fait' : n === i ? 'ici' : ''); clearTimeout(minuteur); if (!aide && q.liste && !window.__vite) minuteur = setTimeout(() => { if (!papier.isConnected) return; aide = 1; o = { guide:1 }; lettre(); silence(); dis(L.peche || L.pitou ? PDIT.aide : 'Lumi t\'aide. Suis la flèche avec ton doigt.', '', .85); }, 40000);   // elle bloque : on revient au gros trait
      const ch = q.chemin === undefined ? null : CHEMINS[q.chemin]; feuille($('.dessin'), T, ch ? [pas4(lisTrait(ch[2]))] : utraits(l[i], o.lignes), ch ? { ...o, de:'🐾', vers:'🦌' } : o, async () => { clearTimeout(minuteur); i++; if (i >= l.length) { sp.forEach(e => e.className = 'fait'); return ugagne(q, !aide); } bip(660, .2); const n = silence(); await attends(450); if (n === tour) lettre(); }); }; lettre(); $('#re').onclick = lance; lance(); }
});
async function uepelle(w){ const b = $$('.umot .bout'); b.forEach(e => e.classList.remove('vif')); for (let i = 0; i < w.length; i++) { if (b[i]) b[i].classList.add('vif'); const ok = await dis(ditSyl(w[i]), '', .7); if (b[i]) b[i].classList.remove('vif'); if (!ok) return false; } return true; }
// toutes les phrases du jeu, pour fabriquer la voix (jeux-de-poche-outils/voix_lumi.py)
function uphrases(){ const S = new Set([...UDEBUT, ...UINTRO, ...UFIN, UTOURFINI, UCHAMPION, 'Finis d\'abord les huit niveaux !', 'Pas encore ! Touche l\'image qui bouge.', 'Où va Lumi maintenant ?', 'Lumi t\'aide. Suis la flèche avec ton doigt.', 'Pour rallumer le château, écris ton prénom !', 'Pour rallumer le château, écris le nom de Lumi !']); for (let n = 2; n < 13; n++) [['pommes', 'Lila'], ['boutons', 'Pompon'], ['carottes', 'Caramel'], ['', '']].forEach(([a, b]) => S.add(udonneTexte(n, a, b))); Object.values(LMOT).forEach(m => S.add(`comme dans ${m} !`));
  for (let i = 0; i < 400; i++) for (let d = 0; d < 6; d++) UPLAN.forEach((f, n) => [...f(d), ...[0, 1, 2].map(i => unjeu(n, i))].forEach(q => [...(q.dit || []), ...(q.fin || []), ...(q.indice || []), ...(q.voix || []), ...(q.opts || []).map(o => o.dit)].forEach(x => x && x[0] !== '~' && S.add(x)))); return [...S]; }

depart(); chargeClips(); chargeDouce().then(() => chargeDouce('voix-lumi.bin?v=2')).then(() => chargeDouce('voix-peche.bin?v=1')).then(() => chargeDouce('voix-pitou.bin?v=1')); Oreille.charge();
