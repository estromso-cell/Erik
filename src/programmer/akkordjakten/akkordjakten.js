/* Akkordjakten: finn samme akkord flere steder på halsen.
   sett[streng] er tom (velges automatisk), "X" (mutet), 0 (løs) eller båndet fingeren står i. barre er båndet, eller 0. */
const MAL = 3; // så mange steder er målet for hver akkord
const BAND = 12;
let moll = 0, rot = 0, sett = {}, barre = 0, skjult = false, hint = null;
const funn = {}; // akkord -> { laveste bånd: båndene på strengene }

const akk = (i = rot) => (moll ? ROT_MOLL : ROT_DUR)[i] + (moll ? "m" : "");
const langt = () => (moll ? ROT_MOLL : ROT_DUR)[rot] + (moll ? "-moll" : "-dur");
let toner = [];
const iAkkord = (p) => toner.find((t) => t.pc === p);
const tonen = (n, f) => iAkkord(pc(n, f))?.navn || KRYSS[pc(n, f)];
const og = (l) => (l.length > 1 ? l.slice(0, -1).join(", ") + " og " + l.at(-1) : l[0]);

/* ---------- hva klinger ---------- */
/* Nederst på halsen klinger de løse strengene som passer, av seg selv. Lenger oppe er de stille. */
function baand(n, g = sett, b = barre) {
  if (g[n] === "X") return null;
  if (g[n] > 0 || b) return Math.max(g[n] || 0, b);
  if (g[n] === 0) return 0;
  return iAkkord(pc(n, 0)) && Math.max(0, ...STRENG.map((x) => +g[x] || 0)) <= 4 ? 0 : null;
}
const grepet = (g = sett, b = barre) => STRENG.map((n) => baand(n, g, b)); // streng 6 først

/* ---------- reglene ---------- */
/* Én finger kan ligge over flere strenger i det laveste båndet, hvis ingen løs streng skal klinge mellom dem */
function fingre(g) {
  const trykt = g.filter((f) => f > 0), lav = Math.min(...trykt), i = g.indexOf(lav), j = g.lastIndexOf(lav);
  return g.slice(i, j + 1).includes(0) ? trykt.length : trykt.filter((f) => f > lav).length + 1;
}
/* Gir "" når grepet er riktig, ellers det viktigste å rette */
function feil(g) {
  const trykt = g.filter((f) => f > 0), klang = STRENG.map((n, i) => ({ n, f: g[i] })).filter((k) => k.f !== null);
  const fremmed = klang.filter((k) => !iAkkord(pc(k.n, k.f)));
  if (fremmed.length && fremmed.every((k) => k.f === barre)) return `Barregrepet gir også ${og([...new Set(fremmed.map((k) => tonen(k.n, k.f)))])}, som ikke hører hjemme i ${langt()}. Sett en finger høyere oppe på streng ${og(fremmed.map((k) => k.n))}.`;
  if (fremmed.length) return `${og([...new Set(fremmed.map((k) => tonen(k.n, k.f)))])} hører ikke hjemme i ${langt()}. Flytt ${fremmed.length > 1 ? "fingrene, eller mut strengene" : `fingeren, eller mut streng ${fremmed[0].n}`}.`;
  const mangler = toner.filter((t) => !klang.some((k) => pc(k.n, k.f) === t.pc));
  if (mangler.length) return `Bra så langt. Nå mangler ${og(mangler.map((t) => `${t.navn} (${t.rolle})`))}.`;
  const hull = STRENG.filter((n) => n < klang[0].n && n > klang.at(-1).n && !klang.some((k) => k.n === n));
  if (hull.length) return `Alle tonene er med, men streng ${og(hull)} er stille midt i grepet. Sett en finger der, eller mut strengene på den ene siden.`;
  if (Math.max(...trykt) - Math.min(...trykt) > 3) return "Tonene er riktige, men fingrene står for langt fra hverandre. Hold deg innenfor fire bånd.";
  if (fingre(g) > 4) return `Tonene er riktige, men dette krever ${fingre(g)} fingre. Prøv barre, eller mut en streng.`;
  return "";
}
const bassen = (g) => { const i = g.findIndex((f) => f !== null); return tonen(STRENG[i], g[i]); };
const navnet = (g) => akk() + (bassen(g) === toner[0].navn ? "" : "/" + bassen(g));

