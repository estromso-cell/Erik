// Felles spillregler for KRLE-spillene («Ikke la deg lure», «På jakt etter svar», «Spor overalt», «En god gjest», «Hva ville du gjort?», «Plass til alle», «Lys i mørket», «Uten merkelapp», «Mens vi er her», «Kan du dette?» og «Begrepsjakten»).
// Et nivå kaller lagSpill({...}) med sitt eget innhold: enten med bygg (egne steg), eller med lop (en liste med steg, se nederst). Hvert nivå har sitt eget navn på lagringen,
// og leser aldri noe fra et annet nivå. Svarene ligger bare i fanen og forsvinner når den lukkes.
// mer = [overskrift, tekst]: hvem som mener hva, og hvorfor. Vises under svaret.
let mer;
const STORM = new URL("../bilder/storm/", document.currentScript.src).href;
const lagSpill = ({ nokkel, ny, lop, mal, forste = lop && "n0", bygg = stegFra(lop, mal), bilde = "mur", rolig = bilde === "eng" }) => {
const $ = (e) => document.querySelector(e);
const scene = $("#scene"), mur = $("#mur");
const NY = () => ({ steg: forste, i: 0, stein: 0, ...ny });
const s = NY();
try { Object.assign(s, JSON.parse(sessionStorage.getItem(nokkel) || "{}")); } catch {}
const lagre = () => { try { sessionStorage.setItem(nokkel, JSON.stringify(s)); } catch {} };

/* Bildet nederst: muren, treet, stavkirken, glassvinduet, broen eller bygda, og Professor Storm */
const FARGER = ["#c9a56f", "#b98f5b", "#d6b683", "#a98252"];
const RADER = [5, 4, 5];
const steiner = RADER.flatMap((n, r) => Array.from({ length: n }, (_, k) => ({ x: 450 - n * 48 + k * 96, y: 122 - r * 28, r })).sort((a, b) => Math.abs(a.x - 402) - Math.abs(b.x - 402))); // midten først, så professoren får stå
const BAKKE = `<ellipse cx="450" cy="149" rx="330" ry="9" fill="#2b190d" opacity=".35"/>`;
const LOV = [[452, 6, 30], [404, 26, 27], [500, 24, 28], [370, 50, 24], [540, 48, 25], [428, -16, 24], [480, -18, 25], [576, 66, 21], [384, 2, 22], [524, 2, 23], [456, 34, 24], [336, 34, 20], [566, 30, 22], [452, -24, 20]];
const GRONT = ["#5f8f58", "#4f7a4a", "#76a368", "#c98a2b"];
// Stavkirken, i den rekkefølgen den bygges: grunnmur, vegger, tak, tårn, drager og kors
const TRE = "#8b6236", TAK = "#4a2c1d", dor = `<path d="M436 135v-15q0-13 14-13t14 13v15z" fill="#1c1b1a"/>`;
const drage = (x, y, v) => `<path d="M${x} ${y}q${v * 14} 0 ${v * 17}-17" fill="none" stroke="#e08a1e" stroke-width="5" stroke-linecap="round"/>`;
const KIRKE = [
  `<rect x="322" y="134" width="256" height="11" rx="4" fill="#9a958c"/>`,
  `<path d="M334 108h76v27h-76z" fill="${TRE}"/><path d="M350 110v24M368 110v24M386 110v24" stroke="${TAK}" stroke-width="3"/>`,
  `<path d="M490 108h76v27h-76z" fill="${TRE}"/><path d="M514 110v24M532 110v24M550 110v24" stroke="${TAK}" stroke-width="3"/>`,
  `<path d="M410 96h80v39h-80z" fill="${TRE}"/>${dor}`,
  `<path d="M372 86h78v24H318z" fill="${TAK}"/>`,
  `<path d="M528 86h-78v24h132z" fill="${TAK}"/>`,
  `<path d="M386 62h128v24H386z" fill="${TRE}"/><circle cx="420" cy="74" r="6" fill="#efc14a"/><circle cx="450" cy="74" r="6" fill="#efc14a"/><circle cx="480" cy="74" r="6" fill="#efc14a"/>`,
  `<path d="M404 40h92l42 24H362z" fill="${TAK}"/>`,
  `<path d="M420 20h60v20h-60z" fill="${TRE}"/>`,
  `<path d="M434 0h32l38 22H396z" fill="${TAK}"/>`,
  `<path d="M440-10h20V0h-20z" fill="${TRE}"/><path d="M450-34l18 25h-36z" fill="${TAK}"/>`,
  drage(320, 109, -1) + drage(580, 109, 1),
  drage(364, 63, -1) + drage(536, 63, 1),
  `<path d="M450-32v-12M445-39h10" stroke="#efc14a" stroke-width="3.500" stroke-linecap="round"/>`,
];
// Glassvinduet: først midten, så ringen rundt, så den ytterste ringen
const GLASS = [
  ["M416.0 141.0A34 34 0 0 1 484.0 141.0z", "#efc14a"],
  ["M416.0 141.0L354.0 141.0A96 96 0 0 1 372.3 84.6L422.5 121.0A34 34 0 0 0 416.0 141.0z", "#2f8a86"],
  ["M422.5 121.0L372.3 84.6A96 96 0 0 1 420.3 49.7L439.5 108.7A34 34 0 0 0 422.5 121.0z", "#e08a1e"],
  ["M439.5 108.7L420.3 49.7A96 96 0 0 1 479.7 49.7L460.5 108.7A34 34 0 0 0 439.5 108.7z", "#27435c"],
  ["M460.5 108.7L479.7 49.7A96 96 0 0 1 527.7 84.6L477.5 121.0A34 34 0 0 0 460.5 108.7z", "#c04400"],
  ["M477.5 121.0L527.7 84.6A96 96 0 0 1 546.0 141.0L484.0 141.0A34 34 0 0 0 477.5 121.0z", "#5b8fb5"],
  ["M354.0 141.0L290.0 141.0A160 160 0 0 1 302.2 79.8L361.3 104.3A96 96 0 0 0 354.0 141.0z", "#c04400"],
  ["M361.3 104.3L302.2 79.8A160 160 0 0 1 336.9 27.9L382.1 73.1A96 96 0 0 0 361.3 104.3z", "#27435c"],
  ["M382.1 73.1L336.9 27.9A160 160 0 0 1 388.8 -6.8L413.3 52.3A96 96 0 0 0 382.1 73.1z", "#5b8fb5"],
  ["M413.3 52.3L388.8 -6.8A160 160 0 0 1 450.0 -19.0L450.0 45.0A96 96 0 0 0 413.3 52.3z", "#8a9e6c"],
  ["M450.0 45.0L450.0 -19.0A160 160 0 0 1 511.2 -6.8L486.7 52.3A96 96 0 0 0 450.0 45.0z", "#efc14a"],
  ["M486.7 52.3L511.2 -6.8A160 160 0 0 1 563.1 27.9L517.9 73.1A96 96 0 0 0 486.7 52.3z", "#2f8a86"],
  ["M517.9 73.1L563.1 27.9A160 160 0 0 1 597.8 79.8L538.7 104.3A96 96 0 0 0 517.9 73.1z", "#e08a1e"],
  ["M538.7 104.3L597.8 79.8A160 160 0 0 1 610.0 141.0L546.0 141.0A96 96 0 0 0 538.7 104.3z", "#27435c"],
];
// Broen: 14 planker fra land til land. Professoren står alltid på den siste planken.
const PLANKE = Array.from({ length: 14 }, (_, n) => ({ x: 268 + n * 26, y: 118 - Math.sin(((n + .5) / 14) * Math.PI) * 34 }));
// Bygda: ulike hus, trær og folk som får plass sammen
const hus = (x, b, h, f, tak) => `<path d="M${x} ${144 - h}h${b}v${h}h${-b}z" fill="${f}"/><path d="M${x - 5} ${145 - h}l${b / 2 + 5}-20 ${b / 2 + 5} 20z" fill="${tak}"/><path d="M${x + b / 2 - 5} 144v-16h10v16z" fill="#3a2a1c"/><path d="M${x + 6} ${152 - h}h8v8h-8zM${x + b - 14} ${152 - h}h8v8h-8z" fill="#fdf3d8"/>`;
const gran = (x) => `<path d="M${x - 3} 134h6v11h-6z" fill="#5a3420"/><path d="M${x} 72l12 24h-7l10 20h-6l9 20h-36l9-20h-6l10-20h-7z" fill="#41644f"/>`;
const BYGD = [
  hus(212, 46, 38, "#c0492f", "#4a2c1d"), gran(280), hus(302, 42, 34, "#efc14a", "#5a3420"),
  `<path d="M430 82l26 62h-52z" fill="#e9dcc2"/><path d="M430 104l9 40h-18z" fill="#3a2a1c"/><path d="M430 84l-6-13M430 84l1-15M430 84l7-12" stroke="#5a3420" stroke-width="3" stroke-linecap="round"/><path d="M412 125l36 0" stroke="#c04400" stroke-width="3"/>`,
  `<path d="M468 90v54" stroke="#f4f0e6" stroke-width="7"/><path d="M465 112h5M466 128h5" stroke="#1c1b1a" stroke-width="2"/><circle cx="468" cy="84" r="17" fill="#76a368"/><circle cx="458" cy="96" r="11" fill="#5f8f58"/><circle cx="479" cy="97" r="11" fill="#5f8f58"/>`,
  `<path d="M492 64h48v80h-48z" fill="#e6d5b4"/><path d="M489 60h54v7h-54z" fill="#27435c"/><path d="M499 74h9v11h-9zM524 74h9v11h-9zM499 94h9v11h-9zM524 94h9v11h-9zM499 114h9v11h-9zM524 114h9v11h-9z" fill="#5b8fb5"/><path d="M511 128h10v16h-10z" fill="#3a2a1c"/>`,
  `<path d="M552 144l7-40h22l7 40M559 104h22" fill="none" stroke="#c04400" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M566 104v26M574 104v26" stroke="#3a2a1c" stroke-width="1.500"/><path d="M563 130h14" stroke="#e08a1e" stroke-width="5" stroke-linecap="round"/>`,
  hus(598, 46, 40, "#2f5f8a", "#4a2c1d"), gran(664),
  `<g fill="#5f8f58"><ellipse cx="282" cy="144" rx="17" ry="8"/><ellipse cx="478" cy="145" rx="13" ry="6"/><ellipse cx="655" cy="145" rx="13" ry="6"/></g><g fill="#c0392b"><circle cx="274" cy="142" r="3"/><circle cx="283" cy="139" r="3"/><circle cx="291" cy="143" r="3"/><circle cx="474" cy="143" r="2.500"/><circle cx="482" cy="144" r="2.500"/><circle cx="652" cy="143" r="2.500"/><circle cx="660" cy="144" r="2.500"/></g>`,
  `<path d="M323 90Q410 92 492 68" fill="none" stroke="#3a2a1c" stroke-width="1.500"/>` + [[350, 90, "#c04400"], [376, 89, "#efc14a"], [402, 87, "#2f8a86"], [428, 83, "#27435c"], [454, 78, "#e08a1e"], [475, 73, "#5b8fb5"]].map(([x, y, f]) => `<path d="M${x - 7} ${y}h14l-7 13z" fill="${f}"/>`).join(""),
  `<path d="M354 128h40M354 119h40" stroke="#8a6236" stroke-width="6" stroke-linecap="round"/><path d="M360 128v16M388 128v16" stroke="#5a3420" stroke-width="4"/>`,
  `<path d="M300 30q9-9 16 0q7-9 16 0M352 8q7-7 13 0q6-7 13 0" fill="none" stroke="#3a2a1c" stroke-width="3" stroke-linecap="round"/>`,
  `<circle cx="602" cy="12" r="22" fill="#efc14a"/><path d="M602-22v-9M602 46v9M568 12h-9M636 12h9M578-12l-6-6M626-12l6-6M578 36l-6 6M626 36l6 6" stroke="#efc14a" stroke-width="5" stroke-linecap="round"/>`,
];
// Lyktene: 14 lykter på en snor. Snoren henger der fra starten, og én lykt tennes for hvert steg.
const LYKTER = Array.from({ length: 14 }, (_, n) => ({ x: 252 + n * 30.5, y: Math.sin(((n + .5) / 14) * Math.PI) * 22 - 14, f: ["#c04400", "#e08a1e", "#2f8a86", "#27435c"][n % 4] }));
const lykt = (x, y, f, glass) => `<path d="M${x} ${y - 6}v8" stroke="#3a2a1c" stroke-width="2"/><path d="M${x - 6} ${y + 2}h12l4 6v18l-4 6h-12l-4-6v-18z" fill="${f}"/><path d="M${x - 5} ${y + 9}h10v16h-10z" fill="${glass}"/>`;
// Lappeteppet: 14 lapper med ulike farger og mønstre, sydd sammen til ett teppe
const MONSTER = [
  (f) => `<path d="M8 0v46M20 0v46M32 0v46M44 0v46" stroke="${f}" stroke-width="5"/>`,
  (f) => [[12, 12], [36, 12], [24, 23], [12, 34], [36, 34]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.500" fill="${f}"/>`).join(""),
  (f) => `<path d="M24 36Q6 24 12 14q7-7 12 2 5-9 12-2 6 10-12 22z" fill="${f}"/>`,
  (f) => `<path d="M0 14l12-8 12 8 12-8 12 8M0 28l12-8 12 8 12-8 12 8M0 42l12-8 12 8 12-8 12 8" fill="none" stroke="${f}" stroke-width="4"/>`,
  (f) => `<path d="M0 0h24v23H0zM24 23h24v23H24z" fill="${f}"/>`,
  (f) => `<path d="M24 6l5 12 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1z" fill="${f}"/>`,
  (f) => `<path d="M24 5l17 18-17 18L7 23z" fill="${f}"/>`,
];
const STOFF = [["#c04400", "#f0c14b"], ["#2f8a86", "#dcebe6"], ["#f0c14b", "#c0492f"], ["#2f5f8a", "#bdd3e6"], ["#efd9ae", "#27435c"], ["#41644f", "#f0c14b"], ["#e08a1e", "#fdf3d8"]];
// Enga: 14 blomster med ulik høyde, farge og form. Midten er ledig, for der sitter professoren.
const ENG = [[300, 62], [610, 70], [352, 48], [556, 50], [254, 46], [662, 44], [326, 88], [584, 96], [382, 76], [520, 74], [276, 92], [636, 90], [232, 74], [684, 72]].map(([x, h], n) => {
  const f = ["#c04400", "#f0c14b", "#8a3140", "#fdfcfa", "#d45a84", "#2f5f8a", "#e08a1e"][n % 7], y = 142 - h, k = n % 2 ? 7 : -7;
  const blad = n % 3 === 2 ? `<path d="M${x - 13} ${y + 8}q-2-20 2-24l7 9 4-13 4 13 7-9q4 4 2 24-13 9-26 0z" fill="${f}"/>` : // tulipan
    Array.from({ length: n % 3 ? 5 : 8 }, (_, i, a = (i * 360) / (n % 3 ? 5 : 8)) => `<ellipse cx="${x}" cy="${y - 11}" rx="${n % 3 ? 8 : 5}" ry="10" fill="${f}" transform="rotate(${a} ${x} ${y})"/>`).join("") + `<circle cx="${x}" cy="${y}" r="6" fill="${f === "#f0c14b" ? "#8a4a2c" : "#f0c14b"}"/>`;
  return `<path d="M${x} 145q${k}-${h / 2} 0-${h}" fill="none" stroke="#41644f" stroke-width="4" stroke-linecap="round"/><path d="M${x + k / 2} 124q${k * 2}-4 ${k * 2.5}-16-${Math.abs(k)} 0-${k * 2.5} 16z" fill="#5f8f58"/>${blad}`;
});
// Bokhylla: 14 bøker i fargene til de fem religionene, sju på hver hylle
const BOKFARGE = ["#8a2f3c", "#2f5f8a", "#41704f", "#d9822b", "#e0b13c"];
const BOKHYLLE = Array.from({ length: 14 }, (_, n) => { const rad = n > 6 ? 1 : 0, h = [66, 58, 70, 62, 54, 68, 60][(n * 3 + rad) % 7]; return { x: 288 + (n % 7) * 47, y: (rad ? 44 : 138) - h, h, f: BOKFARGE[(n + rad * 2) % 5] }; });
// Skuffene: 14 skuffer med messinghåndtak. Merkelappene får de sju bokstavene i ROMMELS.
const SKUFF = Array.from({ length: 14 }, (_, n) => ({ x: 284 + (n % 7) * 48, y: n > 6 ? -14 : 62, b: "ROMMELS"[n % 7] }));
const BILDE = {
  // Professoren står ved hylla og går over på den andre siden når den nederste rekka er full
  hylle: { navn: "Bokhylla di", ord: "bøker", storm: (n) => (n > 6 ? [204, -4] : [-204, -4]),
    tegn: () => BAKKE + `<path d="M270-36h360v182H270z" fill="#3b2414"/><path d="M280 44h340v8H280zM280 138h340v8H280z" fill="#8a6236"/><path d="M264-42h372v10H264zM264-36h12v182h-12zM624-36h12v182h-12z" fill="#6a4324"/>` +
      BOKHYLLE.map(({ x, y, h, f }) => `<g class="stein"><rect x="${x}" y="${y}" width="41" height="${h}" rx="3" fill="${f}"/><path d="M${x + 4} ${y + 9}h33M${x + 4} ${y + 14}h33M${x + 4} ${y + h - 10}h33" stroke="#f0cf85" stroke-width="2"/><path d="M${x + 5} ${y + 3}v${h - 6}" stroke="#fff" stroke-opacity=".3" stroke-width="3"/></g>`).join("") },
  skuffer: { navn: "Skuffene dine", ord: "skuffer", storm: (n) => (n > 6 ? [-204, -4] : [204, -4]),
    tegn: () => BAKKE + `<path d="M270-28h360v174H270z" fill="#5a3420"/><path d="M264-34h372v10H264z" fill="#8a6236"/>` + SKUFF.map(({ x, y }) => `<rect x="${x}" y="${y}" width="44" height="70" rx="4" fill="#3b2414"/><circle cx="${x + 22}" cy="${y + 50}" r="4" fill="#1a100a"/>`).join("") +
      SKUFF.map(({ x, y, b }) => `<g class="stein"><rect x="${x}" y="${y}" width="44" height="70" rx="4" fill="#a87a45" stroke="#f0cf85" stroke-width="2"/><path d="M${x + 6} ${y + 8}h32v26h-32z" fill="#fff4dc" stroke="#c79a56" stroke-width="2"/><text x="${x + 22}" y="${y + 29}" text-anchor="middle" font-family="Alegreya,Georgia,serif" font-weight="800" font-size="22" fill="#7b2438">${b}</text><path d="M${x + 13} ${y + 46}q9 12 18 0" fill="none" stroke="#f0cf85" stroke-width="4" stroke-linecap="round"/></g>`).join("") },
  eng: { navn: "Blomsterenga di", ord: "blomster", storm: () => [0, -4], tegn: () => BAKKE + `<path d="M204 146q246-16 492 0z" fill="#7f9468"/>` + ENG.map((d) => `<g class="stein">${d}</g>`).join("") },
  // Professoren står ved siden av teppet og klatrer opp på stanga når halve teppet er sydd
  teppe: { navn: "Lappeteppet ditt", ord: "lapper", storm: (n) => (n > 7 ? [0, -106] : [-204, -4]),
    tegn: () => BAKKE + `<path d="M268 146V36M632 146V36" stroke="#5a3420" stroke-width="7" stroke-linecap="round"/><path d="M262 38h376" stroke="#8a6236" stroke-width="7" stroke-linecap="round"/><path d="M282 42h336v92H282z" fill="#fff" opacity=".35"/>` +
      Array.from({ length: 14 }, (_, n) => { const rad = n > 6 ? 1 : 0, [bunn, f] = STOFF[(n * 3 + rad * 2) % 7]; return `<g class="stein"><g transform="translate(${282 + (n % 7) * 48} ${42 + rad * 46})"><path d="M0 0h48v46H0z" fill="${bunn}"/>${MONSTER[(n + rad * 3) % 7](f)}<path d="M2.500 2.500h43v41h-43z" fill="none" stroke="#fdfcfa" stroke-width="1.500" stroke-dasharray="4 3"/></g></g>`; }).join("") },
  // Professoren går under snoren og tenner lyktene
  lykter: { navn: "Lyktene dine", ord: "lykter", storm: (n) => [n ? LYKTER[n - 1].x - 450 : -204, -4],
    tegn: () => BAKKE + `<path d="M236 146V-22M664 146V-22" stroke="#5a3420" stroke-width="6" stroke-linecap="round"/><path d="M236-20Q450 32 664-20" fill="none" stroke="#3a2a1c" stroke-width="2"/>` + LYKTER.map(({ x, y }) => lykt(x, y, "#9a92a3", "#7a7284")).join("") +
      LYKTER.map(({ x, y, f }) => `<g class="stein"><circle cx="${x}" cy="${y + 17}" r="21" fill="#f6c84c" opacity=".4"/>${lykt(x, y, f, "#ffe9a8")}</g>`).join("") },
  // Professoren står midt i bygda og klatrer opp på taket når blokka er bygget
  bygd: { navn: "Bygda din", ord: "deler", storm: (n) => (n > 5 ? [66, -86] : [-76, -4]), tegn: () => BAKKE + BYGD.map((d) => `<g class="stein">${d}</g>`).join("") },
  bro: { navn: "Broen din", ord: "planker", storm: (n) => (n > 13 ? [204, -22] : n ? [PLANKE[n - 1].x + 13 - 450, PLANKE[n - 1].y - 148] : [-204, -22]),
    tegn: () => `<path d="M0 150v-6q225-10 450-4t450-2v12z" fill="#5b8fb5" opacity=".7"/><path d="M0 150v-20q130-10 268-8l-8 28zM900 150v-20q-130-10-268-8l8 28z" fill="#7f9468"/>` +
      PLANKE.map(({ x, y }, n) => `<g class="stein">${n % 3 === 1 ? `<path d="M${x + 13} ${y}V148" stroke="#5a3420" stroke-width="6"/>` : ""}<path d="M${x + 13} ${y}v-30" stroke="#8a6236" stroke-width="4"/><path d="M${x} ${y - 28}h26" stroke="#c04400" stroke-width="4" stroke-linecap="round"/><rect x="${x + 1}" y="${y}" width="24" height="9" rx="3" fill="${n % 2 ? "#8a6236" : "#a87a45"}"/></g>`).join("") },
  // Professoren ser på fra den ene siden og bytter side halvveis
  vindu: { navn: "Glassvinduet ditt", ord: "glassbiter", storm: (n) => (n > 6 ? [204, -4] : [-204, -4]),
    tegn: () => BAKKE + `<path d="M284 145V141a166 166 0 0 1 332 0v4z" fill="#3a2a1c" opacity=".18"/>` + GLASS.map(([d, f]) => `<g class="stein"><path d="${d}" fill="${f}" stroke="#3a2a1c" stroke-width="4" stroke-linejoin="round"/></g>`).join("") + `<path d="M280 141h340v9H280z" fill="#3a2a1c"/>` },
  // Professoren står ved kirken og klatrer opp på taket når det er lagt
  kirke: { navn: "Stavkirken din", ord: "deler", storm: (n) => (n > 7 ? [-108, -46] : [-178, -4]), tegn: () => BAKKE + KIRKE.map((d) => `<g class="stein">${d}</g>`).join("") },
  mur: { navn: "Muren din", ord: "steiner", storm: (n) => [0, n > 9 ? -84 : n > 5 ? -58 : n > 0 ? -30 : -2],
    tegn: () => BAKKE + steiner.map((b, n) => `<g class="stein"><rect x="${b.x + 1.500}" y="${b.y}" width="93" height="26" rx="6" fill="${FARGER[(n * 3 + b.r) % 4]}"/><path d="M${b.x + 7} ${b.y + 3}h80" stroke="#fff" stroke-opacity=".5" stroke-width="2.500" stroke-linecap="round"/><path d="M${b.x + 7} ${b.y + 23.500}h80" stroke="#5a3d1c" stroke-opacity=".3" stroke-width="3" stroke-linecap="round"/></g>`).join("") },
  // Professoren står ved treet og klatrer opp på greina når treet er halvferdig
  tre: { navn: "Treet ditt", ord: "blader", storm: (n) => (n > 6 ? [-172, -62] : [-172, -6]),
    tegn: () => BAKKE + `<g fill="none" stroke="#8a6236" stroke-linecap="round"><path d="M452 146V20" stroke-width="20"/><path d="M450 96Q360 92 238 88" stroke-width="10"/><path d="M452 80Q520 66 566 60M452 56Q410 40 384 26M452 50Q490 30 514 14" stroke-width="9"/></g>` +
      LOV.map(([x, y, r], n) => `<g class="stein lopp"><circle cx="${x}" cy="${y}" r="${r}" fill="${GRONT[n % 4]}"/><path d="M${x - r * .5} ${y - r * .35}q${r * .4}-${r * .4} ${r * .9}-${r * .2}" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="3" stroke-linecap="round"/></g>`).join("") },
}[bilde];
mur.innerHTML = BILDE.tegn() +
  `<g class="storm"><image class="kropp" href="${STORM}01.webp" x="412" y="57" width="76" height="99"/></g>`;
const storm = mur.querySelector(".storm"), figur = storm.firstChild;
// Det han roper ut. Boblen står ved siden av ham en liten stund. I «Mens vi er her», og i nivåer med rolig: true, er han stille.
const rop = document.createElement("p");
rop.className = "rop"; rop.setAttribute("aria-hidden", "true"); mur.after(rop);
let gjem, tur = 0;
const si = (t) => { clearTimeout(gjem); rop.textContent = t || rop.textContent; rop.classList.toggle("vis", !!t && !rolig); if (t) gjem = setTimeout(() => rop.classList.remove("vis"), 3200); };
const neste = (liste) => liste[tur++ % liste.length];
// Hvert spill har sine egne reaksjoner som passer til temaet: det han sier når det er riktig, og uttrykkene hans når han venter, er glad og lurer.
const REAKSJON = {
  mur: [["Den lot du deg ikke lure av!", "Godt sjekket!", "Der var den!", "Den hadde jeg gått rett på."], ["17", "06", "05"], ["07", "20", "35"], ["18", "09", "21"]],
  tre: [["Et nytt blad!", "Der var det et svar. Og et nytt spørsmål.", "Nettopp!", "Slik hadde jeg ikke tenkt på det."], ["33", "05", "27"], ["35", "07", "04"], ["09", "34", "02"]],
  kirke: [["Et spor!", "Der var det!", "Det har jeg gått forbi i alle år.", "Godt sett!"], ["05", "02", "33"], ["07", "35", "14"], ["09", "17", "18"]],
  vindu: [["Takk for at du så etter.", "Der falt lyset inn.", "Fint lagt merke til.", "Det vil jeg huske til neste besøk."], ["02", "28", "27"], ["32", "04", "31"], ["05", "13", "16"]],
  bro: [["Godt tenkt!", "En planke til. Den holder!", "Det er en god grunn.", "Nå må jeg tenke om igjen selv."], ["05", "28", "34"], ["30", "35", "04"], ["13", "18", "09"]],
  bygd: [["Nå fikk én til plass.", "Du hørte etter!", "Slik så det ut derfra, ja.", "Godt sett fra begge sider."], ["02", "27", "01"], ["04", "32", "35"], ["16", "05", "13"]],
  lykter: [["En lykt til!", "Se, det ble lysere!", "Det var derfor de gjør det!", "Takk, nå forstår jeg mer."], ["27", "02", "01"], ["04", "07", "32"], ["05", "09", "33"]],
  teppe: [["Den lappen passer!", "Det sto ikke på merkelappen.", "Godt sett!", "Et menneske er mer enn ett ord."], ["02", "30", "28"], ["32", "04", "35"], ["17", "05", "16"]],
  hylle: [["En bok til i hylla!", "Den kan du.", "Der sto det, ja!", "Det måtte jeg slå opp selv."], ["06", "02", "33"], ["35", "04", "07"], ["05", "18", "09"]],
  skuffer: [["Det ordet kan du nå!", "Rett skuff!", "Nå vet du hva det betyr.", "Et ord mindre å lure på."], ["05", "27", "34"], ["07", "32", "35"], ["17", "09", "02"]],
}[bilde] ?? [["Nettopp."], [], [], []];
const RETT = REAKSJON[0];
const IGJEN = rolig ? ["Tenk en gang til."] : ["Vent litt. Se en gang til.", "Vi tar det én gang til.", "Der gikk jeg meg også vill.", "Hm. Hva la du merke til der?"];
// Uttrykkene hans. Tallene er bildene i bilder/storm.
const ANSIKT = rolig ? { "": ["03", "28"], glad: ["29", "32"], lurer: ["02", "16"], ferdig: ["31"] } : { "": REAKSJON[1], glad: REAKSJON[2], lurer: REAKSJON[3], ferdig: ["36"] };
for (const u of new Set(Object.values(ANSIKT).flat())) new Image().src = `${STORM}${u}.webp`;
const tegnMur = () => {
  mur.querySelectorAll(".stein").forEach((e, n) => e.classList.toggle("paa", n < s.stein));
  const [x, y] = BILDE.storm(s.stein);
  mur.parentNode.style.setProperty("--x", x); mur.parentNode.style.setProperty("--y", y); rop.classList.toggle("venstre", x > 60);
  storm.setAttribute("style", `transform:translate(${x}px,${y}px)`);
  mur.setAttribute("aria-label", `${BILDE.navn}: ${s.stein} av ${steiner.length} ${BILDE.ord}`);
};
let naa;
const humor = (h = "") => {
  let u = neste(ANSIKT[h]); if (u === naa) u = neste(ANSIKT[h]); naa = u; // aldri samme positur to ganger på rad
  storm.classList.remove("glad", "lurer", "ferdig"); void storm.getBoundingClientRect(); if (h) storm.classList.add(h);
  figur.setAttribute("href", `${STORM}${u}.webp`);
};
const stein = () => { s.stein = Math.min(s.stein + 1, steiner.length); humor("glad"); tegnMur(); si(neste(RETT)); lagre(); };

/* Byggeklosser */
const vis = (html) => {
  scene.innerHTML = `<div class="scene inn">${html}</div>`;
  $("#nytt").hidden = s.steg === forste;
  if (s.stein || s.steg !== forste) { const h = scene.querySelector("h1,.kort p"); h.tabIndex = -1; h.focus({ preventScroll: true }); scrollTo(0, 0); }
};
const til = (steg, i = 0) => { s.steg = steg; s.i = i; lagre(); humor(); si(); STEG[steg](); };
const knapp = (tekst, gjor) => {
  const b = document.createElement("button");
  b.className = "videre"; b.textContent = tekst; b.onclick = gjor;
  return b;
};
const nederst = (tekst, gjor) => scene.firstChild.append(knapp(tekst, gjor));
const etter = (svar, tekst, gjor) => {
  svar.innerHTML = `<p>${tekst}</p>${mer ? `<div class="hvorfor">${mer.map(([b, t]) => `<p><b>${b}</b> ${t}</p>`).join("")}</div>` : ""}`;
  const v = knapp("Videre", gjor);
  svar.append(v); v.focus({ preventScroll: true }); v.scrollIntoView({ block: "nearest" });
};
const kort = (p) => `<div class="kort${p.fra ? " melding" : ""}">${p.fra ? `<small>${p.fra}</small>` : ""}<p>${p.t}</p></div>`;
const knapper = (valg) => `<div class="valg">${valg.map(([v, n, u]) => `<button data-v="${v}"><span>${n}</span>${u ? `<small>${u}</small>` : ""}</button>`).join("")}</div>`;
const SVAR = `<div class="svar" aria-live="polite"></div>`;
// Et valg uten fasit
const velg = (gjor) => scene.querySelectorAll(".valg button").forEach((b) => (b.onclick = () => gjor(b.dataset.v)));

// Én påstand, noen knapper. Feil svar gir et hint og et nytt forsøk. foran = det som vises over spørsmålet.
const sporsmal = (p, sporsmalet, valg, videre, foran = kort(p)) => {
  vis(`${foran}<p class="stor">${sporsmalet}</p>${knapper(valg)}${SVAR}`);
  const svar = scene.querySelector(".svar"), alle = [...scene.querySelectorAll(".valg button")];
  for (const b of alle) b.onclick = () => {
    if (b.dataset.v !== p.rett) {
      b.disabled = true; humor("lurer");
      svar.innerHTML = `<p>${neste(IGJEN)} ${p.hinter?.[b.dataset.v] ?? p.hint}</p>`;
      alle.find((x) => !x.disabled).focus();
      return;
    }
    alle.forEach((x) => (x.disabled = true));
    b.classList.add("rett");
    mer = p.mer;
    etter(svar, p.ros, videre);
    stein();
  };
};

// Prøven: flere linjer med hvert sitt valg. Hjelpen kommer først etter to forsøk.
const prove = ({ tittel, tekst, foran = "", linjer, ros, videre }) => {
  const valgt = linjer.map(() => null);
  let forsok = 0;
  vis(`<h1>${tittel}</h1><p class="stor">${tekst}</p>${foran}<div class="kort innlegg">${linjer.map((p, n) => `<div data-n="${n}"${p.valg.map((v) => v[1]).join("").length > 44 ? ' class="under"' : ""}><p>${p.t}</p><span class="tre" role="group" aria-label="${p.t.replace(/"/g, "")}">${p.valg.map(([v, t]) => `<button data-v="${v}" aria-pressed="false">${t}</button>`).join("")}</span></div>`).join("")}</div><div class="svar" aria-live="polite"><p></p></div>`);
  const svar = scene.querySelector(".svar"), rader = [...scene.querySelectorAll(".innlegg>div")];
  const sjekk = knapp("Sjekk", () => {
    const feil = linjer.map((p, n) => (p.rett === valgt[n] ? -1 : n)).filter((n) => n >= 0);
    if (!feil.length) {
      rader.forEach((l) => { l.classList.remove("se"); l.querySelectorAll("button").forEach((b) => (b.disabled = true)); });
      stein(); etter(svar, ros, videre);
      return;
    }
    forsok++; humor("lurer");
    rader.forEach((l, n) => l.classList.toggle("se", forsok > 1 && feil.includes(n)));
    svar.firstChild.textContent = forsok > 1
      ? `Se på ${feil.length > 1 ? "linjene" : "linjen"} med strek under. ${linjer[feil[0]].hint}`
      : `${linjer.length - feil.length} av ${linjer.length} er riktige. Hvilken er du minst sikker på?`;
  });
  sjekk.disabled = true;
  svar.append(sjekk);
  rader.forEach((l, n) => l.querySelectorAll("button").forEach((b) => (b.onclick = () => {
    valgt[n] = b.dataset.v;
    l.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    sjekk.disabled = valgt.includes(null);
  })));
};

// Tre svar på læringsmålet. Eleven finner det som svarer på alt.
const forklar = (mal, svarene, videre) => {
  vis(`<h1>Hvilket svar når læringsmålet?</h1><p class="stor">«${mal}»</p><div class="svarvalg">${svarene.map((f) => `<button>${f.t}</button>`).join("")}</div>${SVAR}`);
  const svar = scene.querySelector(".svar"), alle = [...scene.querySelectorAll(".svarvalg button")];
  alle.forEach((b, n) => (b.onclick = () => {
    const f = svarene[n];
    if (!f.rett) { b.disabled = true; humor("lurer"); svar.innerHTML = `<p>${f.hint}</p>`; svar.scrollIntoView({ block: "nearest" }); return; }
    alle.forEach((x) => (x.disabled = true));
    b.classList.add("rett");
    etter(svar, f.ros, videre); stein();
  }));
};

// Oppsummeringen: læringsmålet, hva hver del betyr, og hvor eleven møtte det i spillet
// ROMMELS i nivået: eksemplene legges inn når siden bygges (src/_data/rommels.js). Eleven tenker selv først, og trykker for å se svaret.
const rommels = () => (typeof ROMMELS === "undefined" ? "" : `<section class="rommels"><h2>Hvilken side av ROMMELS er dette?</h2><p>Tenk først. Trykk for å se.</p>${ROMMELS.map(([b, navn, sp, t]) => `<details><summary>${t}</summary><p><i aria-hidden="true">${b}</i><span><b>${navn}</b> ${sp}</span></p></details>`).join("")}</section>`);
const slutt = ({ mal, laert, kan, kilder }) => {
  vis(`<h1>Dette har du lært</h1><div class="verktoy mal"><span>Læringsmålet</span><p>${mal}</p></div><dl>${laert.map(([n, t, e]) => `<div><dt>${n}</dt><dd>${t}<small>I spillet: ${e(s)}</small></dd></div>`).join("")}</dl>${rommels()}<p class="stor"><b>Kan du forklare dette nå?</b></p><div class="valg">${[["nei", "Ikke ennå"], ["vei", "På vei"], ["ja", "Ja"]].map(([v, n]) => `<button data-v="${v}" aria-pressed="false">${n}</button>`).join("")}</div>${SVAR}<details><summary>Hvordan vet spillet dette?</summary><ul>${kilder.map(([n, k, u]) => `<li>${n}: ${u ? `<a href="${u}" target="_blank" rel="noopener">${k}</a>` : k}</li>`).join("")}</ul></details>`);
  humor("ferdig"); si("Applaus! Den er din.");
  const alle = [...scene.querySelectorAll(".valg button")], svar = scene.querySelector(".svar");
  alle.forEach((b) => (b.onclick = () => {
    alle.forEach((x) => { x.classList.toggle("rett", x === b); x.setAttribute("aria-pressed", x === b); });
    svar.innerHTML = `<p>${kan[b.dataset.v]}</p>`;
    svar.scrollIntoView({ block: "nearest" });
  }));
};

const STEG = bygg({ s, scene, lagre, vis, til, humor, stein, knapp, nederst, etter, kort, knapper, velg, SVAR, sporsmal, prove, forklar, slutt });
$("#nytt").onclick = () => { for (const k in s) delete s[k]; Object.assign(s, NY()); lagre(); tegnMur(); humor(); STEG[forste](); };
tegnMur(); humor();
(STEG[s.steg] || STEG[forste])();
};

