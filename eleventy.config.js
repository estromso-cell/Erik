import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { dirname, join, relative } from "node:path";
import side from "./src/_data/side.js";
import storm from "./src/_data/storm.js";
import reaksjoner from "./src/_data/storm-reaksjoner.js";
import rommels from "./src/_data/rommels.js";

// Professoren står på knappen øverst til høyre og gir et råd nederst (iApp i src/_data/storm.js)
function stormIApp(html, navn, opp, fagfil) {
  const fag = side.fag.find((f) => fagfil.includes(f.ting));
  const s = storm.iApp[navn];
  const bilde = (klasse = "") => `<img${klasse} src="${opp}bilder/storm/${s[0]}-liten.webp" alt="" width="162" height="212">`;
  return html
    .replace(/(<link rel="stylesheet" href="[./]*stil\.css">)/, `$1\n<link rel="stylesheet" href="${opp}storm.css">`)
    .replace(/<body([^>]*)>/, (_, a) => `<body${/class="/.test(a) ? a.replace('class="', 'class="storm ') : ` class="storm"${a}`} style="--fag:${fag.farge};--paa:${fag.paa}">`)
    .replace(/(<a class="nyest"[^>]*>)<span class="flis">.*?<\/span>/s, (_, a) => a + bilde(' class="hode"'))
    .replace("</body>", `<aside class="avslutning iapp" aria-label="Professor Storm">${bilde()}<p class="replikk">${s[1]}</p></aside>\n</body>`);
}

// Appene i src/programmer er ferdige HTML-sider. Etter byggingen får de samme fagmeny og fagnavn som appsiden sin,
// så menyen bare lages ett sted (base.njk). De får også utseendet fra storm.css, fagfargen og Professor Storm. Knapper som hører til appen, for eksempel fullskjerm, blir stående.
async function fagIProgrammer(ut) {
  for (const navn of await readdir(`${ut}/programmer`)) {
    if (navn === "sjakk") continue; // Bruker allerede base.njk med fagmenyen.
    const appside = await readFile(`${ut}/apper/${navn}.html`, "utf8").catch(() => "");
    const meny = appside.match(/<!--fagmeny-->(.*?)<!--\/fagmeny-->/s)?.[1];
    const fagnavn = appside.match(/<a class="fagnavn".*?<\/a>/s)?.[0];
    if (!fagnavn) continue;
    const sider = (await readdir(`${ut}/programmer/${navn}`, { recursive: true })).filter((f) => /(^|[\\/])index\.html$/.test(f));
    for (const f of sider) {
      const fil = `${ut}/programmer/${navn}/${f}`;
      const opp = "../".repeat(f.split(/[\\/]/).length + 1);
      const flytt = (html) => html.replaceAll('href="../', `href="${opp}`);
      const html = await readFile(fil, "utf8");
      const ny = html.includes('class="dokk"')
        ? stormIApp(html, navn, opp, fagnavn.match(/fag\/([\w-]+)\.html/)[1]).replace(/(<nav class="dokk".*?<\/time>)/s, (m) => m + flytt(meny)).replace('<a class="nyest"', (m) => `${flytt(fagnavn)}\n${m}`)
        : html.replace("<header>", (m) => m + flytt(fagnavn));
      await writeFile(fil, ny);
    }
  }
}

// «Religiøs geografi» ligger i Kartquiz, men har egen side under KRLE med KRLE-meny og KRLE-farge. Den lages av Kartquiz her.
async function religiosGeografi(ut) {
  const html = (await readFile(`${ut}/programmer/kartquiz/index.html`, "utf8"))
    .replace(/(href|src)="(kartquiz\.css|innhold\.js|steder\.js|kartquiz\.js)"/g, '$1="../kartquiz/$2"')
    .replace('<body class="app">', `<body class="app" data-tema="religios-geografi">`)
    .replace("apper/kartquiz.html", "apper/religios-geografi.html").replace("<b>Kartquiz</b>", "<b>Religiøs geografi</b>")
    .replace("<title>Kartquiz</title>", "<title>Religiøs geografi</title>");
  await mkdir(`${ut}/programmer/religios-geografi`, { recursive: true });
  await writeFile(`${ut}/programmer/religios-geografi/index.html`, html);
}

// KRLE-spillene bruker de samme tegningene som artiklene. De ligger bare i src/_includes og legges inn her.
async function tegningerIProgrammer(ut) {
  for (const f of await readdir(`${ut}/programmer`, { recursive: true })) {
    if (!f.endsWith(".html")) continue;
    const fil = `${ut}/programmer/${f}`;
    let html = await readFile(fil, "utf8");
    const steder = [...html.matchAll(/<template data-tegning="([\w-]+)"><\/template>/g)];
    for (const [hele, navn] of steder) html = html.replace(hele, `<template data-tegning="${navn}">${await readFile(`src/_includes/tegning-${navn}.svg`, "utf8")}</template>`);
    if (steder.length) await writeFile(fil, html);
  }
}

