/* Akkordkart: akkordene i alle tonearter, med Nashville-tall, og en egen akkordrekke.
   En rekke lagres som plasser i tonearten, ikke som akkorder. Derfor kan den flyttes. */
const BOKSTAV = [["C", 0], ["D", 2], ["E", 4], ["F", 5], ["G", 7], ["A", 9], ["B", 11]];
const KIND = { dur: "", moll: "m", dim: "°" };
/* Samme rad har de samme akkordene i dur og moll: C-dur og A-moll står på samme sted */
const TONEARTER = {
  dur: ["C", "G", "D", "A", "E", "B", "F♯", "D♭", "A♭", "E♭", "B♭", "F"],
  moll: ["A", "E", "B", "F♯", "C♯", "G♯", "D♯", "B♭", "F", "C", "G", "D"],
};
/* t = tall, r = romertall, s = steg i skalaen, h = halvtoner fra grunntonen, k = klang, o = oppgave */
const PLASSER = {
  dur: [
    { t: "1", r: "I", s: 0, h: 0, k: "dur", o: "hjem", om: "Her er musikken hjemme og hviler. Mange sanger starter og slutter her." },
    { t: "2m", r: "ii", s: 1, h: 2, k: "moll", o: "bort", om: "En myk vei bort fra hjem. Går ofte videre til 5." },
    { t: "3m", r: "iii", s: 2, h: 4, k: "moll", o: "mellom", om: "En mellomfarge. Passer godt på vei til 6m eller 4." },
    { t: "4", r: "IV", s: 3, h: 5, k: "dur", o: "bort", om: "Åpner musikken og går bort fra hjem." },
    { t: "5", r: "V", s: 4, h: 7, k: "dur", o: "spenning", om: "Skaper spenning som vil hjem til 1." },
    { t: "6m", r: "vi", s: 5, h: 9, k: "moll", o: "hjem", om: "Ligner på hjem, men med en tristere farge." },
    { t: "7°", r: "vii°", s: 6, h: 11, k: "dim", o: "spenning", om: "Urolig og sjelden brukt. Vil hjem til 1." },
  ],
  moll: [
    { t: "1m", r: "i", s: 0, h: 0, k: "moll", o: "hjem", om: "Her er musikken hjemme og hviler. Mange sanger starter og slutter her." },
    { t: "2°", r: "ii°", s: 1, h: 2, k: "dim", o: "bort", om: "Urolig og sjelden brukt. Går gjerne videre til 5." },
    { t: "♭3", r: "III", s: 2, h: 3, k: "dur", o: "hjem", om: "Et lyst punkt i mollen. Ligner på hjem, men gladere." },
    { t: "4m", r: "iv", s: 3, h: 5, k: "moll", o: "bort", om: "Går bort fra hjem, med en mørk farge." },
    { t: "5m", r: "v", s: 4, h: 7, k: "moll", o: "spenning", om: "Mild spenning. Drar bare litt mot hjem." },
    { t: "5", r: "V", s: 4, h: 7, k: "dur", o: "spenning", om: "Lånt inn i mollen fordi den drar sterkere hjem til 1m enn 5m gjør." },
    { t: "♭6", r: "VI", s: 5, h: 8, k: "dur", o: "bort", om: "Varm og stor. Går ofte videre til ♭7." },
    { t: "♭7", r: "VII", s: 6, h: 10, k: "dur", o: "spenning", om: "Skyver mot 1m eller ♭3. Mye brukt i rock." },
  ],
};
const OPPGAVE = { hjem: "Hjem", bort: "Bort", spenning: "Spenning", mellom: "Mellom" };
const FORSLAG = { dur: [["1", "5", "6m", "4"], ["1", "6m", "4", "5"], ["2m", "5", "1"]], moll: [["1m", "♭6", "♭3", "♭7"], ["1m", "4m", "5", "1m"], ["♭6", "♭7", "1m"]] };
const MAKS = 8;

