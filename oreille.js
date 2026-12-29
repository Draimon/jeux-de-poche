// L'oreille : reconnaît une lettre, une syllabe ou un mot attendu. Tout se passe dans le téléphone, aucune voix n'est envoyée ni gardée.
// Réseau appris par jeux-de-poche-outils/entraine2.py : traits() doit faire exactement le même calcul que entraine.py.
const Oreille = (() => {
  const B = 32, T = 32; let M = null;
  const mel = f => 2595 * Math.log10(1 + f / 700), imel = m => 700 * (10 ** (m / 2595) - 1);
  function fft(re, im){ const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
    for (let l = 2; l <= n; l <<= 1) { const a = -2 * Math.PI / l, h = l >> 1; for (let k = 0; k < h; k++) { const c = Math.cos(a * k), s = Math.sin(a * k); for (let i = k; i < n; i += l) { const x = re[i + h] * c - im[i + h] * s, y = re[i + h] * s + im[i + h] * c; re[i + h] = re[i] - x; im[i + h] = im[i] - y; re[i] += x; im[i] += y; } } } }
  function traits(x, sr){
    const w = Math.round(sr * .025), h = Math.round(sr * .01); let n = 1; while (n < w) n *= 2; n *= 2; if (x.length < w + h * 8) return null;
    const nb = Math.ceil((x.length - w) / h), p = Array.from({ length:B + 2 }, (_, i) => imel(mel(120) + (mel(7600) - mel(120)) * i / (B + 1))), F = [], m = [], e = [], hn = Float64Array.from({ length:w }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / (w - 1)));
    for (let b = 0; b < B; b++) { const l = []; for (let k = 0; k <= n / 2; k++) { const f = k * sr / n, v = Math.min((f - p[b]) / (p[b + 1] - p[b]), (p[b + 2] - f) / (p[b + 2] - p[b + 1])); if (v > 0) l.push([k, v]); } F.push(l); }
    const re = new Float64Array(n), im = new Float64Array(n);
    for (let t = 0; t < nb; t++) { re.fill(0); im.fill(0); let q = 0; for (let i = 0; i < w; i++) { const v = x[t * h + i]; q += v * v; re[i] = v * hn[i]; } e.push(Math.log(q / w + 1e-9) * 4.342945); fft(re, im); m.push(F.map(l => { let s = 0; for (const [k, v] of l) s += v * (re[k] * re[k] + im[k] * im[k]); return Math.log(s / w + 1e-9); })); }
    let mx = -1e9; for (const v of e) mx = Math.max(mx, v); const s = Math.min(Math.max(mx - 33, [...e].sort((a, b) => a - b)[Math.floor(nb / 10)] + 5), mx - 3); let d = e.findIndex(v => v >= s), f = nb - 1; while (e[f] < s) f--; d = Math.max(0, d - 3); f = Math.min(nb - 1, f + 3);
    const o = new Float32Array(B * T + 1); let moy = 0; for (let i = 0; i < T; i++) { const y = d + (f - d) * i / (T - 1), q = Math.floor(y), r = Math.min(q + 1, nb - 1), g = y - q; for (let b = 0; b < B; b++) moy += o[i * B + b] = m[q][b] * (1 - g) + m[r][b] * g; } moy /= B * T; for (let i = 0; i < B * T; i++) o[i] = (o[i] - moy) / 3; o[B * T] = (f - d) / 50 - 1; return o;
  }
  function calcule(x){ M.W.forEach(({ a, b, e, w, d }, c) => { const o = new Float32Array(b); for (let i = 0; i < a; i++) { const v = x[i] * e; if (v) for (let j = 0; j < b; j++) o[j] += v * w[i * b + j]; } for (let j = 0; j < b; j++) { o[j] += d[j]; if (c < M.W.length - 1 && o[j] < 0) o[j] = 0; } x = o; }); return x; }
  function lit(buf){ const n = new DataView(buf).getUint32(0, true), t = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))); let o = 4 + n; t.W = t.f.map(([a, b, e]) => { const w = new Int8Array(buf, o, a * b); o += a * b + (4 - a * b % 4) % 4; const d = new Float32Array(buf, o, b); o += b * 4; return { a, b, e, w, d }; }); M = t; }
  async function charge(){ for (let i = 0; i < 3 && !M; i++) try { const r = await fetch('oreille.bin?v=2'); if (!r.ok) throw 0; lit(await r.arrayBuffer()); } catch(_) { await new Promise(r => setTimeout(r, 2000)); } }
  // groupe : l (lettres), s (syllabes), w, w2, w3 (mots), n (nombres). Rend { p: confiance que « attendu » a été dit, mieux: ce qui ressemble le plus } ou null si l'oreille n'est pas prête
  function entend(son, sr, attendu, groupe){ if (!M) return null; const g = M.g[groupe], k = g.findIndex(i => M.c[i] === attendu), t = k > 0 && traits(son, sr); if (!t) return null; const z = calcule(t), v = g.map(i => z[i]), mx = Math.max(...v), x = v.map(a => Math.exp(a - mx)), s = x.reduce((a, b) => a + b, 0); return { p:x[k] / s, mieux:M.c[g[x.indexOf(1)]] }; }
  return { charge, entend, traits, calcule, connait:x => !!M && M.c.includes(x), pret:() => !!M };
})();
