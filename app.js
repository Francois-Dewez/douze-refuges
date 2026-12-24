{
// Données personnelles (date d'examen, planning, erreurs) : jamais dans ce fichier. Elles arrivent par le code du carnet.
let EXAM = null, PLAN = {}, MOI = new Set();
const PARTIES = { calcul: ["Bases", "#4b6470"], pivot: ["Algèbre, question 1", "#1f62a6"], parametre: ["Algèbre, question 1", "#1f62a6"], propres: ["Algèbre, question 2", "#3d55b8"], diago: ["Algèbre, question 2", "#3d55b8"], limites: ["Analyse, question 1", "#8a6200"], extrema: ["Analyse, question 1", "#8a6200"], courbure: ["Analyse, question 1", "#8a6200"], complexes: ["Analyse, question 2", "#7b47a8"], integrales: ["Analyse, question 2", "#7b47a8"], partielles: ["Analyse, question 3", "#a04a1f"], niveaux: ["Analyse, question 3", "#a04a1f"] };

// ---------- outils ----------
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const mel = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const jour = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const num = (s) => { const [a, m, j] = s.split("-").map(Number); return Math.round(Date.UTC(a, m - 1, j) / 864e5); };
const auj = () => num(jour()), pl = (n, t) => `${n} ${t}${n > 1 ? "s" : ""}`;
const hsh = (s) => { let x = 5381; for (const c of s) x = (x * 33 ^ c.codePointAt(0)) >>> 0; return x.toString(36); };
DATA.forEach((t, i) => { t.ch = i + 1; [t.part, t.c] = PARTIES[t.id]; t.q.forEach((q) => { q.k = t.id + "-" + hsh(q.t + q.q); }); t.q.push(...EXOS[t.id].map((x) => ({ t: "exo", q: x.nom, x, k: `${t.id}-x-${x.id}` }))); t.q.forEach((q) => { q.th = t; }); });
const TH = Object.fromEntries(DATA.map((t) => [t.id, t])), TOUT = DATA.flatMap((t) => t.q), CLE = Object.fromEntries(TOUT.map((q) => [q.k, q]));

// ---------- sauvegarde ----------
const NOM = "douze-refuges-1", neuf = () => ({ v: 1, jeu: "maths", b: {}, enq: {}, vu: ["calcul"], j: {}, ex: [], rec: 0, enc: null });
let S = neuf();
const bon = (x) => x && x.v === 1 && x.jeu === "maths" && x.b && typeof x.b === "object" && Array.isArray(x.vu) && Array.isArray(x.ex || []) ? { ...neuf(), ...x, vu: x.vu.filter((i) => TH[i]) } : null;
try { S = bon(JSON.parse(localStorage.getItem(NOM))) || S; } catch (e) { /* pas de mémoire : on joue quand même */ }
const perso = () => { const p = S.perso && typeof S.perso === "object" ? S.perso : {}; EXAM = /^\d{4}-\d\d-\d\d$/.test(p.exam) ? p.exam : null; PLAN = p.plan && typeof p.plan === "object" ? p.plan : {}; MOI = new Set(Array.isArray(p.moi) ? p.moi : []); };
perso();
const sauve = () => { try { localStorage.setItem(NOM, JSON.stringify(S)); } catch (e) { /* idem */ } };
// Boîtes de Leitner : plus on réussit, plus on attend, mais tout revient avant l'examen.
const ATT = [0, 1, 2, 4, 7, 12];
function note(q, ok) {
 const b = S.b[q.k] || { n: 0, e: 0, d: 0 }, reste = EXAM ? num(EXAM) - 1 - auj() : 99;
 b.n = ok ? Math.min(5, b.n + 1) : 0; if (!ok) b.e++;
 b.d = ok ? auj() + (reste > 0 ? Math.min(ATT[b.n], Math.max(1, reste)) : 1) : auj();
 S.b[q.k] = b; S.j[jour()] = (S.j[jour()] || 0) + 1; sauve();
}
const maitre = (t) => t.q.filter((q) => (S.b[q.k] || {}).n >= 1).length / t.q.length;
const crans = (t) => { const m = maitre(t); return (m >= .3) + (m >= .6) + (m >= .85 && !!S.enq[t.id]); };
const faibles = () => TOUT.filter((q) => { const b = S.b[q.k]; return b && b.e && b.n < 2; }).sort((a, b) => S.b[b.k].e - S.b[a.k].e);
const du = (q) => { const b = S.b[q.k]; return !b ? 1 : b.d <= auj() ? 2 + b.e : 0; };
const serie = () => { let n = 0; const d = new Date(); if (!S.j[jour(d)]) d.setDate(d.getDate() - 1); while (S.j[jour(d)]) { n++; d.setDate(d.getDate() - 1); } return n; };
const choisir = (l, n) => mel(l).map((q) => [du(q) + Math.random() * 1.5 + (MOI.has(q.k) && !S.b[q.k] ? 1 : 0), q]).sort((a, b) => b[0] - a[0]).slice(0, n).map((x) => x[1]);
const vus = () => TOUT.filter((q) => S.vu.includes(q.th.id)), dus = () => vus().filter((q) => S.b[q.k] && S.b[q.k].d <= auj());

// ---------- affichage ----------
const app = $("#app"); let stop = null;
const IC = { accueil: '<path d="M2 20 9 7l4 7 3-5 6 11zM9 7V2l4 1.5L9 5"/>', defi: '<circle cx="12" cy="14" r="7.5"/><path d="M12 14V9.5M9 2h6M12 2v4"/>', labo: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>', examen: '<path d="M6 3h9l4 4v14H6zM9 12h7M9 16h7M9 8h3"/>', carnet: '<path d="M5 4h13v16H5zM9 4v16M12 9h3M12 13h3"/>' };
const NAV = [["accueil", "Sentier"], ["defi", "Défi"], ["labo", "Labos"], ["examen", "Examen"], ["carnet", "Carnet"]];
function aff(h, on, c) { if (stop) { stop(); stop = null; } app.innerHTML = h; app.style.setProperty("--th", c || "#1f5a50"); $("#nav").innerHTML = NAV.map(([i, n]) => `<a href="#${i}" ${on === i ? 'aria-current="page"' : ""}><svg viewBox="0 0 24 24" aria-hidden="true">${IC[i]}</svg>${n}</a>`).join(""); scrollTo(0, 0); }
const tete = (t, p, r = "") => `<div class="top"><div class="w">${r}<h1>${t}</h1>${p ? `<p>${p}</p>` : ""}</div></div>`;

// La montagne : un sentier qui serpente, un refuge par chapitre.
const POS = DATA.map((_, i) => { const l = Math.floor(i / 3), c = i % 3; return [[74, 195, 316][l % 2 ? 2 - c : c], [578, 458, 338, 218][l] + (c === 1 ? 8 : 0)]; });
const MONT = (() => {
 const R = hasard(7), ph = [R.u() * 6, R.u() * 6, R.u() * 6]; let niv = ""; for (let k = 1; k <= 15; k++) { let d = ""; for (let i = 0; i <= 72; i++) { const a = i * Math.PI / 36, r = (k * 32) * (1 + .1 * Math.sin(3 * a + ph[0] + k * .12) + .06 * Math.sin(5 * a + ph[1] - k * .2) + .04 * Math.sin(2 * a + ph[2])); d += `${i ? "L" : "M"}${(195 + r * .8 * Math.cos(a)).toFixed(1)} ${(88 + r * 1.05 * Math.sin(a)).toFixed(1)}`; } niv += `<path d="${d}Z"/>`; }
 const P = [[-10, 636], ...POS.map((p) => [p[0], p[1] - 4]), [130, 135], [195, 72]]; let d = `M${P[0]}`; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; d += Math.abs(a[0] - b[0]) < 5 ? `C${a[0] + (a[0] > 195 ? 58 : -58)} ${a[1] - 10} ${b[0] + (a[0] > 195 ? 58 : -58)} ${b[1] + 10} ${b[0]} ${b[1]}` : `Q${m[0]} ${m[1] + 14} ${b[0]} ${b[1]}`; }
 return `<svg class="mont" viewBox="0 0 390 660" aria-hidden="true"><path class="m3" d="M0 250 52 176l34 40 40-78 30 30 60 10 60-40 46 60 68 40v422H0z"/><clipPath id="mc"><path d="M0 330 40 270l28-52 34-34 34-58 32-24L195 44l20 38 26 26 26 54 40 30 32 54 51 70v346H0z"/></clipPath><path class="m1" d="M0 330 40 270l28-52 34-34 34-58 32-24L195 44l20 38 26 26 26 54 40 30 32 54 51 70v346H0z"/><g clip-path="url(#mc)"><path class="m2" d="M195 44 230 150l-22 90 46 120-30 130 60 170h140V60z"/><g class="nv">${niv}</g><path class="ng" d="M195 40 262 160l-24-14-14 26-22-22-16 30-18-28-20 16-22-14z"/></g><path class="st" d="${d}"/><path class="dr" d="M195 48V14l26 9-26 9"/></svg>`;
})();
const hutte = (t) => { const n = crans(t), i = t.ch - 1; return `<button class="ref n${n} ${S.vu.includes(t.id) ? "" : "neuf"}" style="left:${POS[i][0] / 3.9}%;top:${POS[i][1] / 6.6}%;--c:${t.c}" data-go="refuge-${t.id}" aria-label="Refuge ${t.ch}, ${t.nom}, ${n} balise${n > 1 ? "s" : ""} sur 3"><svg viewBox="0 0 60 52" aria-hidden="true"><path class="mu" d="M9 24h42v26H9z"/><path class="to" d="M30 3 3 26h54z"/><rect class="fe" x="19" y="24" width="22" height="20" rx="3"/><text x="30" y="40" text-anchor="middle">${t.ch}</text></svg><span>${t.nom}</span><em>${[1, 2, 3].map((x) => `<u class="${x <= n ? "on" : ""}"></u>`).join("")}</em></button>`; };
const FAIRE = { examen: "Examen blanc", defi: "Défi rapide", carnet: "Ouvrir le carnet", revision: "Réviser 10 questions" };
function accueil() {
 const j = EXAM ? num(EXAM) - auj() : null, p = PLAN[jour()], fi = faibles().length, ouv = DATA.filter((t) => crans(t) === 3).length, nd = dus().length, av = Object.keys(PLAN).sort().find((d) => d > jour());
 const suiv = DATA.find((t) => !S.enq[t.id]) || DATA.find((t) => crans(t) < 3), aFaire = DATA.filter((t) => crans(t) < 1).length, dit = (d) => new Date(d + "T12:00").toLocaleDateString("fr-BE", { weekday: "long", day: "numeric", month: "long" });
 let ti, tx, li;
 if (p) { ti = esc(p[0]); tx = esc(p[1]); li = (p[2] || []).filter((i) => TH[i]).map((i) => `<a class="btn pri" href="#refuge-${i}">${TH[i].nom}</a>`).join("") + (FAIRE[p[3]] ? `<a class="btn ${p[2] && p[2].length ? "" : "pri"}" href="#${p[3]}">${FAIRE[p[3]]}</a>` : ""); }
 else if (nd >= 8) { ti = `${nd} questions à revoir`; tx = "Elles reviennent aujourd’hui pour ne pas être oubliées. Compte environ 8 minutes."; li = `<a class="btn pri" href="#revision">Réviser 10 questions</a>`; }
 else if (suiv) { ti = `Refuge ${suiv.ch} : ${suiv.nom}`; tx = S.enq[suiv.id] ? "Entraîne-toi pour allumer la balise suivante." : "Lis la fiche, puis fais l’enquête. Compte environ 10 minutes."; li = `<a class="btn pri" href="#refuge-${suiv.id}">Y aller</a>`; }
 else { ti = "Garder la main"; tx = "Toutes les balises sont allumées. Un examen blanc sur papier est le meilleur exercice."; li = `<a class="btn pri" href="#examen">Examen blanc</a>`; }
 if (!p && av && j > 0) tx += ` Prochaine séance prévue : ${dit(av)}.`;
 aff(`<div class="ciel"><div class="w"><h1>Douze refuges</h1><p class="cpt">${j === null ? "" : j > 1 ? `<b>${j}</b> jours avant l’examen. ` : j === 1 ? "<b>Examen demain.</b> " : j === 0 ? "<b>L’examen, c’est aujourd’hui.</b> " : "Examen passé. "}${ouv ? `${pl(ouv, "refuge")} sur 12 au complet.` : aFaire === 12 ? "Douze refuges à éclairer." : `${12 - aFaire} sur 12 commencés.`}</p><div class="jour"><h2>${ti}</h2><p>${tx}</p><div class="row">${li}</div></div></div><div class="scene">${MONT}${DATA.map(hutte).join("")}</div></div>
 <div class="w"><div class="stats"><div><b>${serie()}</b>jour${serie() > 1 ? "s" : ""} d’affilée</div><div><b>${S.j[jour()] || 0}</b>réponses aujourd’hui</div><div><b>${S.rec}</b>record en défi</div></div>
 ${S.enc ? `<a class="btn pri full" href="#examen">Reprendre l’examen blanc</a><p></p>` : ""}${fi ? `<a class="btn full" href="#carnet">${pl(fi, "point")} faible${fi > 1 ? "s" : ""} à retravailler</a>` : ""}
 <p class="mut mt">Trois balises par refuge : 30 % des questions réussies, puis 60 %, puis 85 % avec l’enquête résolue.${EXAM ? "" : ` <a href="#carnet">Ajoute la date de ton examen</a> pour que tout revienne à temps.`}</p></div>`, "accueil");
}
function refuge(t) {
 const n = Math.round(maitre(t) * 100), ex = t.q.filter((q) => q.t === "exo");
 aff(`${tete(t.nom, mth(t.idee), `<a href="#accueil">← Sentier</a><small>Refuge ${t.ch}, ${t.part.toLowerCase()}</small>`)}<div class="img"><div class="w"><h2>${t.image[0]}</h2><p>${mth(t.image[1])}</p></div></div>
 <div class="w"><div class="acts"><a class="btn pri" href="#enquete-${t.id}">${S.enq[t.id] ? "Rejouer l’enquête" : "Enquête"}</a><a class="btn pri" href="#entrainement-${t.id}">S’entraîner</a>${t.lab ? `<a class="btn" href="#labo-${t.lab}">Labo</a>` : ""}<a class="btn" href="#cartes-${t.id}">Cartes</a></div>
 <div class="bar" role="img" aria-label="${n} % réussi"><i style="width:${n}%"></i></div><p class="mut">${n} % des questions réussies${S.enq[t.id] ? ` · enquête : ${S.enq[t.id]} sur ${t.enq.et.length} du premier coup` : ""}</p>
 <h2>L’essentiel</h2><ul class="pts">${t.points.map((p) => `<li>${mth(p)}</li>`).join("")}</ul><div class="piege"><h3>Le piège</h3><p>${mth(t.piege)}</p></div>
 <h2>Exercices à volonté</h2><p class="mut">Les nombres changent à chaque fois. Prends une feuille.</p><div class="list">${ex.map((q) => `<a href="#exo-${t.id}-${q.x.id}"><b>${q.q}</b>${(S.b[q.k] || {}).n ? "Réussi. Recommence avec d’autres nombres." : (S.b[q.k] || {}).e ? "À retravailler" : "Pas encore fait"}</a>`).join("")}</div>
 <label class="tog"><input type="checkbox" id="vu" ${S.vu.includes(t.id) ? "checked" : ""}>J’ai vu ce chapitre (il entre dans les défis)</label></div>`, "accueil", t.c);
 $("#vu").onchange = (e) => { S.vu = S.vu.filter((i) => i !== t.id); if (e.target.checked) S.vu.push(t.id); sauve(); };
}

// ---------- une question, tous formats ----------
const BRAVO = ["Balise allumée !", "Exact !", "Bien vu !"];
function poser(z, q, fini) {
 const exp = (ok, t) => { note(q, ok); const d = document.createElement("div"); d.innerHTML = `<div class="exp ${ok ? "o" : "n"}" role="status"><b>${ok ? mel(BRAVO)[0] : "Pas cette fois"}</b><p>${mth(t)}</p></div><button class="pri full" data-s>Continuer</button>`; z.append(d); const b = $("[data-s]", d); b.onclick = () => fini(ok); b.focus({ preventScroll: true }); d.scrollIntoView({ block: "nearest" }); };
 z.innerHTML = `${MOI.has(q.k) ? '<span class="tag">Tu avais trébuché là-dessus</span>' : ""}<p class="q">${mth(q.q)}</p><div class="z"></div>`; const r = $(".z", z);
 if (q.t === "exo") return poserExo(r, q, fini);
 if (q.t === "qcm") {
  r.className = "z opts"; r.innerHTML = mel(q.o.map((x, i) => [x, i])).map(([x, i]) => `<button data-i="${i}"><span>${mth(x)}</span></button>`).join("");
  r.onclick = (e) => { const b = e.target.closest("button"); if (!b || b.disabled) return; $$("button", r).forEach((x) => { x.disabled = true; if (x.dataset.i === "0") x.classList.add("ok"); }); const ok = b.dataset.i === "0"; if (!ok) b.classList.add("no"); exp(ok, q.e); };
 } else if (q.t === "erreur") {
  r.className = "z opts copie"; r.innerHTML = q.l.map((x, i) => `<button data-i="${i}"><span>${mth(x)}</span></button>`).join("");
  r.onclick = (e) => { const b = e.target.closest("button"); if (!b || b.disabled) return; const ok = +b.dataset.i === q.r; $$("button", r).forEach((x, i) => { x.disabled = true; if (i === q.r) x.classList.add("ok"); }); if (!ok) b.classList.add("no"); exp(ok, q.e); };
 } else if (q.t === "signes") {
  const V = q.l.map((l) => [...l[1]].map(() => "")); let clos = false;
  const d = () => { r.innerHTML = `<p class="mut">Touche une case pour changer son signe.</p><div class="scroll"><table class="sg"><tr><th>x</th>${[...q.l[0][1]].map((_, i) => `<td class="bo">${i ? mth(q.x[i - 1]) : q.bord ? mth(q.bord) : "−∞"}</td><td></td>`).join("")}<td class="bo">+∞</td></tr>${q.l.map((l, a) => `<tr><th>${mth(l[0])}</th>${V[a].map((v, b) => `<td class="bo"></td><td><button data-a="${a}" data-b="${b}" ${clos ? "disabled" : ""} class="${clos ? (v === l[1][b] ? "good" : "bad") : ""}" aria-label="Signe ${v || "vide"}">${v === "-" ? "−" : v}</button></td>`).join("")}<td></td></tr>`).join("")}</table></div>${clos ? "" : `<button class="pri full" data-v ${V.flat().every(Boolean) ? "" : "disabled"}>Vérifier</button>`}`; };
  r.onclick = (e) => { const b = e.target.closest("button"); if (!b || clos || b.disabled) return; if ("v" in b.dataset) { clos = true; const ok = q.l.every((l, a) => l[1] === V[a].join("")); d(); return exp(ok, (ok ? "" : "Bon tableau : " + q.l.map((l) => `${l[0]} : ${[...l[1]].map((x) => (x === "-" ? "−" : x)).join(" ")}`).join(" | ") + ".\n") + q.e); } const { a, b: k } = b.dataset; V[a][k] = V[a][k] === "+" ? "-" : "+"; d(); }; d();
 } else if (q.t === "ordre") {
  const o = mel(q.o.map((_, i) => i)), p = []; let clos = false;
  const d = () => { r.innerHTML = `<div class="opts">${q.o.map((_, i) => `<button class="slot ${i < p.length ? "f" : ""}" data-r="${i}" ${i < p.length && !clos ? "" : "disabled"}><b>${i + 1}</b><span>${i < p.length ? mth(q.o[p[i]]) : "touche une étape"}</span></button>`).join("")}</div><p class="lb">${clos ? "" : p.length < o.length ? "Étapes à placer" : "Vérifie ton ordre"}</p><div class="opts">${o.filter((i) => !p.includes(i)).map((i) => `<button data-p="${i}"><span>${mth(q.o[i])}</span></button>`).join("")}${p.length === o.length && !clos ? '<button class="pri" data-v style="justify-content:center">Vérifier</button>' : ""}</div>`; };
  r.onclick = (e) => { const b = e.target.closest("button"); if (!b || clos || b.disabled) return; if (b.dataset.p) p.push(+b.dataset.p); else if (b.dataset.r) p.splice(+b.dataset.r, 1); else { clos = true; d(); const ok = p.every((x, i) => x === i); $$(".slot", r).forEach((s, i) => s.classList.add(p[i] === i ? "good" : "bad")); exp(ok, (ok ? "" : "Bon ordre : " + q.o.join(" → ") + ".\n") + q.e); return; } d(); }; d();
 } else if (q.t === "relie") {
  let a = null, f = 0, n = 0; const I = mel(q.p.map((x, i) => i)), D = mel(I);
  r.innerHTML = `<p class="mut">Touche une case à gauche, puis sa partenaire à droite.</p><div class="duo"><div>${I.map((i) => `<button data-g="${i}"><span>${mth(q.p[i][0])}</span></button>`).join("")}</div><div>${D.map((i) => `<button data-d="${i}"><span>${mth(q.p[i][1])}</span></button>`).join("")}</div></div>`;
  r.onclick = (e) => { const b = e.target.closest("button"); if (!b || b.disabled) return; if (b.dataset.g) { $$(".sel", r).forEach((x) => x.classList.remove("sel")); a = b; b.classList.add("sel"); return; } if (!a) return; if (q.p[+a.dataset.g][1] === q.p[+b.dataset.d][1]) { [a, b].forEach((x) => { x.className = "good"; x.disabled = true; }); n++; a = null; if (n === q.p.length) exp(f === 0, (f ? `${pl(f, "mauvais essai")}. ` : "") + q.e); } else { f++; b.classList.add("bad"); setTimeout(() => b.classList.remove("bad"), 600); } };
 } else if (q.t === "tri") {
  const l = mel(q.i); let i = 0; const f = [];
  const d = () => { r.innerHTML = `<div class="big">${mth(l[i][0])}</div><div class="row">${q.c.map((c, k) => `<button data-k="${k}" class="ch"><span>${mth(c)}</span></button>`).join("")}</div><p class="mut">${i + 1} sur ${l.length}</p>`; };
  r.onclick = (e) => { const b = e.target.closest("[data-k]"); if (!b || i >= l.length) return; f.push(+b.dataset.k === l[i][1]); i++; if (i < l.length) return d(); r.innerHTML = `<div class="opts">${l.map((x, k) => `<div class="slot f ${f[k] ? "good" : "bad"}"><span>${mth(x[0])} : ${mth(q.c[x[1]])}</span></div>`).join("")}</div>`; exp(f.every(Boolean), q.e); }; d();
 } else if (q.t === "carte") {
  r.innerHTML = `<button class="flip">Dis la réponse à voix haute, puis touche la carte</button>`;
  $(".flip", r).onclick = () => { r.innerHTML = `<div class="flip r"><span>${mth(q.r)}</span></div><div class="row"><button data-n>À revoir</button><button class="pri" data-o>Je savais</button></div>`; $("[data-n]", r).onclick = () => { note(q, false); fini(false); }; $("[data-o]", r).onclick = () => { note(q, true); fini(true); }; };
 } else {
  r.innerHTML = `<textarea id="rep" aria-label="Ta réponse" placeholder="Explique avec tes mots, comme à l’examen"></textarea><div class="row"><button class="pri" data-c>Comparer</button></div>`;
  $("[data-c]", r).onclick = () => corriger(r, q, $("#rep", r).value, (x) => { const ok = x >= .6; note(q, ok); fini(ok); });
 }
}
function corriger(r, q, txt, fini) {
 r.innerHTML = `<div class="exp"><b>Ta réponse</b><p>${txt.trim() ? esc(txt) : "Rien d’écrit : c’est noté, on la reverra."}</p></div><div class="exp o"><b>Une bonne réponse</b><p>${mth(q.m)}</p></div><h3 class="mt">Coche ce que tu avais dit</h3>${q.idees.map((k, i) => `<label class="k"><input type="checkbox" id="k${i}"><span>${mth(k)}</span></label>`).join("")}<div class="row"><button class="pri" data-f>Valider</button></div>`;
 $("[data-f]", r).onclick = () => fini($$("input:checked", r).length / q.idees.length);
}
// Exercice par étapes, réponse à taper. Voir une solution compte comme « à revoir » ; les indices sont gratuits.
const CLAV = ["e^", "ln", "√", "^", "/", "(", ")", "π", "i", "x", "λ", "µ", "∞", "−"];
function poserExo(r, q, fini) {
 const o = q.x.gen(hasard(Math.floor(Math.random() * 2 ** 31))); let n = 0, vue = false, err = 0;
 r.innerHTML = `<div class="enon">${mth(o.en)}</div><div class="fait"></div><div class="etape"></div>`;
 const E = $(".etape", r), W = $(".fait", r);
 const etape = () => {
  const s = o.et[n], choix = s.ch.map(() => null); err = 0; let act = null, der = [];
  const ent = s.ch.every((c) => c.ch || (c.v || [c.r]).every((x) => /^[-−]?\d+$/.test(x)));
  E.innerHTML = `${o.et.length > 1 ? `<p class="lb">Étape ${n + 1} sur ${o.et.length}</p>` : ""}${s.q ? `<p class="sq">${mth(s.q)}</p>` : ""}${s.ch.map((c, a) => c.ch ? `<p class="cl">${mth(c.l)}</p><div class="opts" data-c="${a}">${c.ch.map((x, i) => [x, i]).sort((u, v) => (c.ch.length === 2 && /u =/.test(c.l) || /u =/.test(c.l) ? hsh(u[0] + o.en) > hsh(v[0] + o.en) ? 1 : -1 : 0)).map(([x, i]) => `<button data-i="${i}" aria-pressed="false"><span>${mth(x)}</span></button>`).join("")}</div>` : `<label class="ch1"><span>${mth(c.l)}</span><span class="cases">${(c.v || [0]).map((_, b) => `<input data-c="${a}" data-b="${b}" type="text" inputmode="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" aria-label="${esc(c.l)}${c.v ? ", case " + (b + 1) : ""}">`).join("")}</span></label>`).join("")}<p class="lu" aria-live="polite"></p>${ent ? "" : `<div class="clav" aria-label="Symboles">${CLAV.map((k) => `<button type="button" data-t="${k}">${k === "e^" ? "eˣ" : k}</button>`).join("")}</div>`}<div class="msg" aria-live="polite"></div><button class="pri full" data-v>Vérifier</button><div class="row"><button data-h>Indice</button><button data-s>Voir la solution</button></div>`;
  const I = $$("input", E), msg = $(".msg", E), lu = $(".lu", E);
  const lis = () => { if (!act || ent || !act.value.trim() || /∞|inf/i.test(act.value)) return (lu.textContent = ""); try { lu.innerHTML = "Je lis : " + mth(joli(act.value)); } catch (e) { lu.textContent = "Je lis : …"; } };
  I.forEach((x, k) => { x.onfocus = () => { act = x; lis(); }; x.oninput = () => { x.classList.remove("bad", "good"); lis(); }; x.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); I[k + 1] ? I[k + 1].focus() : $("[data-v]", E).click(); } }; });
  $$(".clav button", E).forEach((b) => { b.onpointerdown = (e) => e.preventDefault(); b.onclick = () => { const x = act || I[0]; if (!x) return; const t = b.dataset.t, [g, d] = { "e^": ["e^(", ")"], ln: ["ln(", ")"], "√": ["√(", ")"], "^": ["^(", ")"] }[t] || [t, ""], a = x.selectionStart ?? x.value.length, z = x.selectionEnd ?? a; x.value = x.value.slice(0, a) + g + x.value.slice(a, z) + d + x.value.slice(z); x.focus(); const p = a + g.length + (z - a); x.setSelectionRange(p, p); act = x; x.classList.remove("bad"); lis(); }; });
  $$("[data-c].opts", E).forEach((g) => { g.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; choix[+g.dataset.c] = b.dataset.i; $$("button", g).forEach((x) => { x.setAttribute("aria-pressed", x === b); x.classList.remove("no"); }); }; });
  const suite = (aide) => { const m = $(".note", msg); W.innerHTML += `<div class="ok1 ${aide ? "vu1" : ""}">${s.q ? `<small>${mth(s.q.split("\n").pop())}</small>` : ""}<p>${mth(s.sol)}</p>${m ? m.outerHTML : ""}</div>`; n++; if (n < o.et.length) { etape(); E.scrollIntoView({ block: "start", behavior: "auto" }); scrollBy(0, -90); } else fin(); };
  $("[data-v]", E).onclick = () => {
   let ok = true, t = "", nt = ""; der = [];
   s.ch.forEach((c, a) => { const X = I.filter((x) => +x.dataset.c === a), v = c.ch ? choix[a] : c.v ? X.map((x) => x.value) : X[0].value; if (c.ch && v === null) { ok = false; t = t || "Choisis une réponse."; return; } let k = verifie(c, v); if (!k.ok && !k.vide && !k.lu && !c.ch) (c.err || []).forEach(([f, m]) => { if (verifie({ ...c, r: f }, v).ok) k.msg = m; }); X.forEach((x) => { x.classList.toggle("good", k.ok); x.classList.toggle("bad", !k.ok); }); if (c.ch) $$(`[data-c="${a}"] button`, E).forEach((b) => b.classList.toggle("no", !k.ok && b.dataset.i === v)); if (!k.ok) { ok = false; t = t || k.msg || ""; } else if (k.msg) nt = k.msg; if (c.test && k.ok) der.push(v.map((x) => val(lire(x), {}).re)); });
   if (ok && s.tous && !s.tous(der)) { ok = false; t = s.tmsg; }
   if (ok) { msg.innerHTML = nt ? `<p class="note">${mth(nt)}</p>` : ""; return suite(false); }
   err++; msg.innerHTML = `<div class="exp n"><b>Pas encore</b><p>${mth(t || (s.ch.length > 1 || s.ch[0].v ? "Les cases rouges sont à revoir." : "Recommence le calcul tranquillement."))}${err > 1 ? " L’indice peut t’aider." : ""}</p></div>`; msg.scrollIntoView({ block: "nearest" });
  };
  $("[data-h]", E).onclick = () => { msg.innerHTML = `<div class="exp"><b>Indice</b><p>${mth(s.ind)}</p></div>`; msg.scrollIntoView({ block: "nearest" }); };
  $("[data-s]", E).onclick = () => { vue = true; msg.innerHTML = ""; suite(true); };
 };
 const fin = () => { note(q, !vue); E.innerHTML = `<div class="exp ${vue ? "n" : "o"}" role="status"><b>${vue ? "À refaire bientôt" : mel(BRAVO)[0]}</b><p>${vue ? "Tu as regardé une solution. Refais-le sur papier : il reviendra avec d’autres nombres." : "Fait sans regarder la solution."}</p></div><button class="pri full" data-f>Continuer</button>`; const b = $("[data-f]", E); b.onclick = () => fini(!vue); b.focus({ preventScroll: true }); E.scrollIntoView({ block: "nearest" }); };
 etape();
}

