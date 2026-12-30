/* Gripebrettet: se mønsteret, finn tonen, fyll ut halsen. Streng 1 ligger øverst, som i tabulatur. */
const KRYSS = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
const BE = ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"];
const HVITE = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11, h: 11 };
let bruk = KRYSS;
const pc = (n, f) => (MIDI[n] + f) % 12;
const tone = (n, f) => bruk[pc(n, f)];
const sted = (n, f) => (f ? `streng ${n}, ${f}. bånd` : `streng ${n}, løs`);
const alleRuter = (maks) => STRENG.flatMap((n) => Array.from({ length: maks + 1 }, (_, f) => ({ n, f })));
const liten = matchMedia("(max-width:760px)");

/* ---------- tegningen av halsen ---------- */
const X0 = 42, SADEL = 104, Y0 = 32, RH = 50;
class Brett {
  constructor(id, maks, { pek, velg }) {
    Object.assign(this, { svg: $(id), maks, pek, velg, her: null });
    let peker = "mouse";
    const s = this.svg;
    s.addEventListener("pointerdown", (e) => (peker = e.pointerType), true);
    s.addEventListener("mousedown", (e) => e.preventDefault());
    s.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && document.activeElement !== s && document.activeElement?.blur());
    s.addEventListener("pointermove", (e) => e.pointerType !== "touch" && this.flytt(this.rute(e)));
    s.addEventListener("pointerleave", (e) => e.pointerType !== "touch" && this.flytt(null));
    s.addEventListener("click", (e) => {
      const ett = e.target.closest(".ett"), r = ett ? this.her : this.rute(e);
      if (!ett) this.her = r;
      this.velg(r, { touch: peker === "touch", ett: ett && +ett.dataset.pc });
    });
    s.addEventListener("keydown", (e) => {
      const p = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
      if (p) {
        const h = this.her || { n: 1, f: 0 };
        this.flytt(this.her ? { n: Math.max(1, Math.min(6, h.n + p[0])), f: Math.max(0, Math.min(this.maks, h.f + p[1])) } : h);
      } else if (e.key === "Enter" && this.her) this.velg(this.her, {});
      else return;
      e.preventDefault();
    });
  }
  get bredde() { return liten.matches ? 62 : { 5: 148, 7: 106, 12: 62 }[this.maks]; }
  x(f) { return f ? SADEL + (f - 0.5) * this.bredde : (X0 + SADEL) / 2; }
  y(n) { return Y0 + (n - 0.5) * RH; }
  w(f) { return f ? this.bredde : SADEL - X0; }
  rute(e) {
    const r = this.svg.getBoundingClientRect(), k = this.vb / r.width;
    const x = (e.clientX - r.left) * k, n = Math.floor(((e.clientY - r.top) * k - Y0) / RH) + 1;
    const f = x < SADEL ? 0 : Math.floor((x - SADEL) / this.bredde) + 1;
    return x > X0 && n > 0 && n < 7 && f <= this.maks ? { n, f } : null;
  }
  flytt(r) {
    if (r?.n === this.her?.n && r?.f === this.her?.f) return;
    this.her = r;
    this.pek(r);
  }
  ramme() {
    const hoyre = SADEL + this.maks * this.bredde, bunn = Y0 + 6 * RH;
    this.vb = hoyre + 8;
    let s = `<rect class="tre" x="${X0}" y="${Y0}" width="${hoyre - X0}" height="${6 * RH}" rx="6"/><g class="ruter"></g>`;
    for (const f of [3, 5, 7, 9]) if (f <= this.maks) s += `<circle class="prikkmerke" cx="${this.x(f)}" cy="${Y0 + 3 * RH}" r="8"/>`;
    if (this.maks === 12) for (const r of [2, 4]) s += `<circle class="prikkmerke" cx="${this.x(12)}" cy="${Y0 + r * RH}" r="8"/>`;
    for (let f = 0; f <= this.maks; f++) {
      s += `<text class="nr${[3, 5, 7, 9, 12].includes(f) ? " merke" : ""}" x="${this.x(f)}" y="20">${f || "løs"}</text>`;
      if (f) s += `<line class="linje" x1="${SADEL + f * this.bredde}" x2="${SADEL + f * this.bredde}" y1="${Y0}" y2="${bunn}"/>`;
    }
    for (const n of STRENG) s += `<text class="nr" x="20" y="${this.y(n) + 5}">${n}</text><line class="snor" x1="${X0}" x2="${hoyre}" y1="${this.y(n)}" y2="${this.y(n)}" stroke-width="${1 + n * 0.4}"/>`;
    s += `<line class="sadel" x1="${SADEL}" x2="${SADEL}" y1="${Y0}" y2="${bunn}"/><g class="tegn"></g><g class="velg"></g>`;
    this.svg.setAttribute("viewBox", `0 0 ${this.vb} ${bunn + 8}`);
    // Får plass i høyden på PC, og blas sidelengs på mobil når det er mange bånd
    this.svg.style.maxWidth = liten.matches ? "none" : `calc((100vh - 375px) * ${(this.vb / (bunn + 8)).toFixed(3)})`;
    this.svg.style.minWidth = liten.matches ? { 5: 0, 7: 480, 12: 780 }[this.maks] + "px" : "min(100%,620px)";
    this.svg.innerHTML = s;
  }
  lag(navn, html) { this.svg.querySelector("." + navn).innerHTML = html; }
  bakgrunn(n, f, kl) { return `<rect class="rute ${kl}" x="${this.x(f) - this.w(f) / 2}" y="${Y0 + (n - 1) * RH}" width="${this.w(f)}" height="${RH}"/>`; }
  /* Et tonenavn, med en lapp bak så strengen ikke går gjennom bokstaven */
  navn(n, f, kl = "", lapp = "lapp") {
    const x = this.x(f), y = this.y(n);
    return `<rect class="${lapp} ${kl}" x="${x - 20}" y="${y - 16}" width="40" height="32" rx="16"/><text class="tone ${kl}" x="${x}" y="${y + 6.5}">${tone(n, f)}</text>`;
  }
}