// Spillnivåene i KRLE viser de samme eksemplene på ROMMELS som artikkelen de hører til. Lista ligger i src/_data/rommels.js,
// og krle.js viser den i oppsummeringen. Koblingen er feltet nivaa i artikkelen.
async function rommelsIProgrammer(ut) {
  for (const fil of Object.keys(rommels.artikler)) {
    const nivaa = (await readFile(`src/artikler/${fil}.md`, "utf8")).match(/^nivaa: (.+)$/m)?.[1].trim();
    if (!nivaa) continue;
    const html = await readFile(`${ut}/${nivaa}`, "utf8");
    const liste = rommels.artikler[fil].map(([s, t]) => [rommels.side[s].b, rommels.side[s].navn, rommels.side[s].spor, t]);
    await writeFile(`${ut}/${nivaa}`, html.replace(/<script src="[./]*krle\.js"><\/script>/, (m) => `<script>const ROMMELS = ${JSON.stringify(liste)};</script>\n${m}`));
  }
}

// Professor Storm i tegningene er et bilde (href="storm:05-liten.webp"), og det er de malte KRLE-bildene også (href="krle:tro.webp"). Her får det riktig vei fra hver side.
async function stormITegninger(ut) {
  for (const f of await readdir(ut, { recursive: true })) {
    if (!f.endsWith(".html")) continue;
    const fil = join(ut, f);
    const html = await readFile(fil, "utf8");
    if (/(href|src)="(storm|krle|apper|symboler|ting):/.test(html)) await writeFile(fil, html.replace(/(href|src)="(storm|krle|apper|symboler|ting):/g, (_, felt, mappe) => `${felt}="${relative(dirname(fil), join(ut, "bilder", mappe))}/`));
  }
}

// Tilbakeknappen skal være på alle sider, også i appene og spillene, så den legges inn her og aldri for hånd.
async function tilbakePaaAlle(ut) {
  for (const f of await readdir(ut, { recursive: true })) {
    if (!f.endsWith(".html")) continue;
    const fil = join(ut, f);
    const opp = "../".repeat(f.split(/[\\/]/).length - 1);
    const html = await readFile(fil, "utf8");
    await writeFile(fil, html.replace("</head>", `<link rel="stylesheet" href="${opp}tilbake.css">\n<script src="${opp}tilbake.js" defer></script>\n</head>`));
  }
}

// Stil og skript får et merke i adressen som endres når filen endres. Uten det kan nettleseren vise
// en ny side med gammel stil, fordi den tar vare på filene en stund.
async function merkFiler(ut) {
  const merker = new Map();
  const merke = (fil) => {
    if (!merker.has(fil)) merker.set(fil, readFile(fil).then((d) => createHash("sha256").update(d).digest("hex").slice(0, 8), () => ""));
    return merker.get(fil);
  };
  for (const f of await readdir(ut, { recursive: true })) {
    if (!f.endsWith(".html")) continue;
    const fil = join(ut, f);
    let html = await readFile(fil, "utf8");
    for (const [hele, start, adr] of html.matchAll(/(<(?:link|script)\b[^>]*(?:href|src)=")([^":?]+\.(?:css|js))"/g)) {
      const m = await merke(join(dirname(fil), adr));
      if (m) html = html.replace(hele, `${start}${adr}?v=${m}"`);
    }
    await writeFile(fil, html);
  }
}

// Filnavnene på hovedartiklene i «Liv og død», så dybdeartiklene under dem også blir rolige
const LIV_OG_DOD = ["nar-livet-snur", "hva-skjer-etter-doden", "filosofene-og-doden", "ved-livets-begynnelse", "meningen-med-livet", "ritualer-ved-liv-og-dod", "aktiv-dodshjelp", "ulike-tanker-om-liv-og-dod"];