// ---------- séries de questions ----------
const RECAP = (q) => mth(q.t === "exo" ? "Exercice à refaire avec d’autres nombres." : q.t === "carte" ? q.r : q.t === "expl" ? q.m : q.t === "qcm" ? q.o[0] + "\n" + q.e : q.t === "erreur" ? `Ligne fausse : ${q.l[q.r]}\n${q.e}` : q.t === "ordre" ? q.o.join(" → ") : q.t === "relie" ? q.p.map((x) => x.join(" : ")).join("\n") : q.t === "signes" ? q.e : q.i.map((x) => x[0] + " : " + q.c[x[1]]).join("\n"));
function serieQ(liste, titre, retour, on, c, sec) {
 let i = 0, pts = 0, suite = 0; const rate = [], fin = sec ? Date.now() + sec * 1000 : 0;
 aff(`<div class="w"><div class="meta"><span id="ti">${esc(titre)}</span><span id="ho"></span></div><div class="bar"><i id="ba" style="width:0"></i></div><div id="zq"></div></div>`, on, c);
 const bilan = () => {
  if (stop) { stop(); stop = null; } const rec = sec && pts > S.rec; if (rec) { S.rec = pts; sauve(); }
  aff(`<div class="w"><p class="score">${sec ? pts : `${i - rate.length}/${i}`}</p><h2 class="m0">${sec ? (rec ? "points. Nouveau record !" : "points") : !i ? "Rien à réviser pour l’instant" : rate.length ? "On consolide ce qui reste" : "Sans faute !"}</h2>${rate.length ? `<h3 class="mt">À revoir</h3><div class="list mt">${rate.map((q) => `<div><b>${mth(q.q)}</b>${RECAP(q)}</div>`).join("")}</div>` : ""}<div class="row">${rate.length ? '<button class="pri" id="enc">Refaire celles-là</button>' : ""}<a class="btn" href="#${retour}" id="ret">Terminer</a></div></div>`, on, c);
  if (rate.length) $("#enc").onclick = () => serieQ(mel(rate), "On reprend", retour, on, c);
  $("#ret").onclick = (e) => { if (location.hash === "#" + retour) { e.preventDefault(); route(); } };
 };
 const suiv = () => { if (i >= liste.length || (sec && Date.now() > fin)) return bilan(); const q = liste[i]; $("#ti").textContent = titre + (q.th && titre !== q.th.nom ? " · " + q.th.nom : ""); if (!sec) { $("#ho").textContent = `${i + 1} sur ${liste.length}`; $("#ba").style.width = 100 * i / liste.length + "%"; }
  poser($("#zq"), q, (ok) => { i++; if (ok) { suite++; pts += 10 + Math.min(suite - 1, 5) * 2; } else { suite = 0; rate.push(q); } scrollTo(0, 0); suiv(); }); };
 if (sec) { const h = setInterval(() => { const r = Math.max(0, Math.ceil((fin - Date.now()) / 1000)); $("#ho").textContent = `${Math.floor(r / 60)}:${String(r % 60).padStart(2, "0")} · ${pts} pts${suite > 1 ? ` · ×${suite}` : ""}`; $("#ba").style.width = 100 * r / sec + "%"; }, 250); stop = () => clearInterval(h); }
 suiv();
}
function exo(q) { // le même exercice, encore et encore
 aff(`<div class="w"><div class="meta"><span>${q.th.nom}</span><a href="#refuge-${q.th.id}">Quitter</a></div><div id="zq"></div></div>`, "accueil", q.th.c);
 const t = () => poser($("#zq"), q, () => { $("#zq").innerHTML = `<h2>${q.q}</h2><div class="row"><button class="pri" id="re">Encore un</button><a class="btn" href="#refuge-${q.th.id}">Retour au refuge</a></div>`; $("#re").onclick = t; scrollTo(0, 0); }); t();
}
function defi() {
 const ch = new Set(S.vu); let mn = 3;
 aff(`${tete("Défi rapide", "Des questions courtes jusqu’à la fin du temps. Chaque bonne réponse d’affilée rapporte plus.")}<div class="w"><h2>Combien de temps ?</h2><div class="chips" id="mn">${[2, 3, 5].map((n) => `<button data-n="${n}" aria-pressed="${n === 3}">${n} minutes</button>`).join("")}</div><h2>Quels refuges ?</h2><div class="chips" id="ch">${DATA.map((t) => `<button data-t="${t.id}" aria-pressed="${ch.has(t.id)}">${t.nom}</button>`).join("")}</div><button class="pri full" id="go">C’est parti</button><p class="mut mt">Les questions ratées reviennent plus souvent. Tu peux toujours finir la question en cours. Record : ${S.rec} points.</p></div>`, "defi");
 $("#mn").onclick = (e) => { const b = e.target.closest("button"); if (b) { mn = +b.dataset.n; $$("#mn button").forEach((x) => x.setAttribute("aria-pressed", x === b)); } };
 $("#ch").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; ch.has(b.dataset.t) ? ch.delete(b.dataset.t) : ch.add(b.dataset.t); b.setAttribute("aria-pressed", ch.has(b.dataset.t)); $("#go").disabled = !ch.size; }; $("#go").disabled = !ch.size;
 $("#go").onclick = () => serieQ(choisir(TOUT.filter((q) => ch.has(q.th.id) && q.t !== "expl" && (q.t !== "exo" || q.x.vite)), 80), "Défi", "defi", "defi", null, mn * 60);
}
function enquete(t) {
 const E = t.enq; let i = 0, un = 0;
 const vue = () => {
  const s = E.et[i]; let premier = true;
  aff(`<div class="case"><div class="w"><h1>${esc(E.titre)}</h1>${i ? "" : `<p><b>Ton rôle : ${esc(E.role.toLowerCase())}.</b> ${mth(E.intro)}</p>`}</div></div><div class="w"><div class="meta"><span>Étape ${i + 1} sur ${E.et.length}</span><a href="#refuge-${t.id}">Quitter</a></div>${i ? `<details class="rap"><summary>Revoir la situation</summary><p>${mth(E.intro)}</p></details>` : ""}<p class="sit">${mth(s.s)}</p><p class="q">${mth(s.q)}</p><div class="opts">${mel(s.o.map((x, k) => [x, k])).map(([x, k]) => `<button data-k="${k}"><span>${mth(x[0])}</span></button>`).join("")}</div><div id="co" aria-live="polite"></div></div>`, "accueil", t.c);
  $(".opts").onclick = (e) => { const b = e.target.closest("button"); if (!b || b.disabled) return; const o = s.o[+b.dataset.k]; b.classList.add(o[1] ? "ok" : "no"); b.disabled = true;
   if (o[1]) { un += premier; $$(".opts button").forEach((x) => (x.disabled = true)); }
   premier = false; $("#co").innerHTML = `<div class="exp ${o[1] ? "o" : "n"}"><b>${o[1] ? "Ça passe" : "Sans issue"}</b><p>${mth(o[2])}${o[1] ? "" : " Essaie autre chose."}</p></div>${o[1] ? `<button class="pri full" id="su">${i < E.et.length - 1 ? "Continuer" : "Conclure"}</button>` : ""}`; const n = $("#su"); if (n) { n.onclick = () => { i++; i < E.et.length ? vue() : fin(); }; n.focus({ preventScroll: true }); } $("#co").scrollIntoView({ block: "nearest" }); };
 };
 const fin = () => { if (!S.vu.includes(t.id)) S.vu.push(t.id); S.j[jour()] = (S.j[jour()] || 0) + 1; S.enq[t.id] = Math.max(S.enq[t.id] || 0, un, 1); sauve();
  aff(`<div class="case"><div class="w"><h1>Enquête résolue</h1><p>${mth(E.fin)}</p></div></div><div class="w"><p class="score">${un}/${E.et.length}</p><h2 class="m0">du premier coup</h2><div class="row"><a class="btn pri" href="#entrainement-${t.id}">S’entraîner</a><a class="btn" href="#refuge-${t.id}">Retour au refuge</a></div></div>`, "accueil", t.c); };
 vue();
}
function labo(n) {
 if (!LABS[n]) return aff(`${tete("Les labos", "Rien à réciter : tu touches, ça bouge, tu comprends.")}<div class="w list pt">${Object.entries(LABS).map(([k, l]) => `<a href="#labo-${k}"><b>${mth(l.nom)}</b>${TH[l.theme].nom}</a>`).join("")}</div>`, "labo");
 const l = LABS[n], t = TH[l.theme]; aff(`${tete(mth(l.nom), mth(l.txt), '<a href="#labo">← Labos</a>')}<div class="w"><div class="lab"></div><a class="btn full" href="#refuge-${t.id}">Voir le refuge : ${t.nom}</a></div>`, "labo", t.c); l.monter($(".lab"));
}

