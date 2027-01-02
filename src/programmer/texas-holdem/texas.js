{
const $ = (s, i = document) => i.querySelector(s), $$ = (s, i = document) => [...i.querySelectorAll(s)];
const TEGN = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A"];
const NAVN = ["toer", "treer", "firer", "femmer", "sekser", "sjuer", "åtter", "nier", "tier", "knekt", "dame", "konge", "ess"];
const FARGE = ["kløver", "ruter", "hjerter", "spar"];
const HENDER = ["Høyt kort", "Ett par", "To par", "Tre like", "Straight", "Flush", "Fullt hus", "Fire like", "Straight flush"];
const les = (s) => (s ? s.split(" ").map((k) => "23456789TJQKA".indexOf(k[0]) * 4 + "cdhs".indexOf(k[1])) : []);
const navn = (k) => `${FARGE[k & 3]} ${NAVN[k >> 2]}`;
const symbol = (k) => `<svg aria-hidden="true"><use href="#s${k & 3}"/></svg>`;
const rod = (k) => ((k & 3) === 1 || (k & 3) === 2 ? " rod" : "");
const kort = (k, kl = "", tagg = "span") => `<${tagg} class="t-kort${rod(k)} ${kl}" ${tagg === "span" ? 'role="img"' : `type="button" aria-pressed="${kl.includes("best")}" data-k="${k}"`} aria-label="${navn(k)}"><b aria-hidden="true">${TEGN[k >> 2]}</b>${symbol(k)}</${tagg}>`;
const bakside = '<span class="t-kort bak" role="img" aria-label="skjult kort"></span>';
const plass = '<span class="t-plass"></span>';
const brok = (a, b) => `<span class="t-brok" role="img" aria-label="${a} delt på ${b}"><span aria-hidden="true">${a}</span><span aria-hidden="true">${b}</span></span>`;
const tekst = (s) => s.replace(/\{(\d+)\/(\d+)\}/g, (_, a, b) => brok(a, b));
const des = (x, n) => x.toFixed(n).replace(".", ",").replace("-", "−");
const pst = (p, n = p < 0.01 ? 2 : p < 0.1 ? 1 : 0) => `${des(p * 100, n)}\u00a0%`;
const tall = (n) => n.toLocaleString("nb-NO");
const lager = (n, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(`texas-holdem:${n}`)); localStorage.setItem(`texas-holdem:${n}`, JSON.stringify(v)); } catch { return null; } };

// Hele kortstokken. «ute» er kort som ligger framme, «paa» er de gunstige.
const stokk = (ute, paa, knapp, under = "") => `<div class="t-stokk"><div ${knapp ? 'role="group" aria-label="Kortstokken"' : `role="img" aria-label="Kortstokken. ${paa.length} av ${52 - ute.length} kort er markert."`}>${[3, 2, 1, 0].flatMap((f) => [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0].map((r) => {
  const k = r * 4 + f, kl = `t-mini${rod(k)}${ute.includes(k) ? " ute" : ""}${paa.includes(k) ? " paa" : ""}`, inni = `<span aria-hidden="true">${TEGN[r]}</span>${symbol(k)}`;
  return knapp ? `<button type="button" class="${kl}" data-k="${k}" ${ute.includes(k) ? "disabled" : ""} aria-pressed="${paa.includes(k)}" aria-label="${navn(k)}">${inni}</button>` : `<span class="${kl}">${inni}</span>`;
})).join("")}</div>${under && `<p>${under}</p>`}</div>`;
const felles = (bord, best = [], ny = 5) => `<div class="t-felles">${[0, 1, 2, 3, 4].map((i) => (bord[i] === undefined ? plass : kort(bord[i], `${best.length ? (best.includes(bord[i]) ? "best" : "svak") : ""}${i >= ny ? " ny" : ""}`))).join("")}</div>`;

// Leser opp det nye for den som bruker skjermleser
const si = (e) => { $("#si").textContent = e?.textContent ?? ""; };