export default function (cfg) {
  for (const variant of ["19-single", "19-lite-single"]) {
    for (const ext of ["js", "wasm"]) {
      const file = `stockfish-${variant}.${ext}`;
      cfg.addPassthroughCopy({ [`node_modules/stockfish/bin/${file}`]: `programmer/sjakk/${file}` });
    }
  }
  cfg.addPassthroughCopy({
    "node_modules/chess.js/dist/esm/chess.js": "programmer/sjakk/chess.js",
    "node_modules/chess.js/LICENSE": "programmer/sjakk/chess.txt",
    "node_modules/stockfish/Copying.txt": "programmer/sjakk/gpl.txt"
  });
  // Videoripperen leser og lager filer med Mediabunny, som ligger på vår egen side.
  cfg.addPassthroughCopy({
    "node_modules/mediabunny/dist/bundles/mediabunny.min.mjs": "programmer/videoripper/mediabunny.js",
    "node_modules/@mediabunny/mp3-encoder/dist/bundles/mediabunny-mp3-encoder.min.mjs": "programmer/videoripper/mp3.js",
    "node_modules/mediabunny/LICENSE": "programmer/videoripper/mediabunny.txt"
  });
  cfg.on("eleventy.after", async ({ directories }) => {
    await tegningerIProgrammer(directories.output);
    await rommelsIProgrammer(directories.output);
    await religiosGeografi(directories.output);
    await fagIProgrammer(directories.output);
    await stormITegninger(directories.output);
    await tilbakePaaAlle(directories.output);
    await merkFiler(directories.output);
  });
  cfg.addCollection("fagsider", () => side.fag.filter((f) => !f.ikkeFag));
  // Kortene viser en mindre utgave av de malte bildene, så oversiktssidene blir raske.
  cfg.addFilter("liteBilde", (svg) => String(svg).replace(/href="krle:([\w-]+)\.webp"/g, 'href="krle:$1-liten.webp"'));
  // Navnet på det malte symbolet til en app, hvis det finnes
  cfg.addFilter("symbol", (d) => {
    const navn = d.symbol ?? (d.page?.inputPath?.includes("/apper/") ? d.page.fileSlug : "");
    return navn && existsSync(`src/bilder/symboler/${navn}.webp`) ? navn : "";
  });
  cfg.addFilter("harTing", (navn) => existsSync(`src/bilder/ting/${navn}.webp`));
  cfg.addFilter("iFag", (liste, fag) => liste.filter((a) => a.data.fag === fag));

  // Skriften ligger på vår egen side, så ingen besøksdata sendes til Google.
  cfg.addPassthroughCopy({ "node_modules/@fontsource-variable/onest/files/onest-latin-wght-normal.woff2": "skrift.woff2" });
  cfg.addPassthroughCopy({ "node_modules/@fontsource-variable/alegreya/files/alegreya-latin-wght-normal.woff2": "storm.woff2", "src/storm.css": "storm.css" });
  // Mammas album: håndskriften og avisskriften lastes bare på de sidene
  cfg.addPassthroughCopy({
    "node_modules/@fontsource/la-belle-aurore/files/la-belle-aurore-latin-400-normal.woff2": "mamma.woff2",
    "node_modules/@fontsource/old-standard-tt/files/old-standard-tt-latin-400-normal.woff2": "avis.woff2",
    "node_modules/@fontsource/old-standard-tt/files/old-standard-tt-latin-700-normal.woff2": "avis-fet.woff2",
    "src/album.css": "album.css", "src/album.js": "album.js"
  });
  // Artiklene om verdensreligionene: tidslinjer, kart og «Se her!»
  cfg.addPassthroughCopy({ "src/religion.css": "religion.css" });
  cfg.addPassthroughCopy({ "src/stil.css": "stil.css", "src/skjerm.js": "skjerm.js", "src/tilbake.js": "tilbake.js", "src/tilbake.css": "tilbake.css", "src/bilder": "bilder" });
  // Hele apper: src/programmer/navn/index.html blir til /programmer/navn/
  cfg.addPassthroughCopy({ "src/programmer": "programmer" });
  cfg.ignores.add("src/programmer/**");

  cfg.addCollection("apper", (c) =>
    c.getFilteredByGlob("src/apper/*.md").sort((a, b) => (a.data.rekke ?? 99) - (b.data.rekke ?? 99) || a.data.title.localeCompare(b.data.title, "nb")));
  cfg.addCollection("artikler", (c) => c.getFilteredByGlob("src/artikler/*.md").sort((a, b) => b.date - a.date));
  // Hovedemner, og appene som ikke hører til et av dem
  // «emnerMedApp» brukes på siden Apper
  cfg.addCollection("emnerMedApp", (c) => {
    const tema = c.getFilteredByGlob("src/apper/*.md").map((a) => a.data.tema);
    return c.getFilteredByGlob("src/tema/*.md").filter((t) => tema.includes(t.data.title)).sort((a, b) => (a.data.rekke ?? 99) - (b.data.rekke ?? 99));
  });
  cfg.addCollection("emner", (c) => c.getFilteredByGlob("src/tema/*.md").sort((a, b) => (a.data.rekke ?? 99) - (b.data.rekke ?? 99)));
  // Samlinger på fagsiden: trinnene og filosofene i KRLE
  cfg.addCollection("samlinger", (c) => c.getFilteredByGlob("src/samling/*.md").sort((a, b) => a.data.rekke - b.data.rekke));
  cfg.addFilter("utenTrinn", (liste) => liste.filter((t) => !t.data.trinn));
  cfg.addCollection("andreApper", (c) => {
    const emner = c.getFilteredByGlob("src/tema/*.md").map((t) => t.data.title);
    return c.getFilteredByGlob("src/apper/*.md").filter((a) => !emner.includes(a.data.tema)).sort((a, b) => (a.data.rekke ?? 99) - (b.data.rekke ?? 99) || a.data.title.localeCompare(b.data.title, "nb"));
  });
  // Listene viser temaer og de artiklene som ikke ligger i et tema.
  cfg.addCollection("hylla", (c) =>
    [...c.getFilteredByGlob("src/tema/*.md"), ...c.getFilteredByGlob("src/artikler/*.md").filter((a) => !a.data.tema && !a.data.under)].sort((a, b) => b.date - a.date));
  // Forsiden viser bare de nyeste. Kom flere hovedemner samme dag, vises første steg i hvert av dem, ikke fire steg fra det samme.
  cfg.addCollection("nyesteApper", (c) => c.getFilteredByGlob("src/apper/*.md").sort((a, b) => b.date - a.date || a.data.title.localeCompare(b.data.title, "nb")));
  cfg.addCollection("nyesteArtikler", (c) => {
    const tema = Object.fromEntries(c.getFilteredByGlob("src/tema/*.md").map((t) => [t.data.title, t.data.rekke ?? 0]));
    return c.getFilteredByGlob("src/artikler/*.md").filter((a) => !a.data.under).sort((a, b) => b.date - a.date || (a.data.del ?? 0) - (b.data.del ?? 0) || (tema[b.data.tema] ?? 99) - (tema[a.data.tema] ?? 99));
  });
  cfg.addFilter("iTema", (liste, tema) => liste.filter((a) => tema && a.data.tema === tema).sort((a, b) => (a.data.del ?? 0) - (b.data.del ?? 0)));

  // Dybdeartikler ligger under en annen artikkel (under = filnavnet på den)
  // Hva Professor Storm sier nederst i en artikkel, og uttrykket hans øverst. Tunge temaer får den rolige utgaven.
  cfg.addFilter("avslutning", (storm, fil, tema, under) => {
    if (storm.uten.includes(fil)) return null;
    if (storm.egen[fil]) return { sier: storm.egen[fil], u: storm.egen[fil][0] };
    // Hver artikkel har sin egen reaksjon, tilpasset temaet. Listene under er bare reserve til en ny artikkel har fått sin.
    const r = reaksjoner[fil];
    if (r) return { sier: [r[1], r[2]], u: r[0] };
    const tall = [...fil].reduce((n, t) => (n * 31 + t.charCodeAt(0)) >>> 0, 7);
    const liv = (t) => t === "Liv og død" || LIV_OG_DOD.includes(fil) || LIV_OG_DOD.includes(under);
    const rolig = liv(tema) || storm.stille.includes(fil);
    const liste = rolig ? storm.avslutningStille : storm.avslutning;
    return { sier: liste[tall % liste.length], u: rolig ? "03" : ["01", "02", "05", "06", "07"][tall % 5] };
  });
  cfg.addFilter("finnFilosof", (liste, fil) => liste.find((f) => f.fil === fil));
  // ROMMELS: boksen settes inn foran «Snakk sammen», og på hovedemnet listes stegene som viser hver side
  cfg.addFilter("settInn", (html, boks) => {
    const sted = ["Snakk sammen", "Kan du dette nå?", "Kilder"].map((t) => html.indexOf(`<h2>${t}</h2>`)).find((n) => n >= 0) ?? html.length;
    return html.slice(0, sted) + boks + html.slice(sted);
  });
  cfg.addFilter("medRommels", (liste) => liste.filter((a) => rommels.artikler[a.fileSlug]));
  cfg.addFilter("medSide", (liste, s) => liste.filter((a) => rommels.artikler[a.fileSlug].some((e) => e[0] === s)));
  cfg.addFilter("dybde", (liste, fil) => liste.filter((a) => fil && a.data.under === fil).sort((a, b) => a.data.nr - b.data.nr));

  // Relativ vei til roten, så siden virker uansett hvilken adresse den ligger på.
  cfg.addFilter("rot", (url) => "../".repeat(url.split("/").length - 2));
  // Emneknaggene: egne på siden (emneord), ellers fagets
  cfg.addFilter("emneord", (d, fag) => d.emneord ?? fag.find((f) => f.navn === d.fag)?.emneord ?? [d.fag]);
  cfg.addFilter("forste", (liste, n) => liste.slice(0, n));
  cfg.addFilter("dato", (d) => new Intl.DateTimeFormat("nb-NO", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(d));

  return { dir: { input: "src", output: "_site" }, markdownTemplateEngine: "njk", htmlTemplateEngine: "njk" };
}
