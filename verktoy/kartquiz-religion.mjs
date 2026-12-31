// Lager kartene til «Religiøs geografi» i Kartquiz (src/programmer/kartquiz/kart/religion-*.json og religios-geografi.svg).
// Trengs bare hvis kartene eller plasseringen av stedene i kartquiz/steder.js endres.
// Bruker samme mappe som kartquiz-kart.mjs, og i tillegg ne_50m_lakes: node verktoy/kartquiz-religion.mjs <mappen>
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
const vann = samling(les("ne_50m_lakes").filter((f) => /Dead Sea|Galilee|Caspian|Victoria|Aral|Ladoga|Onega|V.nern|Baikal/.test(f.properties.name)));
const elver = samling(les("ne_10m_rivers_lake_centerlines").filter((f) => [229, 55, 307].includes(f.properties.rivernum)));

// Utsnittene. «plass» er [x, y, bredde, høyde] i kartet, der kartet er 1000 bredt.
// Grenser tegnes ikke i utsnittene, for i Israel og Palestina er de omstridt.
const HELLIG = { navn: ["Israel og", "Palestina"], ramme: [[34.1, 31.2], [35.95, 33.2]], steder: "jerusalem hebron betlehem nasaret safed haifa jordanelva" };
const GAMLEBY = { navn: ["Gamlebyen i", "Jerusalem"], steder: "tempelhoyden vestmuren gravkirken", fra: "jerusalem" };
const INDIA = { navn: ["Nord-India", "og Nepal"], ramme: [[76.8, 24.1], [86, 30.6]], steder: "varanasi ganges prayagraj mathura lumbini bodhgaya sarnath kushinagar" };
const KART = {
  verden: { midt: [68, 22], vest: -250, ramme: [[-12, 40], [8, 70], [60, 74], [143, 38], [139, -32], [20, -34]], grenser: true, felt: [[HELLIG, [10, 420, 190, 300]], [GAMLEBY, [215, 590, 215, 215]], [INDIA, [450, 590, 285, 215]]] },
  flere: { midt: [57, 22], ramme: [[24, 22], [92, 22], [57, 43], [57, 0]], grenser: true, felt: [[HELLIG, [20, 370, 175, 275]], [GAMLEBY, [390, 420, 230, 230]]] },
  jodedom: { midt: [33, 31], ramme: [[28.6, 28], [37, 28], [33, 33.5], [33, 27.8]], fint: true, felt: [[GAMLEBY, [40, 60, 400, 400]]] },
  kristendom: { midt: [10, 40], ramme: [[-32, 40], [48, 20], [15, 67], [35, 8]], grenser: true, felt: [[HELLIG, [30, 420, 230, 350]], [GAMLEBY, [290, 565, 260, 260]]] },
  islam: { midt: [38, 27], ramme: [[25, 27], [49, 27], [38, 35], [38, 19.5]], grenser: true, felt: [[GAMLEBY, [50, 370, 270, 270]]] },
  india: { midt: [81, 28], ramme: [[74.5, 28], [88, 28], [81, 32.5], [81, 23.4]], fint: true, grenser: true, felt: [] },
};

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
const PLASS = [[35.2341, 31.7802], [35.2366, 31.7807], [35.2372, 31.7761], [35.235, 31.7758]];

for (const [id, k] of Object.entries(KART)) {
  const proj = lagProj(...k.midt);
  const H = tilpass(proj, k.ramme, [0, 0, 1000]);
  const kilde = land[k.fint ? "fint" : "grovt"];
  proj.clipExtent([[k.vest ?? -700, -120], [1700, H + 120]]);
  const tegn = geoPath(proj).digits(1);
  const ut = { boks: { land: [0, 0, 1000, H] }, resten: tegn(kilde.flate), grenser: k.grenser ? tegn(kilde.grenser) : "", vann: tegn(vann) ?? "", elv: tegn(elver) ?? "", land: {}, elver: {}, steder: velg(proj, Object.keys(STEDER)), felt: [] };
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
      felt.fra = rund(proj([(v + o) / 2, (s + n) / 2]));
    } else {
      p = lagProj(35.232, 31.7777);
      tilpass(p, MUR, [x + b * 0.1, y + h * 0.14, b * 0.8, h * 0.8]);
      const flate = (l) => "M" + l.map((q) => rund(p(q)).join()).join("L") + "Z";
      Object.assign(felt, { by: flate(MUR), plassen: flate(PLASS) });
      const over = ut.felt.find((g) => g.steder[f.fra]);
      felt.fra = over ? over.steder[f.fra] : ut.steder[f.fra];
    }
    felt.til = [Math.min(x + b, Math.max(x, felt.fra[0])), Math.min(y + h, Math.max(y, felt.fra[1]))];
    felt.steder = velg(p, f.steder.split(" "));
    ut.felt.push(felt);
  }
  const fil = new URL(`kart/religion-${id}.json`, app);
  fs.writeFileSync(fil, JSON.stringify(ut));
  console.log(id, H, Math.round(fs.statSync(fil).size / 1024) + " kB");
}

// Bildet på kortet
const p = lagProj(68, 22);
tilpass(p, KART.verden.ramme, [120, 10, 400, 340]);
p.clipExtent([[20, -4], [644, 364]]);
const prikker = Object.values(STEDER).map((s) => rund(p(s[4])).map(Math.round).join()).filter((q, i, l) => l.indexOf(q) === i);
fs.writeFileSync(new URL("kart/religios-geografi.svg", app), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><path fill="#e6dcc8" d="${geoPath(p).digits(0)(kort)}"/><g fill="#e8197d" stroke="#fff" stroke-width="1.5">${prikker.map((q) => `<circle cx="${q.split(",")[0]}" cy="${q.split(",")[1]}" r="6"/>`).join("")}</g></svg>\n`);