/* ---------- Lær ---------- */
const laer = $("#v-laer");
let klart = lager("laer") ?? [], steg = Math.max(0, LAER.findIndex((_, i) => !klart.includes(i))), L;
const nyttSteg = (i) => { steg = i; L = { valgt: [], feil: 0, melding: "", prov: [], tall: ["", ""], ferdig: false }; visLaer(); };
function visLaer(fokus) {
  const o = LAER[steg], hand = les(o.hand), bord = les(o.bord), ute = [...hand, ...bord];
  const gunstig = o.stokk ? Motor.resten(ute).filter((k) => (o.stokk.lys === "A" ? k >> 2 === 12 : (k & 3) === "cdhs".indexOf(o.stokk.lys))) : [];
  let v = "";
  if (o.slag === "fem") v = `<div class="t-bord"><div class="t-felles">${bord.map((k) => kort(k, L.valgt.includes(k) ? "best" : "", "button")).join("")}</div><div class="t-spiller"><span class="t-hvem"><b>Dine kort</b></span>${hand.map((k) => kort(k, L.valgt.includes(k) ? "best" : "", "button")).join("")}</div></div>`;
  else if (hand.length) v = `<div class="t-bord">${bord.length ? felles(bord) : ""}<div class="t-spiller"><span class="t-hvem"><b>Dine kort</b></span>${hand.map((k) => kort(k)).join("")}</div></div>`;
  // Før svaret er riktig, vises kortene som er brukt, men ikke hvilke som er gunstige
  if (o.slag === "stokk") v += stokk([], L.valgt, !L.ferdig, `<b>${L.valgt.length}</b> valgt av 52 kort`);
  else if (o.stokk) v += stokk(ute, L.ferdig ? gunstig : [], false, L.ferdig ? `<b>${gunstig.length} gunstige</b> av <b>${52 - ute.length} mulige</b>` : ute.length ? "Stiplede kort ligger allerede framme." : "Alle de 52 kortene.");
  let s = "";
  if (o.slag === "brok") s = `<form class="t-inn"><div><input inputmode="numeric" maxlength="3" autocomplete="off" aria-label="Gunstige, over brøkstreken" value="${L.tall[0]}" ${L.ferdig ? "disabled" : ""}><i></i><input inputmode="numeric" maxlength="3" autocomplete="off" aria-label="Mulige, under brøkstreken" value="${L.tall[1]}" ${L.ferdig ? "disabled" : ""}></div>${L.ferdig ? "" : '<button class="kn full">Sjekk svaret</button>'}</form>`;
  else if (o.slag === "valg") s = `<div class="t-svar">${o.valg.map(([t, r], i) => `<button type="button" data-v="${i}" class="${L.ferdig && r === 1 ? "rett" : L.prov.includes(i) ? "galt" : ""}" ${L.ferdig || L.prov.includes(i) ? "disabled" : ""}>${tekst(t)}</button>`).join("")}</div>`;
  else if (!L.ferdig) s = '<button type="button" class="kn full" data-sjekk>Sjekk svaret</button>';
  laer.innerHTML = `<div>${v}</div><div class="t-panel"><div class="t-steg">${LAER.map((x, i) => `<button type="button" data-steg="${i}" class="${klart.includes(i) ? "ok" : ""}" ${i === steg ? 'aria-current="step"' : ""} aria-label="Steg ${i + 1}: ${x.t}${klart.includes(i) ? ", ferdig" : ""}" title="${x.t}"></button>`).join("")}</div>
<div><small>Steg ${steg + 1} av ${LAER.length}</small><h2>${o.t}</h2></div><p>${tekst(o.f)}</p>${s}
<div>${L.ferdig ? `<div class="t-melding rett"><strong>${L.vist ? "Slik blir det" : "Riktig!"}</strong>${tekst(o.ok)}</div>` : L.melding ? `<div class="t-melding">${tekst(L.melding)}</div>` : ""}</div>
${L.ferdig && o.husk ? `<p class="t-husk">${o.husk}</p>` : ""}
<div class="t-knapper">${L.ferdig ? (steg < LAER.length - 1 ? '<button type="button" class="kn full" data-neste>Neste steg</button>' : '<a class="kn full" href="#spill">Spill mot professoren</a>') : L.feil > 1 ? '<button type="button" class="kn" data-vis>Vis svaret</button>' : ""}</div></div>`;
  si($(".t-melding", laer));
  if (fokus) $(fokus, laer)?.focus({ preventScroll: true });
}
const riktig = (vist) => { L.ferdig = true; L.vist = vist; if (!klart.includes(steg)) lager("laer", (klart = [...klart, steg])); visLaer("[data-neste],a.kn"); };
const galt = (m, fokus) => { L.feil++; L.melding = m; visLaer(fokus); };
laer.addEventListener("submit", (e) => {
  e.preventDefault();
  const [a, b] = (L.tall = $$("input", laer).map((i) => i.value.trim())).map(Number), o = LAER[steg], [x, y] = o.svar;
  if (!/^\d+$/.test(L.tall[0]) || !/^\d+$/.test(L.tall[1]) || !b) { L.melding = "Skriv et helt tall både over og under streken."; return visLaer("input"); }
  if (a * y === b * x) return riktig();
  galt(o.feil[`${a}/${b}`] ?? (a > b ? "En sannsynlighet kan aldri være større enn 1. Har du byttet om tallene?" : o.hint), "input");
});
laer.addEventListener("click", (e) => {
  const b = e.target.closest("button"), o = LAER[steg];
  if (!b) return;
  if (b.dataset.steg) nyttSteg(+b.dataset.steg);
  else if ("neste" in b.dataset) { nyttSteg(steg + 1); laer.scrollIntoView({ block: "start" }); }
  else if ("vis" in b.dataset) { if (o.fasit) L.valgt = les(o.fasit); if (o.svar) L.tall = o.svar; riktig(true); }
  else if (b.dataset.v) { const r = o.valg[b.dataset.v][1]; if (r === 1) riktig(); else { L.prov.push(+b.dataset.v); galt(r, ".t-svar button:not(:disabled)"); } }
  else if ("sjekk" in b.dataset) {
    const f = les(o.fasit);
    if (L.valgt.length === f.length && f.every((k) => L.valgt.includes(k))) riktig(); else galt(o.slag === "fem" && L.valgt.length !== 5 ? `Du har valgt ${L.valgt.length} kort. Velg fem.` : o.hint, "[data-sjekk]");
  } else if (b.dataset.k && !L.ferdig) { const k = +b.dataset.k; L.valgt = L.valgt.includes(k) ? L.valgt.filter((x) => x !== k) : [...L.valgt, k]; visLaer(`[data-k="${k}"]`); }
});

