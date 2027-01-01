// Lager kartene til «Religiøs geografi» i Kartquiz (src/programmer/kartquiz/kart/religion-*.json og religios-geografi.svg).
// Trengs bare hvis kartene eller plasseringen av stedene i kartquiz/steder.js endres.
// Bruker samme mappe som kartquiz-kart.mjs, og i tillegg ne_50m_lakes: node verktoy/kartquiz-religion.mjs <mappen>
// Kjør så verktoy/kartquiz-terreng.py <mappen>, som lager bildene av terrenget.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const mappe = path.resolve(process.argv[2]);
const hent = createRequire(mappe + "/");
const { geoAzimuthalEqualArea, geoPath, geoContains } = hent("d3-geo");
const { merge, mesh } = hent("topojson-client");
const { topology } = hent("topojson-server");
const les = (f) => JSON.parse(fs.readFileSync(path.join(mappe, f + ".geojson"))).features.filter((x) => x.geometry);
const app = new URL("../src/programmer/kartquiz/", import.meta.url);
const STEDER = new Function(fs.readFileSync(new URL("steder.js", app), "utf8") + ";return STEDER")();

const VERDEN = new Function(fs.readFileSync(new URL("innhold.js", app), "utf8") + ";return VERDEN")();
const samling = (features) => ({ type: "FeatureCollection", features });
// Grensene følger folkeretten: Krim er en del av Ukraina, Vest-Sahara ikke av Marokko, og Golan ikke av Israel.
const kutt = (ring, i, grense, over) => {
  const inne = (p) => (over ? p[i] >= grense : p[i] <= grense), ut = [];
  for (let n = 1; n < ring.length; n++) {
    const a = ring[n - 1], b = ring[n], t = (grense - a[i]) / (b[i] - a[i]);
    if (inne(a)) ut.push(a);
    if (inne(a) !== inne(b)) ut.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  }
  return ut.length > 2 ? [...ut, ut[0]] : null;
};
const KUTT = { MA: [1, 27.667, "MA", "EH"], IL: [0, 35.645, "SY", "IL"] };
const medGrenser = (features) => {
  const biter = [];
  const legg = (k, coordinates) => biter.push({ type: "Feature", properties: { k }, geometry: { type: "Polygon", coordinates } });
  for (const f of features) for (const c of f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates) {
    const n = f.properties.NAME, k = n === "N. Cyprus" ? "CY" : n === "Somaliland" ? "SO" : f.properties.ISO_A2_EH;
    if (KUTT[k]) {
      const [i, grense, over, under] = KUTT[k];
      for (const o of [true, false]) { const ring = kutt(c[0], i, grense, o); if (ring) legg(o ? over : under, [ring, ...(o ? [] : c.slice(1))]); }
    } else legg(k === "RU" && geoContains({ type: "Polygon", coordinates: c }, [34.2, 45.2]) ? "UA" : k, c);
  }
  const topo = topology({ l: samling(biter) }, 1e6);
  return { flate: merge(topo, topo.objects.l.geometries), grenser: mesh(topo, topo.objects.l, (a, b) => a !== b && a.properties.k !== b.properties.k) };
};
const land = { grovt: medGrenser(les("ne_50m_admin_0_countries")), fint: medGrenser(les("ne_10m_admin_0_countries")) };
const kort = samling(les("ne_110m_admin_0_countries"));
const vann = samling(les("ne_50m_lakes").filter((f) => f.properties.name !== "Caspian Sea"));
// Andre store elver, bare til å kjenne seg igjen
const store = samling(les("ne_10m_rivers_lake_centerlines").filter((f) => f.properties.scalerank <= 4 && f.properties.featurecla !== "Lake Centerline" && ![229, 55, 307].includes(f.properties.rivernum)));
const elver = samling(les("ne_10m_rivers_lake_centerlines").filter((f) => [229, 55, 307].includes(f.properties.rivernum)));

