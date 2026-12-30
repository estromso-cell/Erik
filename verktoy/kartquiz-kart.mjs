// Lager kartet til Kartquiz (src/programmer/kartquiz/kart.js).
// Trengs bare hvis selve kartet skal endres. Navn og oppgaver ligger i kartquiz.js.
//
// Kart: Natural Earth (fritt å bruke), github.com/nvkelso/natural-earth-vector, mappen geojson:
//   ne_50m_admin_0_countries.geojson og ne_10m_rivers_lake_centerlines.geojson
// Legg filene i en mappe utenfor repoet, kjør der: npm i d3-geo topojson-client topojson-server
// Deretter: node verktoy/kartquiz-kart.mjs <mappen>
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const mappe = path.resolve(process.argv[2]);
const hent = createRequire(mappe + "/");
const { geoAzimuthalEqualArea, geoPath, geoContains, geoArea } = hent("d3-geo");
const { merge } = hent("topojson-client");
const { topology } = hent("topojson-server");
const les = (f) => JSON.parse(fs.readFileSync(path.join(mappe, f + ".geojson"))).features;

const QUIZ = "AL AD AT BY BE BA BG CY DK EE FI FR GR IE IS IT XK HR LV LI LT LU MT MD MC ME NL MK NO PL PT RO RU SM RS SK SI ES GB CH SE CZ TR DE UA HU VA FO AX GL".split(" ");
// Prikker som må flyttes: landet er for stort eller delt til at midtpunktet passer
const PRIKK = { RU: [40.5, 57.5], NO: [9.2, 61.2], IT: [12.2, 43.3], FR: [2.4, 46.7], HR: [16.4, 45.5], GL: [-42, 69], TR: [33, 39], GR: [22.2, 39.4], DK: [9.3, 56.1] };
const BYER = { AL: [19.82, 41.33], AD: [1.52, 42.51], AT: [16.37, 48.21], BY: [27.56, 53.9], BE: [4.35, 50.85], BA: [18.41, 43.86], BG: [23.32, 42.7], CY: [33.37, 35.17], DK: [12.57, 55.68], EE: [24.75, 59.44], FI: [24.94, 60.17], FR: [2.35, 48.86], GR: [23.73, 37.98], IE: [-6.26, 53.35], IS: [-21.9, 64.14], IT: [12.5, 41.9], XK: [21.17, 42.66], HR: [15.98, 45.81], LV: [24.11, 56.95], LI: [9.52, 47.14], LT: [25.28, 54.69], LU: [6.13, 49.61], MT: [14.51, 35.9], MD: [28.86, 47.01], MC: [7.42, 43.74], ME: [19.26, 42.44], NL: [4.9, 52.37], MK: [21.43, 42.0], NO: [10.75, 59.91], PL: [21.01, 52.23], PT: [-9.14, 38.72], RO: [26.1, 44.43], RU: [37.62, 55.75], SM: [12.45, 43.94], RS: [20.46, 44.8], SK: [17.11, 48.15], SI: [14.51, 46.05], ES: [-3.7, 40.42], GB: [-0.13, 51.51], CH: [7.45, 46.95], SE: [18.07, 59.33], CZ: [14.42, 50.09], TR: [32.85, 39.93], DE: [13.4, 52.52], UA: [30.52, 50.45], HU: [19.04, 47.5] };
// Elvenummer i Natural Earth. En elv kan være delt i flere stykker med ulike navn.
const ELVER = { Donau: [38, 25], Rhinen: [105, 140, 150, 151], Elben: [160], Oder: [130], Wisła: [166], Seinen: [129], Loire: [178], Rhône: [255], Po: [219], Ebro: [155], Tajo: [165, 198], Themsen: [302], Dnipro: [116, 121], Dnestr: [231], Don: [277], Volga: [68], Glomma: [337, 276] };

// Utløp som mangler i kilden
const UTLOP = { Elben: [[9.83, 53.55], [9.55, 53.6], [9.3, 53.87], [8.9, 53.87]] };