/* Det fyldigste grepet som har sitt laveste bånd akkurat her, eller null */
const husk = {};
function beste(lav) {
  return (husk[akk() + lav] ??= [(() => {
    const valg = STRENG.map((n) => [null, 0, lav, lav + 1, lav + 2, lav + 3].filter((f) => f === null || (f <= BAND && iAkkord(pc(n, f)))));
    let best = null, poeng = -1;
    const prov = (g) => {
      if (g.length < 6) { for (const f of valg[g.length]) { const h = g.at(-1); if (f !== null && h === null && g.some((x) => x !== null)) continue; prov([...g, f]); } return; }
      if (!g.includes(lav)) return;
      const lose = g.filter((f) => f === 0).length, p = g.filter((f) => f !== null).length * 4 - (lav > 4 ? lose * 5 : 0);
      if (p + 3 <= poeng || feil(g)) return;
      const sum = p + (bassen(g) === toner[0].navn ? 3 : 0) - fingre(g) * 0.1;
      if (sum > poeng) [best, poeng] = [g, sum];
    };
    prov([]);
    return best;
  })()])[0];
}

/* ---------- hva skjer når man trykker ---------- */
function etter(r) {
  const g = { ...sett };
  let b = barre;
  if (r.n === 0) {
    b = b === r.f ? 0 : r.f;
    for (const n of STRENG) if (g[n] !== "X" && (g[n] ?? 0) <= b) delete g[n];
  } else if (r.f === 0) {
    if (baand(r.n) !== null) { g[r.n] = "X"; }
    else if (b) delete g[r.n];
    else if (iAkkord(pc(r.n, 0))) g[r.n] = 0;
    else return null;
  } else if (g[r.n] === r.f) delete g[r.n];
  else if (r.f < b) return null;
  else if (r.f === b) { if (g[r.n] !== undefined) delete g[r.n]; else return null; }
  else g[r.n] = r.f;
  return { g, b };
}
const hvorfor = (r) => (r.f === 0 ? `Den løse strengen er ${tonen(r.n, 0)}. Den hører ikke hjemme i ${langt()}.` : r.f < barre ? "Dette punktet ligger bak barregrepet, og høres ikke." : "Barregrepet dekker allerede dette punktet.");
function velg(r) {
  if (!r) return;
  const ny = etter(r);
  if (!ny) return si(hvorfor(r));
  ({ g: sett, b: barre } = ny);
  sjekk();
}
let ur = [];
function hor(g = grepet()) {
  ur.forEach(clearTimeout);
  ur = STRENG.map((n, i) => ({ n, f: g[i] })).filter((k) => k.f !== null).map((k, i) => setTimeout(() => slaa(k.n, { band: k.f }), i * 45));
}
function si(tekst, kl = "") {
  $("svar").textContent = tekst;
  $("svar").className = "svar " + kl;
}
const iGang = () => barre || STRENG.some((n) => sett[n] > 0);
const START = () => `Finn ${langt()}. Trykk på halsen for å sette en finger, på et båndtall for barre, eller på «løs» for å mute en streng.`;

/* Sjekker grepet etter hvert trykk. Er det riktig og på et nytt sted, telles det med én gang. */
function sjekk() {
  const g = grepet(), liste = (funn[akk()] ??= {});
  if (!iGang()) { si(START()); tegnAlt(); return; }
  const f = feil(g);
  if (f) si(f, f.startsWith("Bra") ? "" : "nesten");
  else {
    const lav = Math.min(...g.filter((x) => x > 0)), for_ = liste[lav], verdi = (x) => x.filter((y) => y !== null).length + (bassen(x) === toner[0].navn ? 6 : 0); // grunntonen nederst er best
    const bass = bassen(g), rolle = iAkkord(toner.find((t) => t.navn === bass).pc).rolle;
    const om = rolle === "grunntone" ? "Grunntonen ligger nederst." : `${bass} ligger nederst, så grepet skrives ${navnet(g)}.`;
    if (!for_ || verdi(g) >= verdi(for_)) liste[lav] = g;
    if (!for_) hint = null;
    const antall = Object.keys(liste).length;
    if (for_) si(for_.join() === g.join() ? `Dette stedet har du funnet. Trykk «Nytt sted», og let et annet sted.` : `Riktig. ${om} Dette er samme sted, så det telles bare én gang.`, "ja");
    else si(`Riktig! ${om} ${antall < MAL ? `Du har ${antall} av ${MAL} steder.` : antall === MAL ? `Du har funnet ${MAL} steder og nådd målet. Finner du flere?` : `Du har funnet ${antall} steder.`}`, "ja");
  }
  tegnAlt();
  hor(g);
}

