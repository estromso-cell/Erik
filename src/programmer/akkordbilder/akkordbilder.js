/* Akkordbilder: lær symbolene, les bildet, bygg grepet.
   Et grep er { 6:…, 5:…, … 1:… } der hver streng er 'O', 'X', {band, finger} eller tom. */
const FINGER = ["", "pekefingeren", "langfingeren", "ringfingeren", "lillefingeren"];
const tilGrep = (l) => {
  const g = {};
  for (const x of l.grep) g[x.streng] = { band: x.band, finger: x.finger };
  for (const n of l.apne) g[n] = "O";
  for (const n of l.dempet) g[n] = "X";
  return g;
};

/* ---------- akkordbildet ---------- */
const SG = 66, FG = 72, X0 = 64, Y0 = 112, R = 23, BAND = 4;
const kx = (k) => X0 + k * SG;
const midtY = (b) => (b ? Y0 + (b - 0.5) * FG : Y0 - 30);
function ramme(svg) {
  let s = "";
  STRENG.forEach((n, k) => {
    s += `<g class="st" data-streng="${n}"><rect class="spor" x="${kx(k) - 27}" y="6" width="54" height="${Y0 + BAND * FG}" rx="14"/>
      <text class="navn" x="${kx(k)}" y="28">${NAVN[n]}</text><text class="nr" x="${kx(k)}" y="49">${n}</text>
      <line class="snor" x1="${kx(k)}" x2="${kx(k)}" y1="${Y0}" y2="${Y0 + BAND * FG}" stroke-width="${1.4 + n * 0.4}"/></g>`;
  });
  for (let b = 1; b <= BAND; b++)
    s += `<g class="bd" data-band="${b}"><rect class="felt" x="${X0}" y="${Y0 + (b - 1) * FG + 4}" width="${5 * SG}" height="${FG - 6}"/>
      <text class="nr" x="26" y="${midtY(b) + 6}">${b}</text><line class="stav" x1="${X0}" x2="${kx(5)}" y1="${Y0 + b * FG}" y2="${Y0 + b * FG}"/></g>`;
  s += `<text class="nr" x="26" y="49">streng</text><text class="nr" x="26" y="${Y0 - 4}">bånd</text>
    <line class="sadel" x1="${X0}" x2="${kx(5)}" y1="${Y0}" y2="${Y0}"/><g class="tegn"></g><g class="velg"></g>`;
  svg.setAttribute("viewBox", `0 0 430 ${Y0 + BAND * FG + 10}`);
  svg.innerHTML = s;
}
function tegn(svg, grep, status = {}) {
  // Ligger samme finger over flere strenger i ett bånd, tegnes den som en strek
  let strek = "";
  for (let f = 1; f <= 4; f++) for (let b = 1; b <= BAND; b++) {
    const k = [...STRENG.keys()].filter((i) => grep[STRENG[i]]?.band === b && grep[STRENG[i]].finger === f);
    if (k.length > 1) strek += `<rect class="barre" x="${kx(k[0]) - R}" y="${midtY(b) - 15}" width="${(k.at(-1) - k[0]) * SG + 2 * R}" height="30" rx="15"/>`;
  }
  svg.querySelector(".tegn").innerHTML = strek + STRENG.map((n, k) => {
    const v = grep[n], kl = status[n] || "";
    if (!v) return "";
    if (v.band) return `<g class="prikk ${kl}" data-tegn="${n}"><circle cx="${kx(k)}" cy="${midtY(v.band)}" r="${R}"/><text x="${kx(k)}" y="${midtY(v.band) + 8}">${v.finger}</text></g>`;
    return `<text class="ox ${kl}" data-tegn="${n}" x="${kx(k)}" y="${midtY(0) + 10}">${v === "O" ? "O" : "✕"}</text>`;
  }).join("");
}
function punkt(svg, e) {
  const r = svg.getBoundingClientRect(), f = 430 / r.width;
  const x = (e.clientX - r.left) * f, y = (e.clientY - r.top) * f;
  const kol = Math.round((x - X0) / SG), band = y < Y0 - 3 ? 0 : Math.floor((y - Y0) / FG) + 1;
  return { x, y, kol, band, streng: STRENG[kol], inne: kol >= 0 && kol < 6 && y > Y0 - 56 && band <= BAND };
}
/* Slår strengene én og én, fra den tykkeste, og lyser opp den som klinger */
let spiller = [];
function stans() {
  spiller.forEach(clearTimeout);
  spiller = [];
  document.querySelectorAll(".klinger").forEach((x) => x.classList.remove("klinger"));
}
function spill(svg, grep, steg = 330) {
  stans();
  STRENG.forEach((n, i) => {
    spiller.push(setTimeout(() => {
      svg.querySelectorAll(".klinger").forEach((x) => x.classList.remove("klinger"));
      if (grep[n] && grep[n] !== "X") {
        svg.querySelector(`.st[data-streng="${n}"]`).classList.add("klinger");
        slaa(n, grep[n]);
      }
    }, i * steg));
  });
  spiller.push(setTimeout(stans, 6 * steg + 300));
}