/* ---------- Hendene ---------- */
// Antall av de 133 784 560 måtene å få sju kort på
const ALLE7 = 133784560;
const LISTE = [
  ["Royal flush", "Fra tier til ess i samme farge.", "Ts Js Qs Ks As", 4324],
  ["Straight flush", "Fem kort på rad i samme farge.", "5h 6h 7h 8h 9h", 37260],
  ["Fire like", "Fire kort med samme verdi.", "Qc Qd Qh Qs 4c", 224848],
  ["Fullt hus", "Tre like og et par.", "Jc Jd Js 8h 8c", 3473184],
  ["Flush", "Fem kort i samme farge.", "2d 6d 9d Jd Kd", 4047644],
  ["Straight", "Fem kort på rad. Fargen er likegyldig.", "4c 5d 6s 7h 8c", 6180020],
  ["Tre like", "Tre kort med samme verdi.", "7c 7h 7s Kd 2c", 6461620],
  ["To par", "To forskjellige par.", "Th Tc 3s 3d Ah", 31433400],
  ["Ett par", "To kort med samme verdi.", "Kh Ks 9c 6d 3h", 58627800],
  ["Høyt kort", "Ingenting passer sammen. Høyeste kort teller.", "As Jd 8c 5h 2d", 23294460],
];
$("#v-hendene").innerHTML = `<h2>Jo sjeldnere hånden er, jo mer er den verdt</h2><p class="ingress">Øverst ligger hånden som slår alle andre. Søylene viser hvor ofte den dukker opp når alle sju kortene ligger framme.</p>
<ol class="t-hender">${LISTE.map(([n, t, k, a], i) => `<li><span class="nr">${i + 1}</span><span class="fem">${les(k).map((x) => kort(x)).join("")}</span><div class="tekst-"><h3>${n}</h3><p>${t}</p></div><div class="t-soyle"><b>${a / ALLE7 < 0.001 ? des((a / ALLE7) * 100, 3) + " %" : pst(a / ALLE7, a / ALLE7 < 0.01 ? 2 : 1)}</b><i style="width:${(a / 58627800) * 100}%"></i><small>1 av ${ALLE7 / a < 50 ? des(ALLE7 / a, 1) : tall(ALLE7 / a > 5000 ? Math.round(ALLE7 / a / 100) * 100 : Math.round(ALLE7 / a))}</small></div></li>`).join("")}</ol>
<details class="t-mer" style="margin-top:18px"><summary>Ser du noe rart nederst?</summary><p>«Høyt kort» er verdt minst, men er sjeldnere enn både ett par og to par. Rekkefølgen ble bestemt for fem kort, og der er høyt kort vanligst. Med sju kort å velge mellom blir det vanskelig å ikke få noe som passer sammen.</p></details>`;

/* ---------- Spill ---------- */
const spillet = $("#v-spill");
const S = Object.assign({ avvik: [], gode: 0, runder: 0, med: 0, vunnet: 0, stjerner: 0, rekke: 0, best: 0 }, lager("spill"));
const INNSATS = [10, 20, 40, 60];
let G;
function nyRunde() {
  const k = Motor.trekk(Motor.resten([]), 9);
  // professoren ser aldri på kortene sine, og innsatsen er helt tilfeldig. Derfor er regnestykket ærlig.
  G = { meg: k.slice(0, 2), storm: k.slice(2, 4), bord: k.slice(4, 9), fase: 0, svar: null, gjett: 50, regn: null, faatt: [], sats: INNSATS[Math.floor(Math.random() * 4)] };
}
const apent = () => G.bord.slice(0, G.fase === 0 ? 0 : G.fase === 1 ? 3 : G.fase < 4 ? 4 : 5);
function visBordet(ny = 5) {
  const b = apent(), slutt = G.fase === 4, v = slutt && [Motor.verdi([...G.meg, ...b]), Motor.verdi([...G.storm, ...b])];
  const best = slutt ? (v[0] >= v[1] ? Motor.besteFem([...G.meg, ...b]) : Motor.besteFem([...G.storm, ...b])) : [];
  const m = (k) => kort(k, slutt ? (best.includes(k) ? "best" : "svak") : "");
  const pott = 20 + (G.fase >= 3 ? G.sats : 0) + (slutt && G.med ? G.sats : 0);
  return `<div class="t-bord"><span class="t-potte"><small>Potten</small>${pott}</span><div class="t-spiller"><span class="t-hvem"><img class="t-storm" src="../../bilder/storm/${!slutt ? "17" : v[0] > v[1] ? "11" : v[0] < v[1] ? "08" : "16"}.webp" alt="" width="324" height="424"><b>Storm</b>${slutt ? HENDER[v[1] >> 20] : ""}</span>${slutt ? G.storm.map(m).join("") : bakside + bakside}</div>
${felles(b, best, ny)}<div class="t-spiller"><span class="t-hvem"><b>Du</b>${b.length ? HENDER[Motor.type([...G.meg, ...b])] : ""}</span>${G.meg.map(m).join("")}</div></div>`;
}
const maaler = (g, p) => { const plass = (x) => (x > 70 ? `right:${100 - x}%` : `left:${x}%`); return `<div class="t-maaler" style="--p:${p}%" aria-hidden="true"><small class="o" style="${plass(p)}">Riktig: ${Math.round(p)} %</small><i style="left:${g}%"></i><small class="u" style="${plass(g)}">Du: ${g} %</small></div>`; };
function hvorfor() {
  const b = apent(), s = G.svar;
  const mate = b.length === 4
    ? `<p>46 kort kan komme til slutt, og professoren kan da ha 990 ulike par av kort. Det blir 46 · 990 = ${tall(s.alle)} muligheter. Du vinner ${tall(s.vinn)} av dem${s.likt ? ` og får uavgjort i ${tall(s.likt)}. Uavgjort teller halvt` : ""}.</p>`
    : `<p>Her er det svært mange muligheter. Derfor har maskinen spilt hånden din ${tall(s.alle)} ganger mot tilfeldige kort. Du vant ${tall(s.vinn)} av dem${s.likt ? ` og fikk uavgjort i ${tall(s.likt)}. Uavgjort teller halvt` : ""}.</p>`;
  return mate;
}
/* Regnestykkene. Eleven setter dem opp selv, og appen gjør bare delingen. Det regnes ikke som hjelp, og det gjør
   heller ikke merking i kortstokken eller et galt forsøk. Bare hint koster: 3 stjerner uten, så 2, 1 og 0. */