/* ---------- tegning ---------- */
const hals = new Brett("hals", BAND, { tall: true, fradrag: 500, velg: (r, { touch } = {}) => { velg(r); hals.lag("velg", ""); if (touch) hals.her = null; }, pek: (r) => peker(r) });
const linje = (f, kl) => `<rect class="stang ${kl}" x="${hals.x(f) - 23}" y="${hals.y(1) - 21}" width="46" height="${5 * RH + 42}" rx="23"/>`;
function tegnAlt() {
  const g = grepet(), pa = (n) => g[STRENG.indexOf(n)], klinger = new Set(iGang() ? STRENG.filter((n) => pa(n) !== null).map((n) => pc(n, pa(n))) : []);
  $("navn").textContent = iGang() && !feil(g) ? navnet(g) : akk();
  $("lang").textContent = `Finn ${langt()}`;
  $("toner").innerHTML = toner.map((t) => `<li class="${klinger.has(t.pc) ? "har" : ""}"><b>${t.navn}</b> ${t.rolle}${klinger.has(t.pc) ? " ✓" : ""}</li>`).join("");
  let s = "";
  if (hint) s += `<rect class="sone" x="${hals.x(hint.lav) - hals.bredde / 2}" y="${Y0}" width="${hals.bredde * (Math.min(BAND, hint.lav + 3) - hint.lav + 1)}" height="${6 * RH}" rx="10"/>`;
  if (barre) s += linje(barre, "");
  for (const { n, f } of alleRuter(BAND)) {
    if (pa(n) === f) continue;
    const vis = hint?.vis && hint.vis[STRENG.indexOf(n)] === f;
    if (vis || (f && !skjult && iAkkord(pc(n, f)))) s += hals.navn(n, f, "", vis ? "kan" : "lik", tonen(n, f));
  }
  for (const n of STRENG) {
    const f = pa(n);
    if (f === null) { if (!(hint?.vis && hint.vis[STRENG.indexOf(n)] === 0)) s += `<circle class="lapp" cx="${hals.x(0)}" cy="${hals.y(n)}" r="17"/><text class="${sett[n] === "X" ? "mutet" : "stille"}" x="${hals.x(0)}" y="${hals.y(n) + 8}">✕</text>`; continue; }
    const t = iAkkord(pc(n, f));
    s += hals.navn(n, f, "", !t ? "galt" : t === toner[0] ? "rot" : f ? "finger" : "lapp", tonen(n, f));
  }
  hals.lag("tegn", s);
  hals.svg.querySelectorAll(".tallpille").forEach((x, i) => x.classList.toggle("paa", i + 1 === barre));
  $("akkorder").innerHTML = ROT_DUR.map((_, i) => { const a = Object.keys(funn[akk(i)] || {}).length; return `<button class="chip" data-i="${i}" ${i === rot ? 'aria-current="true"' : ""}>${akk(i)}${a ? `<i aria-label="${a} steder funnet">${a >= MAL ? "✓" : a}</i>` : ""}</button>`; }).join("");
  const l = Object.entries(funn[akk()] || {});
  $("funnet").innerHTML = l.map(([lav, x]) => `<li><button data-lav="${lav}" title="Vis og hør grepet">${mini(x)}<span><b>${navnet(x)}</b><small>fra ${lav}. bånd</small></span></button></li>`).join("") + (l.length < MAL ? `<li class="tom">${l.length ? `${MAL - l.length} igjen til målet` : "Stedene du finner, kommer her"}</li>` : "");
  $("hint").textContent = hint && !hint.vis ? "Vis grepet" : "Hint";
}
/* Lite akkordbilde: streng 6 til venstre */
function mini(g) {
  const t = g.filter((f) => f > 0), start = Math.max(...t) <= 4 ? 1 : Math.min(...t), X = (i) => 17 + i * 10, Y = (r) => 17 + r * 15;
  let s = `<path d="${g.map((_, i) => `M${X(i)} ${Y(0)}v60`).join("")}${[0, 1, 2, 3, 4].map((r) => `M${X(0)} ${Y(r)}h50`).join("")}"/>`;
  s += start === 1 ? `<path class="topp0" d="M${X(0)} ${Y(0)}h50"/>` : `<text x="7" y="${Y(0) + 12}">${start}</text>`;
  g.forEach((f, i) => (s += f > 0 ? `<circle cx="${X(i)}" cy="${Y(f - start) + 7.5}" r="4.600"/>` : `<text x="${X(i)}" y="12">${f === 0 ? "O" : "✕"}</text>`));
  return `<svg class="mini" viewBox="0 0 74 82" aria-hidden="true">${s}</svg>`;
}
function peker(r) {
  const ny = r && etter(r);
  if (!ny) return hals.lag("velg", "");
  const tar = r.n && (r.f === 0 || sett[r.n] === r.f);
  hals.lag("velg", r.n === 0 ? (barre === r.f ? "" : linje(r.f, "kan")) : tar ? `<rect class="ring" x="${hals.x(r.f) - 23}" y="${hals.y(r.n) - 20}" width="46" height="40" rx="20"/>` : hals.navn(r.n, r.f, "", "kan", skjult ? "" : tonen(r.n, r.f)));
}