/* ---------- 1 symbolene ---------- */
const C_DUR = tilGrep(AKKORDER.C.losninger[0]);
const sym = $("symBilde");
function belys(del, finger, streng, band) {
  for (const r of document.querySelectorAll("#symListe li")) r.classList.toggle("paa", r.dataset.del === del);
  sym.dataset.del = del || "";
  sym.querySelectorAll(".st").forEach((x) => x.classList.toggle("vis", del === "streng" && (!streng || +x.dataset.streng === streng)));
  sym.querySelectorAll(".bd").forEach((x) => x.classList.toggle("vis", del === "band" && (!band || +x.dataset.band === band)));
  sym.querySelectorAll(".prikk").forEach((x) => x.classList.toggle("svak", del === "finger" && !!finger && C_DUR[x.dataset.tegn].finger !== finger));
  document.querySelectorAll("#hand .fing").forEach((x) => x.classList.toggle("paa", del === "finger" && (!finger || +x.dataset.finger === finger)));
}
function symPek(e) {
  const p = punkt(sym, e), v = C_DUR[p.streng];
  if (Math.abs(p.y - Y0) < 9 && p.kol >= 0 && p.kol < 6) return belys("sadel");
  if (v?.band && Math.hypot(p.x - kx(p.kol), p.y - midtY(v.band)) < R + 3) return belys("finger", v.finger);
  if (p.inne && !p.band && (v === "O" || v === "X")) return belys(v);
  if (p.kol >= 0 && p.kol < 6 && (p.y < Y0 || Math.abs(p.x - kx(p.kol)) < 14)) return belys("streng", 0, p.streng);
  if (p.band >= 1 && p.band <= BAND) return belys("band", 0, 0, p.band);
  belys();
}
sym.addEventListener("pointermove", symPek);
sym.addEventListener("pointerdown", symPek);
sym.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && belys());
for (const r of document.querySelectorAll("#symListe li")) {
  r.addEventListener("pointerenter", () => belys(r.dataset.del));
  r.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && belys());
}
$("symHor").onclick = () => spill(sym, C_DUR);

/* ---------- 2 les bildet ---------- */
const LES = ["E", "Em", "E7", "A", "Am", "A7", "Am7", "D", "Dm", "D7", "G", "C"];
const les = $("lesBilde"), ANTALL = 10;
let q, nr, rette, forst, laast, sist = "", type = 0, videre;
const beskriv = (v) =>
  v === "O" ? "O betyr åpen streng: den klinger uten at du trykker." : v === "X" ? "✕ betyr mutet streng: den skal ikke klinge." :
  v ? `Prikken sier ${FINGER[v.finger]} i ${v.band}. bånd.` : "";
