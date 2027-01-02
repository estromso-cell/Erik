// Lager kartene til Kartquiz: ett per verdensdel (src/programmer/kartquiz/kart/), med et lite bilde til hver.
// Trengs bare hvis selve kartene skal endres. Land og hovedsteder står i kartquiz/innhold.js.
//
// Kart: Natural Earth (fritt å bruke), github.com/nvkelso/natural-earth-vector, mappen geojson:
//   ne_50m_admin_0_countries, ne_10m_admin_0_countries, ne_110m_admin_0_countries,
//   ne_10m_populated_places_simple og ne_10m_rivers_lake_centerlines (alle .geojson)
// Legg filene i en mappe utenfor repoet, kjør der: npm i d3-geo topojson-client topojson-server
// Deretter: node verktoy/kartquiz-kart.mjs <mappen>
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const mappe = path.resolve(process.argv[2]);
const hent = createRequire(mappe + "/");
const { geoAzimuthalEqualArea, geoPath, geoContains } = hent("d3-geo");
const { merge } = hent("topojson-client");
const { topology } = hent("topojson-server");
const les = (f) => JSON.parse(fs.readFileSync(path.join(mappe, f + ".geojson"))).features;
const app = new URL("../src/programmer/kartquiz/", import.meta.url);
const VERDEN = new Function(fs.readFileSync(new URL("innhold.js", app), "utf8") + ";return VERDEN")();

// Prikker som må flyttes: landet er for stort eller delt til at midtpunktet passer
const PRIKK = { RU: [40.5, 57.5], NO: [9.2, 61.2], IT: [12.2, 43.3], FR: [2.4, 46.7], HR: [16.4, 45.5], GL: [-42, 69], TR: [33, 39], GR: [22.2, 39.4], DK: [9.3, 56.1], US: [-99, 39.5], CA: [-106, 56], NZ: [171.3, -43.4], GQ: [10.4, 1.6] };
// Små øystater får prikken der hovedstaden ligger
const SMAA = "KI MH FM NR PW WS TO TV MV".split(" ");
// Hovedsteder som er flyttet, mangler i kilden eller må ligge nøyaktig
const BY = { SS: [31.58, 4.85], GQ: [10.82, 1.59], BO: [-65.26, -19.04], ZA: [28.19, -25.75], TZ: [35.74, -6.17], BI: [29.92, -3.43], NG: [7.49, 9.06], CI: [-5.28, 6.82], BJ: [2.6, 6.5], MM: [96.13, 19.75], LK: [79.86, 6.93], NL: [4.9, 52.37], PW: [134.62, 7.5], KI: [173.03, 1.33], TV: [179.2, -8.52], NR: [166.92, -0.55], XK: [21.17, 42.66], CL: [-70.65, -33.45], IN: [77.21, 28.61], KZ: [71.43, 51.13], SZ: [31.14, -26.32], ME: [19.26, 42.44], MC: [7.42, 43.74], SM: [12.45, 43.94], AD: [1.52, 42.51], LI: [9.52, 47.14], LS: [27.48, -29.32] };