const BONUS = 3;
const stjerner = (n) => `<span class="t-stjerner" role="img" aria-label="${n} av 3 stjerner"><span aria-hidden="true">${"★".repeat(n)}${"☆".repeat(3 - n)}</span></span>`;
function nyttRegnestykke() {
  const b = apent(), sett = 2 + b.length, n = 52 - sett;
  if (G.fase === 3) {
    const etter = 20 + 2 * G.sats;
    G.regn = { svar: [G.sats, etter], over: "Det du må betale", under: "Hele potten etterpå",
      tittel: `Professoren legger ${G.sats} poeng i potten`, tekst: `Nå ligger det <b>${20 + G.sats} poeng</b> der. Det koster deg <b>${G.sats}</b> å bli med til siste kort. Hvor ofte må du vinne for at det skal lønne seg? Sett opp regnestykket.`,
      hint: ["Over streken skriver du prisen din. Under streken skriver du hvor stor potten blir når du også har betalt.", `Potten blir ${20 + G.sats} + ${G.sats} = ${etter}. Hvor mye av dette er det du som betaler?`] };
  } else {
    const u = Motor.uts(G.meg, b), typer = {};
    for (const k of u) { const t = Motor.type([...G.meg, ...b, k]); typer[t] = (typer[t] ?? 0) + 1; }
    const liste = Object.entries(typer);
    G.regn = { svar: [u.length, n], uts: u, over: "Gunstige kort", under: "Mulige kort",
      tittel: "Hvor mange kort hjelper deg?", tekst: `Hvor stor er sannsynligheten for at <b>neste kort</b> gir deg en bedre hånd enn <b>${HENDER[Motor.type([...G.meg, ...b])].toLowerCase()}</b>? Sett opp regnestykket.`,
      hint: [`Under streken: 52 kort minus de ${sett} du ser. Over streken: ${liste.length ? `kortene som gir deg ${liste.map(([t]) => HENDER[t].toLowerCase()).join(" eller ")}` : "finnes det noe kort som gir deg en bedre hånd enn bordet gir alle"}${liste.length ? "." : "?"}`,
        liste.length ? `Så mange kort gir deg en bedre hånd: ${liste.map(([t, a]) => `${HENDER[t].toLowerCase()} ${a}`).join(", ")}. Legg sammen, og del på kortene du ikke har sett.` : "Ingen kort hjelper deg nå. Da er antallet gunstige 0."] };
  }
  Object.assign(G.regn, { tall: ["", ""], hjelp: 0, merket: [], melding: "", ferdig: false });
}
const utregnet = () => { const [a, b] = G.regn.tall; return /^\d+$/.test(a) && /^\d+$/.test(b) && +b ? `= ${pst(a / b, 1)}` : "= ? %"; };
const regnPanel = () => { const o = G.regn, igjen = 3 - o.hjelp; return `<div><small>${G.fase === 3 ? "Professoren satser uten å se på kortene sine" : ["", "Tre kort på bordet", "Fire kort på bordet"][G.fase]}</small><h2 tabindex="-1">${o.tittel}</h2></div><p>${o.tekst}</p>
<form class="t-inn t-regn"><div>${[o.over, o.under].map((t, i) => `<label><input inputmode="numeric" maxlength="3" autocomplete="off" value="${o.tall[i]}"><span>${t}</span></label>`).join("<i></i>")}</div><output>${utregnet()}</output><button class="kn full">Sjekk regnestykket</button></form>
${o.melding ? `<div class="t-melding">${o.melding}</div>` : ""}${o.hint.slice(0, o.hjelp).map((h, i) => `<div class="t-hint"><b>Hint ${i + 1}</b> ${h}</div>`).join("")}
<div class="t-belonning">${stjerner(igjen)}<button type="button" class="kn" data-gjor="hint">${o.hjelp < 2 ? (o.hjelp ? "Ett hint til" : "Gi meg et hint") : "Vis svaret"}</button></div>
${G.fase < 3 ? `<details class="t-mer"${G.apen ? " open" : ""}><summary>Hvilke kort teller?</summary><div><p>Et kort teller når det gir deg en bedre type hånd, for eksempel to par i stedet for ett par. Gir bordet alene den samme typen, teller det ikke. Da får professoren den også.</p><p>Merk gjerne kort i kortstokken mens du teller. Det koster ingen stjerner.</p></div></details>` : ""}`; };
const ferdigRegn = () => { const o = G.regn; return `${stjerner(o.fikk)} ${o.fikk === 3 ? "Uten hjelp!" : o.fikk ? `Riktig, med ${o.hjelp} hint` : "Her fikk du svaret"}`; };
function regnFerdig() {
  const o = G.regn;
  o.ferdig = true; o.fikk = 3 - o.hjelp;
  G.faatt.push(o.fikk);
  S.stjerner += o.fikk;
  S.rekke = o.fikk === 3 ? S.rekke + 1 : 0;
  S.best = Math.max(S.best, S.rekke);
  if (G.faatt.length === 3 && G.faatt.every((f) => f === 3)) S.stjerner += BONUS;
  lager("spill", S);
}
const VIDERE = ["Legg ut tre kort", "Legg ut ett kort til", "Se hva professoren satser"];
function visSpill({ ny, fokus } = {}) {
  let p;
  const pris = G.sats / (20 + 2 * G.sats);
  const regner = G.regn && !G.regn.ferdig;
  if (regner) p = regnPanel();
  else if (G.fase < 3 && !G.svar) p = `<div><small>${G.fase ? ferdigRegn() : "To kort på hånden"}</small><h2>Hvor stor er sjansen for at du vinner?</h2></div><p>${["Professoren har to kort du ikke ser. Fem kort skal komme på bordet.", "", ""][G.fase]}${G.fase ? `${brok(...G.regn.svar)} ≈ <b>${pst(G.regn.svar[0] / G.regn.svar[1])}</b> er sjansen for at neste kort gir deg en bedre hånd. Kanskje har du allerede den beste. Hva tror du?` : ""}</p>
<div class="t-gjett"><output for="gj">${G.gjett} %</output><input type="range" id="gj" min="0" max="100" value="${G.gjett}" aria-label="Sjansen for at du vinner, i prosent"><span><i>Umulig</i><i>Helt sikkert</i></span></div><div class="t-knapper"><button type="button" class="kn full" data-gjor="svar">Vis svaret</button></div>`;
  else if (G.fase < 3) {
    const d = Math.abs(G.gjett - Math.round(G.svar.p * 100));
    p = `<div><small>Sjansen din for å vinne</small><h2>${d <= 3 ? "Midt i blinken!" : d <= 10 ? "Ganske nær!" : d <= 20 ? "Et stykke unna." : "Langt unna denne gangen."}</h2><p>${d ? `Du bommet med ${d} prosentpoeng.` : "Du traff helt nøyaktig."}</p></div>${maaler(G.gjett, G.svar.p * 100)}
<div class="t-knapper"><button type="button" class="kn full" data-gjor="videre">${VIDERE[G.fase]}</button></div><details class="t-mer"><summary>Hvorfor?</summary><div>${hvorfor()}</div></details>`;
  } else if (G.fase === 3) p = `<div><small>${ferdigRegn()}</small><h2>Lønner det seg å bli med?</h2></div><p>Du må vinne minst ${brok(G.sats, 20 + 2 * G.sats)} = <b>${pst(pris)}</b> av gangene. Sjansen din er omtrent <b>${pst(G.svar.p)}</b>.</p>
<div class="t-knapper"><button type="button" class="kn full" data-gjor="med">Bli med</button><button type="button" class="kn full" data-gjor="kast">Kast kortene</button></div>`;
  else {
    const e = G.svar.p * (20 + 2 * G.sats) - G.sats, v = Math.sign(Motor.verdi([...G.meg, ...G.bord]) - Motor.verdi([...G.storm, ...G.bord]));
    const utfall = G.med ? ["Du tapte runden.", "Runden ble uavgjort.", "Du vant runden!"][v + 1] : ["Du ville ha tapt.", "Det ville blitt uavgjort.", "Du ville ha vunnet."][v + 1];
    const flaks = G.jevnt || G.godt === (G.med ? v >= 0 : v <= 0) ? "" : G.godt ? " Et godt valg kan gå galt én gang, men lønner seg i lengden." : " Denne gangen gikk det bra, men det var flaks. Gjør du det ofte, taper du på det.";
    p = `<div><small>${utfall}</small><h2>${G.jevnt ? "Begge valgene var omtrent like gode" : G.godt ? "Du tok et godt valg" : "Valget lønner seg ikke i lengden"}</h2></div>
<p>Du måtte vinne minst ${brok(G.sats, 20 + 2 * G.sats)} = <b>${pst(pris)}</b> av gangene. Sjansen din var <b>${pst(G.svar.p)}</b>.${flaks}</p>
<div class="t-melding${G.godt ? " rett" : ""}">Å bli med i 100 slike runder gir i snitt <b>${e >= 0 ? "pluss" : "minus"} ${tall(Math.round(Math.abs(e) * 100))} poeng</b>. Å kaste gir 0.</div>
<div class="t-fasit"><span>Regnestykkene dine</span>${G.faatt.map(stjerner).join(" ")}</div>${G.faatt.every((f) => f === 3) ? `<p class="t-husk">Hele runden uten hjelp! ${BONUS} stjerner i bonus</p>` : ""}
<div class="t-knapper"><button type="button" class="kn full" data-gjor="ny">Ny runde</button></div>
<details class="t-mer"><summary>Se utregningen</summary><div><p>${des(G.svar.p, 3)} · ${20 + 2 * G.sats} − ${G.sats} ≈ ${des(e, 1)} poeng i snitt per runde. Dette er den forventede verdien.</p><p>De 10 poengene du la inn først, er med i potten. De er brukt uansett hva du velger, og derfor teller de ikke som en pris nå.</p></div></details>`;
  }
  const visStokk = G.fase > 0 && G.fase < 3;
  const u = visStokk ? (regner ? G.regn.merket : G.regn.uts) : [];
  const snitt = S.avvik.length ? S.avvik.reduce((a, b) => a + b, 0) / S.avvik.length : null;
  spillet.innerHTML = `<div class="t-venstre">${visBordet(ny)}${visStokk ? stokk([...G.meg, ...apent()], u, regner, regner ? `Trykk på kortene du vil telle. Du har merket <b>${u.length}</b>.` : `Gule kort gir deg en bedre hånd: <b>${u.length} av ${52 - 2 - apent().length}</b>`) : ""}</div>
<div class="t-hoyre"><div class="t-panel">${p}</div><div class="t-poeng"><b>★ ${S.stjerner}</b><span>${S.rekke ? `${S.rekke} på rad uten hjelp` : "3 stjerner for hvert regnestykke uten hjelp"}${S.best > S.rekke ? `<small>Beste rekke: ${S.best}</small>` : ""}</span></div><div class="t-tall"><div><b>${snitt === null ? "–" : des(snitt, 0)}</b><small>prosentpoeng bom i snitt, siste ti</small></div><div><b>${S.gode} av ${S.runder}</b><small>gode valg</small></div><div><b>${S.vunnet} av ${S.med}</b><small>runder vunnet når du ble med</small></div></div>
<details class="t-mer" style="margin-top:12px"><summary>Regler</summary><div><p>Begge legger inn 10 poeng. Professoren satser én gang, etter det fjerde kortet på bordet. Den beste hånden av fem kort vinner.</p><p>Hvert regnestykke gir 3 stjerner når du klarer det uten hjelp. Hvert hint koster én. Å sette opp, merke kort og prøve på nytt er gratis. Klarer du hele runden uten hjelp, får du 3 ekstra.</p><p>Det handler om å gjette nær og velge klokt, ikke om å vinne flest runder. I vanlig Texas Hold'em satser spillerne fire ganger, og de ser på kortene sine.</p></div></details></div>`;
  if (fokus) { si($(".t-panel>div", spillet)); $(fokus, spillet)?.focus({ preventScroll: true }); }
}
spillet.addEventListener("input", (e) => { if (e.target.closest(".t-regn")) { G.regn.tall = $$(".t-regn input", spillet).map((i) => i.value.trim()); $(".t-regn output", spillet).textContent = utregnet(); } else if (e.target.id === "gj") { G.gjett = +e.target.value; $("output", spillet).textContent = `${G.gjett} %`; e.target.setAttribute("aria-valuetext", `${G.gjett} prosent`); } });
spillet.addEventListener("submit", (e) => {
  e.preventDefault();
  const o = G.regn, [a, b] = o.tall.map(Number), [x, y] = o.svar;
  if (o.tall.some((t) => !/^\d+$/.test(t)) || !b) o.melding = "Skriv et helt tall både over og under streken.";
  else if (a === 0 ? x === 0 && b === y : a * y === b * x) { regnFerdig(); return visSpill({ fokus: "#gj,[data-gjor]" }); }
  else o.melding = a > b ? "En sannsynlighet kan aldri være større enn 1. Har du byttet om tallene?" : "Ikke riktig ennå. Prøv igjen, det koster ingenting.";
  visSpill({ fokus: ".t-regn input" });
  si($(".t-melding", spillet));
});
spillet.addEventListener("toggle", (e) => { if (G.regn && !G.regn.ferdig && e.target.matches(".t-panel .t-mer")) G.apen = e.target.open; }, true);
spillet.addEventListener("click", (e) => {
  const k = e.target.closest(".t-mini")?.dataset.k;
  if (k && G.regn && !G.regn.ferdig) {
    const m = G.regn.merket;
    G.regn.merket = m.includes(+k) ? m.filter((x) => x !== +k) : [...m, +k];
    return visSpill({ fokus: `.t-mini[data-k="${k}"]` });
  }
  const g = e.target.closest("[data-gjor]")?.dataset.gjor;
  if (!g) return;
  let ny = 5;
  if (g === "hint") {
    const o = G.regn;
    o.hjelp++; o.melding = "";
    if (o.hjelp === 3) { o.tall = o.svar.map(String); regnFerdig(); }
    visSpill({ fokus: o.ferdig ? "#gj,[data-gjor]" : "[data-gjor=hint]" });
    if (!o.ferdig) si($$(".t-hint", spillet).at(-1));
    return;
  }
  if (g === "svar") {
    G.svar = Motor.sjanse(G.meg, apent());
    S.avvik = [...S.avvik, Math.abs(G.gjett - Math.round(G.svar.p * 100))].slice(-10);
    lager("spill", S);
  } else if (g === "videre") {
    ny = G.fase === 0 ? 0 : G.fase === 1 ? 3 : 5;
    G.fase++;
    if (G.fase < 3) G.svar = null;
    nyttRegnestykke();
  } else if (g === "ny") nyRunde();
  else {
    const pris = G.sats / (20 + 2 * G.sats);
    G.med = g === "med"; G.fase = 4; ny = 4;
    G.jevnt = Math.abs(G.svar.p - pris) < 0.005;
    G.godt = G.jevnt || G.svar.p > pris === G.med;
    S.runder++; S.gode += G.godt;
    if (G.med) { S.med++; S.vunnet += Motor.verdi([...G.meg, ...G.bord]) > Motor.verdi([...G.storm, ...G.bord]); }
    lager("spill", S);
  }
  visSpill({ ny, fokus: G.regn && !G.regn.ferdig ? ".t-panel h2" : "input,[data-gjor]" });
  // På mobil ligger bordet over panelet. Rull dit når det kommer nye kort.
  if (g !== "svar" && spillet.getBoundingClientRect().top < 0) spillet.scrollIntoView({ block: "start" });
});

