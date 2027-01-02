// Land og hovedsteder står i innhold.js, og religiøs geografi i steder.js. Her er quizene, kartet og spillereglene.

// Siden «Religiøs geografi» under KRLE lages av denne appen når nettsiden bygges, og henter filene herfra
const HER = new URL(".", document.currentScript.src).href;
const EGET = document.body.dataset.tema ?? "";

// ---- Quizene. Hver verdensdel har de samme fire, og Europa har Norden i tillegg. ----
// flagg: "navn" viser flagget sammen med navnet, "alene" viser bare flagget
const IKON = {
  norden: '<path d="M14 26h72v48H14z"/><path class="f" d="M14 26h20v18H14zM50 26h36v18H50zM14 58h20v16H14zM50 58h36v16H50z"/><path d="M34 26v48M50 26v48M14 44h72M14 58h72"/>',
  land: '<path class="f" d="M50 12a38 38 0 1 0 0 76 38 38 0 0 0 0-76z"/><path d="M50 12a38 38 0 1 0 0 76 38 38 0 0 0 0-76zM12 50h76M50 12c-24 22-24 54 0 76M50 12c24 22 24 54 0 76"/>',
  hovedsteder: '<path class="f" d="M34 86V34l16-18 16 18v52z"/><path d="M34 86V34l16-18 16 18v52M34 54H14v32h72V54H66M50 44v2M50 60v2M44 86V74h12v12"/>',
  flagg: '<path d="M22 12v78"/><path class="f" d="M22 18c20-10 34 12 58 0v38c-24 12-38-10-58 0z"/><path d="M22 18c20-10 34 12 58 0v38c-24 12-38-10-58 0"/>',
  elver: '<path class="f" d="M36 12c30 18-22 32 4 48 16 10 10 20 0 28h32c12-12 10-28-6-38-20-12 22-22-4-38z"/><path d="M36 12c30 18-22 32 4 48 16 10 10 20 0 28M62 12c26 16-16 26 4 38 16 10 18 26 6 38"/>',
};
Object.assign(IKON, {
  alle: IKON.land,
  betydning: '<path class="f" d="M14 18h72v50H50L32 84V68H14z"/><path d="M14 18h72v50H50L32 84V68H14zM41 36c2-9 18-8 18 1 0 7-9 6-9 13M50 58v.100"/>',
  flere: '<circle class="f" cx="50" cy="34" r="20"/><circle cx="50" cy="34" r="20"/><circle cx="34" cy="62" r="20"/><circle cx="66" cy="62" r="20"/>',
  jodedom: '<path class="f" d="M50 10 84 68H16z"/><path d="M50 10 84 68H16zM50 90 16 32h68z"/>',
  kristendom: '<path class="f" d="M42 12h16v22h20v16H58v38H42V50H22V34h20z"/><path d="M42 12h16v22h20v16H58v38H42V50H22V34h20z"/>',
  islam: '<path class="f" d="M62 14a37 37 0 1 0 22 54A31 31 0 1 1 62 14z"/><path d="M62 14a37 37 0 1 0 22 54A31 31 0 1 1 62 14zM74 30l4 9 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z"/>',
  hinduisme: '<path class="f" d="M50 24c14 14 14 38 0 54-14-16-14-40 0-54z"/><path d="M50 24c14 14 14 38 0 54-14-16-14-40 0-54zM50 78c-20 4-36-8-38-30 14 0 26 6 32 16M50 78c20 4 36-8 38-30-14 0-26 6-32 16"/>',
  buddhisme: '<path class="f" d="M50 14a36 36 0 1 0 .1 0z"/><path d="M50 14a36 36 0 1 0 .1 0zM50 14v72M14 50h72M24.500 24.500l51 51M75.500 24.500l-51 51"/>',
  andre: '<path class="f" d="M10 82 40 28l18 30 10-14 22 38z"/><path d="M10 82 40 28l18 30 10-14 22 38z"/><circle cx="74" cy="24" r="8"/>',
});
// Antall elver, så lista kan vises før kartet er hentet. Elvene selv ligger i kartet.
const ELVER = { europa: 17, asia: 16, afrika: 10, "nord-amerika": 11, "sor-amerika": 10, oseania: 6 };
const QUIZER = Object.entries(VERDEN).flatMap(([del, { navn, land }]) => {
  const landene = Object.fromEntries(Object.entries(land).map(([k, l]) => [k, l[0]]));
  const byene = Object.fromEntries(Object.entries(land).filter(([, l]) => l[1]).map(([k, l]) => [k, l[1]]));
  const n = Object.keys(landene).length;
  // Quizene i Europa har korte adresser fra før, for eksempel #land
  const id = (q) => (del === "europa" ? q : `${del}-${q}`);
  const liste = [
    { slag: "land", navn: "Land", tekst: `${n} land i ${navn}`, type: "land", flagg: "navn", svar: landene },
    { slag: "hovedsteder", navn: "Hovedsteder", tekst: "Finn byen på kartet", type: "by", flagg: "navn", svar: byene },
    { slag: "flagg", navn: "Flagg", tekst: "Se flagget, finn landet", type: "land", flagg: "alene", svar: landene },
    { slag: "elver", navn: "Elver", tekst: "Finn elva på kartet", type: "elv", boks: "elver", antall: ELVER[del] },
  ];
  if (del === "europa") liste.unshift({ slag: "norden", navn: "Norden", tekst: "Fem land og tre områder med selvstyre", type: "land", flagg: "navn", svar: NORDEN, boks: "norden" });
  return liste.map((q) => ({ boks: "land", ...q, id: id(q.slag), del, antall: q.antall ?? Object.keys(q.svar).length }));
});