/* ---------- 1 halsen ---------- */
const hals = new Brett("halsBrett", 12, { pek: visTone, velg: (r) => { if (r) { visTone(r); slaa(r.n, { band: r.f }); } } });
function visTone(r) {
  if (!r) {
    $("halsTone").textContent = "Slik ligger tonene";
    $("halsSvar").textContent = "Hold markøren over et punkt, eller trykk på det for å høre tonen.";
    return hals.lag("tegn", alleRuter(hals.maks).filter((q) => !q.f).map((q) => hals.navn(q.n, 0)).join(""));
  }
  const like = alleRuter(hals.maks).filter((q) => pc(q.n, q.f) === pc(r.n, r.f) && !(q.n === r.n && q.f <= r.f));
  let s = like.map((q) => hals.navn(q.n, q.f, "", "lik")).join("");
  for (let f = 0; f < r.f; f++) s += hals.navn(r.n, f, "svak", "vei");
  hals.lag("tegn", s + hals.navn(r.n, r.f, "", "her"));
  $("halsTone").textContent = tone(r.n, r.f);
  const vei = Array.from({ length: r.f + 1 }, (_, f) => tone(r.n, f)).join(" ");
  $("halsSvar").textContent = r.f ? `${stor(sted(r.n, r.f))}: ${r.f} ${r.f === 1 ? "halvtone" : "halvtoner"} opp fra ${tone(r.n, 0)}. Veien er ${vei}.` : `Streng ${r.n} heter ${tone(r.n, 0)} når den er løs.`;
}