// En tegning fra nettsiden. Den ligger i <template data-tegning="navn"> og legges inn når siden bygges.
const tegning = (navn) => `<div class="scenebilde">${document.querySelector(`[data-tegning="${navn}"]`)?.innerHTML ?? ""}</div>`;

// Små tegninger til «dekk bordet», 100 x 100 hver
const BORDTING = (() => {
const flamme = (x, y) => `<path d="M${x} ${y}q10 12 5 21-5 5-10 0-5-9 5-21z" fill="#e08a1e"/><path d="M${x} ${y + 10}q4 6 2 10-2 2-4 0-2-4 2-10z" fill="#ffe08a"/>`;
const FAT = `<ellipse cx="50" cy="80" rx="44" ry="11" fill="#fdfcfa" stroke="#c9bda9" stroke-width="2"/>`;
const SKAAL = (f) => `<ellipse cx="50" cy="54" rx="38" ry="10" fill="${f}"/><path d="M12 54h76q-4 32-26 34h-24q-22-2-26-34z" fill="#5b8fb5"/><ellipse cx="50" cy="54" rx="38" ry="10" fill="${f}" stroke="#3f6f94" stroke-width="3"/>`;
const BLOMST = (x, y, f) => `<path d="M${x} ${y}L50 88" stroke="#41644f" stroke-width="4"/><g fill="${f}"><circle cx="${x}" cy="${y - 9}" r="8"/><circle cx="${x + 9}" cy="${y}" r="8"/><circle cx="${x}" cy="${y + 9}" r="8"/><circle cx="${x - 9}" cy="${y}" r="8"/></g><circle cx="${x}" cy="${y}" r="6" fill="#f0c14b"/>`;
return {
  kake: FAT + `<path d="M16 48h68v28q-34 12-68 0z" fill="#8a4a2c"/><path d="M16 48q0-10 34-10t34 10v8q-6 9-12 0-6 11-12 2-5 9-11 0-6 10-12-2-6 8-12 0-9 6-9-8z" fill="#f4c6d4"/><path d="M50 40V24" stroke="#2f5f8a" stroke-width="5"/>${flamme(50, 4)}`,
  lys: `<path d="M26 40h12v48H26zM62 30h12v58H62z" fill="#fdfcfa" stroke="#c9bda9" stroke-width="2"/>${flamme(32, 14)}${flamme(68, 4)}`,
  gave: `<path d="M16 42h68v46H16z" fill="#2f8a86"/><path d="M10 32h80v14H10z" fill="#246e6b"/><path d="M44 32h12v56H44z" fill="#f0c14b"/><path d="M50 32Q24 30 28 16t22 16q16-30 22-16T50 32z" fill="none" stroke="#f0c14b" stroke-width="6" stroke-linejoin="round"/>`,
  bok: `<path d="M50 30Q32 18 10 24v56q22-6 40 6 18-12 40-6V24q-22-6-40 6z" fill="#fdfcfa" stroke="#27435c" stroke-width="5" stroke-linejoin="round"/><path d="M50 30v54M20 40q12-2 20 3M20 54q12-2 20 3M60 43q8-5 20-3M60 57q8-5 20-3" fill="none" stroke="#8a9aa3" stroke-width="3" stroke-linecap="round"/>`,
  daddel: FAT + `<g fill="#6b3a1e"><ellipse cx="32" cy="68" rx="17" ry="10"/><ellipse cx="67" cy="69" rx="17" ry="10"/><ellipse cx="50" cy="54" rx="17" ry="10"/></g><path d="M40 51q8-4 16-1M22 65q8-4 14-1M57 66q8-4 14-1" fill="none" stroke="#a8673c" stroke-width="3" stroke-linecap="round"/>`,
  vann: `<path d="M24 18h52l-6 70H30z" fill="#eef6fa" stroke="#8fb3c8" stroke-width="3" stroke-linejoin="round"/><path d="M27 40h46l-4 45H31z" fill="#8cc0dc"/>`,
  suppe: SKAAL("#e08a1e") + `<path d="M36 36q-6-8 0-14t0-14M54 36q-6-8 0-14t0-14" fill="none" stroke="#b9ada0" stroke-width="4" stroke-linecap="round"/>`,
  tallerken: `<ellipse cx="50" cy="62" rx="44" ry="20" fill="#fdfcfa" stroke="#c9bda9" stroke-width="3"/><ellipse cx="50" cy="61" rx="27" ry="11" fill="none" stroke="#d9cfbf" stroke-width="3"/>`,
  matza: `<path d="M16 22h68v62H16z" fill="#ecd3a0" stroke="#b98a4c" stroke-width="3" stroke-linejoin="round"/><path d="M26 34h5M40 34h5M54 34h5M68 34h5M26 47h5M40 47h5M54 47h5M68 47h5M26 60h5M40 60h5M54 60h5M68 60h5M26 73h5M40 73h5M54 73h5M68 73h5" stroke="#8a5a2c" stroke-width="4" stroke-linecap="round"/>`,
  urter: FAT + `<path d="M50 78Q30 62 32 34M50 78Q50 50 50 20M50 78q20-16 18-44" fill="none" stroke="#41644f" stroke-width="4"/><g fill="#5f8f58"><ellipse cx="31" cy="36" rx="11" ry="16" transform="rotate(-20 31 36)"/><ellipse cx="50" cy="24" rx="11" ry="17"/><ellipse cx="69" cy="36" rx="11" ry="16" transform="rotate(20 69 36)"/></g>`,
  saltvann: SKAAL("#a9d3e6") + `<path d="M50 8q12 16 7 24-7 7-14 0-5-8 7-24z" fill="#8cc0dc"/>`,
  loff: FAT + `<path d="M12 62q-4-30 38-32t38 32q0 14-10 14H22q-10 0-10-14z" fill="#c98a45"/><path d="M32 42l8 14M48 38l8 14M64 42l7 13" stroke="#f0d3a0" stroke-width="5" stroke-linecap="round"/>`,
  lampe: `<path d="M10 56h80q-8 30-40 30T10 56z" fill="#c04400"/><path d="M18 62q32 10 64 0" fill="none" stroke="#f0c14b" stroke-width="4" stroke-linecap="round"/>${flamme(50, 28).replaceAll("#e08a1e", "#f0a020")}`,
  blomster: BLOMST(28, 34, "#d45a84") + BLOMST(72, 34, "#e08a1e") + BLOMST(50, 22, "#fdfcfa") + `<path d="M34 62h32l-5 28H39z" fill="#5b8fb5"/>`,
  rokelse: `<path d="M22 74h56q-4 16-28 16T22 74z" fill="#8a6236"/><path d="M44 74L38 36M56 74l6-38" stroke="#5a3420" stroke-width="4" stroke-linecap="round"/><path d="M38 32q-8-8 0-15t0-13M62 32q-8-8 0-15t0-13" fill="none" stroke="#a79db0" stroke-width="4" stroke-linecap="round"/>`,
  mobil: `<rect x="28" y="8" width="44" height="82" rx="8" fill="#1c1b1a"/><rect x="33" y="17" width="34" height="60" rx="2" fill="#5b8fb5"/><circle cx="50" cy="84" r="3" fill="#fff"/>`,
  lykt: `<path d="M50 4v12" stroke="#3a2a1c" stroke-width="4"/><ellipse cx="50" cy="48" rx="32" ry="33" fill="#e08a1e"/><path d="M50 15q-20 33 0 66M50 15q20 33 0 66" fill="none" stroke="#c04400" stroke-width="3"/><path d="M36 14h28v7H36zM36 76h28v7H36z" fill="#5a3420"/><path d="M50 83v12" stroke="#c04400" stroke-width="4"/>`,
  ris: SKAAL("#fdfcfa") + `<path d="M18 52q8-26 32-26t32 26q-32 10-64 0z" fill="#fdfcfa" stroke="#d9cfbf" stroke-width="2"/><path d="M36 42h5M50 35h5M60 44h5M46 47h5" stroke="#c9bda9" stroke-width="3" stroke-linecap="round"/>`,
  farger: `<g><path d="M8 78q16-34 32 0z" fill="#d45a84"/><path d="M34 78q16-44 32 0z" fill="#f0c14b"/><path d="M60 78q16-34 32 0z" fill="#2f8a86"/></g><path d="M6 78h88v8H6z" fill="#8a6236"/><g fill="#d45a84"><circle cx="24" cy="44" r="4"/><circle cx="74" cy="36" r="4" fill="#2f8a86"/><circle cx="50" cy="28" r="4" fill="#e08a1e"/></g>`,
  note: `<path d="M34 74V22l44-10v50" fill="none" stroke="#27435c" stroke-width="7" stroke-linejoin="round"/><ellipse cx="24" cy="76" rx="13" ry="10" fill="#27435c"/><ellipse cx="68" cy="64" rx="13" ry="10" fill="#27435c"/>`,
  jord: `<path d="M8 84q12-38 42-38t42 38z" fill="#6b4428"/><path d="M50 48V26" stroke="#41644f" stroke-width="4" stroke-linecap="round"/><path d="M50 32q-18 0-20-16 18-2 20 16zM50 28q2-16 20-16-2 16-20 16z" fill="#5f8f58"/><g fill="#4a2c1d"><circle cx="34" cy="68" r="3"/><circle cx="56" cy="60" r="3"/><circle cx="70" cy="74" r="3"/></g>`,
  kors: `<path d="M43 10h14v22h20v14H57v42H43V46H23V32h20z" fill="#8a6236"/>`,
};
})();
const bordting = (navn) => `<svg viewBox="0 0 100 100" aria-hidden="true">${BORDTING[navn]}</svg>`;