// Religiøs geografi: steder i stedet for land. «mening» viser betydningen, og eleven finner stedet.
const TEMA = "religios-geografi";
const OMRAADER = { ...VERDEN, [TEMA]: { navn: "Religiøs geografi", deler: {} } };
const stednavn = (liste) => Object.fromEntries(liste.map((id) => [id, STEDER[id][0]]));
const ALLE = Object.keys(STEDER);
QUIZER.push(...[
  ["alle", "Alle stedene", `${ALLE.length} steder i mange religioner`, "verden", ALLE],
  ["betydning", "Betydning", "Les hva som gjør stedet hellig, og finn det", "verden", ALLE],
  ...RELIGIONER.map(([id, navn, tekst, kart, steder]) => [id, navn, tekst, kart, steder.split(" ")]),
].map(([slag, navn, tekst, kart, steder]) => ({
  slag, navn, tekst: steder === ALLE ? tekst : `${steder.length} steder. ${tekst}`, id: `${TEMA}-${slag}`, del: TEMA, type: "sted", boks: "land",
  kart: `religion-${kart}`, felt: slag !== "andre", mening: slag === "betydning", svar: stednavn(steder), antall: steder.length,
})));

// ---- Hjelpere ----
const $ = (id) => document.getElementById(id);
const ny = (navn, felter = {}) => {
  const e = document.createElementNS("http://www.w3.org/2000/svg", navn);
  for (const [k, v] of Object.entries(felter)) e.setAttribute(k, v);
  return e;
};
const stokk = (liste) => {
  const l = [...liste];
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
};
const makspoeng = (n) => (n * (n + 1)) / 2;
const rolig = matchMedia("(prefers-reduced-motion:reduce)").matches;

// Rekordene lagres bare i nettleseren til den som spiller
let rekorder = {};
try { rekorder = JSON.parse(localStorage.getItem("kartquiz")) ?? {}; } catch {}
const lagre = () => {
  if (!quiz || oving || !poeng) return;
  const gammel = rekorder[quiz.id] ?? { poeng: 0, streak: 0 };
  rekorder[quiz.id] = { poeng: Math.max(gammel.poeng, poeng), streak: Math.max(gammel.streak, lengst) };
  try { localStorage.setItem("kartquiz", JSON.stringify(rekorder)); } catch {}
};