/* ---------- Simuler ---------- */
const sim = $("#v-simuler"), MAKS = 100000;
const AA = les("Ah As"), FH = les("Ah 8h"), FB = les("Kh 3h Ts");
const HENDELSER = [
  { n: "Du får et par på hånden", p: 3 / 51, k: 2, treff: (k) => k[0] >> 2 === k[1] >> 2, r: "Det første kortet kan være hva som helst. Av de 51 som er igjen, har 3 samme verdi: {3/51} ≈ 5,9 %." },
  { n: "Du får to kort i samme farge", p: 12 / 51, k: 2, treff: (k) => (k[0] & 3) === (k[1] & 3), r: "Det første kortet kan være hva som helst. Av de 51 som er igjen, har 12 samme farge: {12/51} ≈ 23,5 %." },
  { n: "Du får minst ett ess på hånden", p: 1 - (48 * 47) / (52 * 51), k: 2, treff: (k) => k[0] >> 2 === 12 || k[1] >> 2 === 12, r: "Regn ut at det ikke kommer noe ess, og trekk fra: 1 − {48/52} · {47/51} ≈ 14,9 %." },
  { n: "Fire hjerter blir til flush med to kort igjen", p: 1 - (38 * 37) / (47 * 46), k: 2, uten: [...FH, ...FB], treff: (k) => (k[0] & 3) === 2 || (k[1] & 3) === 2, r: "Samme oppgave som i steg 7: 1 − {38/47} · {37/46} ≈ 35 %." },
  { n: "To ess slår professoren", p: 0.8495, k: 7, uten: AA, treff: (k) => { const b = k.slice(0, 5); return Motor.verdi([...AA, ...b]) > Motor.verdi([k[5], k[6], ...b]); }, r: "Her finnes det ingen kort utregning. Man må telle over to milliarder muligheter. Derfor er det nyttig å simulere. Svaret er omtrent 85 %." },
];
let H = 0, sum, n, kjor = 0, tips = 50, fasit = false;
const nullstill = () => { cancelAnimationFrame(kjor); kjor = 0; sum = new Int32Array(MAKS + 1); n = 0; fasit = false; };
const B = 640, HO = 340, V = 52, TOPP = 16, BUNN = 34;
function graf() {
  const p = HENDELSER[H].p, maks = [0.2, 0.5, 0.4, 0.7, 1][H], N = Math.max(n, 10);
  const x = (i) => V + ((B - V - 12) * i) / N, y = (v) => HO - BUNN - ((HO - TOPP - BUNN) * Math.min(v, maks)) / maks;
  const d = [];
  for (let j = 0, forrige = 0; j <= 300 && n; j++) { const i = Math.max(1, Math.round((n * j) / 300)); if (i !== forrige) d.push(`${d.length ? "L" : "M"}${x(i).toFixed(1)} ${y(sum[i] / i).toFixed(1)}`); forrige = i; }
  const deler = [0, 0.25, 0.5, 0.75, 1];
  return `<svg viewBox="0 0 ${B} ${HO}" role="img" aria-label="${n ? `Etter ${n} forsøk har det skjedd i ${pst(sum[n] / n, 1)} av dem.` : "Ingen forsøk ennå."}">
${deler.map((q) => `<path d="M${V} ${y(q * maks)}H${B - 12}" stroke="#e3cb97"/><text x="${V - 8}" y="${y(q * maks) + 5}" text-anchor="end">${des(q * maks * 100, 0)} %</text>`).join("")}
${[0, 0.5, 1].map((q) => `<text x="${x(q * N)}" y="${HO - 10}" text-anchor="${q === 1 ? "end" : q ? "middle" : "start"}">${tall(Math.round(q * N))}${q === 1 ? " forsøk" : ""}</text>`).join("")}
${fasit ? `<path d="M${V} ${y(p)}H${B - 12}" stroke="#2a1a10" stroke-width="2" stroke-dasharray="7 6"/><text x="${B - 12}" y="${y(p) - 9}" text-anchor="end" style="font-weight:700;fill:#2a1a10;paint-order:stroke;stroke:#fffaf0;stroke-width:5px">Utregnet: ${pst(p, 1)}</text>` : ""}
<path d="${d.join("")}" fill="none" stroke="#1c6240" stroke-width="2.5" stroke-linejoin="round"/>${n ? `<circle cx="${x(n)}" cy="${y(sum[n] / n)}" r="5" fill="#1c6240" stroke="#fffaf0" stroke-width="2"/>` : ""}
<g class="pek" visibility="hidden"><path stroke="#2a1a10" stroke-width="1"/><circle r="5" fill="#1c6240" stroke="#fffaf0" stroke-width="2"/></g></svg>`;
}
const visGraf = () => {
  const h = HENDELSER[H], punkter = [10, 100, 1000, 10000, 100000].filter((i) => i <= n);
  $(".t-graf", sim).innerHTML = `<h2>${n ? `${pst(sum[n] / n, 1)} av forsøkene` : "Ingen forsøk ennå"}<span>${n ? `Det skjedde ${tall(sum[n])} ganger på ${tall(n)} forsøk. Du tippet ${tips} %.` : "Velg hva du vil undersøke, tipp et svar og start."}</span></h2>${graf()}<div class="tips" hidden></div>
${punkter.length ? `<details class="t-mer"${G.tabell ? " open" : ""}><summary>Vis tallene</summary><table><thead><tr><th>Forsøk</th><th>Skjedde</th><th>Andel</th>${fasit ? "<th>Avstand til svaret</th>" : ""}</tr></thead><tbody>${punkter.map((i) => `<tr><td>${tall(i)}</td><td>${tall(sum[i])}</td><td>${pst(sum[i] / i, 1)}</td>${fasit ? `<td>${des(Math.abs(sum[i] / i - h.p) * 100, 1)}</td>` : ""}</tr>`).join("")}</tbody></table></details>` : ""}`;
};
const visUnder = () => { $(".under", sim).innerHTML = n < 100 ? `<p class="dus">Etter 100 forsøk kan du se utregningen.</p>` : fasit ? `<div class="t-melding rett">${tekst(HENDELSER[H].r)}</div><p class="t-husk">Jo flere forsøk, jo nærmere kommer andelen sannsynligheten</p>` : '<button type="button" class="kn" data-fasit>Vis utregningen</button>'; };
const visKnapper = () => $$("[data-n]", sim).forEach((b) => (b.disabled = !!kjor || n + +b.dataset.n > MAKS));
function visSim() {
  sim.innerHTML = `<div class="t-graf"></div><div class="t-panel"><div><h2>Prøv mange ganger</h2><p>Går det slik du tror?</p></div>
<fieldset class="t-hendelser"><legend>Hva vil du undersøke?</legend>${HENDELSER.map((h, i) => `<label><input type="radio" name="h" value="${i}" ${i === H ? "checked" : ""}>${h.n}</label>`).join("")}</fieldset>
<div class="t-gjett"><b>Hvor ofte tror du det skjer?</b><output for="tips">${tips} %</output><input type="range" id="tips" min="0" max="100" value="${tips}" aria-label="Tippet ditt i prosent"></div>
<div class="t-knapper">${[10, 100, 1000, 10000].map((a) => `<button type="button" class="kn full" data-n="${a}">${tall(a)} forsøk</button>`).join("")}<button type="button" class="kn" data-null>Start på nytt</button></div><div class="under"></div></div>`;
  visGraf(); visUnder();
}
sim.addEventListener("input", (e) => {
  if (e.target.id === "tips") { tips = +e.target.value; $("output", sim).textContent = `${tips} %`; if (n) $(".t-graf h2 span", sim).textContent = `Det skjedde ${tall(sum[n])} ganger på ${tall(n)} forsøk. Du tippet ${tips} %.`; }
  else if (e.target.name === "h") { H = +e.target.value; nullstill(); visGraf(); visUnder(); visKnapper(); }
});
sim.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if ("null" in b.dataset) { nullstill(); visGraf(); visUnder(); visKnapper(); }
  else if ("fasit" in b.dataset) { fasit = true; visGraf(); visUnder(); }
  else if (b.dataset.n && !kjor) {
    const h = HENDELSER[H], bunke = Motor.resten(h.uten ?? []), til = Math.min(MAKS, n + +b.dataset.n);
    const om = matchMedia("(prefers-reduced-motion:reduce)").matches ? 1 : 40, hopp = Math.ceil((til - n) / om);
    const tikk = () => {
      for (const m = Math.min(til, n + hopp); n < m; ) { Motor.trekk(bunke, h.k); n++; sum[n] = sum[n - 1] + (h.treff(bunke) ? 1 : 0); }
      kjor = n < til ? requestAnimationFrame(tikk) : 0;
      visGraf();
      if (!kjor) { visUnder(); visKnapper(); si($(".t-graf h2", sim)); b.focus({ preventScroll: true }); }
    };
    kjor = 1; visKnapper(); tikk();
  }
});
// Pek på linjen for å lese av
sim.addEventListener("pointermove", (e) => {
  const s = e.target.closest?.(".t-graf>svg"), t = $(".tips", sim), g = $(".pek", sim);
  if (!s || !n) { if (t) t.hidden = true; g?.setAttribute("visibility", "hidden"); return; }
  const r = s.getBoundingClientRect(), N = Math.max(n, 10), i = Math.max(1, Math.min(n, Math.round((((e.clientX - r.left) / r.width) * B - V) / (B - V - 12) * N)));
  const maks = [0.2, 0.5, 0.4, 0.7, 1][H], x = V + ((B - V - 12) * i) / N, y = HO - BUNN - ((HO - TOPP - BUNN) * Math.min(sum[i] / i, maks)) / maks;
  g.setAttribute("visibility", "visible"); $("path", g).setAttribute("d", `M${x} ${TOPP}V${HO - BUNN}`); $("circle", g).setAttribute("cx", x); $("circle", g).setAttribute("cy", y);
  t.hidden = false; t.textContent = `${tall(i)} forsøk: ${pst(sum[i] / i, 1)}`;
  const f = $(".t-graf", sim).getBoundingClientRect();
  t.style.left = `${Math.max(90, Math.min(f.width - 90, r.left - f.left + (x / B) * r.width))}px`; t.style.top = `${r.top - f.top + (y / HO) * r.height - 12}px`;
});
sim.addEventListener("toggle", (e) => { G.tabell = e.target.open; }, true);

/* ---------- Faner ---------- */
const VISNING = ["laer", "hendene", "spill", "simuler"];
function visFane() {
  const f = VISNING.includes(location.hash.slice(1)) ? location.hash.slice(1) : klart.length === LAER.length ? "spill" : "laer";
  for (const v of VISNING) $(`#v-${v}`).hidden = v !== f;
  for (const a of $$(".faner a")) a.hash === `#${f}` ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
  scrollTo(0, 0);
}
nyRunde(); nullstill();
nyttSteg(steg); visSpill(); visSim();
visFane();
addEventListener("hashchange", visFane);
}