/* ---------- knapper og tastatur ---------- */
function tom() { sett = {}; barre = 0; hint = null; sjekk(); }
function nyAkkord() {
  toner = [0, moll ? 3 : 4, 7].map((i) => toneI((moll ? ROT_MOLL : ROT_DUR)[rot], i, moll ? "m" : ""));
  tom();
}
$("akkorder").onclick = (e) => { const b = e.target.closest("[data-i]"); if (!b) return; rot = +b.dataset.i; nyAkkord(); $("akkorder").children[rot].focus({ preventScroll: true }); };
document.querySelectorAll(".faner [data-m]").forEach((b) => (b.onclick = () => {
  moll = +b.dataset.m;
  document.querySelectorAll(".faner [data-m]").forEach((k) => k.setAttribute("aria-pressed", k === b));
  nyAkkord();
}));
$("ny").onclick = tom;
$("skjul").onclick = (e) => { skjult = !skjult; e.currentTarget.setAttribute("aria-pressed", skjult); e.currentTarget.textContent = skjult ? "Vis tonene" : "Skjul tonene"; tegnAlt(); };
$("hint").onclick = () => {
  if (hint && !hint.vis) {
    sett = {}; barre = 0;
    hint.vis = beste(hint.lav);
    si("Sett fingrene der de stiplede tonene er. Da teller stedet.");
    return tegnAlt();
  }
  const har = funn[akk()] || {};
  let lav = Array.from({ length: BAND }, (_, i) => i + 1).find((f) => f > (hint?.lav || 0) && !(f in har) && beste(f)) || Array.from({ length: BAND }, (_, i) => i + 1).find((f) => !(f in har) && beste(f));
  if (!lav) return si("Du har funnet alle stedene. Imponerende! Prøv en ny akkord.", "ja");
  sett = {}; barre = 0;
  hint = { lav };
  si(`Let fra bånd ${lav} til ${Math.min(BAND, lav + 3)}. Bruk minst én tone i ${lav}. bånd.`);
  tegnAlt();
  // På mobil er halsen bredere enn skjermen
  const v = hals.svg.parentElement;
  v.scrollTo({ left: ((hals.x(lav) - hals.bredde) / hals.vb) * hals.svg.clientWidth, behavior: "smooth" });
};
$("funnet").onclick = (e) => {
  const b = e.target.closest("[data-lav]");
  if (!b) return;
  const g = funn[akk()][b.dataset.lav];
  barre = 0; hint = null;
  sett = Object.fromEntries(STRENG.map((n, i) => [n, g[i] === null ? "X" : g[i]]));
  si(`${navnet(g)}, fra ${b.dataset.lav}. bånd. Trykk «Nytt sted» for å lete videre.`);
  tegnAlt();
  hor(g);
};
document.addEventListener("keydown", (e) => {
  const r = hals.her, t = e.key.toLowerCase();
  if (!r || e.ctrlKey || e.metaKey || e.altKey || document.activeElement !== hals.svg) return;
  if (t === "x" && r.n) velg({ n: r.n, f: 0 });
  else if (t === "b" && r.f) velg({ n: 0, f: r.f });
});
function ramme() {
  hals.ramme();
  hals.svg.querySelector(".ruter").innerHTML = Array.from({ length: BAND }, (_, i) => `<rect class="tallpille" x="${hals.x(i + 1) - 19}" y="2" width="38" height="26" rx="13"/>`).join("");
  tegnAlt();
}
liten.addEventListener("change", ramme);
hals.ramme();
nyAkkord();
ramme();