let modus = "dur", valgt = 0, rekka = [], ur = [];
const pcAv = (navn) => (BOKSTAV.find((b) => b[0] === navn[0])[1] + (navn[1] === "♯" ? 1 : navn[1] === "♭" ? 11 : 0)) % 12;
/* Riktig skrivemåte: hver tone i skalaen får sin egen bokstav */
function akkordAv(rad, p, m = modus) {
  const grunn = TONEARTER[m][rad], pc = (pcAv(grunn) + p.h) % 12;
  const [b, hvit] = BOKSTAV[(BOKSTAV.findIndex((x) => x[0] === grunn[0]) + p.s) % 7];
  const avvik = ((pc - hvit + 18) % 12) - 6;
  return { navn: b + (avvik > 0 ? "♯" : avvik < 0 ? "♭" : "") + KIND[p.k], pc, k: p.k, t: p.t };
}
const plass = (t) => PLASSER[modus].find((p) => p.t === t);
const toneart = (rad, m = modus) => `${TONEARTER[m][rad]}-${m}`;
const lyder = (a) => a.pc + a.k;

/* ---------- lyd ---------- */
function klang(a) {
  const terts = a.k === "dur" ? 4 : 3, kvint = a.k === "dim" ? 6 : 7, bass = 40 + ((a.pc + 8) % 12);
  [0, kvint, 12, 12 + terts, 12 + kvint].forEach((i, n) => slaa(6, { band: bass + i - 40 }, n * 0.03));
}
function stans() {
  ur.forEach(clearTimeout);
  ur = [];
  $("spill").textContent = "Spill";
  document.querySelectorAll(".naa").forEach((x) => x.classList.remove("naa"));
}
function spill() {
  if (ur.length) return stans();
  const liste = rekka.map((t) => akkordAv(valgt, plass(t)));
  liste.forEach((a, i) => ur.push(setTimeout(() => {
    document.querySelectorAll(".ledd").forEach((x, j) => x.classList.toggle("naa", i === j));
    klang(a);
  }, i * 1300)));
  ur.push(setTimeout(stans, liste.length * 1300));
  $("spill").textContent = "Stopp";
}

/* ---------- kartet ---------- */
function tegnKart() {
  const p = PLASSER[modus];
  $("kart").innerHTML = `<caption class="skjult">Akkordene i alle ${modus}tonearter</caption><thead><tr><th scope="col">Toneart</th>${p.map((x) => `<th scope="col"><b>${x.t}</b><small>${OPPGAVE[x.o]}</small></th>`).join("")}</tr></thead><tbody>` +
    TONEARTER[modus].map((n, r) => `<tr class="${r === valgt ? "valgt" : ""}"><th scope="row"><button data-r="${r}" aria-pressed="${r === valgt}" aria-label="Velg ${toneart(r)}">${n}${KIND[modus]}</button></th>${p.map((x, i) => {
      const a = akkordAv(r, x);
      return `<td><button class="${x.o}_" data-r="${r}" data-i="${i}" data-lyd="${lyder(a)}">${a.navn}</button></td>`;
    }).join("")}</tr>`).join("") + "</tbody>";
}
function velgRad(r) {
  valgt = r;
  document.querySelectorAll("#kart tbody tr").forEach((x, i) => { x.classList.toggle("valgt", i === r); x.querySelector("button").setAttribute("aria-pressed", i === r); });
}
function vis(knapp) {
  document.querySelectorAll("#kart .her,#kart .lik").forEach((x) => x.classList.remove("her", "lik"));
  if (!knapp) return void si(`Du er i <b>${toneart(valgt)}</b>. Akkordene i samme rad passer sammen. Trykk på dem for å lage en rekke.`);
  const r = +knapp.dataset.r;
  if (!knapp.dataset.i) return void si(r === valgt ? `Du er i <b>${toneart(r)}</b>. ${soster(r)}` : `<b>${toneart(r)}</b>. Trykk for å ${rekka.length ? "flytte rekka hit. Tallene blir de samme." : "velge denne tonearten."} ${soster(r)}`);
  const i = +knapp.dataset.i, p = PLASSER[modus][i], a = akkordAv(r, p);
  const andre = [...document.querySelectorAll(`#kart [data-lyd="${knapp.dataset.lyd}"]`)].filter((x) => x !== knapp);
  andre.forEach((x) => x.classList.add("lik"));
  knapp.classList.add("her");
  document.querySelectorAll("#kart thead th")[i + 1].classList.add("her");
  si(`<b>${a.navn}</b> er <b>${p.t}</b> i ${toneart(r)}. ${p.om}${andre.length ? ` Den finnes også i ${ramse(andre.map((x) => `${toneart(+x.dataset.r)} (${PLASSER[modus][x.dataset.i].t})`))}.` : ""}`);
}
/* Teksten over kartet. Navn som D♯-moll skal ikke deles mellom to linjer */
const si = (t) => ($("info").innerHTML = t.replace(/[A-G][♯♭]?-(dur|moll)/g, "<span>$&</span>"));
const soster = (r) => { const m = modus === "dur" ? "moll" : "dur"; return `Den deler akkorder med ${toneart(r, m)}.`; };
const ramse = (l) => l.length < 2 ? l[0] : `${l.slice(0, -1).join(", ")} og ${l.at(-1)}`;