// ---------- examen blanc : sur papier, puis correction critère par critère ----------
const EXQ = { alg1: ["Algèbre 1 : système avec paramètre", ["pivot", "parametre", "parametre"]], alg2: ["Algèbre 2 : valeurs propres et diagonalisation", ["propres", "propres", "diago", "diago"]], ana1: ["Analyse 1 : étude de fonction", ["limites", "limites", "extrema", "courbure", "courbure", "courbure"]], ana2: ["Analyse 2 : complexes et intégrales", ["complexes", "integrales", "integrales"]], ana3: ["Analyse 3 : plusieurs variables", ["partielles", "partielles", "niveaux", "niveaux", "niveaux"]] };
function examen() {
 if (S.enc && Array.isArray(S.enc.l) && S.enc.l.every((x) => EXAMQ[x])) return copie();
 aff(`${tete("Examen blanc", "Des questions du même type que les anciens examens, avec d’autres nombres. Tu travailles sur papier, puis tu te corriges.")}<div class="w"><h2>Un examen complet</h2><div class="row"><button class="pri" data-l="alg1,alg2">Algèbre, 2 questions</button><button class="pri" data-l="ana1,ana2,ana3">Analyse, 3 questions</button></div><h2>Une seule question</h2><p class="mut">Pour une session courte.</p><div class="opts">${Object.entries(EXQ).map(([k, v]) => `<button data-l="${k}"><span>${v[0]}</span></button>`).join("")}</div><p class="mut mt">Les points par question sont mon estimation, pas le barème du prof. Tu peux quitter et reprendre plus tard.</p>${S.ex.length ? `<h2>Tes résultats</h2><div class="list">${S.ex.slice(-10).reverse().map((x) => `<div><b>${esc(x[1])}/20</b>${esc(x[2] || "")} · ${esc(new Date(x[0] + "T12:00").toLocaleDateString("fr-BE", { day: "numeric", month: "long" }))}${x[3] ? ` · ${esc(x[3])} min` : ""}</div>`).join("")}</div>` : ""}</div>`, "examen");
 app.querySelectorAll("[data-l]").forEach((b) => { b.onclick = () => { S.enc = { s: Math.floor(Math.random() * 1e9), l: b.dataset.l.split(","), i: 0, d: Date.now(), c: null }; sauve(); copie(); }; });
}
function copie() {
 const N = S.enc, Q = N.l.map((k, i) => ({ k, ...EXAMQ[k](hasard(N.s + i * 7919)) })), let_ = "abcdefgh", pz = (n) => String(n).replace(".", ",");
 const nom = N.l.length > 1 ? (N.l[0][1] === "l" ? "Algèbre" : "Analyse") : Q[0].titre;
 const quit = () => { $("#qu").onclick = (e) => { if (e.target.dataset.s) { S.enc = null; sauve(); examen(); } else { e.target.dataset.s = 1; e.target.textContent = "Toucher encore pour abandonner"; } }; };
 const ecr = () => { const q = Q[N.i]; aff(`<div class="w"><div class="meta"><span>${q.titre} · ${q.sur} points</span><span id="ho"></span></div><div class="enon exa">${mth(q.en)}</div><ol class="parts">${q.parts.map((p) => `<li><span>${mth(p.t)}</span> <small>${pz(p.p)} pt</small></li>`).join("")}</ol><div class="row">${N.i ? '<button id="av">Précédente</button>' : ""}${N.i < Q.length - 1 ? '<button class="pri" id="ap">Question suivante</button>' : '<button class="pri" id="co">J’ai fini, corriger</button>'}</div><button class="lien" id="qu">Abandonner cet examen</button></div>`, "examen");
  const ti = () => { $("#ho").textContent = `${Math.floor((Date.now() - N.d) / 6e4)} min`; }; ti(); const h = setInterval(ti, 5000); stop = () => clearInterval(h); quit();
  if ($("#av")) $("#av").onclick = () => { N.i--; sauve(); ecr(); }; if ($("#ap")) $("#ap").onclick = () => { N.i++; sauve(); ecr(); }; if ($("#co")) $("#co").onclick = () => { N.c = {}; N.i = 0; N.t = Math.round((Date.now() - N.d) / 6e4); sauve(); cor(); }; };
 const pts = (q, a) => q.parts.reduce((s, p, b) => s + p.p * (N.c[`${a}-${b}`] || []).length / p.cr.length, 0);
 const cor = () => { const q = Q[N.i], a = N.i; aff(`<div class="w"><div class="meta"><span>Correction ${a + 1} sur ${Q.length} · ${q.titre}</span><span id="ho"></span></div><div class="enon exa">${mth(q.en)}</div><p class="mut">Coche ce qui est vraiment sur ta copie. La démarche et les justifications comptent.</p>${q.parts.map((p, b) => `<section class="cor"><h3>${let_[b]}) ${mth(p.t)}</h3><div class="sol">${p.gra ? graphe(p.gra) : ""}${mth(p.sol)}</div>${p.cr.map((c, i) => `<label class="k"><input type="checkbox" data-p="${a}-${b}" data-i="${i}" ${(N.c[`${a}-${b}`] || []).includes(i) ? "checked" : ""}><span>${mth(c)}</span></label>`).join("")}</section>`).join("")}<div class="row">${a ? '<button id="av">Précédente</button>' : ""}<button class="pri" id="ap">${a < Q.length - 1 ? "Question suivante" : "Voir ma note"}</button></div><button class="lien" id="qu">Abandonner cet examen</button></div>`, "examen");
  const t = () => { $("#ho").textContent = `${pz(Math.round(pts(q, a) * 10) / 10)}/${q.sur}`; }; t(); quit();
  app.onchange = (e) => { const x = e.target.dataset; if (!x || !x.p || !S.enc) return; const l = new Set(N.c[x.p] || []); e.target.checked ? l.add(+x.i) : l.delete(+x.i); N.c[x.p] = [...l]; sauve(); t(); };
  if ($("#av")) $("#av").onclick = () => { N.i--; sauve(); cor(); }; $("#ap").onclick = () => { if (a < Q.length - 1) { N.i++; sauve(); cor(); } else fin(); }; };
 const fin = () => { const tot = Q.reduce((s, q) => s + q.sur, 0), n = Math.round(Q.reduce((s, q, a) => s + pts(q, a), 0) / tot * 40) / 2, rev = {}; Q.forEach((q, a) => q.parts.forEach((p, b) => { if ((N.c[`${a}-${b}`] || []).length / p.cr.length < .6) rev[EXQ[q.k][1][b]] = 1; }));
  S.ex.push([jour(), pz(n), nom, N.t]); S.j[jour()] = (S.j[jour()] || 0) + Q.reduce((s, q) => s + q.parts.length, 0); S.enc = null; sauve();
  aff(`<div class="w"><p class="score">${pz(n)}/20</p><h2 class="m0">${n >= 16 ? "Tu es prêt sur ce type de question" : n >= 12 ? "Solide, encore quelques points à prendre" : "On sait maintenant quoi retravailler"}</h2><p>C’est ta propre correction : elle vaut ce que valent tes coches.</p>${Object.keys(rev).length ? `<h3>À reprendre</h3><div class="list mt">${Object.keys(rev).map((i) => `<a href="#refuge-${i}"><b>${TH[i].nom}</b>${mth(TH[i].piege)}</a>`).join("")}</div>` : ""}<div class="row"><button class="pri" id="re">Un autre examen</button><a class="btn" href="#accueil">Sentier</a></div></div>`, "examen"); $("#re").onclick = examen; };
 N.c ? cor() : ecr();
}
const graphe = (g) => { const f = fnx(g.f), v = g.vue.map(Number); return courbe([[(x) => (g.pole.some((p) => Math.abs(x - p) < (v[1] - v[0]) / 480) ? NaN : f(x)), "var(--c)"]], v, (X, Y) => g.pole.map((p) => `<line x1="${X(p)}" x2="${X(p)}" y1="0" y2="420" stroke="var(--bal)" stroke-width="3" stroke-dasharray="10 8"/>`).join("") + g.pts.map(([x, y]) => pnt(X(val(lire(String(x))).re), Y(val(lire(String(y))).re))).join("")).svg; };