// ---- Velg verdensdel og quiz ----
const tegnIkon = (d) => `<span class="flis"><svg class="ikon" viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${d}</svg></span>`;
const FLAMME = "M50 10c4 20 26 26 26 48a26 26 0 0 1-52 0c0-12 6-20 12-26 1 8 4 12 8 14 2-12 0-24 6-36z";
const full = (q) => rekorder[q.id]?.poeng >= makspoeng(q.antall);
const visVerden = () => {
  const kort = ([del, v]) => {
    const egne = QUIZER.filter((q) => q.del === del), klart = egne.filter(full).length;
    return `<li><a class="kort" href="#${del}"><span class="bilde"><img src="${HER}kart/${del}.svg" alt="" width="640" height="360"></span><b>${v.navn}</b><small>${klart ? `Full streak i ${klart} av ${egne.length}` : `${egne.length} quizer`}</small></a></li>`;
  };
  $("verdensdeler").innerHTML = Object.entries(VERDEN).map(kort).join("");
  $("temaer").innerHTML = kort([TEMA, OMRAADER[TEMA]]);
};
// Alle stedene med land, religion og betydning. Hvert sted står bare ett sted: der det nevnes først.
const visSteder = () => {
  const sett = new Set();
  $("stedliste").innerHTML = RELIGIONER.map(([, navn, , , steder]) => {
    const nye = steder.split(" ").filter((id) => !sett.has(id) && sett.add(id));
    return `<details><summary>${navn} <small>${nye.length} steder</small></summary><ul>${nye.map((id) => {
      const [sted, land, religion, betydning] = STEDER[id];
      return `<li><b>${sted}</b><small>${land}. ${religion}.</small><p>${betydning}.</p></li>`;
    }).join("")}</ul></details>`;
  }).join("");
};
const visListe = (del) => {
  $("delnavn").textContent = OMRAADER[del].navn;
  $("deltekst").textContent = del === TEMA ? `${ALLE.length} hellige steder. Vet du hvor de ligger?` : "Finn stedene på kartet. Klarer du alle uten feil?";
  $("stedene").hidden = del !== TEMA;
  $("velg").classList.toggle("tema", del === TEMA);
  if (del === TEMA) visSteder();
  $("delbilde").src = `${HER}kart/${del}.svg`;
  $("liste").innerHTML = QUIZER.filter((q) => q.del === del).map((q) => {
    const maks = makspoeng(q.antall), r = rekorder[q.id];
    const farge = !r ? "" : `--rekord:${full(q) ? "#12a84a" : "#ffc917"}`;
    const linje = !r ? "" : `<small class="rekord">${full(q) ? `Full streak! ${maks} poeng` : `Rekord: ${r.poeng} av ${maks} poeng`}</small>`;
    return `<li><a class="rad" href="#${q.id}" style="${farge}">${tegnIkon(IKON[q.slag])}<span><b>${q.navn}</b><small>${q.tekst}</small>${linje}</span></a></li>`;
  }).join("") + `<li><div class="rad fast">${tegnIkon(`<path class="f" d="${FLAMME}"/><path d="${FLAMME}"/>`)}<span><b>Hold streaken</b><small>Første riktige gir 1 poeng, neste 2, så 3. Bommer du, begynner streaken på nytt. Alt riktig gir makspoeng.</small></span></div></li>`;
};

// ---- Kartet ----
const svg = $("svg"), lag = $("lag");
let KART = null, kartNaa = "";
const hentet = {};
// Hver verdensdel har sitt eget kart, som hentes første gang det trengs
const hentKart = (del) => (hentet[del] ??= fetch(`${HER}kart/${del}.json`).then((r) => {
  if (!r.ok) throw new Error(r.status);
  return r.json();
}).catch((feil) => { delete hentet[del]; throw feil; }));
const leggUtKart = (del) => {
  if (kartNaa === del) return;
  kartNaa = del;
  $("resten").setAttribute("d", KART.resten);
  $("titler").replaceChildren();
  // Utsnittene ligger som egne ruter oppå kartet, med en strek til stedet de viser
  const sti = (d, slag) => (d ? `<path class="${slag}" d="${d}"/>` : "");
  const bilde = (b) => `<image href="${HER}kart/${b.fil}" x="${b.boks[0]}" y="${b.boks[1]}" width="${b.boks[2]}" height="${b.boks[3]}" preserveAspectRatio="none"/>`;
  const rute = (f, slag) => `<rect class="${slag}" x="${f.plass[0]}" y="${f.plass[1]}" width="${f.plass[2]}" height="${f.plass[3]}"/>`;
  $("terreng").innerHTML = KART.terreng ? bilde(KART.terreng) : "";
  $("sted").innerHTML = !KART.felt ? "" : sti(KART.grenser, "grense") + sti(KART.vann, "vann") + sti(KART.store, "stor elv") + sti(KART.elv, "elv")
    + `<g id="felt">${KART.felt.map((f) => `<path class="strek" d="M${f.fra}L${f.til}"/>${rute(f, "bunn")}${bilde(f.terreng)}`
      + sti(f.land, "kyst") + (f.kvartal ?? []).map((d, i) => sti(d, `kvartal k${i}`)).join("") + sti(f.plassen, "plassen") + sti(f.gater, "gate") + sti(f.by, "mur")
      + (f.hus ?? []).map((d, i) => sti(d, i ? "hus" : "hus gull")).join("") + sti(f.vann, "vann") + sti(f.elv, "elv") + rute(f, "kant")).join("")}</g>`;
  $("land").replaceChildren(...Object.entries(KART.land).map(([k, l]) => ny("path", { d: l.d, "data-k": k })));
  $("elver").replaceChildren(...Object.entries(KART.elver).map(([k, linjer]) => ny("path", { d: linjer.map((l) => "M" + l.join("L")).join(""), "data-elv": k })));
};