// Hver verdensdel: midtpunktet på kartet, punktene som må være med i bildet, og elvene.
// En elv er en liste med elvenummer fra Natural Earth, eller punkter tegnet for hånd der kilden mangler noe.
// «om» velger bare den delen av et elvenummer som hører til elva.
const DELER = {
  europa: {
    midt: [14, 54], ramme: [[-24.8, 65.5], [-10.4, 38], [26, 71.6], [50, 56], [36, 34], [25, 34.2]],
    mer: { FO: "Færøyene", AX: "Åland", GL: "Grønland" }, norden: [[-52, 59.5], [-24, 65], [-50, 70.5], [-22, 72], [31.5, 63], [10, 54.3], [26, 71.4]],
    elverBoks: [0, 200, 1110, 780],
    elver: { Donau: [38, 25, 50], Rhinen: [105, 140, 150, 151], Elben: [160, [[9.83, 53.55], [9.55, 53.6], [9.3, 53.87], [8.9, 53.87]]], Oder: [130], Wisła: [166], Seinen: [129], Loire: [178], Rhône: [255], Po: [219], Ebro: [155], Tajo: [165, 198], Themsen: [302], Dnipro: [116, 121], Dnestr: [231], Don: [277], Volga: [68], Glomma: [337, 276] },
  },
  asia: {
    midt: [90, 32], ramme: [[26, 38], [146, 44], [100, -9], [127, -10.5], [43, 12], [70, 55.5], [141, -9]],
    elverRamme: [[36, 38], [141, 53], [106, 9], [70, 73], [128, 73], [67, 24]],
    elver: { Ob: [24, 114], Jenisej: [113, 145], Lena: [12], Amur: [72, 93], "Chang Jiang": [1, 18, 15, [[119.9, 32.2], [120.9, 31.9], [121.8, 31.5]]], "Huang He": [66, 95], Mekong: [40, 46, 35], Ganges: [55], Brahmaputra: [42, 47, 51], Indus: [56], Eufrat: [62, 65, 69], Tigris: [120, 135], Irrawaddy: [138, 0], Salween: [134, 146, 153], "Syr-Darja": [170], "Amu-Darja": [199] },
  },
  afrika: {
    midt: [18, 2], ramme: [[-25.5, 15], [58.5, -20], [10, 37.8], [20, -35.3], [51.8, 11]],
    elver: { Nilen: [4, 5, 9, 14, 16, 17], "Blå Nilen": [73, 85, 67], Kongo: [41, 43, 45, 37], Niger: [59], Zambezi: [70], Oranjeelva: [98, 222], Limpopo: [336], Senegal: [132], Volta: [176, 267], Okavango: [220, 221] },
  },
  "nord-amerika": {
    midt: [-95, 45], ramme: [[-166, 60], [-52.5, 47], [-110, 74], [-80, 7], [-59, 13], [-168, 66]],
    elver: { Mississippi: [3, 156], Missouri: [8], Ohio: [92], Arkansas: [131], Colorado: [163], "Rio Grande": [110], Columbia: [64, 103], Fraser: [187], Yukon: [53], Mackenzie: [34], "St. Lawrence": [[[-76.5, 44.2], [-75.5, 44.7], [-74.7, 45], [-73.9, 45.4], [-73.5, 45.6], [-73, 46.1], [-72.5, 46.3], [-71.2, 46.8], [-70.4, 47.2], [-69.6, 48.1]]] },
  },
  "sor-amerika": {
    midt: [-60, -20], ramme: [[-81.8, -5], [-34.3, -7], [-72, 12.8], [-68, -56]],
    elver: { Amazonas: [2, [[-54.0, -2.3], [-52.7, -1.6], [-51.9, -1.45], [-51.4, -0.8], [-50.6, -0.1], [-50, 0.4]]], Orinoco: [75], "Rio Negro": [78], Madeira: [91], Tocantins: [335, 115], "São Francisco": [104], Paraná: [99, 36], Paraguay: [36], Uruguay: [293], Magdalena: [126] },
    om: { Paraná: (nr, [x, y]) => nr !== 36 || y < -27.25, Paraguay: (nr, [x, y]) => y > -27.35 },
  },
  oseania: {
    midt: [160, -15], ramme: [[112.5, -25], [133, 8.5], [-170.5, -13.8], [172, 9.5], [168, -48], [146, -44.5]],
    elverRamme: [[137, -35], [179, -37], [141, -2.5], [168, -47.5], [146, -40]],
    elver: { Murray: [54, 97], Darling: [82, 86], Sepik: [601], Fly: [487], Waikato: [274], Clutha: [2006] },
  },
};

const kode = (p) => (p.NAME === "N. Cyprus" ? "CY" : p.NAME === "Somaliland" ? "SO" : p.ISO_A2_EH);
// Krim er en del av Ukraina etter folkeretten. Kilden viser hvem som styrer der nå.
// Vest-Sahara er ikke en del av Marokko etter folkeretten. Grensen går langs 27,67 grader nord.
// Golanhøydene er en del av Syria etter folkeretten, ikke av Israel. Grensen går langs 35,645 grader øst.
// [akse, grense, land over grensen, land under], det samme som i kartquiz-religion.mjs
const KUTT = { MA: [1, 27.667, "MA", "EH"], IL: [0, 35.645, "SY", "IL"] };
const kutt = (ring, i, grense, over) => {
  const inne = (p) => (over ? p[i] >= grense : p[i] <= grense), ut = [];
  for (let n = 1; n < ring.length; n++) {
    const a = ring[n - 1], b = ring[n], t = (grense - a[i]) / (b[i] - a[i]);
    if (inne(a)) ut.push(a);
    if (inne(a) !== inne(b)) ut.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  }
  return ut.length > 2 ? [...ut, ut[0]] : null;
};
const delOpp = (land) => {
  const biter = [];
  for (const f of land) for (const coordinates of f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates) {
    const g = { type: "Polygon", coordinates };
    const k = kode(f.properties);
    if (KUTT[k]) {
      const [i, grense, over, under] = KUTT[k];
      for (const o of [true, false]) {
        const ring = kutt(coordinates[0], i, grense, o);
        if (ring) biter.push({ type: "Feature", geometry: { type: "Polygon", coordinates: [ring, ...(o ? [] : coordinates.slice(1))] }, properties: { k: o ? over : under } });
      }
      continue;
    }
    biter.push({ type: "Feature", geometry: g, properties: { k: k === "RU" && geoContains(g, [34.2, 45.2]) ? "UA" : k } });
  }
  const topo = topology({ l: { type: "FeatureCollection", features: biter } });
  return (test) => merge(topo, topo.objects.l.geometries.filter((g) => test(g.properties.k)));
};
const fint = les("ne_50m_admin_0_countries");
fint.push(...les("ne_10m_admin_0_countries").filter((f) => f.properties.ISO_A2_EH === "TV"));
const slaa = delOpp(fint), slaaGrovt = delOpp(les("ne_110m_admin_0_countries"));
const info = (k) => fint.find((f) => f.properties.ISO_A2_EH === k).properties;
const byer = les("ne_10m_populated_places_simple").filter((f) => f.properties.adm0cap === 1);
const elver = les("ne_10m_rivers_lake_centerlines").filter((f) => f.geometry);
const FARGER = ["", "#7fa596", "#a9b06f", "#d08f4e", "#e6c67f", "#e3bda3", "#c3c69a", "#bf7f68"];

