// Outils de maths : écriture des formules, lecture des réponses tapées, hasard reproductible, fractions.
// ---------- écriture : {a//b} fraction, x^(…) exposant, x_(…) indice, √(…), ∫[a;b], ⟦1 2 | 3 ; 4 5 | 6⟧ matrice, ⟪ligne ;; ligne⟫ système, **gras** ----------
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function mth(s) {
 s = String(s); let i = 0, h = "", gras = false;
 const bloc = (o, f) => { let n = 0; const d = i + 1; for (; i < s.length; i++) { if (s[i] === o) n++; else if (s[i] === f && --n === 0) return s.slice(d, i++); } return s.slice(d); };
 const coupe = (t, sep) => { const r = []; let n = 0, a = 0; for (let k = 0; k < t.length; k++) { if ("{(⟦".includes(t[k])) n++; else if ("})⟧".includes(t[k])) n--; else if (n === 0 && t.startsWith(sep, k)) { r.push(t.slice(a, k)); a = k + sep.length; k = a - 1; } } r.push(t.slice(a)); return r; };
 const arg = () => { if (s[i] === "(") return bloc("(", ")"); const m = /^[−-]?(\d+|[a-zA-Zπλµ∞])/.exec(s.slice(i)); if (!m) return ""; i += m[0].length; return m[0]; };
 while (i < s.length) {
  const c = s[i];
  if (c === "^" || c === "_") { i++; const t = c === "^" ? "sup" : "sub"; h += `<${t}>${mth(arg())}</${t}>`; }
  else if (c === "√") { i++; h += `<span class="rad">√<span>${mth(arg())}</span></span>`; }
  else if (c === "{") { const p = coupe(bloc("{", "}"), "//"); h += p.length > 1 ? `<span class="fr"><span>${mth(p[0])}</span><span>${mth(p[1])}</span></span>` : mth(p[0]); }
  else if (c === "∫" && s[i + 1] === "[") { i++; const p = bloc("[", "]").split(";"); h += `<span class="int">∫<span><i>${mth(p[1])}</i><i>${mth(p[0])}</i></span></span>`; }
  else if (c === "⟦") { h += `<span class="mat"><span class="tb">${bloc("⟦", "⟧").split(";").map((l) => { let b = false; return "<span>" + l.trim().split(/\s+/).map((x) => { if (x === "|") { b = true; return ""; } const r = `<i${b ? ' class="b"' : ""}>${mth(x)}</i>`; b = false; return r; }).join("") + "</span>"; }).join("")}</span></span>`; }
  else if (c === "⟪") { h += `<span class="syst">${bloc("⟪", "⟫").split(";;").map((l) => `<span>${mth(l.trim())}</span>`).join("")}</span>`; }
  else if (c === "*" && s[i + 1] === "*") { h += gras ? "</b>" : "<b>"; gras = !gras; i += 2; }
  else if (c === "\n") { h += "<br>"; i++; }
  else { h += esc(c); i++; }
 }
 return h.replace(/ ([?!:;%»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
}

// ---------- nombres complexes ----------
const cx = (re, im = 0) => ({ re, im });
const cOp = {
 "+": (a, b) => cx(a.re + b.re, a.im + b.im), "-": (a, b) => cx(a.re - b.re, a.im - b.im), "*": (a, b) => cx(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re),
 "/": (a, b) => { const d = b.re * b.re + b.im * b.im; return cx((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d); },
 "^": (a, b) => { if (b.im === 0 && Number.isInteger(b.re) && Math.abs(b.re) < 40) { let r = cx(1); for (let k = 0; k < Math.abs(b.re); k++) r = cOp["*"](r, a); return b.re < 0 ? cOp["/"](cx(1), r) : r; } if (a.re === 0 && a.im === 0) return cx(0); return cF.exp(cOp["*"](b, cF.ln(a))); }
};
const cF = {
 exp: (z) => { const m = Math.exp(z.re); return z.im === 0 ? cx(m) : cx(m * Math.cos(z.im), m * Math.sin(z.im)); }, ln: (z) => cx(Math.log(Math.hypot(z.re, z.im)), Math.atan2(z.im, z.re)),
 sqrt: (z) => z.im === 0 && z.re >= 0 ? cx(Math.sqrt(z.re)) : cF.exp(cOp["*"](cx(.5), cF.ln(z))), abs: (z) => cx(Math.hypot(z.re, z.im)),
 cosh: (z) => cOp["*"](cx(.5), cOp["+"](cF.exp(z), cF.exp(cx(-z.re, -z.im)))), sinh: (z) => cOp["*"](cx(.5), cOp["-"](cF.exp(z), cF.exp(cx(-z.re, -z.im)))),
 cos: (z) => cF.cosh(cx(-z.im, z.re)), sin: (z) => { const w = cF.sinh(cx(-z.im, z.re)); return cx(w.im, -w.re); }, tan: (z) => cOp["/"](cF.sin(z), cF.cos(z)), arctan: (z) => cx(Math.atan(z.re)), log: (z) => cOp["/"](cF.ln(z), cx(Math.LN10))
};
// ---------- lecture d'une formule tapée ----------
const NOMF = ["arctan", "atan", "cosh", "sinh", "sqrt", "exp", "cos", "sin", "tan", "abs", "ln", "log"];
function lire(src) {
 let s = String(src).replace(/[−–—]/g, "-").replace(/[·×]/g, "*").replace(/÷/g, "/").replace(/⁻¹/g, "^(-1)").replace(/²/g, "^2").replace(/³/g, "^3").replace(/⁴/g, "^4").replace(/⁵/g, "^5").replace(/π/g, " pi ").replace(/√/g, " sqrt ").replace(/lambda/gi, "λ").replace(/[μ]/g, "µ").replace(/(\d),(\d)/g, "$1.$2");
 const J = []; let i = 0, sp = false;
 while (i < s.length) {
  const r = s.slice(i); let m;
  if ((m = /^\s+/.exec(r))) { sp = true; i += m[0].length; continue; }
  if ((m = /^(\d+(\.\d+)?|\.\d+)/.exec(r))) J.push({ t: "n", v: +m[0], s: m[0], sp });
  else if ((m = /^pi/i.exec(r))) J.push({ t: "v", v: "pi", sp });
  else if ((m = [NOMF.find((f) => r.toLowerCase().startsWith(f))])[0]) J.push({ t: "f", v: m[0] === "atan" ? "arctan" : m[0], sp });
  else if ((m = /^[a-zA-Zλµ]/.exec(r))) J.push({ t: "v", v: m[0] === "E" ? "e" : m[0] === "X" ? "x" : m[0] === "Y" ? "y" : m[0] === "I" ? "i" : m[0], sp });
  else if ((m = /^[-+*/^()|]/.exec(r))) J.push({ t: m[0], sp });
  else throw Error("Je ne comprends pas « " + r[0] + " »");
  i += m[0].length; sp = false;
 }
 let p = 0, abs = 0; const vu = (t) => J[p] && J[p].t === t, prend = (t) => { if (!vu(t)) throw Error(t === ")" ? "Il manque une parenthèse" : "Formule incomplète"); return J[p++]; };
 const atomeDeb = () => J[p] && ("nvf(".includes(J[p].t) || (J[p].t === "|" && !abs));
 const somme = () => { let a = produit(); while (vu("+") || vu("-")) { const o = J[p++].t; a = [o, a, produit()]; } return a; };
 const produit = () => { if (vu("-")) { p++; return ["neg", produit()]; } let a = signe(); for (;;) { if (vu("*") || vu("/")) { const o = J[p++].t; a = [o, a, signe()]; } else if (atomeDeb()) { if (J[p].t === "n" && J[p - 1].t === "n") throw Error("Il manque un signe entre deux nombres"); a = ["*", a, puiss()]; } else return a; } };
 const signe = () => { if (vu("-")) { p++; return ["neg", signe()]; } if (vu("+")) { p++; return signe(); } return puiss(); };
 const expo = () => { if (vu("-")) { p++; return ["neg", expo()]; } return puiss(); };
 const puiss = () => { const a = atome(); if (vu("^")) { p++; return ["^", a, expo()]; } return a; };
 const atome = () => {
  if (!J[p]) throw Error("Formule incomplète"); const j = J[p];
  if (j.t === "n") { p++; return ["n", j.v, j.s]; } if (j.t === "v") { p++; return ["v", j.v]; }
  if (j.t === "(") { p++; const g = abs; abs = 0; const a = somme(); prend(")"); abs = g; return a; }
  if (j.t === "|") { p++; abs++; const a = somme(); prend("|"); abs--; return ["f", "abs", a]; }
  if (j.t === "f") { p++; let n = null, a; if (vu("^")) { p++; n = atome(); }
   if (vu("(")) { p++; const g = abs; abs = 0; a = somme(); prend(")"); abs = g; } else if (j.v === "sqrt") a = atome(); else { const neg = vu("-") && p++; a = puiss(); while (J[p] && !J[p].sp && "nv".includes(J[p].t)) a = ["*", a, puiss()]; if (neg) a = ["neg", a]; }
   a = ["f", j.v, a]; return n ? ["^", a, n] : a; }
  throw Error("Formule incomplète");
 };
 if (!J.length) throw Error("Réponse vide"); const a = somme(); if (p < J.length) throw Error(J[p].t === ")" ? "Une parenthèse de trop" : "Formule incomplète"); return a;
}
function val(a, V = {}) {
 switch (a[0]) { case "n": return cx(a[1]); case "v": if (a[1] === "pi") return cx(Math.PI); if (a[1] in V) return typeof V[a[1]] === "number" ? cx(V[a[1]]) : V[a[1]]; if (a[1] === "e") return cx(Math.E); if (a[1] === "i") return cx(0, 1); throw Error("Lettre inattendue : " + a[1]);
  case "neg": { const z = val(a[1], V); return cx(-z.re, -z.im); } case "f": return cF[a[1]](val(a[2], V));
  case "^": if (a[1][0] === "v" && a[1][1] === "e" && !("e" in V)) return cF.exp(val(a[2], V)); return cOp["^"](val(a[1], V), val(a[2], V));
  default: return cOp[a[0]](val(a[1], V), val(a[2], V)); }
}
// arbre -> écriture jolie
function ecr(a, n = 0) {
 const P = (s, k) => (k < n ? `(${s})` : s);
 switch (a[0]) { case "n": return a[2].replace(".", ","); case "v": return a[1] === "pi" ? "π" : a[1];
  case "neg": return P("−" + ecr(a[1], 2), 1); case "+": { if (a[1][1] === 0) return ecr(a[2], n); const d = ecr(a[2], 1); return P(ecr(a[1], 1) + (d[0] === "−" ? " − " + d.slice(1) : " + " + d), 1); } case "-": return P(ecr(a[1], 1) + " − " + ecr(a[2], 2), 1);
  case "*": { if (a[1][1] === 1) return ecr(a[2], n); const g = ecr(a[1], 2), d = ecr(a[2], a[2][0] === "neg" ? 3 : 2); return P(g + (/^[\d{]/.test(d) || (/[a-zπλµ]$/.test(g) && /^(ln|cos|sin|cosh|sinh|e\^)/.test(d) && a[1][0] !== "v") ? "·" : /[a-zπλµ)}]$/.test(g) && /^(ln|cos|sin)/.test(d) ? " " : "") + d, 2); }
  case "/": return `{${ecr(a[1])}//${ecr(a[2])}}`; case "^": return a[1][0] === "f" && a[1][1] !== "sqrt" ? `(${ecr(a[1])})^(${ecr(a[2])})` : `${"nv".includes(a[1][0]) ? ecr(a[1]) : "(" + ecr(a[1]) + ")"}^(${ecr(a[2])})`;
  case "f": return a[1] === "sqrt" ? `√(${ecr(a[2])})` : a[1] === "abs" ? `|${ecr(a[2])}|` : a[1] === "exp" ? `e^(${ecr(a[2])})` : `${a[1]}(${ecr(a[2])})`; }
}
const joli = (r) => ecr(lire(r));
// ---------- comparer ----------
const PTS = [{ x: .83, y: 1.71, z: .57, a: 2.37, b: 1.13, λ: .71, µ: 1.93 }, { x: 1.37, y: .46, z: 2.21, a: .59, b: 2.87, λ: 2.33, µ: .37 }, { x: 2.61, y: 2.94, z: 1.43, a: 3.83, b: .67, λ: 1.27, µ: 2.71 }];
const pres = (p, q, t = 1e-7) => Math.hypot(p.re - q.re, p.im - q.im) <= t * Math.max(1, Math.hypot(q.re, q.im));
function verifie(ch, saisie) {
 if (ch.ch) return { ok: +saisie === ch.r }; 
 const inf = (t) => { t = t.replace(/\s/g, "").replace(/[−–]/g, "-").replace(/infini|inf|oo/i, "∞"); return /^[+]?∞$/.test(t) ? 1 : t === "-∞" ? -1 : 0; };
 const v = Array.isArray(saisie) ? saisie : [saisie];
 if (v.some((t) => !String(t).trim())) return { ok: false, vide: true, msg: "Remplis toutes les cases." };
 if (inf(v[0]) || (typeof ch.r === "string" && inf(ch.r))) return { ok: inf(v[0]) === inf(String(ch.r)) };
 let A; try { A = v.map(lire); A.forEach((a) => PTS.forEach((P) => val(a, { ...P, C: 0, k: 0 }))); } catch (e) { return { ok: false, lu: true, msg: e.message + "." }; }
 if (ch.test) { const n = A.map((a) => val(a, {})); return n.some((z) => z.im || !isFinite(z.re)) ? { ok: false } : { ok: ch.test(n.map((z) => z.re)) }; }
 const R = (ch.v || [ch.r]).map((r) => lire(String(r)));
 if (ch.prim) { const d = PTS.map((P) => cOp["-"](val(A[0], { ...P, C: 0, k: 0 }), val(R[0], P))); const ok = d.every((z) => isFinite(z.re) && pres(z, d[0], 1e-6)); return { ok, msg: ok && !/[Ck]/.test(v[0]) ? "Juste, mais n’oublie pas le + C : à l’examen, il compte." : "" }; }
 const seul = !/[a-z]/i.test(JSON.stringify(R[0]).replace(/"(n|v|neg|f|pi|e|i|sqrt|ln|exp|cos|sin)"/g, ""));
 const cmp = (o, t) => A.every((a, k) => PTS.every((P) => { const q = val(R[k], P); return !isFinite(q.re) || pres(val(a, P), q, t); }));
 try { if (cmp(0, 1e-7)) return { ok: true }; if (ch.ens && A.length === 2) { A = [A[1], A[0]]; if (cmp(0, 1e-7)) return { ok: true }; A = [A[1], A[0]]; }
  if (seul && /[.,]\d\d/.test(v.join("")) && cmp(0, .01)) return { ok: false, msg: "C’est la bonne valeur approchée. Donne la valeur exacte (√, e, π, fraction)." }; } catch (e) { return { ok: false, msg: e.message + "." }; }
 return { ok: false, msg: ch.msg || "" };
}
// ---------- hasard reproductible ----------
function hasard(g) {
 let s = g >>> 0; const u = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
 const i = (a, b) => a + Math.floor(u() * (b - a + 1)), z = (a, b) => { let n; do n = i(a, b); while (!n); return n; };
 return { u, i, z, p: (l) => l[i(0, l.length - 1)] };
}
// ---------- fractions et matrices ----------
const pgcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const fr = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = pgcd(n, d); return [n / g || 0, d / g]; };
const fx = { a: (p, q) => fr(p[0] * q[1] + q[0] * p[1], p[1] * q[1]), m: (p, q) => fr(p[0] * q[0], p[1] * q[1]), d: (p, q) => fr(p[0] * q[1], p[1] * q[0]) };
const nb = (n) => String(n).replace("-", "−");
const fs = (p) => (Array.isArray(p) ? (p[1] === 1 ? nb(p[0]) : (p[0] < 0 ? "−" : "") + `{${Math.abs(p[0])}//${p[1]}}`) : typeof p === "number" ? nb(p) : p);
const fa = (n, d = 1) => { const f = fr(n, d); return f[1] === 1 ? String(f[0]) : `${f[0]}/${f[1]}`; }; // pour la lecture
const mat = (M, aug) => "⟦" + M.map((l) => l.map((x, j) => (aug && j === l.length - 1 ? "| " : "") + String(fs(x)).replace(/\s/g, "")).join(" ")).join(" ; ") + "⟧";
const mv = (A, X) => A.map((l) => l.reduce((s, a, j) => s + a * X[j], 0));
const mm = (A, B) => A.map((l) => B[0].map((_, j) => l.reduce((s, a, k) => s + a * B[k][j], 0)));
const det3 = (M) => M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
const inv3 = (M) => { const d = det3(M), c = (i, j) => { const l = [0, 1, 2].filter((x) => x !== i), k = [0, 1, 2].filter((x) => x !== j); return ((i + j) % 2 ? -1 : 1) * (M[l[0]][k[0]] * M[l[1]][k[1]] - M[l[0]][k[1]] * M[l[1]][k[0]]); }; return [0, 1, 2].map((i) => [0, 1, 2].map((j) => c(j, i) / d || 0)); };
function rref(M) { const A = M.map((l) => l.map((x) => (Array.isArray(x) ? x : fr(x)))); let r = 0; const piv = []; for (let c = 0; c < A[0].length && r < A.length; c++) { const k = A.findIndex((l, i) => i >= r && l[c][0]); if (k < 0) continue; [A[r], A[k]] = [A[k], A[r]]; const p = A[r][c]; A[r] = A[r].map((x) => fx.d(x, p)); A.forEach((l, i) => { if (i !== r && l[c][0]) { const f = l[c]; A[i] = l.map((x, j) => fx.a(x, fx.m([-f[0], f[1]], A[r][j]))); } }); piv.push(c); r++; } return { R: A, rg: r, piv }; }
const moinsL = (A, L) => A.map((l, i) => l.map((x, j) => x - (i === j ? L : 0)));
// combinaison lisible : lin([[2,"x"],[-1,"y"],[3,""]]) -> 2x − y + 3
const lin = (T) => { let s = ""; T.forEach(([c, v]) => { const f = Array.isArray(c) ? c : [c, 1]; if (!f[0]) return; const a = [Math.abs(f[0]), f[1]], t = a[0] === 1 && a[1] === 1 && v ? v : fs(a) + v; s += s ? (f[0] < 0 ? " − " : " + ") + t : (f[0] < 0 ? "−" : "") + t; }); return s || "0"; };
const linA = (T) => T.filter(([c]) => (Array.isArray(c) ? c[0] : c)).map(([c, v]) => (Array.isArray(c) ? (c[1] > 1 ? `(${c[0]}/${c[1]})` : `(${c[0]})`) : `(${c})`) + (v ? "*" + v : "")).join("+") || "0";
const signes = (n) => (n < 0 ? "−" : "+");
if (typeof module !== "undefined") module.exports = { mth, lire, val, ecr, joli, verifie, hasard, fr, fs, fa, mat, mv, mm, det3, inv3, rref, moinsL, lin, linA, nb, PTS, signes };