// Utsnittene. «plass» er [x, y, bredde, høyde] i kartet, der kartet er 1000 bredt.
// Grenser tegnes ikke i utsnittene, for i Israel og Palestina er de omstridt.
const HELLIG = { navn: ["Israel og", "Palestina"], ramme: [[34.1, 31.2], [35.95, 33.2]], steder: "jerusalem hebron betlehem nasaret safed haifa jordanelva" };
const GAMLEBY = { navn: ["Gamlebyen i", "Jerusalem"], steder: "tempelhoyden vestmuren gravkirken", fra: "jerusalem" };
const INDIA = { navn: ["Nord-India", "og Nepal"], ramme: [[76.8, 24.1], [86, 30.6]], steder: "varanasi ganges prayagraj mathura lumbini bodhgaya sarnath kushinagar" };
const KART = {
  verden: { midt: [68, 22], vest: -250, ramme: [[-12, 40], [8, 70], [60, 74], [143, 38], [139, -32], [20, -34]], grenser: true, felt: [[HELLIG, [10, 420, 190, 300]], [GAMLEBY, [215, 590, 215, 215]], [INDIA, [450, 590, 285, 215]]] },
  flere: { midt: [57, 22], ramme: [[24, 22], [92, 22], [57, 43], [57, 0]], grenser: true, felt: [[HELLIG, [20, 370, 175, 275]], [GAMLEBY, [390, 420, 230, 230]]] },
  jodedom: { midt: [33, 31], ramme: [[28.6, 28], [37, 28], [33, 33.5], [33, 27.8]], fint: true, felt: [[GAMLEBY, [40, 210, 400, 400]]] },
  kristendom: { midt: [10, 40], ramme: [[-32, 40], [48, 20], [15, 67], [35, 8]], grenser: true, felt: [[HELLIG, [30, 420, 230, 350]], [GAMLEBY, [290, 565, 260, 260]]] },
  islam: { midt: [38, 27], ramme: [[25, 27], [49, 27], [38, 35], [38, 19.5]], grenser: true, felt: [[GAMLEBY, [50, 370, 270, 270]]] },
  india: { midt: [81, 28], ramme: [[74.5, 28], [88, 28], [81, 32.5], [81, 23.4]], fint: true, grenser: true, felt: [] },
};