let B = 0, H = 0;           // størrelsen på kartflaten
let boks = [0, 0, 1000, 1000]; // utsnittet som skal vises
let syn = { z: 1, x: 0, y: 0 }; // zoom og midtpunkt i kartet
let auto = false;           // sann når appen har zoomet selv
const ZMAKS = 20;
const grunn = () => Math.min((B - 12) / boks[2], (H - 16) / boks[3]);
const midt = () => ({ z: 1, x: boks[0] + boks[2] / 2, y: boks[1] + boks[3] / 2 });
const skala = () => grunn() * syn.z;
const paaSkjerm = ([x, y]) => [(x - syn.x) * skala() + B / 2, (y - syn.y) * skala() + H / 2];
const iKartet = (sx, sy) => [(sx - B / 2) / skala() + syn.x, (sy - H / 2) / skala() + syn.y];

// Navn på land, hav, fjell, elver og byer. De har fast størrelse på skjermen, og vises bare der det er plass:
// aldri oppå en prikk, et utsnitt eller et annet navn. Jo mer man zoomer, jo flere kommer fram.
const STR = { land: 13, hav: 14, vann: 11, fjell: 12, elv: 11, by: 11 };
const KMGRENSE = { land: 99, hav: 99, vann: 99, fjell: 16, elv: 9, by: 8 }; // kilometer per piksel
let navnene = [], navnSkala = "";
const lagNavn = (q) => {
  navnene = [];
  navnSkala = "";
  const legg = (liste, felt) => {
    for (const [slag, navn, x, y, bredde] of liste ?? []) {
      const e = ny("g", { class: slag });
      e.innerHTML = (slag === "by" ? '<rect x="-2.5" y="-2.5" width="5" height="5"/>' : "") + `<text${slag === "by" ? ' x="6"' : ' text-anchor="middle"'} y="4">${navn}</text>`;
      navnene.push({ e, slag, p: [x, y], bredde, felt, b: navn.length * STR[slag] * (slag === "hav" ? 0.64 : 0.56) });
    }
  };
  if (q.type === "sted") {
    if (q.felt) for (const f of KART.felt) legg(f.navnene, f);
    for (const slag of ["hav", "land", "fjell", "elv", "by"]) legg(KART.navn.filter((n) => n[0] === slag).sort((a, b) => (b[4] ?? 0) - (a[4] ?? 0)));
  }
  $("navnene").replaceChildren(...navnene.map((n) => n.e));
};
const plasserNavn = (k) => {
  if (!navnene.length) return;
  const naa = `${k.toFixed(4)} ${B} ${H}`;
  if (naa !== navnSkala) {
    navnSkala = naa;
    const opptatt = [...maal.values()].map(({ p: [x, y] }) => [x * k - 11, y * k - 11, x * k + 11, y * k + 11]);
    for (const t of $("titler").children) opptatt.push([t.p[0] * k, t.p[1] * k - 30, t.p[0] * k + 80, t.p[1] * k]);
    const ruter = quiz?.felt ? KART.felt.map((f) => [f.plass[0] * k, f.plass[1] * k, (f.plass[0] + f.plass[2]) * k, (f.plass[1] + f.plass[3]) * k]) : [];
    const krasj = (a, l) => l.some((o) => a[0] < o[2] && a[2] > o[0] && a[1] < o[3] && a[3] > o[1]);
    for (const n of navnene) {
      const [x, y] = [n.p[0] * k, n.p[1] * k], by = n.slag === "by", h = STR[n.slag] / 2 + 2;
      const a = by ? [x - 4, y - h, x + n.b + 8, y + h] : [x - n.b / 2 - 2, y - h, x + n.b / 2 + 2, y + h];
      const f = n.felt && ruter[KART.felt.indexOf(n.felt)];
      const vis = (n.felt ? f[2] - f[0] > 150 && a[0] > f[0] && a[2] < f[2] && a[1] > f[1] && a[3] < f[3] : !krasj(a, ruter))
        && (n.felt || KART.km / k < KMGRENSE[n.slag]) && !(n.slag === "land" && n.bredde * k < n.b * 0.9) && !krasj(a, opptatt);
      n.vis = vis;
      n.e.style.display = vis ? "" : "none";
      if (vis) opptatt.push(a);
    }
    // Israel og Palestina vises sammen eller ikke i det hele tatt
    const par = navnene.filter((n) => n.slag === "land" && /^(Israel|Palestina)$/.test(n.e.textContent));
    if (par.some((n) => !n.vis)) for (const n of par) { n.vis = false; n.e.style.display = "none"; }
  }
  for (const n of navnene) if (n.vis) n.e.setAttribute("transform", `translate(${paaSkjerm(n.p).join(" ")})`);
};

