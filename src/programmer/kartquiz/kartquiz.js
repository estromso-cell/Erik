// ---- Innholdet. Navnene kan endres her. ----
const LAND = { AL: "Albania", AD: "Andorra", BY: "Belarus", BE: "Belgia", BA: "Bosnia-Hercegovina", BG: "Bulgaria", DK: "Danmark", EE: "Estland", FI: "Finland", FR: "Frankrike", GR: "Hellas", IE: "Irland", IS: "Island", IT: "Italia", XK: "Kosovo", HR: "Kroatia", CY: "Kypros", LV: "Latvia", LI: "Liechtenstein", LT: "Litauen", LU: "Luxembourg", MT: "Malta", MD: "Moldova", MC: "Monaco", ME: "Montenegro", NL: "Nederland", MK: "Nord-Makedonia", NO: "Norge", PL: "Polen", PT: "Portugal", RO: "Romania", RU: "Russland", SM: "San Marino", RS: "Serbia", SK: "Slovakia", SI: "Slovenia", ES: "Spania", GB: "Storbritannia", CH: "Sveits", SE: "Sverige", CZ: "Tsjekkia", TR: "Tyrkia", DE: "Tyskland", UA: "Ukraina", HU: "Ungarn", VA: "Vatikanstaten", AT: "Østerrike" };
const NORDEN = { DK: "Danmark", FI: "Finland", FO: "Færøyene", GL: "Grønland", IS: "Island", NO: "Norge", SE: "Sverige", AX: "Åland" };
const BYER = { AL: "Tirana", AD: "Andorra la Vella", BY: "Minsk", BE: "Brussel", BA: "Sarajevo", BG: "Sofia", DK: "København", EE: "Tallinn", FI: "Helsingfors", FR: "Paris", GR: "Aten", IE: "Dublin", IS: "Reykjavik", IT: "Roma", XK: "Pristina", HR: "Zagreb", CY: "Nikosia", LV: "Riga", LI: "Vaduz", LT: "Vilnius", LU: "Byen Luxembourg", MT: "Valletta", MD: "Chișinău", MC: "Byen Monaco", ME: "Podgorica", NL: "Amsterdam", MK: "Skopje", NO: "Oslo", PL: "Warszawa", PT: "Lisboa", RO: "București", RU: "Moskva", SM: "Byen San Marino", RS: "Beograd", SK: "Bratislava", SI: "Ljubljana", ES: "Madrid", GB: "London", CH: "Bern", SE: "Stockholm", CZ: "Praha", TR: "Ankara", DE: "Berlin", UA: "Kyiv", HU: "Budapest", AT: "Wien" };
const ELVER = Object.fromEntries(Object.keys(KART.elver).map((e) => [e, e]));

// flagg: "navn" viser flagget sammen med navnet, "alene" viser bare flagget
const QUIZER = [
  { id: "norden", navn: "Norden", tekst: "Fem land og tre områder med selvstyre", type: "land", flagg: "navn", svar: NORDEN, boks: KART.boks.norden,
    ikon: '<path d="M14 26h72v48H14z"/><path class="f" d="M14 26h20v18H14zM50 26h36v18H50zM14 58h20v16H14zM50 58h36v16H50z"/><path d="M34 26v48M50 26v48M14 44h72M14 58h72"/>' },
  { id: "land", navn: "Land", tekst: "Alle landene i Europa", type: "land", flagg: "navn", svar: LAND,
    ikon: '<path class="f" d="M50 12a38 38 0 1 0 0 76 38 38 0 0 0 0-76z"/><path d="M50 12a38 38 0 1 0 0 76 38 38 0 0 0 0-76zM12 50h76M50 12c-24 22-24 54 0 76M50 12c24 22 24 54 0 76"/>' },
  { id: "hovedsteder", navn: "Hovedsteder", tekst: "Finn byen på kartet", type: "by", flagg: "navn", svar: BYER,
    ikon: '<path class="f" d="M34 86V34l16-18 16 18v52z"/><path d="M34 86V34l16-18 16 18v52M34 54H14v32h72V54H66M50 44v2M50 60v2M44 86V74h12v12"/>' },
  { id: "flagg", navn: "Flagg", tekst: "Se flagget, finn landet", type: "land", flagg: "alene", svar: LAND,
    ikon: '<path d="M22 12v78"/><path class="f" d="M22 18c20-10 34 12 58 0v38c-24 12-38-10-58 0z"/><path d="M22 18c20-10 34 12 58 0v38c-24 12-38-10-58 0"/>' },
  { id: "elver", navn: "Elver", tekst: "Kjente elver, fra Glomma til Donau", type: "elv", svar: ELVER, boks: [0, 200, 1110, 780],
    ikon: '<path class="f" d="M36 12c30 18-22 32 4 48 16 10 10 20 0 28h32c12-12 10-28-6-38-20-12 22-22-4-38z"/><path d="M36 12c30 18-22 32 4 48 16 10 10 20 0 28M62 12c26 16-16 26 4 38 16 10 18 26 6 38"/>' },
];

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