/* Et nivå kan skrives som en liste med steg (lop). Teksten kan være en funksjon av s, så den kan bruke tidligere valg.
   Hvert steg gir ett blad (eller én del av kirken), unntatt tekst og slutt. bilde = en tegning over teksten:
   tekst   { h, p, verktoy, knapp }
   velg    { h, p, kort, valg, husk, etter }   valg uten fasit. husk = navnet svaret lagres under, etter = kommentar til hvert svar
   flere   { h, p, valg, antall, husk, etter } velg nøyaktig så mange
   sp      { h, fra, t, sp, valg, rett, hint, hinter, ros }
   prove   { h, p, linjer, ros }
   finn    { h, p, bilde, steder, ros, nok }   let i en tegning. «nok: 1» betyr at ett rett sted er nok. Hvert sted: [navn, x, y, radius, rett, tekst] på en flate som er 900 x 380
   rekke   { h, p, ledd, hint, ros }           trykk på kortene i riktig rekkefølge. ledd skrives i riktig rekkefølge
   skala   { h, p, kort, fra, til, trinn, rett, husk }  fem punkter mellom to ytterpunkter. trinn = svaret til hvert punkt. Uten rett er alle svar gode
   bytt    { h, p, bilde, par, ros }           ta på alle brillene og se tegningen på nytt. par = [navn, farge, det personen sier]
   dekk    { h, p, ting, ros }                 sett de riktige tingene på bordet. ting = [navn, tegning i BORDTING, rett, hva den betyr]
   lapper  { h, p, lapper, ros }               snu alle merkelappene. lapper = [det andre sier, det som står på baksiden]
   vekt    { h, p, skaal, grunner, husk, etter } eleven bestemmer hvor tungt hvert argument veier. skaal = [venstre, høyre], grunner = [0 eller 1, tekst],
             etter = [tipper til venstre, i ro, tipper til høyre]. Alle svar er gode
   Alle steg med et svar kan også ha mer: [[overskrift, tekst], …]. Der står hvem som mener noe, og hvorfor. Bruk det hver gang teksten sier at «noen» mener noe.
   egen    { vis(api, videre) }                egne små eksperimenter
   forklar { svar }, snakk { h, p, verktoy }, slutt { laert, kan, kilder } */