/* ---------- 2 finn tonen ---------- */
const ANTALL = 10;
let q, nr = 0, rette = 0, forst, laast, videre;
const finn = new Brett("finnBrett", 5, { pek: finnPek, velg: finnSvar });
function finnTegn(ekstra = "") { finn.lag("tegn", STRENG.map((n) => finn.navn(n, 0)).join("") + ekstra); }
function finnPek(r) {
  finn.lag("velg", r && q && !laast ? `<rect x="${finn.x(r.f) - 24}" y="${finn.y(r.n) - 20}" width="48" height="40" rx="20" class="ring"/>` : "");
}
const finnTekst = () => (q ? `Finn ${bruk[q.pc]} på streng ${q.n}` : "");
function finnRunde() { nr = rette = 0; nesteTone(); }
function nesteTone() {
  clearTimeout(videre);
  const ferdig = nr === ANTALL, var1 = q;
  $("finnKnapper").hidden = !ferdig;
  $("finnSvar").className = "svar";
  if (ferdig) {
    q = null;
    $("finnTeller").textContent = "Ferdig";
    $("finnTekst").textContent = `Du fant ${rette} av ${ANTALL} på første forsøk.`;
    $("finnSvar").textContent = rette >= 8 ? "Prøv med flere bånd, eller fyll ut halsen selv." : "Ta en runde til, så sitter det bedre.";
    return finnTegn();
  }
  // De seks første tonene er uten fortegn
  do {
    const n = tilfeldig(STRENG), f = 1 + Math.floor(Math.random() * finn.maks);
    q = { n, f, pc: pc(n, f) };
  } while ((nr < 6 && KRYSS[q.pc].length > 1) || (var1 && var1.n === q.n && var1.pc === q.pc));
  nr++;
  forst = true;
  laast = false;
  $("finnTeller").textContent = `${nr} av ${ANTALL}`;
  $("finnTekst").textContent = finnTekst();
  $("finnSvar").textContent = "Trykk på stedet på halsen.";
  finnTegn();
  finnPek(finn.her);
}
function finnSvar(r) {
  if (!r || !q || laast) return;
  const ut = $("finnSvar"), t = pc(r.n, r.f);
  if (r.n === q.n && t === q.pc) {
    laast = true;
    if (forst) rette++;
    ut.className = "svar ja";
    ut.textContent = `Riktig. ${bruk[t]} er på ${sted(r.n, r.f)}.`;
    finnTegn(finn.navn(r.n, r.f, "", "rett"));
    finn.lag("velg", "");
    slaa(r.n, { band: r.f });
    videre = setTimeout(nesteTone, 1700);
    return;
  }
  forst = false;
  ut.className = "svar nei";
  ut.textContent = r.n !== q.n ? `Dette er streng ${r.n}. Finn streng ${q.n} til venstre.` : `Der er ${bruk[t]}. ${bruk[q.pc]} ligger ${r.f > q.f ? "nærmere sadelen" : "lenger ut på halsen"}. Tell fra ${tone(q.n, 0)}, ett bånd om gangen.`;
  finnTegn(finn.navn(r.n, r.f, "", "gal"));
}

/* ---------- 3 fyll ut ---------- */
const NIVAA = [["Mye hjelp", [0, 3, 5, 7, 9, 12]], ["Litt", [0, 12]], ["Bare løse", [0]], ["Ingen", []]];
let nivaa = 0, ruter, stort = false;
const fyll = new Brett("fyllBrett", 5, { pek: () => { stort = false; velger(); }, velg: fyllVelg });
const rute = (r) => r && ruter.get(r.n + "_" + r.f);
function fyllNytt() {
  ruter = new Map(alleRuter(fyll.maks).map(({ n, f }) => {
    // Fire toner etter hverandre, der den riktige er én av dem
    const start = pc(n, f) - Math.floor(Math.random() * 4);
    return [n + "_" + f, { n, f, gitt: NIVAA[nivaa][1].includes(f), ferdig: false, feil: new Set(), valg: [0, 1, 2, 3].map((i) => (start + i + 12) % 12) }];
  }));
  fyll.her = null;
  $("nivaa").querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-pressed", i === nivaa));
  $("fyllNy").classList.remove("hoved");
  fyllTegn();
  fyllMelding("", `${igjen()} toner mangler. Tell én halvtone for hvert bånd.`);
}
const igjen = () => [...ruter.values()].filter((r) => !r.gitt && !r.ferdig).length;
function fyllMelding(kl, t) { $("fyllSvar").className = "svar " + kl; $("fyllSvar").textContent = t; }
function fyllTegn() {
  const alle = [...ruter.values()], kl = (r) => (r.gitt ? "gitt" : r.ferdig ? "ferdig" : r.feil.size ? "provd" : "");
  fyll.lag("ruter", alle.map((r) => (kl(r) ? fyll.bakgrunn(r.n, r.f, kl(r)) : "")).join(""));
  fyll.lag("tegn", alle.map((r) => (r.gitt || r.ferdig ? fyll.navn(r.n, r.f, r.ferdig ? "ferdig" : "") : "")).join(""));
  velger();
}
function velger() {
  const r = rute(fyll.her);
  if (!r || r.gitt || r.ferdig) return fyll.lag("velg", "");
  const bred = !stort && fyll.w(r.f) > 100, kol = bred ? 4 : 2, rad = bred ? 1 : 2;
  const b = stort ? 156 : fyll.w(r.f) - 2, h = stort ? 124 : RH - 2;
  const x = Math.max(2, Math.min(fyll.vb - 2 - b, fyll.x(r.f) - b / 2)), y = Math.max(2, Math.min(Y0 + 6 * RH + 6 - h, fyll.y(r.n) - h / 2));
  fyll.lag("velg", `<rect class="bunn" x="${x}" y="${y}" width="${b}" height="${h}" rx="12"/>` + r.valg.map((v, i) => {
    const bb = b / kol, hh = h / rad, cx = x + (i % kol) * bb, cy = y + Math.floor(i / kol) * hh;
    return `<g class="ett${r.feil.has(v) ? " brukt" : ""}" data-pc="${v}"><rect x="${cx + 1.5}" y="${cy + 1.5}" width="${bb - 3}" height="${hh - 3}" rx="9"/><text x="${cx + bb / 2}" y="${cy + hh / 2 + (stort ? 9 : 6)}" style="font-size:${stort ? 27 : bred ? 19 : 16}px">${bruk[v]}</text></g>`;
  }).join(""));
}
function fyllVelg(her, { touch, ett }) {
  const r = rute(her);
  if (Number.isInteger(ett)) return svar(r, ett);
  stort = !!touch;
  velger();
}
function svar(r, v) {
  if (!r || r.gitt || r.ferdig || r.feil.has(v)) return;
  if (v !== pc(r.n, r.f)) {
    r.feil.add(v);
    fyllTegn();
    let f = r.f - 1;
    while (f > 0 && !(rute({ n: r.n, f }).gitt || rute({ n: r.n, f }).ferdig)) f--;
    const fra = r.f === 0 ? "Se på navnet til den løse strengen: E B G D A E, fra streng 1 til 6." : f === 0 ? `Tell fra den løse strengen, ${tone(r.n, 0)}.` : `Tell fra ${tone(r.n, f)} i ${f}. bånd.`;
    return fyllMelding("nei", `Ikke ${bruk[v]}. ${fra}`);
  }
  r.ferdig = true;
  stort = false;
  slaa(r.n, { band: r.f });
  fyllTegn();
  const n = igjen(), mine = [...ruter.values()].filter((x) => x.ferdig);
  if (n) return fyllMelding("ja", `Riktig, ${tone(r.n, r.f)}. ${n} igjen.`);
  $("fyllNy").classList.add("hoved");
  fyllMelding("ja", `Halsen er full. ${mine.filter((x) => !x.feil.size).length} av ${mine.length} satt på første forsøk.`);
}
$("nivaa").innerHTML = NIVAA.map(([t]) => `<button>${t}</button>`).join("");
$("nivaa").querySelectorAll("button").forEach((b, i) => (b.onclick = () => { nivaa = i; fyllNytt(); }));
$("fyllNy").onclick = fyllNytt;