const tegnKart = () => {
  const k = skala();
  lag.setAttribute("transform", `translate(${B / 2 - syn.x * k} ${H / 2 - syn.y * k}) scale(${k})`);
  for (const m of maal.values()) m.merke.setAttribute("transform", `translate(${paaSkjerm(m.p).join(" ")})`);
  for (const t of $("titler").children) {
    const px = Math.min(14, (t.p[2] * k) / 5.8); // navnet skal ikke bli bredere enn ruta
    t.style.display = px < 8 ? "none" : "";
    t.setAttribute("font-size", px);
    t.setAttribute("transform", `translate(${paaSkjerm(t.p).join(" ")})`);
  }
  plasserNavn(k);
  $("inn").disabled = syn.z >= ZMAKS;
  $("ut").disabled = $("helt").disabled = syn.z <= 1;
};
const hold = (s) => {
  const z = Math.min(ZMAKS, Math.max(1, s.z));
  const m = midt(), k = grunn() * z;
  const rom = (midten, lengde, flate) => { const r = Math.max(0, (lengde - flate / k) / 2 + 60 / k) * (z > 1); return [midten - r, midten + r]; };
  const [x0, x1] = rom(m.x, boks[2], B), [y0, y1] = rom(m.y, boks[3], H);
  return { z, x: Math.min(x1, Math.max(x0, s.x)), y: Math.min(y1, Math.max(y0, s.y)) };
};
let bilde = 0;
const sett = (s) => {
  syn = hold(s);
  cancelAnimationFrame(bilde);
  bilde = requestAnimationFrame(tegnKart);
};
const glid = (s) => {
  const fra = syn, til = hold(s), start = performance.now();
  cancelAnimationFrame(bilde);
  if (rolig) return sett(til);
  const steg = (naa) => {
    const t = Math.min(1, Math.max(0, naa - start) / 260), e = 1 - (1 - t) ** 3;
    syn = t === 1 ? til : { z: fra.z * (til.z / fra.z) ** e, x: fra.x + (til.x - fra.x) * e, y: fra.y + (til.y - fra.y) * e };
    tegnKart();
    if (t < 1) bilde = requestAnimationFrame(steg);
  };
  bilde = requestAnimationFrame(steg);
};
// Zoom slik at punktet under fingeren blir liggende
const zoomRundt = (sx, sy, faktor) => {
  const z = Math.min(ZMAKS, Math.max(1, syn.z * faktor));
  const [x, y] = iKartet(sx, sy);
  const f = syn.z / z;
  return { z, x: x + (syn.x - x) * f, y: y + (syn.y - y) * f };
};
new ResizeObserver(([e]) => {
  B = e.contentRect.width;
  H = e.contentRect.height;
  if (!B || !H) return;
  svg.setAttribute("viewBox", `0 0 ${B} ${H}`);
  sett(syn);
}).observe(svg);

$("inn").onclick = () => { auto = false; glid({ ...syn, z: syn.z * 1.8 }); };
$("ut").onclick = () => { auto = false; glid({ ...syn, z: syn.z / 1.8 }); };
$("helt").onclick = () => { auto = false; glid(midt()); };
svg.addEventListener("wheel", (e) => {
  e.preventDefault();
  auto = false;
  sett(zoomRundt(e.offsetX, e.offsetY, 2 ** (-e.deltaY * (e.deltaMode ? 0.06 : 0.0025))));
}, { passive: false });