// ---- Velg quiz ----
const visListe = () => {
  $("liste").innerHTML = QUIZER.map((q) => {
    const maks = makspoeng(Object.keys(q.svar).length);
    const r = rekorder[q.id];
    const farge = !r ? "" : `--rekord:${r.poeng >= maks ? "#12a84a" : "#ffc917"}`;
    const linje = !r ? "" : `<small class="rekord">${r.poeng >= maks ? `Full streak! ${maks} poeng` : `Rekord: ${r.poeng} av ${maks} poeng`}</small>`;
    return `<li><a class="rad" href="#${q.id}" style="${farge}"><span class="flis"><svg class="ikon" viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${q.ikon}</svg></span><span><b>${q.navn}</b><small>${q.tekst}</small>${linje}</span></a></li>`;
  }).join("") + `<li><div class="rad fast"><span class="flis"><svg class="ikon" viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path class="f" d="M50 10c4 20 26 26 26 48a26 26 0 0 1-52 0c0-12 6-20 12-26 1 8 4 12 8 14 2-12 0-24 6-36z"/><path d="M50 10c4 20 26 26 26 48a26 26 0 0 1-52 0c0-12 6-20 12-26 1 8 4 12 8 14 2-12 0-24 6-36z"/></svg></span><span><b>Hold streaken</b><small>Første riktige gir 1 poeng, neste 2, så 3. Bommer du, begynner streaken på nytt. Alt riktig gir makspoeng.</small></span></div></li>`;
};

// ---- Kartet ----
const svg = $("svg"), lag = $("lag");
$("resten").setAttribute("d", KART.resten);
for (const [k, l] of Object.entries(KART.land)) $("land").append(ny("path", { d: l.d, "data-k": k }));
for (const [k, linjer] of Object.entries(KART.elver)) $("elver").append(ny("path", { d: linjer.map((l) => "M" + l.join("L")).join(""), "data-elv": k }));

let B = 0, H = 0;           // størrelsen på kartflaten
let boks = KART.boks.europa; // utsnittet som skal vises
let syn = { z: 1, x: 0, y: 0 }; // zoom og midtpunkt i kartet
let auto = false;           // sann når appen har zoomet selv
const ZMAKS = 20;
const grunn = () => Math.min((B - 12) / boks[2], (H - 16) / boks[3]);
const midt = () => ({ z: 1, x: boks[0] + boks[2] / 2, y: boks[1] + boks[3] / 2 });
const skala = () => grunn() * syn.z;
const paaSkjerm = ([x, y]) => [(x - syn.x) * skala() + B / 2, (y - syn.y) * skala() + H / 2];
const iKartet = (sx, sy) => [(sx - B / 2) / skala() + syn.x, (sy - H / 2) / skala() + syn.y];