const stegFra = (lop, mal) => (api) => {
  const { s, vis, til, stein, lagre, nederst, etter, kort, knapper, velg, SVAR, scene } = api;
  const f = (x) => (typeof x === "function" ? x(s) : x ?? "");
  const stokk = (a) => a.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const navn = (n) => (lop[n].type === "slutt" ? "slutt" : "n" + n);
  const avsnitt = (p) => (p ? [f(p)].flat().map((x) => `<p class="stor">${x}</p>`).join("") : "");
  const topp = (q) => `${q.bilde ? tegning(q.bilde) : ""}${q.h ? `<h1>${f(q.h)}</h1>` : ""}${q.kort ? kort(q.kort) : ""}${avsnitt(q.p)}`;
  const boks = (v) => (v ? `<div class="verktoy"><div class="to">${v.map(([b, t]) => `<div><b>${b}</b>${t}</div>`).join("")}</div></div>` : "");
  const TYPE = {
    tekst(q, videre) { vis(topp(q) + boks(q.verktoy)); nederst(q.knapp || "Videre", videre); },
    velg(q, videre) {
      vis(topp(q) + knapper(q.valg) + (q.etter ? SVAR : ""));
      velg((v) => {
        s[q.husk] = v; stein();
        if (!q.etter) return videre();
        scene.querySelectorAll(".valg button").forEach((b) => { b.disabled = true; b.classList.toggle("rett", b.dataset.v === v); });
        etter(scene.querySelector(".svar"), q.etter[v], videre);
      });
    },
    flere(q, videre) {
      const valgt = new Set();
      vis(topp(q) + knapper(q.valg) + SVAR);
      const alle = [...scene.querySelectorAll(".valg button")], svar = scene.querySelector(".svar");
      const si = () => { svar.innerHTML = `<p>${valgt.size} av ${q.antall} valgt</p>`; };
      alle.forEach((b) => { b.setAttribute("aria-pressed", false); b.onclick = () => {
        valgt.delete(b.dataset.v) || valgt.add(b.dataset.v);
        b.setAttribute("aria-pressed", valgt.has(b.dataset.v)); si();
        if (valgt.size < q.antall) return;
        s[q.husk] = [...valgt]; alle.forEach((x) => (x.disabled = true));
        alle.forEach((x) => x.classList.toggle("rett", valgt.has(x.dataset.v)));
        stein(); etter(svar, q.etter(s), videre);
      }; });
      si();
    },
    sp: (q, videre) => api.sporsmal(q, q.sp, stokk(q.valg), videre, `${q.bilde ? tegning(q.bilde) : ""}${q.h ? `<h1>${q.h}</h1>` : ""}${kort(q)}`),
    prove: (q, videre) => api.prove({ tittel: q.h, tekst: q.p, linjer: q.linjer, ros: q.ros, videre }),
    finn(q, videre) {
      const antall = q.nok || q.steder.filter((x) => x[4]).length;
      let funnet = 0;
      vis(`${q.h ? `<h1>${q.h}</h1>` : ""}${avsnitt(q.p)}${tegning(q.bilde)}<div class="svar" aria-live="polite"><p>${antall > 1 ? `0 av ${antall} funnet` : "Trykk i bildet."}</p></div>`);
      const bilde = scene.querySelector(".scenebilde"), svar = scene.querySelector(".svar");
      const si = (t) => { svar.innerHTML = `<p>${t}</p>`; svar.scrollIntoView({ block: "nearest" }); };
      const tell = () => (antall > 1 ? ` <b>${funnet} av ${antall} funnet.</b>` : "");
      bilde.classList.add("let");
      bilde.onclick = (e) => { if (e.target.closest("button") || funnet === antall) return; api.humor("lurer"); si(`Ikke der. Se nøyere.${tell()}`); };
      for (const [navn, x, y, r, rett, tekst] of q.steder) {
        const b = document.createElement("button");
        b.setAttribute("aria-label", navn);
        b.style.cssText = `left:${x / 9}%;top:${y / 3.8}%;width:${r / 4.5}%;--r:${r / 4.5}cqw`;
        b.onclick = () => {
          b.disabled = true;
          if (!rett) { api.humor("lurer"); return si(tekst + tell()); }
          b.classList.add("rett"); funnet++;
          if (funnet < antall) { api.humor("glad"); return si(tekst + tell()); }
          bilde.querySelectorAll("button").forEach((k) => (k.disabled = true));
          stein(); etter(svar, `${tekst} ${q.ros}`, videre);
        };
        bilde.append(b);
      }
    },
    rekke(q, videre) {
      let neste = 0;
      vis(`${topp(q)}<div class="svarvalg rekke">${stokk(q.ledd.map((t, n) => [t, n])).map(([t, n]) => `<button data-n="${n}"><i></i><span>${t}</span></button>`).join("")}</div>${SVAR}`);
      const svar = scene.querySelector(".svar");
      scene.querySelectorAll(".rekke button").forEach((b) => (b.onclick = () => {
        if (+b.dataset.n !== neste) { api.humor("lurer"); svar.innerHTML = `<p>${neste ? "Noe annet kom før det." : "Det var ikke det første."} ${q.hint}</p>`; return; }
        b.disabled = true; b.classList.add("rett"); b.style.order = neste; b.firstChild.textContent = ++neste;
        svar.innerHTML = "";
        if (neste === q.ledd.length) { stein(); etter(svar, q.ros, videre); }
      }));
    },
    skala(q, videre) {
      vis(`${topp(q)}<div class="skala">${q.trinn.map((_, n) => `<button aria-pressed="false" aria-label="Punkt ${n + 1} av ${q.trinn.length} fra «${q.fra}» til «${q.til}»"></button>`).join("")}<b>${q.fra}</b><b>${q.til}</b></div>${SVAR}`);
      const svar = scene.querySelector(".svar"), alle = [...scene.querySelectorAll(".skala button")];
      alle.forEach((b, n) => (b.onclick = () => {
        alle.forEach((k) => k.setAttribute("aria-pressed", k === b));
        if (q.rett !== undefined && n !== q.rett) { api.humor("lurer"); svar.innerHTML = `<p>${q.trinn[n]}</p>`; return; }
        if (q.husk) s[q.husk] = n;
        alle.forEach((k) => (k.disabled = true));
        stein(); etter(svar, q.trinn[n], videre);
      }));
    },
    bytt(q, videre) {
      vis(`${q.h ? `<h1>${q.h}</h1>` : ""}${avsnitt(q.p)}<div class="bytt">${tegning(q.bilde)}</div>${knapper(q.par.map(([n], i) => [i, n]))}<div class="svar" aria-live="polite"><p>Ta på alle brillene.</p></div>`);
      const ramme = scene.querySelector(".bytt"), svar = scene.querySelector(".svar"), sett = new Set();
      scene.querySelectorAll(".valg button").forEach((b, i, alle) => { b.setAttribute("aria-pressed", false); b.onclick = () => {
        const [, farge, tekst] = q.par[i];
        ramme.querySelector(".glass")?.remove();
        ramme.insertAdjacentHTML("beforeend", `<svg class="glass" viewBox="0 0 900 380" preserveAspectRatio="none" aria-hidden="true"><path fill-rule="evenodd" d="M0 0h900v380H0zM52 190a178 172 0 1 0 356 0a178 172 0 1 0-356 0zM492 190a178 172 0 1 0 356 0a178 172 0 1 0-356 0z" fill="#1c1b1a" opacity=".55"/><g fill="${farge}" fill-opacity=".2" stroke="${farge}" stroke-width="16"><ellipse cx="230" cy="190" rx="178" ry="172"/><ellipse cx="670" cy="190" rx="178" ry="172"/><path d="M408 180q42-34 84 0" fill="none"/></g></svg>`);
        alle.forEach((k) => k.setAttribute("aria-pressed", k === b));
        b.classList.add("rett"); sett.add(i);
        const ferdig = sett.size === alle.length;
        if (ferdig && !ramme.ferdig) { ramme.ferdig = true; stein(); }
        if (ferdig) return etter(svar, `${tekst}</p><p>${q.ros}`, videre);
        api.humor("glad"); svar.innerHTML = `<p>${tekst}</p>`; svar.scrollIntoView({ block: "nearest" });
      }; });
    },
    dekk(q, videre) {
      const antall = q.ting.filter((x) => x[2]).length, alle = stokk(q.ting);
      let n = 0;
      vis(`${q.h ? `<h1>${q.h}</h1>` : ""}${avsnitt(q.p)}<div class="bord" aria-hidden="true"><div></div></div><div class="brett">${alle.map(([navn, t], i) => `<button data-i="${i}">${bordting(t)}<span>${navn}</span></button>`).join("")}</div><div class="svar" aria-live="polite"><p>0 av ${antall} på bordet</p></div>`);
      const plass = scene.querySelector(".bord div"), svar = scene.querySelector(".svar");
      scene.querySelectorAll(".brett button").forEach((b) => (b.onclick = () => {
        const [, t, rett, tekst] = alle[b.dataset.i];
        if (!rett) { api.humor("lurer"); svar.innerHTML = `<p>${tekst}</p>`; return svar.scrollIntoView({ block: "nearest" }); }
        b.disabled = true; n++; plass.insertAdjacentHTML("beforeend", bordting(t));
        if (n < antall) { api.humor("glad"); svar.innerHTML = `<p>${tekst} <b>${n} av ${antall} på bordet.</b></p>`; return svar.scrollIntoView({ block: "nearest" }); }
        scene.querySelectorAll(".brett button").forEach((k) => (k.disabled = true));
        stein(); etter(svar, `${tekst}</p><p>${q.ros}`, videre);
      }));
    },
    lapper(q, videre) {
      vis(`${q.h ? `<h1>${q.h}</h1>` : ""}${avsnitt(q.p)}<div class="lapper">${q.lapper.map(([foran]) => `<button><small>Merkelapp</small><span>${foran}</span></button>`).join("")}</div><div class="svar" aria-live="polite"><p>Snu alle merkelappene.</p></div>`);
      const svar = scene.querySelector(".svar");
      let igjen = q.lapper.length;
      scene.querySelectorAll(".lapper button").forEach((b, i) => (b.onclick = () => {
        b.disabled = true; b.classList.add("snudd");
        b.innerHTML = `<small>${q.lapper[i][0]}</small><span>${q.lapper[i][1]}</span>`;
        if (--igjen) { api.humor("glad"); svar.innerHTML = `<p><span class="skjult">${q.lapper[i][1]}</span> ${igjen} igjen</p>`; return; }
        stein(); etter(svar, q.ros, videre);
      }));
    },
    vekt(q, videre) {
      const tall = q.grunner.map(() => 0);
      const skaalen = (n) => `<g class="skaal"><path d="M${n ? 440 : 160} 42l-46 62h92z" fill="none" stroke="#8a7d92" stroke-width="3"/><g class="lodd"></g><path d="M${n ? 384 : 104} 104h112q-8 28-56 28t-56-28z" fill="#f0c14b"/></g>`;
      vis(`${topp(q)}<div class="vekt"><svg viewBox="0 0 600 190" aria-hidden="true"><path d="M294 40h12v132h-12zM236 172h128v12H236z" fill="#8a6236"/><g class="arm"><path d="M156 36h288v12H156z" fill="#e08a1e"/></g><circle cx="300" cy="42" r="14" fill="#c04400"/>${skaalen(0)}${skaalen(1)}</svg><div><b>${q.skaal[0]}</b><b>${q.skaal[1]}</b></div></div><div class="kort innlegg">${q.grunner.map(([side, t]) => `<div><p><small>${q.skaal[side]}</small>${t}</p><span class="tre" role="group" aria-label="${t.replace(/"/g, "")}">${["Lett", "Middels", "Tungt"].map((x) => `<button aria-pressed="false">${x}</button>`).join("")}</span></div>`).join("")}</div><div class="svar" aria-live="polite"><p></p></div>`);
      const svar = scene.querySelector(".svar"), skaaler = [...scene.querySelectorAll(".skaal")];
      const sum = (side) => q.grunner.reduce((a, [x], n) => a + (x === side ? tall[n] : 0), 0);
      const ferdig = document.createElement("button");
      ferdig.className = "videre"; ferdig.textContent = "Ferdig veid"; ferdig.disabled = true; svar.append(ferdig);
      scene.querySelectorAll(".innlegg>div").forEach((rad, n) => rad.querySelectorAll("button").forEach((b, k, alle) => (b.onclick = () => {
        tall[n] = k + 1; alle.forEach((x) => x.setAttribute("aria-pressed", x === b));
        const tipp = Math.max(-1, Math.min(1, (sum(1) - sum(0)) / 4));
        scene.querySelector(".arm").style.transform = `rotate(${tipp * 10}deg)`;
        skaaler.forEach((g, side) => {
          g.style.transform = `translateY(${(side ? 1 : -1) * tipp * 25}px)`;
          let x = side ? 394 : 114;
          g.querySelector(".lodd").innerHTML = q.grunner.map(([v], i) => { if (v !== side || !tall[i]) return ""; const d = 9 + tall[i] * 5; x += d + 4; return `<circle cx="${x - d / 2}" cy="${104 - d / 2}" r="${d / 2}" fill="#27435c"/>`; }).join("");
        });
        ferdig.disabled = tall.includes(0);
      })));
      ferdig.onclick = () => {
        const d = sum(1) - sum(0);
        if (q.husk) s[q.husk] = Math.sign(d);
        scene.querySelectorAll(".innlegg button").forEach((b) => (b.disabled = true));
        stein(); etter(svar, q.etter[Math.sign(d) + 1], videre);
      };
    },
    egen: (q, videre) => q.vis(api, videre),
    forklar: (q, videre) => api.forklar(mal, stokk(q.svar), videre),
    snakk(q, videre) {
      vis(`<h1>${q.h}</h1><p class="stor">Legg fra deg skjermen litt, og snu deg til en i klassen.</p>${boks(q.verktoy)}${avsnitt(q.p)}`);
      nederst("Vi har gjort det", () => { stein(); videre(); });
    },
    slutt(q) { while (s.stein < 14) stein(); api.slutt({ mal, ...q }); }, // bildet er fullt når nivået er ferdig
  };
  return Object.fromEntries(lop.map((q, n) => [navn(n), () => { mer = q.mer; TYPE[q.type](q, () => til(navn(n + 1))); }]));
};