// Fingre og mus: dra for å flytte, knip for å zoome, trykk for å svare
const fingre = new Map();
let trykk = null;
const sted = (e) => { const r = svg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
svg.addEventListener("pointerdown", (e) => {
  if (e.button) return;
  svg.setPointerCapture(e.pointerId);
  fingre.set(e.pointerId, sted(e));
  trykk = fingre.size === 1 ? sted(e) : null;
});
svg.addEventListener("pointermove", (e) => {
  const forrige = fingre.get(e.pointerId);
  if (!forrige) return;
  const naa = sted(e);
  if (trykk) {
    if (Math.hypot(naa[0] - trykk[0], naa[1] - trykk[1]) < 8) return;
    trykk = null;
  }
  svg.classList.add("drar");
  if (fingre.size === 1) sett({ z: syn.z, x: syn.x - (naa[0] - forrige[0]) / skala(), y: syn.y - (naa[1] - forrige[1]) / skala() });
  else if (fingre.size === 2) {
    const andre = [...fingre].find(([id]) => id !== e.pointerId)[1];
    const avstand = (a) => Math.hypot(a[0] - andre[0], a[1] - andre[1]);
    auto = false;
    const m = (a) => [(a[0] + andre[0]) / 2, (a[1] + andre[1]) / 2];
    const s = zoomRundt(...m(naa), avstand(naa) / Math.max(1, avstand(forrige)));
    const k = grunn() * s.z;
    sett({ z: s.z, x: s.x - (m(naa)[0] - m(forrige)[0]) / k, y: s.y - (m(naa)[1] - m(forrige)[1]) / k });
  }
  fingre.set(e.pointerId, naa);
});
const slipp = (e) => {
  fingre.delete(e.pointerId);
  if (!fingre.size) svg.classList.remove("drar");
  if (e.type === "pointerup" && trykk) trykkPaa(...trykk, e);
  trykk = null;
};
svg.addEventListener("pointerup", slipp);
svg.addEventListener("pointercancel", slipp);

// ---- Spillet ----
let quiz = null, oving = false;
let maal = new Map(); // svarene på kartet: { p, linjer, merke, ferdig }
let koe = [], nr = 0, forsok = 0, streak = 0, lengst = 0, poeng = 0, bommet = [];
const naa = () => koe[nr];
const erFerdig = () => nr >= koe.length;

const start = (q, bare) => {
  leggUtKart(q.kart ?? q.del);
  q.svar ??= Object.fromEntries(Object.keys(KART.elver).map((e) => [e, e]));
  quiz = q;
  oving = !!bare;
  koe = stokk(bare ?? Object.keys(q.svar));
  nr = streak = lengst = poeng = 0;
  bommet = [];
  $("slutt").close();
  $("verden").hidden = $("velg").hidden = true;
  $("spill").hidden = false;
  document.body.classList.add("spiller");
  $("navn").hidden = false;
  $("navn").textContent = q.navn;
  $("tittel").textContent = `${q.navn}${q.type === "sted" ? ", " : " i "}${OMRAADER[q.del].navn}`;
  $("sluttUt").href = "#" + q.del;
  $("sluttUt").textContent = "Mer fra " + OMRAADER[q.del].navn;
  document.title = `${q.navn}, ${OMRAADER[q.del].navn} – Kartquiz`;
  scrollTo(0, 0);

  svg.setAttribute("class", { land: "landkart", by: "bykart", elv: "elvekart", sted: "stedskart" }[q.type]);
  $("kart").classList.toggle("steder", q.type === "sted");
  $("elver").style.display = q.type === "elv" ? "" : "none";
  for (const p of $("land").children) {
    const k = p.dataset.k;
    const med = q.type !== "land" || k in q.svar || delAv(k) in q.svar && q.slag !== "norden";
    p.setAttribute("class", `f${KART.land[k].f} ${med ? "med" : "ute"}`);
  }
  for (const p of $("elver").children) p.setAttribute("class", "");

  $("merker").replaceChildren();
  $("titler").replaceChildren();
  if (q.type === "sted") {
    $("felt").style.display = q.felt ? "" : "none";
    if (q.felt) $("titler").append(...KART.felt.map((f) => {
      const t = ny("text");
      t.innerHTML = `<tspan x="2" dy="-1.6em">${f.navn[0]}</tspan><tspan x="2" dy="1.1em">${f.navn[1]}</tspan>`;
      t.p = f.plass;
      return t;
    }));
  }
  maal = new Map();
  const punkt = (k) => {
    if (q.type === "land") return KART.land[k].p;
    if (q.type === "by") return KART.byer[k];
    if (q.type === "sted") return (q.felt && KART.felt.find((f) => f.steder[k])?.steder[k]) || KART.steder[k];
    const lengste = KART.elver[k].reduce((a, b) => (b.length > a.length ? b : a));
    return lengste[Math.floor(lengste.length / 2)];
  };
  // Fra vest mot øst, så det går an å bla med tabulatortasten uten at navnet røpes
  const rekke = koe.map((k) => [k, punkt(k)]).sort((a, b) => a[1][0] - b[1][0]);
  rekke.forEach(([k, p], i) => {
    const merke = ny("g", { tabindex: 0, role: "button", "aria-label": `Punkt ${i + 1}` });
    merke.innerHTML = '<circle class="ring" r="13"/><circle class="prikk" r="4.5"/><g class="hake"><circle r="10"/><path class="v" d="m-4.500 .500 3.200 3.300 5.800-7"/><path class="u" d="M0-4.500v5M0 4.500v.100"/></g>';
    merke.onkeydown = (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      if (!maal.get(k).ferdig) svarMed(k);
    };
    $("merker").append(merke);
    maal.set(k, { p, merke, linjer: q.type === "elv" && KART.elver[k] });
  });
  $("maks").textContent = makspoeng(koe.length);
  $("alle").textContent = koe.length;
  $("spor").innerHTML = "<i></i>".repeat(koe.length);
  boks = KART.boks[q.boks];
  lagNavn(q);
  auto = false;
  sett(midt());
  si("");
  spor();
};

const si = (tekst, slag = "") => {
  $("svar").textContent = tekst;
  $("svar").className = slag;
};
const tavle = () => {
  $("streak").textContent = streak;
  $("poeng").textContent = poeng;
  $("nr").textContent = Math.min(nr + 1, koe.length);
  const s = document.querySelector(".streak");
  s.classList.toggle("tent", streak > 0);
  s.firstElementChild.style.transform = `scale(${1 + Math.min(streak, 20) / 50})`;
};
const spor = () => {
  forsok = 0;
  tavle();
  if (quiz.flagg) {
    const b = new Image();
    b.src = `${HER}flagg/${naa().toLowerCase()}.svg`;
    const navn = quiz.flagg === "navn";
    b.alt = navn ? "" : "Hvilket land har dette flagget?";
    $("sporsmal").className = navn ? "begge" : "";
    $("sporsmal").classList.toggle("lang", navn && quiz.svar[naa()].length > 17);
    $("sporsmal").replaceChildren(b, ...(navn ? [quiz.svar[naa()] + "?"] : []));
  } else {
    const s = quiz.mening && STEDER[naa()];
    $("sporsmal").className = s ? "setning" : quiz.svar[naa()].length > 17 ? "lang" : "";
    $("sporsmal").textContent = s ? (s[5] ?? s[3]) + "." : quiz.svar[naa()] + "?";
  }
};

// Småområder som hører til et land når hele Europa spilles
const delAv = (k) => OMRAADER[quiz.del].deler[k];
const avstand = (m, x, y) => {
  const [px, py] = paaSkjerm(m.p);
  let best = Math.hypot(px - x, py - y);
  for (const l of m.linjer || []) for (let i = 1; i < l.length; i++) {
    const [ax, ay] = paaSkjerm(l[i - 1]), [bx, by] = paaSkjerm(l[i]);
    const dx = bx - ax, dy = by - ay;
    const t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(ax + t * dx - x, ay + t * dy - y));
  }
  return best;
};