const tegnKart = () => {
  const k = skala();
  lag.setAttribute("transform", `translate(${B / 2 - syn.x * k} ${H / 2 - syn.y * k}) scale(${k})`);
  for (const m of maal.values()) m.merke.setAttribute("transform", `translate(${paaSkjerm(m.p).join(" ")})`);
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
  quiz = q;
  oving = !!bare;
  koe = stokk(bare ?? Object.keys(q.svar));
  nr = streak = lengst = poeng = 0;
  bommet = [];
  $("slutt").close();
  $("velg").hidden = true;
  $("spill").hidden = false;
  document.body.classList.add("spiller");
  $("navn").hidden = false;
  $("navn").textContent = $("tittel").textContent = q.navn;
  document.title = `${q.navn} – Kartquiz`;
  scrollTo(0, 0);

  svg.setAttribute("class", { land: "landkart", by: "bykart", elv: "elvekart" }[q.type]);
  $("elver").style.display = q.type === "elv" ? "" : "none";
  for (const p of $("land").children) {
    const k = p.dataset.k;
    const med = q.type !== "land" || k in q.svar || (q.svar === LAND && DELER[k]);
    p.setAttribute("class", `f${KART.land[k].f} ${med ? "med" : "ute"}`);
  }
  for (const p of $("elver").children) p.setAttribute("class", "");

  $("merker").replaceChildren();
  maal = new Map();
  const punkt = (k) => {
    if (q.type === "land") return KART.land[k].p;
    if (q.type === "by") return KART.byer[k];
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
  boks = q.boks ?? KART.boks.europa;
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
    b.src = `flagg/${naa().toLowerCase()}.svg`;
    const navn = quiz.flagg === "navn";
    b.alt = navn ? "" : "Hvilket land har dette flagget?";
    $("sporsmal").className = navn ? "begge" : "";
    $("sporsmal").replaceChildren(b, ...(navn ? [quiz.svar[naa()] + "?"] : []));
  } else {
    $("sporsmal").className = "";
    $("sporsmal").textContent = quiz.svar[naa()] + "?";
  }
};

// Småområder som hører til et land når hele Europa spilles
const DELER = { FO: "DK", GL: "DK", AX: "FI" };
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
  else if (!(truffet in quiz.svar)) truffet = DELER[truffet];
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
    glid(zoomRundt(x, y, 3.2));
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
// Det eleven lærer når svaret er riktig
const fakta = (k) => (quiz.type === "by" ? `${quiz.svar[k]} er hovedstaden i ${LAND[k]}.` : `${quiz.svar[k]}.`);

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
  $("sluttTittel").textContent = oving ? (alt ? "Nå sitter de!" : "Øvingen er ferdig") : alt ? "Full streak!" : "Hele kartet er ferdig";
  $("sluttPoeng").textContent = poeng;
  $("sluttMaks").textContent = `av ${maks} poeng`;
  $("sluttTekst").textContent = (alt ? `Alle ${koe.length} uten en eneste feil.` : `Lengste streak: ${lengst} av ${koe.length}.`) + (oving ? " Øving teller ikke på rekorden." : "");
  $("bom").hidden = $("ov").hidden = !bommet.length;
  $("igjen").textContent = oving ? "Spill hele quizen" : "Spill igjen";
  $("bomliste").replaceChildren(...bommet.map((k) => Object.assign(document.createElement("li"), { textContent: quiz.type === "by" ? `${quiz.svar[k]} (${LAND[k]})` : quiz.svar[k] })));
  // Vent litt, ellers treffer det siste trykket en knapp i resultatet på berøringsskjerm
  const runde = koe;
  setTimeout(() => { if (quiz && runde === koe && !$("slutt").open) $("slutt").showModal(); }, 600);
};
$("igjen").onclick = () => start(quiz);
$("ov").onclick = () => start(quiz, bommet);
$("slutt").addEventListener("cancel", () => { location.hash = "start"; });

// ---- Hver quiz har egen adresse, så læreren kan lenke rett til den ----
const gaaTil = () => {
  if (quiz && !erFerdig()) lagre();
  const q = QUIZER.find((q) => "#" + q.id === location.hash);
  if (q) return start(q);
  quiz = null;
  $("slutt").close();
  $("spill").hidden = $("navn").hidden = true;
  $("velg").hidden = false;
  document.body.classList.remove("spiller");
  document.title = "Kartquiz";
  visListe();
  scrollTo(0, 0);
};
addEventListener("hashchange", gaaTil);
addEventListener("pagehide", () => { if (quiz && !erFerdig()) lagre(); });
gaaTil();

// Fullskjerm, der nettleseren klarer det
const full = document.querySelector(".full");
if (document.fullscreenEnabled) {
  full.hidden = false;
  full.onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => { full.hidden = true; });
}
