/* Akkordvinduet: sett fingre på halsen, og se hva akkorden heter.
   sett[streng] er tom (løs), "X" (mutet) eller båndet fingeren står i. barre er båndet pekefingeren dekker, eller 0. */
let sett = {}, barre = 0, overalt = false;

/* ---------- skrivemåte ---------- */
const ROT_DUR = ["C", "D♭", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
const ROT_MOLL = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "G♯", "A", "B♭", "B"];
const HVIT = [["C", 0], ["D", 2], ["E", 4], ["F", 5], ["G", 7], ["A", 9], ["B", 11]];
const ROLLE = ["grunntone", "liten none", "none", "liten ters", "stor ters", "kvart", "senket kvint", "kvint", "hevet kvint", "sekst", "liten septim", "stor septim"];
const STEG = [0, 1, 1, 2, 2, 3, 4, 4, 4, 5, 6, 6];
const LANG = {
  "": (r) => `${r}-dur`, m: (r) => `${r}-moll`, 5: (r) => `${r} kraftakkord: verken dur eller moll`,
  7: (r) => `${r}-dur med liten septim`, m7: (r) => `${r}-moll med liten septim`, maj7: (r) => `${r}-dur med stor septim`,
  add9: (r) => `${r}-dur med none`, madd9: (r) => `${r}-moll med none`, 6: (r) => `${r}-dur med sekst`, m6: (r) => `${r}-moll med sekst`,
  sus2: (r) => `${r} sus2: tersen er byttet med en sekund`, sus4: (r) => `${r} sus4: tersen er byttet med en kvart`,
};
/* Hver tone i akkorden skrives ut fra grunntonen, så C-moll får E♭ og ikke D♯ */
function toneI(rot, i, s) {
  let steg = STEG[i], rolle = ROLLE[i];
  if (s === "dim7" && i === 9) [steg, rolle] = [6, "forminsket septim"];
  if (s === "7♯9" && i === 3) [steg, rolle] = [1, "hevet none"];
  if (s === "sus2" && i === 2) rolle = "sekund";
  const nr = HVIT.findIndex((x) => x[0] === rot[0]), rotPc = (HVIT[nr][1] + (rot[1] === "♯" ? 1 : rot[1] === "♭" ? 11 : 0)) % 12;
  const p = (rotPc + i) % 12, [b, hvit] = HVIT[(nr + steg) % 7], avvik = ((p - hvit + 18) % 12) - 6;
  return { pc: p, rolle, navn: navn(b, avvik, p) };
}

/* Enkle navn: C♭ og E♯ skrives som B og F */
const navn = (b, avvik, p) => (avvik === 0 ? b : avvik === 1 && !"EB".includes(b) ? b + "♯" : avvik === -1 && !"CF".includes(b) ? b + "♭" : KRYSS[p]);

/* ---------- hva klinger ---------- */
const baand = (n, g = sett, b = barre) => (g[n] === "X" ? null : Math.max(g[n] || 0, b));
function finn(g = sett, b = barre) {
  const klang = STRENG.map((n) => ({ n, f: baand(n, g, b) })).filter((k) => k.f !== null).map((k) => ({ ...k, midi: MIDI[k.n] + k.f, pc: pc(k.n, k.f) }));
  if (!klang.length) return { klang };
  const bass = klang.reduce((x, y) => (y.midi < x.midi ? y : x)), funn = kjennAkkord(new Set(klang.map((k) => k.pc)), bass.pc);
  if (!funn) return { klang, bass, unike: [...new Set([...klang].sort((x, y) => x.midi - y.midi).map((k) => KRYSS[k.pc]))] };
  const s = funn.f.s, rot = (/^(m(?!aj)|dim)/.test(s) ? ROT_MOLL : ROT_DUR)[funn.rot];
  const toner = funn.f.iv.map((i) => toneI(rot, i, s)).filter((t) => klang.some((k) => k.pc === t.pc));
  const bassnavn = toner.find((t) => t.pc === bass.pc).navn;
  return { klang, bass, rot, s, toner, bassnavn, navn: rot + s + (bass.pc === funn.rot ? "" : "/" + bassnavn), lang: (LANG[s] || ((r) => `${r}${s}: ${funn.f.no}`))(rot) };
}

