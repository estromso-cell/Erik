/* Akkordjakten: finn samme akkord på tre steder på halsen. Grepet selv ligger i grep.js. */
const MAAL = 3, TALL = ["ingen", "ett", "to"];
const AKKORDER = ["E", "A", "D", "G", "C", "F", "Em", "Am", "Dm"].map((navn) => {
  const moll = navn.endsWith("m"), rot = KRYSS.indexOf(navn[0]), roller = ["grunntone", moll ? "liten ters" : "stor ters", "kvint"];
  return { navn, lang: `${navn[0]}-${moll ? "moll" : "dur"}`, rot, steder: [], toner: [0, moll ? 3 : 4, 7].map((i, k) => ({ pc: (rot + i) % 12, navn: KRYSS[(rot + i) % 12], rolle: roller[k] })) };
});
let akkord = AKKORDER[0], hjelp = false;
let ferdig = false; // grepet er funnet, og neste trykk begynner på et nytt

const og = (l) => (l.length > 1 ? `${l.slice(0, -1).join(", ")} og ${l.at(-1)}` : l[0]);
const klinger = () => STRENG.filter((n) => baand(n) !== null).map((n) => ({ n, f: baand(n), pc: pc(n, baand(n)) }));
const med = (p) => akkord.toner.some((t) => t.pc === p);
const tomt = () => !barre && STRENG.every((n) => !sett[n]);
const utgangspunkt = () => (ferdig ? [{}, 0] : [sett, barre]);

/* To grep er på samme sted når de deler minst to fingerpunkter, eller når det ene er en del av det andre */
function sammeSted(a, b) {
  const like = a.filter((x) => b.includes(x)).length;
  return like >= Math.min(2, a.length, b.length);
}

/* ---------- er grepet riktig? ---------- */
function vurder() {
  const k = klinger(), feil = k.filter((x) => !med(x.pc)), mangler = akkord.toner.filter((t) => !k.some((x) => x.pc === t.pc));
  const punkter = k.filter((x) => x.f).map((x) => `${x.n}-${x.f}`);
  if (tomt()) return `Du trenger ${og(akkord.toner.map((t) => t.navn))}. Trykk på halsen, på et båndtall for barre, eller på «løs» for å mute.`;
  if (feil.length) return `Passer ikke: ${og(feil.map((x) => `${KRYSS[x.pc]} på streng ${x.n}`))}. Flytt tonen, eller mut strengen.`;
  if (mangler.length) return `Mangler ${og(mangler.map((t) => `${t.navn} (${t.rolle})`))}.`;
  if (!punkter.length) return "Sett minst én finger på halsen.";
  if (vanskelig()) return vanskelig();
  ferdig = true;
  if (akkord.steder.some((s) => sammeSted(s.punkter, punkter))) return `Riktig, men dette stedet har du funnet. Trykk et annet sted på halsen.`;
  const baandet = Math.min(...k.filter((x) => x.f).map((x) => x.f)), bass = k.reduce((a, b) => (MIDI[b.n] + b.f < MIDI[a.n] + a.f ? b : a));
  akkord.steder.push({ sett: { ...sett }, barre, punkter, baandet });
  const igjen = MAAL - akkord.steder.length, bassen = bass.pc === akkord.rot ? "" : ` ${KRYSS[bass.pc]} ligger nederst, så det skrives ${akkord.navn}/${KRYSS[bass.pc]}.`;
  $("tips").classList.add("riktig");
  return `Riktig!${bassen} ` + (igjen > 0 ? `Finn ${akkord.lang} ${TALL[igjen]} ${igjen === 1 ? "sted" : "steder"} til.` : igjen === 0 ? "Målet er nådd. Velg en ny akkord, eller finn flere steder." : `Nå har du ${akkord.steder.length} steder.`);
}

/* ---------- tegning ---------- */
const hals = new Grepsbrett("hals", {
  fradrag: 430,
  velg: (r, { touch } = {}) => {
    const ny = r && etter(r, ...utgangspunkt());
    if (!ny) return;
    ({ g: sett, b: barre } = ny);
    if (touch) hals.her = null;
    endret();
  },
  pek: (r) => peker(r),
});
const peker = (r) => hals.forslag(r, r && tone(r.n, r.f), ...utgangspunkt());
function endret(lyd = true) {
  ferdig = false;
  $("tips").classList.remove("riktig");
  $("tips").textContent = vurder();
  tegnAlt();
  peker(hals.her);
  if (lyd) hor();
}
function tegnAlt() {
  const k = klinger();
  $("navn").textContent = akkord.navn;
  $("oppdrag").textContent = `Finn ${akkord.lang} på tre steder`;
  $("toner").innerHTML = akkord.toner.map((t) => `<li class="${t.pc === akkord.rot ? "rot" : ""}${!tomt() && k.some((x) => x.pc === t.pc) ? " har" : ""}"><b>${t.navn}</b> ${t.rolle}</li>`).join("");
  $("funnet").innerHTML = akkord.steder.map((s, i) => `<button data-i="${i}" title="Vis og hør dette grepet">${s.baandet}. bånd</button>`).join("") + "<span aria-hidden=\"true\"></span>".repeat(Math.max(0, MAAL - akkord.steder.length));
  $("valg").innerHTML = AKKORDER.map((a, i) => `<button data-i="${i}" aria-pressed="${a === akkord}" aria-label="${a.lang}, ${a.steder.length} steder funnet">${a.navn}${a.steder.length ? `<small>${a.steder.length < MAAL ? a.steder.length : "✓"}</small>` : ""}</button>`).join("");
  let bak = "";
  for (const q of alleRuter(12)) {
    if (baand(q.n) === q.f || !med(pc(q.n, q.f)) || (q.f === 0 && sett[q.n])) continue;
    if (hjelp) bak += hals.navn(q.n, q.f, "", "lik");
    else if (akkord.steder.some((s) => s.punkter.includes(`${q.n}-${q.f}`))) bak += `<circle class="spor" cx="${hals.x(q.f)}" cy="${hals.y(q.n)}" r="8"/>`;
  }
  hals.tegn(bak, (p, f) => (ferdig ? "treff" : tomt() ? "lapp" : !med(p) ? "feiler" : p === akkord.rot ? "rot" : f ? "finger" : "lapp"), (p) => KRYSS[p]);
}

/* ---------- knapper og tastatur ---------- */
const tom = () => { sett = {}; barre = 0; };
$("valg").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  akkord = AKKORDER[b.dataset.i];
  tom();
  endret(false);
  $("valg").children[b.dataset.i].focus({ preventScroll: true });
};
$("funnet").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const s = akkord.steder[b.dataset.i];
  sett = { ...s.sett };
  barre = s.barre;
  ferdig = true;
  $("tips").classList.remove("riktig");
  $("tips").textContent = `${akkord.lang} fra ${s.baandet}. bånd. Trykk på halsen for å lete videre.`;
  tegnAlt();
  hor();
};
$("hor").onclick = hor;
$("tom").onclick = () => { tom(); endret(false); };
$("hjelp").onclick = (e) => { hjelp = !hjelp; e.currentTarget.setAttribute("aria-pressed", hjelp); tegnAlt(); };
hals.taster(() => endret(), () => ferdig && tom());
function ramme() {
  hals.ramme();
  tegnAlt();
}
liten.addEventListener("change", ramme);
ramme();
endret(false);