/* Hver spørsmålstype gir { tekst, valg? , riktig(svar) , forklar(svar) }. Uten valg svarer man ved å peke i bildet. */
const TYPER = [
  (g, tr) => { const s = tilfeldig(tr), v = g[s]; return {
    tekst: `Hvor skal ${FINGER[v.finger]} stå?`, riktig: (p) => p.streng === s && p.band === v.band,
    forklar: () => `Finn prikken med tallet ${v.finger}. Tallet er fingeren.`, fasit: `${stor(FINGER[v.finger])} står på streng ${s}, i ${v.band}. bånd.`, s }; },
  (g) => { const s = tilfeldig(STRENG), v = g[s]; return {
    tekst: `Hva gjør du med streng ${s}?`, valg: ["Trykker den ned", "Spiller den åpen", "Muter den"],
    riktig: (i) => i === (v === "O" ? 1 : v === "X" ? 2 : 0), forklar: () => `Finn tallet ${s} øverst, og se hva som står på den strengen.`, fasit: beskriv(v), s }; },
  (g, tr) => { const s = tilfeldig(tr), v = g[s]; return {
    tekst: `Hvilken finger trykker ned streng ${s}?`, valg: FINGER.slice(1).map(stor),
    riktig: (i) => i + 1 === v.finger, forklar: () => `Følg streng ${s} ned til prikken. 1 er pekefingeren, 4 er lillefingeren.`, fasit: beskriv(v), s }; },
  (g) => { const x = STRENG.filter((n) => g[n] === "X"), l = STRENG.filter((n) => g[n] === "O"), demp = x.length && Math.random() < 0.5;
    return { tekst: demp ? "Pek på en mutet streng." : "Pek på en åpen streng.",
      riktig: (p) => (demp ? x : l).includes(p.streng), forklar: (p) => `Streng ${p.streng}: ${beskriv(g[p.streng])}`, fasit: beskriv(demp ? "X" : "O") }; },
  (g, tr) => { const s = tilfeldig(tr), v = g[s]; return {
    tekst: `Hvilket bånd står ${FINGER[v.finger]} i?`, valg: ["1. bånd", "2. bånd", "3. bånd", "4. bånd"],
    riktig: (i) => i + 1 === v.band, forklar: () => "Tell rutene nedover fra den tykke streken. Tallet i prikken er fingeren, ikke båndet.", fasit: beskriv(v), s }; },
];
function lesRunde() { nr = 0; rette = 0; type = 0; nesteSporsmaal(); }
function nesteSporsmaal() {
  clearTimeout(videre);
  laast = false;
  if (nr === ANTALL) {
    laast = true;
    q = null;
    $("lesTeller").textContent = "Ferdig";
    $("lesTekst").textContent = `Du leste ${rette} av ${ANTALL} rett på første forsøk.`;
    $("lesSvar").textContent = rette >= 8 ? "Nå kan du symbolene. Prøv å bygge et grep selv." : "Ta en runde til, så sitter det bedre.";
    $("lesSvar").className = "svar";
    $("lesValg").innerHTML = '<button class="btn hoved" id="lesIgjen">Ny runde</button><button class="btn" id="lesBygg">Bygg grepet</button>';
    $("lesIgjen").onclick = lesRunde;
    $("lesBygg").onclick = () => vis("bygg");
    return;
  }
  let navn;
  do navn = tilfeldig(LES); while (navn === sist);
  sist = navn;
  const g = tilGrep(AKKORDER[navn].losninger[0]);
  q = TYPER[type++ % TYPER.length](g, STRENG.filter((n) => g[n].band));
  q.grep = g;
  forst = true;
  nr++;
  tegn(les, g);
  les.querySelector(".velg").innerHTML = "";
  les.classList.toggle("pekbar", !q.valg);
  $("lesNavn").textContent = AKKORDER[navn].fullt;
  $("lesTeller").textContent = `${nr} av ${ANTALL}`;
  $("lesTekst").textContent = q.tekst;
  $("lesSvar").textContent = q.valg ? "" : "Trykk på stedet i bildet.";
  $("lesSvar").className = "svar";
  $("lesValg").innerHTML = (q.valg || []).map((v, i) => `<button class="valg" data-i="${i}"><kbd>${i + 1}</kbd>${v}</button>`).join("");
  $("lesValg").querySelectorAll(".valg").forEach((b) => (b.onclick = () => svar(+b.dataset.i, b)));
}
function svar(s, knapp) {
  if (laast || !q) return;
  const ja = q.riktig(s);
  $("lesSvar").textContent = ja ? `Riktig. ${q.fasit}` : `Ikke helt. ${q.forklar(s)}`;
  $("lesSvar").className = "svar " + (ja ? "ja" : "nei");
  knapp?.classList.add(ja ? "ja" : "nei");
  if (!ja) return void (forst = false);
  laast = true;
  if (forst) rette++;
  const n = q.s || s.streng;
  if (n) { tegn(les, q.grep, { [n]: "ok" }); slaa(n, q.grep[n]); }
  videre = setTimeout(nesteSporsmaal, 2000);
}
les.addEventListener("pointermove", (e) => {
  if (!q || q.valg || laast) return;
  const p = punkt(les, e);
  les.querySelector(".velg").innerHTML = p.inne ? `<circle class="ring" cx="${kx(p.kol)}" cy="${midtY(p.band)}" r="${p.band ? R + 5 : 21}"/>` : "";
});
les.addEventListener("pointerleave", () => (les.querySelector(".velg").innerHTML = ""));
les.addEventListener("click", (e) => {
  const p = punkt(les, e);
  if (q && !q.valg && p.inne) svar(p);
});