/* ---------- rekka ---------- */
function tegnRekke() {
  stans();
  $("rekke").innerHTML = rekka.length
    ? rekka.map((t, i) => { const p = plass(t), a = akkordAv(valgt, p); return `<button class="ledd ${p.o}_" data-i="${i}" aria-label="Ta bort ${a.navn}" title="Ta bort">${a.navn}<small>${t}</small></button>`; }).join("")
    : `<p>Lag en rekke, eller start med</p>${FORSLAG[modus].map((f, i) => `<button class="chip" data-f="${i}">${f.join(" – ")}</button>`).join("")}`;
  $("spill").disabled = $("tom").disabled = !rekka.length;
}
function leggTil(t) {
  klang(akkordAv(valgt, plass(t)));
  if (rekka.length === MAKS) return void ($("info").textContent = "Rekka er full. Trykk på en akkord i rekka for å ta den bort.");
  rekka.push(t);
  tegnRekke();
}
$("rekke").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.f) { rekka = [...FORSLAG[modus][b.dataset.f]]; tegnRekke(); return spill(); }
  rekka.splice(+b.dataset.i, 1);
  tegnRekke();
});
$("spill").onclick = spill;
$("tom").onclick = () => { rekka = []; tegnRekke(); };

const kartet = $("kart");
kartet.addEventListener("pointerover", (e) => e.pointerType === "mouse" && vis(e.target.closest("button")));
kartet.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && vis());
kartet.addEventListener("focusin", (e) => e.target.matches(":focus-visible") && vis(e.target));
kartet.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const r = +b.dataset.r;
  if (!b.dataset.i) { velgRad(r); tegnRekke(); vis(b); return rekka.length ? spill() : klang(akkordAv(r, PLASSER[modus][0])); }
  const p = PLASSER[modus][b.dataset.i];
  if (!rekka.length && r !== valgt) velgRad(r); // den første akkorden bestemmer tonearten
  vis(b);
  if (r === valgt) return leggTil(p.t);
  klang(akkordAv(r, p));
  si($("info").innerHTML + ` Rekka di er i ${toneart(valgt)}. Trykk på <b>${TONEARTER[modus][r]}${KIND[modus]}</b> til venstre for å flytte den.`);
});

/* Mellom dur og moll beholdes akkordene, men de får nye tall. Den lånte 5 i moll har ingen plass i durkartet. */
function byttModus(m) {
  if (m === modus) return;
  const gamle = rekka.map((t) => lyder(akkordAv(valgt, plass(t))));
  modus = m;
  rekka = gamle.map((l) => PLASSER[m].find((p) => lyder(akkordAv(valgt, p)) === l)?.t);
  const borte = rekka.filter((t) => !t).length;
  rekka = rekka.filter(Boolean);
  document.querySelectorAll(".faner button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.m === m));
  tegnKart();
  tegnRekke();
  vis();
  if (gamle.length) si(`Rekka er nå i <b>${toneart(valgt)}</b>. Akkordene er de samme, men tallene er nye.${borte ? ` ${borte === 1 ? "Én akkord" : borte + " akkorder"} hører ikke til her og ble tatt bort.` : ""}`);
}
document.querySelectorAll(".faner button").forEach((b) => (b.onclick = () => byttModus(b.dataset.m)));
/* Tastene 1 til 7 legger til akkorden med det tallet */
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || !/^[1-7]$/.test(e.key)) return;
  leggTil(PLASSER[modus].find((p) => p.t.includes(e.key)).t);
});
tegnKart();
tegnRekke();
vis();