fs.mkdirSync(new URL("kart/", app), { recursive: true });
for (const [id, del] of Object.entries(DELER)) {
  const proj = geoAzimuthalEqualArea().rotate([-del.midt[0], -del.midt[1]]).translate([0, 0]).scale(1);
  const ramme = (punkter) => {
    const [x, y] = [0, 1].map((i) => punkter.map((q) => proj(q)[i]));
    return [Math.min(...x), Math.min(...y), Math.max(...x) - Math.min(...x), Math.max(...y) - Math.min(...y)];
  };
  const b = ramme(del.ramme), s = 1000 / Math.max(b[2], b[3] * 0.9);
  proj.scale(s).translate([-b[0] * s, -b[1] * s]);
  const boks = { land: ramme(del.ramme).map(Math.round) };
  if (del.norden) boks.norden = ramme(del.norden).map(Math.round);
  boks.elver = del.elverBoks ?? (del.elverRamme ? ramme(del.elverRamme).map(Math.round) : boks.land);
  const [, , W, H] = boks.land;
  proj.clipExtent(id === "europa" ? [[-1100, -500], [2100, 1300]] : [[-1000, -500], [W + 1000, H + 400]]);
  const tegn = geoPath(proj).digits(1);
  const rund = (p) => p.map((n) => +n.toFixed(1));

  const koder = Object.keys({ ...VERDEN[id].land, ...del.mer });
  const ut = { boks, land: {}, byer: {}, elver: {} };
  const sjekk = [];
  for (const k of koder) {
    const p = info(k);
    let by = BY[k];
    if (!by) {
      const f = byer.filter((c) => c.properties.iso_a2 === k);
      if (f.length) { by = f[0].geometry.coordinates; if (id !== "europa") sjekk.push(`${VERDEN[id].land[k]?.[1]}=${f.map((c) => c.properties.name).join("/")}`); }
    }
    if (VERDEN[id].land[k]?.[1]) {
      if (!by) { console.log("MANGLER HOVEDSTAD", k); continue; }
      ut.byer[k] = rund(proj(by));
    }
    ut.land[k] = { d: tegn(slaa((x) => x === k)), f: p.MAPCOLOR7, p: rund(proj(PRIKK[k] ?? (SMAA.includes(k) ? by : [p.LABEL_X, p.LABEL_Y]))) };
  }
  if (sjekk.length) console.log(sjekk.join(", "));
  ut.resten = geoPath(proj).digits(0)(slaa((x) => !koder.includes(x)));

  for (const [navn, kilder] of Object.entries(del.elver)) {
    const linjer = [];
    for (const nr of kilder) {
      const deler = Array.isArray(nr) ? [nr] : elver.filter((e) => e.properties.rivernum === nr).flatMap((f) => (f.geometry.type === "LineString" ? [f.geometry.coordinates] : f.geometry.coordinates));
      if (!deler.length) console.log("Fant ikke", navn, nr);
      for (const l of deler) {
        const pkt = [];
        for (const q of l.filter((c) => !del.om?.[navn] || del.om[navn](nr, c)).map((c) => rund(proj(c)))) {
          const siste = pkt.at(-1);
          if (!siste || Math.hypot(q[0] - siste[0], q[1] - siste[1]) > 0.8) pkt.push(q);
        }
        if (pkt.length > 1) linjer.push(pkt);
      }
    }
    ut.elver[navn] = linjer;
  }
  const fil = new URL(`kart/${id}.json`, app);
  fs.writeFileSync(fil, JSON.stringify(ut));

  // Bildet på kortet: bredt utsnitt med verdensdelen i midten
  const v = 640, h = 360, z = Math.min(v / (W * 1.06), h / (H * 1.06));
  proj.clipExtent(null).scale(s * z).translate([-b[0] * s * z + (v - W * z) / 2, -b[1] * s * z + (h - H * z) / 2]).clipExtent([[-4, -4], [v + 4, h + 4]]);
  const smaa = geoPath(proj).digits(0);
  const farger = {};
  for (const k of koder) {
    if (k === "GL") continue;
    const d = smaa(slaaGrovt((x) => x === k));
    if (d) farger[info(k).MAPCOLOR7] = (farger[info(k).MAPCOLOR7] ?? "") + d;
  }
  fs.writeFileSync(new URL(`kart/${id}.svg`, app), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${v} ${h}"><g stroke="#3a3a3f" stroke-width=".8" stroke-linejoin="round">${Object.entries(farger).map(([f, d]) => `<path fill="${FARGER[f]}" d="${d}"/>`).join("")}</g></svg>\n`);
  console.log(id, JSON.stringify(boks), Math.round(fs.statSync(fil).size / 1024) + " kB,", koder.length, "land");
}