/* ---------- 3 bygg grepet ---------- */
const byg = $("byggBilde");
let sett = 0, idx = 0, grep = {}, status = {}, klart = new Set(), oppskrift = true;
let ved = null;      // punktet markøren står over: { kol, band, stort }
let hvil = false;    // etter et valg vises symbolet til markøren flyttes videre
const akkord = () => AKKORDER[SETT[sett].akkorder[idx]];
const lik = (a, b) => a === b || (!!a?.band && a.band === b?.band && a.finger === b?.finger);
const treff = (l) => STRENG.reduce((s, n) => s + (lik(grep[n], l[n]) ? 2 : grep[n]?.band && grep[n].band === l[n]?.band ? 1 : 0), 0);
const maal = () => akkord().losninger.map(tilGrep).reduce((a, b) => (treff(b) > treff(a) ? b : a));

function tegnVelger() {
  const g = byg.querySelector(".velg");
  if (!ved || hvil) return void (g.innerHTML = "");
  const { kol, band, stort } = ved, n = STRENG[kol], naa = grep[n];
  const b = stort ? 156 : SG - 2, h = band ? (stort ? 156 : FG - 2) : stort ? 84 : 48;
  const x = Math.max(2, Math.min(428 - b, kx(kol) - b / 2)), y = Math.max(2, Math.min(Y0 + BAND * FG + 8 - h, midtY(band) - h / 2));
  const valg = band ? [1, 2, 3, 4] : ["O", "X"], rader = band ? 2 : 1;
  g.innerHTML = `<rect class="bunn" x="${x}" y="${y}" width="${b}" height="${h}" rx="14"/>` + valg.map((v, i) => {
    const cx = x + (i % 2) * (b / 2), cy = y + Math.floor(i / 2) * (h / rader), paa = band ? naa?.band === band && naa.finger === v : naa === v;
    return `<g class="ett${paa ? " paa" : ""}" data-v="${v}"><rect x="${cx + 2}" y="${cy + 2}" width="${b / 2 - 4}" height="${h / rader - 4}" rx="11"/>
      <text x="${cx + b / 4}" y="${cy + h / rader / 2 + (stort ? 11 : 7)}" ${stort ? 'style="font-size:32px"' : ""}>${v === "X" ? "✕" : v}</text></g>`;
  }).join("");
}
/* I et barregrep dekker fingeren alt mellom ytterpunktene, så eleven setter bare den første og den siste strengen */
function leggBarre() {
  for (const n of STRENG) if (grep[n]?.auto) delete grep[n];
  if (!akkord().form) return;
  for (let f = 4; f; f--) for (let b = 1; b <= BAND; b++) {
    const s = STRENG.filter((n) => grep[n]?.band === b && grep[n].finger === f && !grep[n].auto);
    if (s.length > 1) for (let n = s[0]; n > s.at(-1); n--) grep[n] ||= { band: b, finger: f, auto: true };
  }
}
function sett1(n, band, v) {
  const ny = v === "O" || v === "X" ? v : v && { band, finger: v };
  if (!ny || lik(grep[n], ny)) delete grep[n];
  else { grep[n] = ny; slaa(n, ny); }
  leggBarre();
  hvil = true;
  bedom();
}
function bedom() {
  const m = maal();
  // En streng som bare er dekket av barregrepet, mangler fortsatt en finger hvis det skal stå noe annet der
  const mangler = STRENG.filter((n) => !grep[n] || (grep[n].auto && !lik(grep[n], m[n]))), fullt = !mangler.length;
  status = {};
  const feil = [];
  let andre = 0;
  if (fullt) for (const n of STRENG) {
    if (lik(grep[n], m[n])) status[n] = "ok";
    else if (grep[n].band && grep[n].band === m[n].band) { status[n] = "nesten"; andre++; }
    else { status[n] = "feil"; feil.push(n); }
  }
  tegn(byg, grep, status);
  tegnVelger();
  // Oppskriften viser fingersettingen som ligger nærmest det eleven har satt
  $("oppskrift").innerHTML = STRENG.map((n) => `<li class="${lik(grep[n], m[n]) ? "gjort" : ""}"><b>Streng ${n}</b>${m[n] === "O" ? "åpen streng" : m[n] === "X" ? "mutet streng" : `${FINGER[m[n].finger]} i ${m[n].band}. bånd`}</li>`).join("");
  const f = $("byggSvar"), igjen = mangler.length;
  f.className = "svar";
  $("neste").classList.remove("hoved");
  if (!fullt) f.textContent = igjen === 6 ? "Alle seks strengene skal ha et tegn." : `${igjen} ${igjen === 1 ? "streng" : "strenger"} igjen.`;
  else if (feil.length) { f.className = "svar nei"; f.textContent = `Se på streng ${feil.join(", ").replace(/, (\d)$/, " og $1")} en gang til.`; }
  else if (andre) { f.className = "svar nesten"; f.textContent = "Alle står på rett sted, men en annen finger passer bedre der det er gult."; }
  else {
    f.className = "svar ja";
    klart.add(idx);
    const ferdig = klart.size === SETT[sett].akkorder.length;
    f.textContent = ferdig ? "Riktig. Nå har du bygd alle disse grepene." : `Riktig, dette er ${akkord().fullt}${akkord().form ? ` med ${akkord().form}-form` : ""}.`;
    $("neste").classList.add("hoved");
    chips();
    spiller.push(setTimeout(() => spill(byg, { ...grep }, 90), 450));
  }
}
function chips() {
  $("chips").innerHTML = SETT[sett].akkorder.map((a, i) => `<button class="chip${klart.has(i) ? " klar" : ""}" data-i="${i}" aria-current="${i === idx}">${AKKORDER[a].form ? AKKORDER[a].form + "-form" : AKKORDER[a].fullt}${klart.has(i) ? '<span aria-label="ferdig"> ✓</span>' : ""}</button>`).join("");
  $("chips").querySelectorAll("button").forEach((b) => (b.onclick = () => { idx = +b.dataset.i; nyttGrep(); }));
}
const visTips = () => ($("formtips").hidden = !(akkord().form || (akkord().tips && oppskrift)));
function nyttGrep() {
  stans();
  grep = {};
  ved = null;
  const a = akkord();
  visTips();
  $("formtips").textContent = a.tips || "";
  if (a.form) $("formtips").textContent = `Sett 1 på streng ${a.fra} og streng 1, så dekker pekefingeren alt imellom. Flytter du hele grepet to bånd ut, blir det ${a.flytt}.`;
  $("byggNavn").textContent = a.form ? `${a.fullt} med ${a.form}-form` : a.fullt;
  chips();
  bedom();
}
function neste() {
  const n = SETT[sett].akkorder.length;
  for (let k = 1; k <= n; k++) if (!klart.has((idx + k) % n)) { idx = (idx + k) % n; return nyttGrep(); }
  klart.clear();
  idx = 0;
  nyttGrep();
}
let peker = "mouse";
byg.addEventListener("mousedown", (e) => e.preventDefault()); // ingen ramme rundt bildet når man bruker mus
byg.addEventListener("pointerdown", (e) => (peker = e.pointerType), true);
byg.addEventListener("pointermove", (e) => {
  if (e.pointerType === "touch") return;
  const p = punkt(byg, e);
  if (!p.inne) { if (ved) { ved = null; tegnVelger(); } return; }
  if (ved && !ved.stort && ved.kol === p.kol && ved.band === p.band) return;
  ved = { kol: p.kol, band: p.band };
  hvil = false;
  tegnVelger();
});
// Ellers kan nedtrekkslisten eller en knapp fange tastene mens man peker i bildet
byg.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && document.activeElement !== byg && document.activeElement?.blur());
byg.addEventListener("pointerleave", (e) => { if (e.pointerType !== "touch") { ved = null; tegnVelger(); } });
byg.addEventListener("click", (e) => {
  const ett = e.target.closest(".ett");
  if (ett && ved) {
    const { kol, band, stort } = ved, v = ett.dataset.v;
    if (stort) ved = null;
    return sett1(STRENG[kol], band, band ? +v : v);
  }
  const p = punkt(byg, e);
  ved = p.inne ? { kol: p.kol, band: p.band, stort: peker === "touch" } : null;
  hvil = false;
  tegnVelger();
});
SETT.forEach((s, i) => $("sett").add(new Option(s.tittel, i)));
$("sett").onchange = (e) => { sett = +e.target.value; idx = 0; klart.clear(); nyttGrep(); };
$("visOppskrift").onclick = (e) => {
  oppskrift = !oppskrift;
  e.currentTarget.setAttribute("aria-expanded", oppskrift);
  e.currentTarget.textContent = oppskrift ? "Skjul" : "Vis";
  $("oppskrift").hidden = !oppskrift;
  $("utenat").hidden = oppskrift;
  visTips();
};
$("neste").onclick = neste;
$("byggHor").onclick = () => spill(byg, grep);
$("tom").onclick = () => { stans(); grep = {}; bedom(); };