const trykkPaa = (x, y, e) => {
  if (erFerdig()) return;
  const finger = e.pointerType !== "mouse";
  const rekkevidde = finger ? 26 : 16;
  let truffet = document.elementFromPoint(e.clientX, e.clientY)?.dataset?.k;
  if (quiz.type !== "land") truffet = null;
  else if (!(truffet in quiz.svar)) truffet = delAv(truffet);
  const naer = [];
  for (const [k, m] of maal) {
    if (m.ferdig) continue;
    let a = avstand(m, x, y);
    if (k === truffet) a = Math.min(a, 6); // inne i landet, men en prikk like ved kan være ment
    if (a <= rekkevidde) naer.push([k, a]);
  }
  naer.sort((a, b) => a[1] - b[1]);
  if (!naer.length) {
    if (maal.get(truffet)?.ferdig) si(`Dette er ${quiz.svar[truffet]}.`);
    return;
  }
  // For trangt til å vite hva som ble ment: zoom inn i stedet for å gi feil
  if (naer.length > 1 && naer[1][1] - naer[0][1] < (finger ? 12 : 5) && syn.z < ZMAKS) {
    auto = auto || syn.z === 1;
    // Midt i bildet, så ingen knapp blir liggende over stedet
    const [mx, my] = iKartet(x, y);
    glid({ z: syn.z * 3.2, x: mx, y: my });
    return si("Her ligger det tett. Trykk en gang til.");
  }
  svarMed(naer[0][0]);
};

const heleKartet = () => { if (auto) { auto = false; glid(midt()); } };
const merkFerdig = (k, slag) => {
  const m = maal.get(k);
  m.ferdig = true;
  m.merke.setAttribute("class", slag);
  m.merke.setAttribute("aria-label", quiz.svar[k]);
  m.merke.setAttribute("aria-disabled", "true");
  document.querySelector(`[data-elv="${k}"]`)?.setAttribute("class", slag);
  $("spor").children[nr].className = forsok ? "nei" : "ja";
};
const landnavn = (k) => VERDEN[quiz.del].land[k][0];
// Det eleven lærer når svaret er riktig
const fakta = (k) => (quiz.type === "sted" && !quiz.mening ? `${STEDER[k][0]}: ${STEDER[k][3]}.` : quiz.type === "by" ? `${quiz.svar[k]} er hovedstaden ${PAA.includes(k) ? "på" : "i"} ${landnavn(k)}.` : `${quiz.svar[k]}.`);