function carnet() {
 const f = faibles();
 aff(`${tete("Ton carnet", "Ce qui coince encore, et les pièges à relire avant d’entrer dans la salle.")}<div class="w"><h2>Points faibles</h2>${f.length ? `<button class="pri full" id="tr">Retravailler ${pl(Math.min(f.length, 10), "question")}</button><div class="list mt">${f.slice(0, 15).map((q) => `<div><b>${mth(q.q)}</b>${q.th.nom} · ratée ${S.b[q.k].e} fois</div>`).join("")}</div>` : `<p>Rien pour l’instant. Les questions ratées arriveront ici.</p>${MOI.size ? '<button class="pri full" id="tr">M’entraîner sur mes premières erreurs</button>' : ""}`}
 <h2>Les 12 pièges</h2><div class="list">${DATA.map((t) => `<a href="#refuge-${t.id}"><b>${t.nom}</b>${mth(t.piege)}</a>`).join("")}</div>
 <h2>Mon examen</h2><label class="ch1"><span>Date</span><input type="date" id="da" value="${EXAM || ""}"></label><p class="mut">Elle reste sur cet appareil. Toutes les questions déjà vues reviennent avant ce jour.</p>
 <h2>Ma progression</h2><p>Elle reste dans ce navigateur. Pour la passer sur un autre appareil, copie ce code et colle-le là-bas.</p><textarea id="code" class="pet" aria-label="Code de progression"></textarea><div class="row"><button id="cp">Copier</button><button id="im">Charger le code collé</button></div><p id="ms" aria-live="polite" class="lb"></p><button id="rz">Tout effacer</button></div>`, "carnet");
 if ($("#tr")) $("#tr").onclick = () => serieQ(f.length ? f.slice(0, 10) : mel(TOUT.filter((q) => MOI.has(q.k))), "Points faibles", "carnet", "carnet");
 $("#da").onchange = (e) => { S.perso = { ...(S.perso || {}), exam: e.target.value }; perso(); sauve(); $("#code").value = code(); };
 const code = () => btoa(unescape(encodeURIComponent(JSON.stringify(S)))), c = $("#code"), m = $("#ms"); c.value = code();
 $("#cp").onclick = async () => { try { await navigator.clipboard.writeText(c.value); m.textContent = "Code copié."; } catch (e) { c.select(); m.textContent = "Sélectionné : copie-le à la main."; } };
 $("#im").onclick = () => { let x = null; try { x = bon(JSON.parse(decodeURIComponent(escape(atob(c.value.replace(/\s/g, "")))))); } catch (e) { x = null; } if (!x) return (m.textContent = "Ce code n’est pas valide pour ce jeu. Ta progression n’a pas bougé."); S = x; perso(); sauve(); carnet(); $("#ms").textContent = "Progression chargée."; $("#ms").scrollIntoView({ block: "center" }); };
 let sur = false; $("#rz").onclick = (e) => { if (!sur) { sur = true; e.target.textContent = "Toucher encore pour tout effacer"; return; } S = { ...neuf(), perso: S.perso }; sauve(); carnet(); };
}
function route() {
 app.onchange = null; const h = decodeURIComponent(location.hash.slice(1)) || "accueil", [a, b, c] = h.split("-"), t = TH[b];
 if (a === "refuge" && t) return refuge(t); if (a === "enquete" && t) return enquete(t);
 if (a === "exo" && t && CLE[`${b}-x-${c}`]) return exo(CLE[`${b}-x-${c}`]);
 if (a === "entrainement" && t) return serieQ(choisir(t.q, 8), "Entraînement", "refuge-" + t.id, "accueil", t.c);
 if (a === "cartes" && t) return serieQ(mel(t.q.filter((q) => q.t === "carte")), "Cartes", "refuge-" + t.id, "accueil", t.c);
 if (a === "revision") return serieQ(choisir(dus().length ? dus() : vus(), 10), "Révision", "accueil", "accueil");
 if (a === "defi") return defi(); if (a === "labo") return labo(b); if (a === "examen") return examen(); if (a === "carnet") return carnet(); accueil();
}
app.addEventListener("click", (e) => { const b = e.target.closest("[data-go]"); if (b) location.hash = b.dataset.go; });
addEventListener("hashchange", route); route();
if ("serviceWorker" in navigator && location.protocol === "https:" && location.hostname.endsWith("github.io")) navigator.serviceWorker.register("sw.js").catch(() => {});
}
