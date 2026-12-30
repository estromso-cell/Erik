export default function (cfg) {
  // Skriften ligger på vår egen side, så ingen besøksdata sendes til Google.
  cfg.addPassthroughCopy({ "node_modules/@fontsource-variable/onest/files/onest-latin-wght-normal.woff2": "skrift.woff2" });
  cfg.addPassthroughCopy({ "src/stil.css": "stil.css", "src/skjerm.js": "skjerm.js", "src/bilder": "bilder" });
  // Hele apper: src/programmer/navn/index.html blir til /programmer/navn/
  cfg.addPassthroughCopy({ "src/programmer": "programmer" });
  cfg.ignores.add("src/programmer/**");

  cfg.addCollection("apper", (c) =>
    c.getFilteredByGlob("src/apper/*.md").sort((a, b) => (a.data.rekke ?? 99) - (b.data.rekke ?? 99) || a.data.title.localeCompare(b.data.title, "nb")));
  cfg.addCollection("artikler", (c) => c.getFilteredByGlob("src/artikler/*.md").sort((a, b) => b.date - a.date));

  // Tilknytningsord: faget først, så ordene fra «ord». Er et av ordene et fagnavn, vises innholdet under det faget også.
  const ordene = (d) => [...new Set([d.fag, ...(d.ord ?? [])])];
  cfg.addFilter("ordene", ordene);
  cfg.addFilter("iFag", (liste, navn) => liste.filter((a) => ordene(a.data).includes(navn)));
  cfg.addFilter("finnFag", (liste, navn) => liste.find((f) => f.navn === navn));

  // Relativ vei til roten, så siden virker uansett hvilken adresse den ligger på.
  cfg.addFilter("rot", (url) => "../".repeat(url.split("/").length - 2));
  cfg.addFilter("forste", (liste, n) => liste.slice(0, n));
  cfg.addFilter("dato", (d) => new Intl.DateTimeFormat("nb-NO", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(d));

  return { dir: { input: "src", output: "_site" }, markdownTemplateEngine: "njk", htmlTemplateEngine: "njk" };
}