// Navn på kartet: [navn, lengdegrad, breddegrad]. Ingen av dem skal røpe et svar.
const HAV = [["Middelhavet", 18, 34.6], ["Middelhavet", 32.5, 33], ["Atlanterhavet", -18, 42], ["Atlanterhavet", -5, -15], ["Indiahavet", 78, -12], ["Svartehavet", 34.5, 43.3], ["Kaspihavet", 50.7, 41.5], ["Rødehavet", 38, 20.2], ["Persiabukta", 51.3, 27.2], ["Arabiahavet", 64, 15], ["Bengalbukta", 89, 14], ["Stillehavet", 150, 20], ["Nordsjøen", 3.3, 56.3], ["Norskehavet", 2, 66], ["Østersjøen", 19.3, 56.6], ["Barentshavet", 40, 73.5], ["Sør-Kinahavet", 114, 14], ["Japanhavet", 135, 40.5], ["Egeerhavet", 25, 38.4], ["Adriaterhavet", 15.3, 43], ["Biscayabukta", -4.5, 45.2], ["Adenbukta", 48, 12.3], ["Suezbukta", 32.9, 29], ["Akababukta", 34.75, 28.7]];
const FJELL = [["Himalaya", 86.5, 28.3], ["Alpene", 9.5, 46.4], ["Pyreneene", 1, 42.5], ["Kaukasus", 44, 42.8], ["Atlasfjellene", -4, 32.3], ["Hindukush", 70.5, 35.7], ["Tibetplatået", 88, 33.5], ["Ural", 59.5, 60], ["Karpatene", 25, 47.3], ["Zagrosfjellene", 48.5, 33], ["Det etiopiske høylandet", 38.5, 9.5], ["Dekkan", 77, 17.5], ["Sahara", 10, 24], ["Gobi", 104, 43], ["Den arabiske ørken", 47, 20.5], ["Thar-ørkenen", 71.5, 27.3], ["Nefud-ørkenen", 41, 28.3], ["Negev", 34.8, 30.6]];
const ELVENAVN = [["Nilen", 31.2, 27], ["Eufrat", 41, 34.6], ["Tigris", 44.2, 34.5], ["Indus", 68.6, 28], ["Donau", 20.3, 45], ["Rhinen", 7.6, 50.4], ["Volga", 46.5, 50.5], ["Brahmaputra", 91, 29.3], ["Yamuna", 79, 26.6], ["Dnipro", 33.5, 47.8], ["Loire", 1, 47.5], ["Lena", 125, 63], ["Huang He", 110, 38.5], ["Chang Jiang", 111, 30.2], ["Mekong", 105, 16]];
const BYER = [["Kairo", 31.24, 30.04], ["Amman", 35.93, 31.95], ["Damaskus", 36.29, 33.51], ["Beirut", 35.5, 33.89], ["Bagdad", 44.37, 33.31], ["Riyadh", 46.72, 24.69], ["Teheran", 51.39, 35.69], ["Ankara", 32.85, 39.93], ["Istanbul", 28.98, 41.01], ["Athen", 23.73, 37.98], ["Paris", 2.35, 48.86], ["London", -0.13, 51.51], ["Berlin", 13.4, 52.52], ["Madrid", -3.7, 40.42], ["Oslo", 10.75, 59.91], ["Stockholm", 18.07, 59.33], ["København", 12.57, 55.68], ["Bergen", 5.32, 60.39], ["Moskva", 37.62, 55.75], ["Wien", 16.37, 48.21], ["New Delhi", 77.21, 28.61], ["Mumbai", 72.88, 19.08], ["Kolkata", 88.36, 22.57], ["Katmandu", 85.32, 27.71], ["Lhasa", 91.11, 29.65], ["Dhaka", 90.41, 23.81], ["Patna", 85.14, 25.59], ["Agra", 78.01, 27.18], ["Lucknow", 80.95, 26.85], ["Jaipur", 75.79, 26.91], ["Addis Abeba", 38.75, 9.03], ["Khartoum", 32.56, 15.5], ["Jidda", 39.19, 21.54], ["Basra", 47.82, 30.51], ["Kuwait by", 47.98, 29.37], ["Aqaba", 35, 29.53], ["Suez", 32.55, 29.97], ["Alexandria", 29.92, 31.2], ["Port Said", 32.3, 31.26], ["Gaza by", 34.46, 31.5], ["Tel Aviv", 34.78, 32.08], ["Tripoli", 13.19, 32.88], ["Tunis", 10.18, 36.8], ["Alger", 3.06, 36.75], ["Tokyo", 139.69, 35.69], ["Beijing", 116.4, 39.9], ["Canberra", 149.13, -35.28], ["Perth", 115.86, -31.95], ["Nairobi", 36.82, -1.29], ["Kiruna", 20.23, 67.86], ["Tromsø", 18.96, 69.65], ["Reykjavik", -21.9, 64.15]];
// Israel og Palestina i eget utsnitt, uten grenser
const NAERT = [["hav", "Middelhavet", 34.5, 32.5], ["vann", "Genesaretsjøen", 35.6, 32.82], ["vann", "Dødehavet", 35.5, 31.4], ["fjell", "Galilea", 35.4, 33.02], ["fjell", "Vestbredden", 35.25, 32.1], ["by", "Tel Aviv", 34.78, 32.08], ["by", "Gaza by", 34.46, 31.5], ["by", "Nablus", 35.26, 32.22], ["by", "Jeriko", 35.45, 31.87], ["by", "Amman", 35.9, 31.95], ["by", "Be’er Sheva", 34.79, 31.25], ["by", "Ramallah", 35.2, 31.9]];
const GAMLENAVN = [["fjell", "Det muslimske kvarteret", 35.2326, 31.7803], ["fjell", "Det kristne kvarteret", 35.2288, 31.7793], ["fjell", "Det armenske kvarteret", 35.2292, 31.7746], ["fjell", "Det jødiske kvarteret", 35.2322, 31.7752], ["by", "Jaffaporten", 35.2276, 31.7767], ["by", "Damaskusporten", 35.2304, 31.7817], ["by", "Løveporten", 35.237, 31.7808], ["by", "Sionsporten", 35.2296, 31.7726], ["by", "Møkkporten", 35.2342, 31.7747]];
const landene = Object.values(VERDEN).flatMap((v) => Object.entries(v.land).map(([k, l]) => [k, l[0]])).filter(([k], i, l) => k !== "VA" && l.findIndex((x) => x[0] === k) === i);
const STED = { RU: [60, 60], NO: [9.5, 61.3], US: null, FR: [2.5, 46.7], IL: [34.95, 31.05], PS: [35.3, 32.05] };
const omriss = les("ne_50m_admin_0_countries");
const lagNavn = (proj, inni) => {
  const ut = [];
  const legg = (slag, navn, lon, lat, bredde) => { const p = proj([lon, lat]); if (p && inni(p)) ut.push([slag, navn, ...rund(p), ...(bredde ? [Math.round(bredde)] : [])]); };
  for (const [k, navn] of landene) {
    const f = omriss.find((x) => x.properties.ISO_A2_EH === k);
    if (!f || STED[k] === null) continue;
    const b = geoPath(proj).area(f);
    if (b > 4) legg("land", navn, ...(STED[k] ?? [f.properties.LABEL_X, f.properties.LABEL_Y]), Math.sqrt(b) * 1.5);
  }
  for (const [slag, liste] of Object.entries({ hav: HAV, fjell: FJELL, elv: ELVENAVN, by: BYER })) for (const q of liste) legg(slag, ...q);
  return ut;
};
const naerNavn = (proj, liste) => liste.map(([slag, navn, lon, lat]) => [slag, navn, ...rund(proj([lon, lat]))]);