const bredde = 1000;
const proj = geoAzimuthalEqualArea().rotate([-14, -54]).translate([0, 0]).scale(1);
const ramme = (punkter) => {
  const p = punkter.map(proj);
  const [x, y] = [0, 1].map((i) => p.map((q) => q[i]));
  return [Math.min(...x), Math.min(...y), Math.max(...x) - Math.min(...x), Math.max(...y) - Math.min(...y)];
};
const EUROPA = [[-24.8, 65.5], [-10.4, 38], [26, 71.6], [50, 56], [36, 34], [25, 34.2]];
const b = ramme(EUROPA);
const s = bredde / b[2];
proj.scale(s).translate([-b[0] * s, -b[1] * s]);
const boks = { europa: ramme(EUROPA).map(Math.round), norden: ramme([[-52, 59.5], [-24, 65], [-50, 70.5], [-22, 72], [31.5, 63], [10, 54.3], [26, 71.4]]).map(Math.round) };
proj.clipExtent([[-1100, -500], [2100, 1300]]);
const tegn = geoPath(proj).digits(1);

const land = les("ne_50m_admin_0_countries");
const kode = (p) => (p.NAME === "N. Cyprus" ? "CY" : p.ISO_A2_EH);
// Krim er en del av Ukraina etter folkeretten. Kilden viser hvem som styrer der nå.
const biter = [];
for (const f of land) {
  const polygoner = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
  for (const coordinates of polygoner) {
    const g = { type: "Polygon", coordinates };
    const krim = kode(f.properties) === "RU" && geoContains(g, [34.2, 45.2]);
    if (krim) console.log("Krim flyttet til Ukraina, areal", geoArea(g));
    biter.push({ type: "Feature", geometry: g, properties: { k: krim ? "UA" : kode(f.properties), farge: f.properties.MAPCOLOR7 } });
  }
}
const topo = topology({ l: { type: "FeatureCollection", features: biter } });
const slaa = (test) => merge(topo, topo.objects.l.geometries.filter((g) => test(g.properties.k)));
const rund = (p) => p.map((n) => +n.toFixed(1));

const ut = { boks, land: {}, byer: {}, elver: {} };
for (const k of QUIZ) {
  const p = land.find((f) => kode(f.properties) === k).properties;
  ut.land[k] = { d: tegn(slaa((x) => x === k)), f: p.MAPCOLOR7, p: rund(proj(PRIKK[k] ?? [p.LABEL_X, p.LABEL_Y])) };
}
ut.resten = geoPath(proj).digits(0)(slaa((x) => !QUIZ.includes(x)));
for (const k in BYER) ut.byer[k] = rund(proj(BYER[k]));

const elver = les("ne_10m_rivers_lake_centerlines");
for (const [navn, nr] of Object.entries(ELVER)) {
  const linjer = [];
  for (const f of elver.filter((e) => nr.includes(e.properties.rivernum) || (navn === "Donau" && /^Bratul Sulina/.test(e.properties.name)))) {
    if (!f.geometry) continue;
    for (const l of f.geometry.type === "LineString" ? [f.geometry.coordinates] : f.geometry.coordinates) {
      const pkt = [];
      for (const q of l.map((c) => rund(proj(c)))) {
        const siste = pkt.at(-1);
        if (!siste || Math.hypot(q[0] - siste[0], q[1] - siste[1]) > 0.8) pkt.push(q);
      }
      if (pkt.length > 1) linjer.push(pkt);
    }
  }
  if (UTLOP[navn]) linjer.push(UTLOP[navn].map((c) => rund(proj(c))));
  ut.elver[navn] = linjer;
}
const til = new URL("../src/programmer/kartquiz/kart.js", import.meta.url);
fs.mkdirSync(new URL(".", til), { recursive: true });
fs.writeFileSync(til, "// Lages av verktoy/kartquiz-kart.mjs. Kart fra Natural Earth (fritt å bruke).\nconst KART = " + JSON.stringify(ut) + ";\n");
console.log(boks, "kart.js:", Math.round(fs.statSync(til).size / 1024), "kB");