const svarMed = (k) => {
  if (erFerdig()) return;
  const rett = naa();
  if (k !== rett) {
    streak = 0;
    if (!bommet.includes(rett)) bommet.push(rett);
    forsok++;
    if (forsok === 1) si(`Det var ${quiz.svar[k]}. Ny streak, prøv igjen!`, "nei");
    else {
      si(`Det var ${quiz.svar[k]}. Trykk der det blinker.`, "nei");
      maal.get(rett).merke.setAttribute("class", "blink");
      $("merker").append(maal.get(rett).merke);
      auto = true;
    }
    $("spor").children[nr].className = "nei";
    heleKartet();
    return tavle();
  }
  if (forsok < 2) {
    poeng += ++streak;
    lengst = Math.max(lengst, streak);
    si(`Riktig! ${fakta(k)} +${streak}`, "ja");
    merkFerdig(k, "ja");
  } else {
    si(`Der ja. ${fakta(k)}`);
    merkFerdig(k, "vist");
  }
  nr++;
  heleKartet();
  if (!erFerdig()) return spor();
  tavle();
  slutt();
};

const slutt = () => {
  lagre();
  const maks = makspoeng(koe.length), alt = poeng === maks;
  $("sluttFigur").src = `../../bilder/storm/${alt ? "36" : oving ? "04" : "05"}.webp`;
  $("sluttTittel").textContent = oving ? (alt ? "Nå sitter de!" : "Øvingen er ferdig") : alt ? "Full streak!" : "Hele kartet er ferdig";
  $("sluttPoeng").textContent = poeng;
  $("sluttMaks").textContent = `av ${maks} poeng`;
  $("sluttTekst").textContent = (alt ? `Alle ${koe.length} uten en eneste feil.` : `Lengste streak: ${lengst} av ${koe.length}.`) + (oving ? " Øving teller ikke på rekorden." : "");
  $("bom").hidden = $("ov").hidden = !bommet.length;
  $("igjen").textContent = oving ? "Spill hele quizen" : "Spill igjen";
  $("bomliste").replaceChildren(...bommet.map((k) => Object.assign(document.createElement("li"), { textContent: quiz.type === "by" ? `${quiz.svar[k]} (${landnavn(k)})` : quiz.svar[k] })));
  // Vent litt, ellers treffer det siste trykket en knapp i resultatet på berøringsskjerm
  const runde = koe;
  setTimeout(() => { if (quiz && runde === koe && !$("slutt").open) $("slutt").showModal(); }, 600);
};
$("igjen").onclick = () => start(quiz);
$("ov").onclick = () => start(quiz, bommet);
$("slutt").addEventListener("cancel", () => { location.hash = quiz.del; });

// ---- Hver quiz har egen adresse, så læreren kan lenke rett til den ----
const gaaTil = async () => {
  if (quiz && !erFerdig()) lagre();
  const maalet = location.hash.slice(1).replace(/^(start)?$/, EGET);
  const q = QUIZER.find((q) => q.id === maalet);
  const del = q?.del ?? (maalet in OMRAADER ? maalet : "");
  $("tilStart").hidden = !!EGET;
  $("tilDel").hidden = !del;
  if (del) {
    $("tilDel").textContent = OMRAADER[del].navn;
    $("tilDel").href = "#" + del;
  }
  for (const [id, her] of [["tilStart", !del], ["tilDel", del && !q]]) her ? $(id).setAttribute("aria-current", "page") : $(id).removeAttribute("aria-current");
  $("melding").hidden = true;
  if (q) {
    try {
      const kart = await hentKart(q.kart ?? del);
      if (location.hash.slice(1).replace(/^(start)?$/, EGET) !== maalet) return; // gikk videre mens kartet ble hentet
      KART = kart;
      return start(q);
    } catch {
      if (location.hash.slice(1).replace(/^(start)?$/, EGET) !== maalet) return;
      $("melding").hidden = false;
    }
  }
  quiz = null;
  $("slutt").close();
  $("spill").hidden = $("navn").hidden = true;
  $("velg").hidden = !del;
  $("verden").hidden = !!del;
  document.body.classList.remove("spiller");
  document.title = del ? EGET ? OMRAADER[del].navn : `${OMRAADER[del].navn} – Kartquiz` : "Kartquiz";
  del ? visListe(del) : visVerden();
  scrollTo(0, 0);
};
addEventListener("hashchange", gaaTil);
addEventListener("pagehide", () => { if (quiz && !erFerdig()) lagre(); });
gaaTil();

// Fullskjerm, der nettleseren klarer det
const fullskjerm = document.querySelector(".full");
if (document.fullscreenEnabled) {
  fullskjerm.hidden = false;
  fullskjerm.onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => { fullskjerm.hidden = true; });
}