const tilpass = (proj, punkter, [x0, y0, b, h]) => {
  proj.scale(1).translate([0, 0]);
  const p = punkter.map(proj), x = p.map((q) => q[0]), y = p.map((q) => q[1]);
  const [ax, ay, bx, by] = [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)];
  const s = Math.min(b / (bx - ax), (h ?? Infinity) / (by - ay));
  return proj.scale(s).translate([x0 + (b - (ax + bx) * s) / 2, h ? y0 + (h - (ay + by) * s) / 2 : y0 - ay * s]), Math.round((by - ay) * s);
};
const lagProj = (lon, lat) => geoAzimuthalEqualArea().rotate([-lon, -lat]);
const rund = (p) => p.map((n) => +n.toFixed(1));
const velg = (proj, liste) => Object.fromEntries(liste.map((id) => [id, rund(proj(STEDER[id][4]))]));

// Gamlebyen er tegnet forenklet: bymuren og tempelplassen
const MUR = [[35.2275, 31.7727], [35.2296, 31.7726], [35.2342, 31.7747], [35.2353, 31.7757], [35.2372, 31.776], [35.237, 31.7808], [35.2371, 31.7826], [35.2335, 31.7827], [35.2304, 31.7817], [35.2272, 31.7795], [35.2262, 31.7787], [35.2276, 31.7767]];
// Kvartalene deles av gata fra Jaffaporten mot tempelplassen og gata fra Damaskusporten mot Sionsporten
const KRYSS = [35.2311, 31.7767], GATER = [[[35.2276, 31.7767], [35.2295, 31.7768], KRYSS, [35.2345, 31.7769]], [[35.2304, 31.7817], [35.2309, 31.7795], KRYSS, [35.2306, 31.7745], [35.2296, 31.7726]], [[35.237, 31.7808], [35.2345, 31.7806], [35.2322, 31.7798], [35.2308, 31.7792], [35.2298, 31.7788]], [[35.2304, 31.7817], [35.2322, 31.7798], [35.2334, 31.778], [35.2342, 31.7747]], [[35.2272, 31.7795], [35.2285, 31.7782], [35.2295, 31.7768]]];
const KVARTAL = [[[35.2276, 31.7767], [35.2262, 31.7787], [35.2272, 31.7795], [35.2304, 31.7817], [35.2309, 31.7795], KRYSS], [[35.2304, 31.7817], [35.2335, 31.7827], [35.2371, 31.7826], [35.237, 31.7808], [35.2341, 31.7802], [35.2349, 31.7769], KRYSS, [35.2309, 31.7795]], [[35.2276, 31.7767], KRYSS, [35.2306, 31.7745], [35.2296, 31.7726], [35.2275, 31.7727]], [KRYSS, [35.2349, 31.7769], [35.235, 31.7758], [35.2342, 31.7747], [35.2296, 31.7726], [35.2306, 31.7745]]];
const PLASS = [[35.2341, 31.7802], [35.2366, 31.7807], [35.2372, 31.7761], [35.235, 31.7758]];

