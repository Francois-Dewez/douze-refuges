// Labos à manipuler. Chaque labo : nom, theme (refuge), txt (consigne), monter(element).
const LABS = {};
const fnx = (s) => { const a = lire(s); return (x) => { const z = val(a, { x }); return Math.abs(z.im) < 1e-9 ? z.re : NaN; }; };
// Trace des courbes : c = [[fonction, couleur, épaisseur, pointillé]], v = [xmin, xmax, ymin, ymax]
function courbe(c, v, plus = "", H = 420) {
 const W = 640, X = (x) => (x - v[0]) / (v[1] - v[0]) * W, Y = (y) => H - (y - v[2]) / (v[3] - v[2]) * H, pas = (d) => { const p = 10 ** Math.floor(Math.log10(d / 4)), m = d / 4 / p; return (m < 2 ? 1 : m < 5 ? 2 : 5) * p; };
 let g = ""; const px = pas(v[1] - v[0]), py = pas(v[3] - v[2]), y0 = Math.min(H, Math.max(0, Y(0))), x0 = Math.min(W, Math.max(0, X(0))), n = (t) => String(+t.toFixed(4)).replace(".", ",").replace("-", "−");
 for (let t = Math.ceil(v[0] / px) * px; t <= v[1] + 1e-9; t += px) { g += `<line x1="${X(t)}" x2="${X(t)}" y1="0" y2="${H}" class="gr"/>`; if (Math.abs(t) > 1e-9) g += `<text x="${X(t)}" y="${Math.min(H - 6, y0 + 22)}" class="tx" text-anchor="middle">${n(t)}</text>`; }
 for (let t = Math.ceil(v[2] / py) * py; t <= v[3] + 1e-9; t += py) { g += `<line y1="${Y(t)}" y2="${Y(t)}" x1="0" x2="${W}" class="gr"/>`; if (Math.abs(t) > 1e-9) g += `<text x="${x0 + 6}" y="${Y(t) - 4}" class="tx">${n(t)}</text>`; }
 g += `<line x1="0" x2="${W}" y1="${y0}" y2="${y0}" class="ax"/><line y1="0" y2="${H}" x1="${x0}" x2="${x0}" class="ax"/>`;
 for (const [f, col, ep = 5, tir = ""] of c) { let d = "", l = false, yp = 0; for (let i = 0; i <= 480; i++) { const x = v[0] + (v[1] - v[0]) * i / 480, y = f(x), ok = isFinite(y), yy = Math.max(-H, Math.min(2 * H, Y(y))); if (!ok || (l && Math.abs(yy - yp) > 1.2 * H)) { l = false; if (!ok) continue; } d += `${l ? "L" : "M"}${(W * i / 480).toFixed(1)} ${yy.toFixed(1)}`; l = true; yp = yy; } g += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${ep}" stroke-linejoin="round" ${tir ? `stroke-dasharray="${tir}"` : ""}/>`; }
 return { X, Y, W, H, svg: `<svg class="plot" viewBox="0 0 ${W} ${H}" role="img" aria-label="Graphe">${g}${typeof plus === "function" ? plus(X, Y) : plus}</svg>` };
}
const pnt = (x, y, c = "var(--bal)", t = "") => `<circle cx="${x}" cy="${y}" r="10" fill="${c}" stroke="var(--bg)" stroke-width="3"/>${t ? `<text x="${x + 14}" y="${y - 12}" class="tl">${t}</text>` : ""}`;
const fleche = (x1, y1, x2, y2, c) => { const a = Math.atan2(y2 - y1, x2 - x1), l = Math.hypot(x2 - x1, y2 - y1), t = Math.min(20, l); return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * t * .7}" y2="${y2 - Math.sin(a) * t * .7}" stroke="${c}" stroke-width="7"/><path d="M${x2} ${y2}L${x2 - Math.cos(a - .5) * t} ${y2 - Math.sin(a - .5) * t}L${x2 - Math.cos(a + .5) * t} ${y2 - Math.sin(a + .5) * t}Z" fill="${c}"/>`; };
const deci = (x, n = 2) => { const t = (Math.abs(x) < 10 ** -n / 2 ? 0 : x).toFixed(n); return t.replace(".", ",").replace("-", "−"); };
const puces = (id, l, k = 0) => `<div class="chips" id="${id}">${l.map((x, i) => `<button data-i="${i}" aria-pressed="${i === k}"><span>${mth(x)}</span></button>`).join("")}</div>`;
const surPuces = (r, id, f) => { r.querySelector("#" + id).onclick = (e) => { const b = e.target.closest("button"); if (!b) return; r.querySelectorAll(`#${id} button`).forEach((x) => x.setAttribute("aria-pressed", x === b)); f(+b.dataset.i); }; };

LABS.pivot = { nom: "L’atelier du pivot", theme: "pivot", txt: "Fais les opérations toi-même, sans risque de calcul faux. But : des zéros sous la diagonale, puis au-dessus.",
 monter(r) {
  let M, H, i = 1, j = 0, k = 2;
  const neuf = () => { const R = hasard(Math.random() * 1e9), X = [R.i(-3, 3), R.i(-3, 3), R.i(-3, 3)], E = [[1, R.z(-2, 2), R.i(-2, 2)], [0, 1, R.z(-2, 2)], [0, 0, 1]], m = [R.p([2, 3, -1]), R.p([1, 2, -2]), R.z(-2, 2)], A = [E[0], E[1].map((x, c) => x + m[0] * E[0][c]), E[2].map((x, c) => x + m[1] * E[0][c] + m[2] * E[1][c])]; M = A.map((l) => [...l, l.reduce((s, x, c) => s + x * X[c], 0)].map((x) => fr(x))); H = []; };
  r.innerHTML = `<div class="ctr" id="pm"></div><p class="out" id="po" aria-live="polite"></p><p class="lb">Ligne à modifier</p>${puces("pi", ["L₁", "L₂", "L₃"], 1)}<p class="lb">Ligne du pivot</p>${puces("pj", ["L₁", "L₂", "L₃"], 0)}<p class="lb">Coefficient</p><div class="pas"><button id="pa" aria-label="Moins un">−1</button><b id="pk"></b><button id="pb" aria-label="Plus un">+1</button></div><button class="pri full" id="pg"></button><div class="row"><button id="pr">Annuler</button><button id="pn">Autre système</button></div>`;
  const q = (s) => r.querySelector(s), d = () => {
   q("#pm").innerHTML = mth(mat(M, 1)); q("#pk").textContent = nb(k); q("#pg").innerHTML = i === j ? "Choisis deux lignes différentes" : `<span>${mth(op(i + 1, k, j + 1))}</span>`; q("#pg").disabled = i === j || !k; q("#pr").disabled = !H.length;
   const z = (a, b) => M[a][b][0] === 0, bas = z(1, 0) && z(2, 0) && z(2, 1), haut = z(0, 1) && z(0, 2) && z(1, 2);
   q("#po").innerHTML = bas && haut ? mth(`Forme normale en ${H.length} opérations ! Solution : (${M.map((l, a) => fs(fx.d(l[3], l[a]))).join(" ; ")})`) : bas ? "C’est échelonné. Mets maintenant des zéros au-dessus, en partant de L₃." : H.length ? `${H.length} opération${H.length > 1 ? "s" : ""}. ${z(1, 0) && z(2, 0) ? "Première colonne vidée. Sers-toi maintenant de L₂." : "Vide d’abord la première colonne avec L₁."}` : "Astuce : le coefficient est le nombre que tu veux faire disparaître.";
  };
  surPuces(r, "pi", (x) => { i = x; d(); }); surPuces(r, "pj", (x) => { j = x; d(); }); q("#pa").onclick = () => { k--; d(); }; q("#pb").onclick = () => { k++; d(); };
  q("#pg").onclick = () => { H.push(M); M = M.map((l, a) => (a === i ? l.map((x, c) => fx.a(x, fx.m([-k, 1], M[j][c]))) : l)); d(); }; q("#pr").onclick = () => { M = H.pop(); d(); }; q("#pn").onclick = () => { neuf(); d(); }; neuf(); d();
 } };

LABS.directions = { nom: "Qui ne tourne pas ?", theme: "propres", txt: "Fais tourner X. Quand A·X reste sur la même droite que X, tu as trouvé une direction propre.",
 monter(r) {
  const L = [[[2, 1], [1, 2]], [[1, 2], [2, 1]], [[1, 1], [0, 1]], [[0, -1], [1, 0]]]; let A = L[0], t = 20; const vus = new Set();
  r.innerHTML = `${puces("dm", L.map((m) => mat(m)))}<div id="ds"></div><label>Direction de X<input type="range" id="dt" min="0" max="180" value="20"></label><p class="out" aria-live="polite"></p>`;
  const d = () => { const a = t * Math.PI / 180, x = [Math.cos(a), Math.sin(a)], y = [A[0][0] * x[0] + A[0][1] * x[1], A[1][0] * x[0] + A[1][1] * x[1]], S = 95, C = 320, P = (v) => [C + v[0] * S, C - v[1] * S], cr = x[0] * y[1] - x[1] * y[0], l = x[0] * y[0] + x[1] * y[1], ok = Math.abs(cr) < .012, X = P(x), Y = P(y); if (ok) vus.add(t % 180);
   r.querySelector("#ds").innerHTML = `<svg class="plot" viewBox="0 0 640 640" role="img" aria-label="Vecteurs X et A X"><line x1="0" x2="640" y1="320" y2="320" class="ax"/><line y1="0" y2="640" x1="320" x2="320" class="ax"/><circle cx="320" cy="320" r="${S}" fill="none" class="gr"/>${ok ? `<line x1="${C - x[0] * 440}" y1="${C + x[1] * 440}" x2="${C + x[0] * 440}" y2="${C - x[1] * 440}" stroke="var(--lam)" stroke-width="10"/>` : ""}${fleche(C, C, Y[0], Y[1], "var(--bal)")}${fleche(C, C, X[0], X[1], "var(--c)")}<text x="${Math.min(570, Y[0] + 12)}" y="${Y[1] - 12}" class="tl">A·X</text><text x="${X[0] + 10}" y="${X[1] + 30}" class="tl">X</text></svg>`;
   r.querySelector(".out").textContent = ok ? `Direction propre ! A·X = ${deci(l, 0)}·X, donc λ = ${deci(l, 0)}.` : A === L[3] ? "Cette matrice fait tout tourner d’un quart de tour : aucune direction propre réelle." : A === L[2] ? "Cherche bien : il n’y en a qu’une. Cette matrice n’est pas diagonalisable." : "X a tourné. Continue : il y a deux directions propres."; };
  r.querySelector("#dt").oninput = (e) => { t = +e.target.value; d(); }; surPuces(r, "dm", (i) => { A = L[i]; d(); }); d();
 } };

LABS.pentes = { nom: "f, f′ et f″ ensemble", theme: "extrema", txt: "Avance sur le sentier. En haut l’altitude f, en dessous la pente f′, puis la courbure f″.",
 monter(r) {
  const F = [["x²e^(2−x)", "x^2 e^(2-x)", "x(2-x)e^(2-x)", "(x^2-4x+2)e^(2-x)", [-.8, 6.5], [-1, 6], [-4, 5], [-6, 9]], ["{ln x//x}", "ln(x)/x", "(1-ln(x))/x^2", "(2ln(x)-3)/x^3", [.35, 8], [-2, .8], [-.6, 3], [-6, 1.5]], ["x e^(−x²/2)", "x e^(-x^2/2)", "(1-x^2)e^(-x^2/2)", "x(x^2-3)e^(-x^2/2)", [-3.5, 3.5], [-.9, .9], [-.8, 1.3], [-1.6, 1.6]]].map((l) => [l[0], ...l.slice(1, 4).map(fnx), ...l.slice(4)]); let k = 0, u = .3;
  r.innerHTML = `${puces("fm", F.map((f) => f[0]))}<div id="fs"></div><label>Position<input type="range" id="fx" min="0" max="1000" value="300"></label><p class="out" aria-live="polite"></p>`;
  const d = () => { const f = F[k], [a, b] = f[4], x = a + (b - a) * u, y = f[1](x), p = f[2](x), c = f[3](x);
   r.querySelector("#fs").innerHTML = [["f, l’altitude", 1, "var(--c)", 5], ["f′, la pente", 2, "var(--bal)", 6], ["f″, la courbure", 3, "var(--vio)", 7]].map(([n, i, col, v]) => `<b class="lb">${n}</b>` + courbe([[f[i], col], ...(i === 1 ? [[(t) => (Math.abs(t - x) < (b - a) * .16 ? y + p * (t - x) : NaN), "var(--ink)", 4]] : [])], [a, b, ...f[v]], (X, Y) => `<line x1="${X(x)}" x2="${X(x)}" y1="0" y2="300" class="ax" stroke-dasharray="6 8"/>` + pnt(X(x), Y(f[i](x)), col), i === 1 ? 300 : 170).svg).join("");
   r.querySelector(".out").textContent = `f′ ${Math.abs(p) < .03 ? "≈ 0 : terrain plat" : p > 0 ? "> 0 : ça monte" : "< 0 : ça descend"}. f″ ${Math.abs(c) < .05 ? "≈ 0 : la courbure change peut-être" : c > 0 ? "> 0 : bol ⌣" : "< 0 : chapeau ⌢"}.`; };
  r.querySelector("#fx").oninput = (e) => { u = e.target.value / 1000; d(); }; surPuces(r, "fm", (i) => { k = i; d(); }); d();
 } };

LABS.taylor = { nom: "La parabole qui colle", theme: "courbure", txt: "Change le degré et déplace x₀. Regarde sur quelle distance l’imitation tient.",
 monter(r) {
  const F = [["ln x", "ln(x)", "1/x", "-1/x^2", [.05, 5, -3, 2.5]], ["x²e^(2−x)", "x^2 e^(2-x)", "x(2-x)e^(2-x)", "(x^2-4x+2)e^(2-x)", [-.8, 6, -1.5, 6]], ["e^(x)", "e^x", "e^x", "e^x", [-3, 2.5, -1.5, 9]]].map((l) => [l[0], ...l.slice(1, 4).map(fnx), l[4]]); let k = 1, n = 2, u = .41;
  r.innerHTML = `${puces("tm", F.map((f) => f[0]), 1)}${puces("tn", ["Degré 0 : hauteur", "Degré 1 : + pente", "Degré 2 : + courbure"], 2)}<div id="ts"></div><label>x₀<input type="range" id="tx" min="0" max="100" value="41"></label><p class="out" aria-live="polite"></p>`;
  const d = () => { const f = F[k], v = f[4], x0 = v[0] + (v[1] - v[0]) * (.08 + .84 * u), a = f[1](x0), b = n > 0 ? f[2](x0) : 0, c = n > 1 ? f[3](x0) / 2 : 0, P = (x) => a + b * (x - x0) + c * (x - x0) ** 2, h = .5;
   r.querySelector("#ts").innerHTML = courbe([[f[1], "var(--c)", 6], [P, "var(--bal)", 5, "14 9"]], v, (X, Y) => pnt(X(x0), Y(a), "var(--lam)", "x₀")).svg; r.querySelector(".out").textContent = `x₀ = ${deci(x0)}. À une distance de 0,5, l’erreur vaut ${deci(Math.abs(P(x0 + h) - f[1](x0 + h)), 3)}.`; };
  r.querySelector("#tx").oninput = (e) => { u = e.target.value / 100; d(); }; surPuces(r, "tm", (i) => { k = i; d(); }); surPuces(r, "tn", (i) => { n = i; d(); }); d();
 } };

LABS.course = { nom: "La course vers l’infini", theme: "limites", txt: "Fais avancer x. Au début, la puissance mène. Et après ?",
 monter(r) {
  r.innerHTML = `<div id="cb"></div><label>x = <b id="cv"></b><input type="range" id="cx" min="2" max="100" value="5"></label><label>Puissance : x<sup>n</sup> avec n = <b id="cw"></b><input type="range" id="cn" min="1" max="10" value="4"></label><p class="out" aria-live="polite"></p>`; const q = (s) => r.querySelector(s);
  const g = (l) => { const e = Math.floor(l); return l < 5 ? deci(10 ** l, l < 1.5 ? 1 : 0) : `${deci(10 ** (l - e), 1)} · 10^(${e})`; };
  const d = () => { const x = +q("#cx").value, n = +q("#cn").value, L = [["ln x", Math.log10(Math.log(x)), "var(--vio)"], [n === 1 ? "x" : `x^(${n})`, n * Math.log10(x), "var(--c)"], ["e^(x)", x / Math.LN10, "var(--bal)"]], m = Math.max(...L.map((l) => l[1]), 1); q("#cv").textContent = x; q("#cw").textContent = n;
   q("#cb").innerHTML = L.map(([t, l, c]) => `<div class="cou"><b>${mth(t)}</b><i style="background:${c};width:${Math.max(2, 100 * Math.max(0, l) / m)}%"></i><span>${mth(g(l))}</span></div>`).join(""); const e = L[1][1] - L[2][1]; q(".out").innerHTML = mth(e > 0 ? `x^(${n}) mène encore. Pousse x plus loin.` : `L’exponentielle est devant : {x^(${n})//e^(x)} ≈ ${g(e).startsWith("0,0") || e < -2 ? `10^(${Math.floor(e)})` : g(e)}, qui file vers 0.`); };
  q("#cx").oninput = q("#cn").oninput = d; d();
 } };

LABS.aiguille = { nom: "L’aiguille e^(iθ)", theme: "complexes", txt: "Tourne l’aiguille. En rouge, le chemin de z = ∫[0;θ] e^(ix) dx : lui aussi fait un cercle.",
 monter(r) {
  r.innerHTML = `<div id="as"></div><label>θ = <b id="av"></b><input type="range" id="at" min="0" max="48" value="12"></label><p class="out" aria-live="polite"></p>`; const q = (s) => r.querySelector(s);
  const d = () => { const n = +q("#at").value, t = n * Math.PI / 24, f = fr(n, 24), S = 125, X = (x) => 320 + x * S, Y = (y) => 330 - y * S, z = [Math.sin(t), 1 - Math.cos(t)], N = { 0: "1", 12: "i", 24: "−1", 36: "−i", 48: "1" }[n]; q("#av").innerHTML = mth(f[0] ? f[1] === 1 ? `${f[0] === 1 ? "" : f[0]}π` : `{${f[0] === 1 ? "" : f[0]}π//${f[1]}}` : "0"); let p = "";
   for (let k = 0; k <= 60; k++) { const s = t * k / 60; p += `${k ? "L" : "M"}${X(Math.sin(s))} ${Y(1 - Math.cos(s))}`; }
   q("#as").innerHTML = `<svg class="plot" viewBox="0 0 640 500" role="img" aria-label="Plan complexe"><line x1="0" x2="640" y1="330" y2="330" class="ax"/><line y1="0" y2="500" x1="320" x2="320" class="ax"/><text x="560" y="320" class="tl">Re</text><text x="330" y="24" class="tl">Im</text><circle cx="320" cy="330" r="${S}" fill="none" stroke="var(--c)" stroke-width="3" opacity=".5"/><path d="${p}" fill="none" stroke="var(--bal)" stroke-width="7"/>${fleche(320, 330, X(Math.cos(t)), Y(Math.sin(t)), "var(--c)")}${pnt(X(z[0]), Y(z[1]), "var(--bal)", "z")}</svg>`;
   q(".out").innerHTML = mth(`e^(iθ) = ${N || `${deci(Math.cos(t))} ${Math.sin(t) < 0 ? "−" : "+"} ${deci(Math.abs(Math.sin(t)))}i`}\nz = sin θ + i(1 − cos θ) = ${deci(z[0])} + ${deci(z[1])}i, module ${deci(Math.hypot(...z))}`); };
  q("#at").oninput = d; d();
 } };

LABS.carte = { nom: "Lire la carte", theme: "niveaux", txt: "Touche la carte. La ligne épaisse est ta courbe de niveau, la flèche est le gradient. Trouve où la flèche disparaît.",
 monter(r) {
  const F = [["ln((x−1)² + (y+1)² + 1)", (x, y) => Math.log((x - 1) ** 2 + (y + 1) ** 2 + 1), (x, y) => { const D = (x - 1) ** 2 + (y + 1) ** 2 + 1; return [2 * (x - 1) / D, 2 * (y + 1) / D]; }, [.4, .8, 1.2, 1.6, 2, 2.4, 2.8, 3.2]], ["x² + 2y² + xy", (x, y) => x * x + 2 * y * y + x * y, (x, y) => [2 * x + y, 4 * y + x], [1, 3, 6, 10, 15, 21, 28, 36]], ["ln(x² − y²)", (x, y) => (x * x > y * y + 1e-9 ? Math.log(x * x - y * y) : NaN), (x, y) => [2 * x / (x * x - y * y), -2 * y / (x * x - y * y)], [-2, -1, 0, 1, 1.7, 2.3]]]; let k = 0, p = [-2, 1.5];
  r.innerHTML = `${puces("nm", F.map((f) => f[0]))}<div id="ns"></div><p class="out" aria-live="polite"></p>`; const S = 80, X = (x) => 320 + x * S, Y = (y) => 320 - y * S;
  const niv = (f, c) => { const N = 64, h = 8 / N; let d = ""; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const a = -4 + i * h, b = -4 + j * h, C = [[a, b], [a + h, b], [a + h, b + h], [a, b + h]], v = C.map((q) => f(...q) - c); if (v.some((q) => !isFinite(q))) continue; const P = []; for (let e = 0; e < 4; e++) { const g = (e + 1) % 4; if ((v[e] < 0) !== (v[g] < 0)) { const t = v[e] / (v[e] - v[g]); P.push([C[e][0] + t * (C[g][0] - C[e][0]), C[e][1] + t * (C[g][1] - C[e][1])]); } } for (let e = 0; e + 1 < P.length; e += 2) d += `M${X(P[e][0]).toFixed(1)} ${Y(P[e][1]).toFixed(1)}L${X(P[e + 1][0]).toFixed(1)} ${Y(P[e + 1][1]).toFixed(1)}`; } return d; };
  const d = () => { const [, f, g, L] = F[k], z = f(...p), G = isFinite(z) ? g(...p) : [0, 0], n = Math.hypot(...G), l = Math.min(150, 45 + n * 25), plat = n < .12;
   r.querySelector("#ns").innerHTML = `<svg class="plot tap" viewBox="0 0 640 640" role="img" aria-label="Carte des courbes de niveau">${k === 2 ? '<path d="M0 0H640L0 640H640Z" fill="var(--nob)"/>' : ""}<line x1="0" x2="640" y1="320" y2="320" class="ax"/><line y1="0" y2="640" x1="320" x2="320" class="ax"/>${L.map((c) => `<path d="${niv(f, c)}" stroke="var(--c)" stroke-width="2.5" opacity=".55" fill="none"/>`).join("")}${isFinite(z) && !plat ? `<path d="${niv(f, z)}" stroke="var(--c)" stroke-width="7" fill="none"/>${fleche(X(p[0]), Y(p[1]), X(p[0]) + G[0] / n * l, Y(p[1]) - G[1] / n * l, "var(--bal)")}` : ""}${pnt(X(p[0]), Y(p[1]), "var(--lam)")}</svg>`;
   r.querySelector(".out").innerHTML = mth(!isFinite(z) ? "Hors du domaine : ici, x² − y² ≤ 0 et le ln n’existe pas." : `(${deci(p[0], 1)} ; ${deci(p[1], 1)}) : f = ${deci(z)}\n∇f = (${deci(G[0])} ; ${deci(G[1])}). ` + (plat ? "Plat ! C’est le candidat extremum." : "La flèche coupe la courbe à angle droit.")); r.querySelector("svg").onclick = (e) => { const b = e.currentTarget.getBoundingClientRect(); p = [Math.round(((e.clientX - b.left) / b.width * 8 - 4) * 10) / 10, Math.round((4 - (e.clientY - b.top) / b.height * 8) * 10) / 10]; d(); }; };
  surPuces(r, "nm", (i) => { k = i; p = i === 2 ? [3, 1] : [-2, 1.5]; d(); }); d();
 } };