/* ---------- faner og tastatur ---------- */
let fane = "sym";
function vis(f) {
  fane = f;
  stans();
  clearTimeout(videre);
  for (const s of ["sym", "les", "bygg"]) $(s).hidden = s !== f;
  document.querySelectorAll(".faner button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.f === f));
  if (f === "les") laast && q ? nesteSporsmaal() : nr || lesRunde();
  scrollTo(0, 0);
}
document.querySelectorAll(".faner button").forEach((b) => (b.onclick = () => vis(b.dataset.f)));
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches("select,input")) return;
  const t = e.key.toLowerCase();
  if (fane === "les" && q?.valg && +t >= 1 && +t <= q.valg.length) return svar(+t - 1, $("lesValg").children[+t - 1]);
  if (fane !== "bygg") return;
  const pil = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[t];
  if (pil && document.activeElement === byg) {
    e.preventDefault();
    ved = ved ? { kol: Math.max(0, Math.min(5, ved.kol + pil[0])), band: Math.max(0, Math.min(BAND, ved.band + pil[1])) } : { kol: 0, band: 1 };
    hvil = false;
    return tegnVelger();
  }
  if (!ved) return;
  const n = STRENG[ved.kol];
  if (t === "o" || t === "0") sett1(n, 0, "O");
  else if (t === "x") sett1(n, 0, "X");
  else if (ved.band && t >= "1" && t <= "4") sett1(n, ved.band, +t);
  else if ((t === "backspace" || t === "delete") && grep[n]) sett1(n, 0, null);
  else return;
  e.preventDefault();
});
for (const s of [sym, les, byg]) ramme(s);
tegn(sym, C_DUR);
nyttGrep();