// Terrenget tegnes etterpå av kartquiz-terreng.py, som trenger å vite hvor hvert bilde skal ligge
const TERRENG = [];
const terreng = (navn, proj, midt, [x, y, b, h], piksler, flate, innsjo) => {
  if (!TERRENG.some((q) => q.navn === navn)) TERRENG.push({ navn, midt, skala: proj.scale(), flytt: proj.translate(), boks: [x, y, b, h], piksler, flate, innsjo });
  return { fil: `${navn}.webp`, boks: [x, y, b, h] };
};
for (const [id, k] of Object.entries(KART)) {
  const proj = lagProj(...k.midt);
  const H = tilpass(proj, k.ramme, [0, 0, 1000]);
  const kilde = land[k.fint ? "fint" : "grovt"];
  proj.clipExtent([[k.vest ?? -700, -120], [1700, H + 120]]);
  const tegn = geoPath(proj).digits(1);
  const ut = { boks: { land: [0, 0, 1000, H] }, resten: tegn(kilde.flate), grenser: k.grenser ? tegn(kilde.grenser) : "", vann: tegn(vann) ?? "", elv: tegn(elver) ?? "", store: geoPath(proj).digits(0)(store) ?? "", land: {}, elver: {}, steder: velg(proj, Object.keys(STEDER)), felt: [] };
  const x0 = k.vest ?? -700;
  ut.km = +(6371 / proj.scale()).toFixed(3);
  ut.terreng = terreng(`religion-${id}`, proj, k.midt, [x0, -120, 1700 - x0, H + 240], 1.1, ut.resten, ut.vann);
  ut.navn = lagNavn(proj, ([x, y]) => x > x0 && x < 1700 && y > -40 && y < H + 40);
  for (const [f, plass] of k.felt) {
    const [x, y, b, h] = plass;
    const felt = { navn: f.navn, plass, steder: {} };
    let p;
    if (f.ramme) {
      const [[v, s], [o, n]] = f.ramme;
      p = lagProj((v + o) / 2, (s + n) / 2);
      tilpass(p, [[v, (s + n) / 2], [o, (s + n) / 2], [(v + o) / 2, s], [(v + o) / 2, n]], plass);
      p.clipExtent([[x, y], [x + b, y + h]]);
      const t = geoPath(p).digits(1);
      Object.assign(felt, { land: t(land.fint.flate), vann: t(vann) ?? "", elv: t(elver) ?? "" });
      felt.terreng = terreng(`utsnitt-${f === INDIA ? "india" : "hellig"}-${id}`, p, [(v + o) / 2, (s + n) / 2], plass, 720 / b, felt.land, felt.vann);
      felt.navnene = f === INDIA ? lagNavn(p, ([px, py]) => px > x + 4 && px < x + b - 4 && py > y + 4 && py < y + h - 4) : naerNavn(p, NAERT);
      felt.fra = rund(proj([(v + o) / 2, (s + n) / 2]));
    } else {
      p = lagProj(35.232, 31.7777);
      tilpass(p, MUR, [x + b * 0.1, y + h * 0.14, b * 0.8, h * 0.8]);
      const flate = (l) => "M" + l.map((q) => rund(p(q)).join()).join("L") + "Z";
      Object.assign(felt, { by: flate(MUR), plassen: flate(PLASS),
        kvartal: KVARTAL.map(flate), gater: GATER.map((l) => flate(l).slice(0, -1)).join(""),
        hus: [[35.2354, 31.778, 0.00028], [35.2358, 31.77625, 0.0003], [35.2297, 31.7785, 0.00032]].map(([lon, lat, r], i) => flate(Array.from({ length: i ? 4 : 8 }, (_, n) => { const v = (n + 0.5) * Math.PI * (i ? 0.5 : 0.25); return [lon + r * Math.cos(v) * 1.15, lat + r * Math.sin(v) * (i ? 0.8 : 1)]; }))) });
      felt.terreng = terreng("utsnitt-gamleby", p, [35.232, 31.7777], plass, 480 / b, "", "");
      felt.navnene = naerNavn(p, GAMLENAVN);
      const over = ut.felt.find((g) => g.steder[f.fra]);
      felt.fra = over ? over.steder[f.fra] : ut.steder[f.fra];
    }
    felt.til = [Math.min(x + b, Math.max(x, felt.fra[0])), Math.min(y + h, Math.max(y, felt.fra[1]))];
    felt.km = +(6371 / p.scale()).toFixed(5);
    felt.steder = velg(p, f.steder.split(" "));
    ut.felt.push(felt);
  }
  const fil = new URL(`kart/religion-${id}.json`, app);
  fs.writeFileSync(fil, JSON.stringify(ut));
  console.log(id, H, Math.round(fs.statSync(fil).size / 1024) + " kB");
}

fs.writeFileSync(path.join(mappe, "terreng.json"), JSON.stringify(TERRENG));

// Bildet på kortet
const p = lagProj(68, 22);
tilpass(p, KART.verden.ramme, [120, 10, 400, 340]);
p.clipExtent([[20, -4], [644, 364]]);
const prikker = Object.values(STEDER).map((s) => rund(p(s[4])).map(Math.round).join()).filter((q, i, l) => l.indexOf(q) === i);
fs.writeFileSync(new URL("kart/religios-geografi.svg", app), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><path fill="#e6dcc8" d="${geoPath(p).digits(0)(kort)}"/><g fill="#e8197d" stroke="#fff" stroke-width="1.5">${prikker.map((q) => `<circle cx="${q.split(",")[0]}" cy="${q.split(",")[1]}" r="6"/>`).join("")}</g></svg>\n`);