/* ---------- hva skjer når man trykker ---------- */
function etter(r) {
  const g = { ...sett };
  let b = barre;
  if (r.n === 0) {
    b = b === r.f ? 0 : r.f;
    for (const n of STRENG) if (g[n] <= b) delete g[n];
  } else if (r.f === 0) {
    if (g[r.n]) delete g[r.n];
    else g[r.n] = "X";
  } else if (g[r.n] === r.f) delete g[r.n];
  else if (r.f < b) return null;
  else if (r.f === b) { if (g[r.n]) delete g[r.n]; else return null; }
  else g[r.n] = r.f;
  return { g, b };
}
function velg(r) {
  const ny = r && etter(r);
  if (!ny) return;
  sett = ny.g;
  barre = ny.b;
  tegnAlt();
  hor();
}
let ur = [];
function hor() {
  ur.forEach(clearTimeout);
  ur = finn().klang.map((k, i) => setTimeout(() => slaa(k.n, { band: k.f }), i * 45));
}

/* ---------- tegning ---------- */
const hals = new Brett("hals", 12, { tall: true, fradrag: 362, velg: (r, { touch } = {}) => { velg(r); if (touch) hals.her = null; peker(hals.her); }, pek: (r) => peker(r) });
const linje = (f, kl) => `<rect class="stang ${kl}" x="${hals.x(f) - 23}" y="${hals.y(1) - 21}" width="46" height="${5 * RH + 42}" rx="23"/>`;
/* Bare løse strenger, eller bare barre, er ikke et grep ennå */
const urort = (g, b) => STRENG.every((n) => !g[n]) && (b ? "Bare barre så langt" : "Løse strenger");
function tegnAlt() {
  const a = finn(), start = urort(sett, barre);
  if (start) Object.assign(a, { navn: "–", lang: start, toner: null });
  const navnPaa = (p) => a.toner?.find((t) => t.pc === p)?.navn || KRYSS[p], rot = a.toner?.find((t) => t.rolle === "grunntone")?.pc;
  $("navn").textContent = a.navn || (a.unike ? a.unike.join(" ") : "–");
  $("navn").classList.toggle("toner", !a.navn);
  $("lang").textContent = a.lang || (!a.klang.length ? "Alle strengene er mutet" : a.unike.length === 1 ? "Bare én tone, ikke en akkord" : "Ingen vanlig akkord ennå");
  $("toner").innerHTML = (a.toner || []).map((t) => `<li class="${t.pc === rot ? "rot" : ""}"><b>${t.navn}</b> ${t.rolle}</li>`).join("");
  $("bass").textContent = start ? (barre ? "Sett de andre fingrene." : "Sett en finger på halsen.") : omGrepet(a, rot);
  let s = barre ? linje(barre, "") : "";
  if (overalt && a.toner) for (const q of alleRuter(12)) if (a.toner.some((t) => t.pc === pc(q.n, q.f)) && baand(q.n) !== q.f && !(q.f === 0 && sett[q.n])) s += hals.navn(q.n, q.f, "", "lik", navnPaa(pc(q.n, q.f)));
  for (const n of STRENG) {
    const f = baand(n);
    if (f === null) { s += `<circle class="lapp" cx="${hals.x(0)}" cy="${hals.y(n)}" r="17"/><text class="mutet" x="${hals.x(0)}" y="${hals.y(n) + 8}">✕</text>`; continue; }
    const p = pc(n, f);
    s += hals.navn(n, f, "", p === rot ? "rot" : f ? "finger" : "lapp", navnPaa(p));
  }
  hals.lag("tegn", s);
  hals.svg.querySelectorAll(".tallpille").forEach((x, i) => x.classList.toggle("paa", i + 1 === barre));
}
function omGrepet(a, rot) {
  if (!a.klang.length) return "Trykk i kolonnen «løs» for å åpne en streng.";
  const fingre = STRENG.filter((n) => sett[n] > 0).map((n) => sett[n]), antall = fingre.length + (barre ? 1 : 0), alle = barre ? [...fingre, barre] : fingre;
  if (antall > 4) return `Dette krever ${antall} fingre. Prøv barre, eller ta bort en finger.`;
  if (alle.length && Math.max(...alle) - Math.min(...alle) > 3) return "Fingrene står langt fra hverandre, så dette er vanskelig å ta.";
  if (!a.navn) return "";
  if (a.bass.pc === rot) return "Grunntonen ligger nederst.";
  // Kan man mute de tykkeste strengene og få grunntonen nederst?
  const g = { ...sett }, mut = [];
  for (const k of a.klang) {
    if (k.pc === rot) break;
    g[k.n] = "X";
    mut.push(k.n);
  }
  const b = finn(g), bedre = mut.length < 3 && b.rot === a.rot && b.s === a.s && b.bass.pc === rot;
  return `${a.bassnavn} ligger nederst.` + (bedre ? ` Mut streng ${mut.join(" og ")}, så blir det ${b.navn}.` : ` Grunntonen er ${a.rot}.`);
}
const START = "Trykk på halsen for å sette en finger. Trykk på et båndtall for barre, eller på «løs» for å mute strengen.";
function peker(r) {
  const ny = r && etter(r);
  if (!r) $("tips").textContent = STRENG.some((n) => sett[n]) || barre ? "Trykk på det samme punktet igjen for å ta det bort." : START;
  if (!ny) { hals.lag("velg", ""); if (r) $("tips").textContent = "Barregrepet dekker allerede dette punktet."; return; }
  const a = finn(ny.g, ny.b), blir = a.navn ? `blir det ${a.navn}` : a.klang.length ? `klinger ${a.unike.join(" ")}` : "klinger ingenting";
  let gjor;
  if (r.n === 0) gjor = barre === r.f ? "Ta bort barre" : `Legg barre i ${r.f}. bånd`;
  else if (r.f === 0) gjor = sett[r.n] === "X" ? `Åpne streng ${r.n}` : sett[r.n] ? "Ta bort fingeren" : `Mut streng ${r.n}`;
  else gjor = sett[r.n] === r.f ? "Ta bort fingeren" : `Sett en finger på ${KRYSS[pc(r.n, r.f)]}`;
  $("tips").textContent = urort(ny.g, ny.b) ? `${gjor}.` : `${gjor}, så ${blir}.`;
  const tar = r.n && (r.f === 0 || sett[r.n] === r.f);
  hals.lag("velg", r.n === 0 ? (barre === r.f ? "" : linje(r.f, "kan")) : tar ? `<rect class="ring" x="${hals.x(r.f) - 23}" y="${hals.y(r.n) - 20}" width="46" height="40" rx="20"/>` : hals.navn(r.n, r.f, "", "kan", a.toner?.find((t) => t.pc === pc(r.n, r.f))?.navn));
}

/* ---------- knapper og tastatur ---------- */
$("hor").onclick = hor;
$("tom").onclick = () => { sett = {}; barre = 0; tegnAlt(); peker(null); };
$("alle").onclick = (e) => { overalt = !overalt; e.currentTarget.setAttribute("aria-pressed", overalt); tegnAlt(); };
document.addEventListener("keydown", (e) => {
  const r = hals.her, t = e.key.toLowerCase();
  if (!r || e.ctrlKey || e.metaKey || e.altKey) return;
  if (t === "x" && r.n) sett[r.n] = "X";
  else if (t === "o" && r.n) delete sett[r.n];
  else if (t === "b" && r.f) ({ g: sett, b: barre } = etter({ n: 0, f: r.f }));
  else return;
  tegnAlt();
  hor();
  peker(r);
});
function ramme() {
  hals.ramme();
  // Båndtallene er knapper for barre
  hals.svg.querySelector(".ruter").innerHTML = Array.from({ length: 12 }, (_, i) => `<rect class="tallpille" x="${hals.x(i + 1) - 19}" y="2" width="38" height="26" rx="13"/>`).join("");
  tegnAlt();
}
liten.addEventListener("change", ramme);
ramme();
peker(null);
