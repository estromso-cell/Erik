// Lær sudoku: eleven prøver selv, og får forklaringen etterpå. Alle brett er deler av samme ferdige løsning.
{
const FASIT = ["534678912", "672195348", "198342567", "859761423", "426853791", "713924856", "961537284", "287419635", "345286179"];
// rader/kol: hvilken del av brettet som vises. skjul: tomme ruter. maal: ruten eleven skal fylle. omr: det som lyser.
const STEG = [
  { t: "Tallene 1 til 9", f: "I en rad skal hvert tall fra 1 til 9 stå nøyaktig én gang. Hvilket tall mangler i raden som lyser?",
    skjul: ["04", "11", "17", "20", "25", "33", "38", "46", "52", "55", "61", "64", "70", "78", "83", "87"], maal: "04", omr: (r) => r === 0, svar: [4, 7, 9],
    ok: "7 var det eneste som manglet. Det samme gjelder alle de ni radene." },
  { t: "Kolonner", f: "Regelen gjelder også nedover. Hvilket tall mangler i kolonnen som lyser?",
    skjul: ["02", "07", "13", "16", "21", "28", "34", "40", "45", "50", "57", "63", "66", "72", "75", "81", "88"], maal: "40", omr: (r, k) => k === 0, svar: [3, 4, 6],
    ok: "Kolonnen manglet 4. Nå kan du to av de tre reglene." },
  { t: "Bokser", f: "Brettet er delt i ni bokser med tykke streker rundt. Også her skal alle tallene være med. Hva mangler i boksen som lyser?",
    skjul: ["01", "05", "12", "18", "23", "30", "37", "44", "51", "56", "62", "68", "73", "76", "80", "84"], maal: "44", omr: (r, k) => r > 2 && r < 6 && k > 2 && k < 6, svar: [5, 6, 8],
    ok: "5 manglet. Det er hele spillet: rad, kolonne og boks, aldri samme tall to ganger." },
  { t: "Bruk alle tre", f: "Sjelden mangler bare ett tall. Se på ruten med ramme. Raden, kolonnen og boksen stenger for hvert sitt tall. Hvilket er igjen?",
    skjul: ["00", "02", "11", "17", "20", "21", "26", "31", "35", "38", "40", "43", "47", "52", "54", "58", "60", "65", "67", "71", "74", "76", "82", "85", "88"], maal: "11", omr: (r, k) => r === 1 || k === 1 || (r < 3 && k < 3), svar: [3, 4, 7],
    ok: "3 står alt i raden, og 4 står alt i kolonnen. Bare 7 er ledig. Slik tenker du gjennom hele brettet." },
  { t: "Usikker? Skriv notater", f: "Trykk på Notater i spillet, så blir tallene små. I ruten med ramme passet både 2 og 4. Nå har det kommet en 2 i raden som lyser. Hvilket tall er igjen?",
    skjul: ["03", "08", "10", "15", "22", "27", "32", "36", "41", "46", "53", "57", "61", "64", "66", "70", "78", "82", "84"], maal: "36", omr: (r) => r === 3, notat: "2 4", svar: [2, 4],
    ok: "Da kan 2 strykes, og 4 må stå der. Står du fast, trykk Hint. Da får du vite hvorfor tallet må stå der, ikke bare hvilket det er." },
];
const boks = document.getElementById("laer"), rot = document.getElementById("root"), LAGER = "sudoku-laert";
let nr = 0, lost = false;

function vis() {
  const s = STEG[nr];
  let brett = "";
  for (let r = 0; r < 9; r++) for (let k = 0; k < 9; k++) {
    const id = `${r}${k}`, maal = id === s.maal, tom = s.skjul.includes(id) && !(maal && lost);
    brett += `<span class="${[s.omr(r, k) && "omr", maal && !lost && "rute", maal && lost && "omr ny", maal && !lost && s.notat && "smaa", k % 3 === 2 && k < 8 && "hoyre", r % 3 === 2 && r < 8 && "under"].filter(Boolean).join(" ")}">${tom ? (maal && s.notat ? s.notat : "") : FASIT[r][k]}</span>`;
  }
  const sist = nr === STEG.length - 1;
  boks.innerHTML = `<div id="laerbrett" style="grid-template:repeat(9,minmax(0,1fr))/repeat(9,minmax(0,1fr))" role="img" aria-label="Sudokubrett med ${s.t.toLowerCase()} markert">${brett}</div>
<div><div class="prikker" role="img" aria-label="Steg ${nr + 1} av ${STEG.length}">${STEG.map((_, i) => `<i class="${i < nr || (i === nr && lost) ? "ok" : ""}"></i>`).join("")}</div>
<div aria-live="polite"><h2>${lost ? "Riktig!" : s.t}</h2><p>${lost ? s.ok : s.f}</p></div>
${lost ? `<div class="svar"><button class="hoved" data-videre>${sist ? "Spill sudoku" : "Videre"}</button></div>` : `<div class="svar">${s.svar.map((v) => `<button data-v="${v}">${v}</button>`).join("")}</div>`}
${lost && sist ? "" : `<button data-hopp>Hopp til spillet</button>`}</div>`;
}
boks.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.v) {
    const m = STEG[nr].maal;
    if (b.dataset.v === FASIT[m[0]][m[1]]) { lost = true; vis(); boks.querySelector("[data-videre]").focus(); }
    else { b.classList.add("feil"); b.disabled = true; boks.querySelector("p").textContent = `${b.dataset.v} passer ikke der. Let en gang til i det som lyser.`; }
  } else if (b.hasAttribute("data-videre") && nr < STEG.length - 1) { nr++; lost = false; vis(); }
  else location.hash = "spill";
});

function bytt() {
  let laert = false;
  try { laert = !!localStorage.getItem(LAGER) || !!localStorage.getItem("sudoku-nb-v1"); } catch {}
  const laer = location.hash === "#laer" || (location.hash !== "#spill" && !laert);
  boks.hidden = !laer;
  rot.hidden = laer;
  document.querySelectorAll(".faner a").forEach((a) => (a.hash === (laer ? "#laer" : "#spill") ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
  if (laer) { nr = 0; lost = false; vis(); dispatchEvent(new Event("sudoku-pause")); }
  else {
    try { localStorage.setItem(LAGER, "1"); } catch {}
    dispatchEvent(new Event("sudoku-start"));
  }
}
addEventListener("hashchange", bytt);
bytt();
}