/* ---------- faner, valg og tastatur ---------- */
const BRETT = { hals: [hals, () => visTone(null)], finn: [finn, finnRunde], fyll: [fyll, fyllNytt] };
let fane = "hals";
function vis(f) {
  fane = f;
  clearTimeout(videre);
  for (const s in BRETT) $(s).hidden = s !== f;
  document.querySelectorAll(".faner button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.f === f));
  if (f === "finn" && (!nr || laast)) nr ? nesteTone() : finnRunde();
  scrollTo(0, 0);
}
document.querySelectorAll(".faner button").forEach((b) => (b.onclick = () => vis(b.dataset.f)));
$("finnIgjen").onclick = finnRunde;
$("tilFyll").onclick = () => vis("fyll");
for (const boks of document.querySelectorAll(".baand")) {
  const [brett, start] = BRETT[boks.dataset.for];
  const merk = () => boks.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.m === brett.maks));
  boks.innerHTML = [5, 7, 12].map((m) => `<button data-m="${m}" aria-label="Til bånd ${m}">0–${m}</button>`).join("");
  boks.querySelectorAll("button").forEach((b) => (b.onclick = () => { brett.maks = +b.dataset.m; brett.her = null; merk(); brett.ramme(); start(); }));
  merk();
}
function tegnOm() {
  visTone(hals.her);
  $("finnTekst").textContent = finnTekst() || $("finnTekst").textContent;
  if (!laast) finnTegn();
  fyllTegn();
}
document.querySelectorAll(".fortegn").forEach((b) => (b.onclick = () => {
  bruk = bruk === KRYSS ? BE : KRYSS;
  document.querySelectorAll(".fortegn,.tegnet").forEach((x) => (x.textContent = bruk === KRYSS ? "♯" : "♭"));
  tegnOm();
}));
document.addEventListener("keydown", (e) => {
  const v = HVITE[e.key.toLowerCase()];
  if (fane !== "fyll" || !fyll.her || v === undefined || e.ctrlKey || e.metaKey || e.altKey) return;
  e.preventDefault();
  svar(rute(fyll.her), e.shiftKey ? (v + (bruk === KRYSS ? 1 : 11)) % 12 : v);
});
liten.addEventListener("change", () => { for (const s in BRETT) BRETT[s][0].ramme(); tegnOm(); });

for (const s in BRETT) BRETT[s][0].ramme();
visTone(null);
fyllNytt();
