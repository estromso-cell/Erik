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
  // Hovedemner, og appene som ikke hører til et av dem
  cfg.addCollection("emner", (c) => c.getFilteredByGlob("src/tema/*.md").sort((a, b) => b.date - a.date));
  cfg.addCollection("andreApper", (c) => {
    const emner = c.getFilteredByGlob("src/tema/*.md").map((t) => t.data.title);
    return c.getFilteredByGlob("src/apper/*.md").filter((a) => !emner.includes(a.data.tema)).sort((a, b) => (a.data.rekke ?? 99) - (b.data.rekke ?? 99) || a.data.title.localeCompare(b.data.title, "nb"));
  });
  // Listene viser temaer og de artiklene som ikke ligger i et tema.
  cfg.addCollection("hylla", (c) =>
    [...c.getFilteredByGlob("src/tema/*.md"), ...c.getFilteredByGlob("src/artikler/*.md").filter((a) => !a.data.tema)].sort((a, b) => b.date - a.date));
  cfg.addFilter("iTema", (liste, tema) => liste.filter((a) => tema && a.data.tema === tema).sort((a, b) => (a.data.del ?? 0) - (b.data.del ?? 0)));

  // Relativ vei til roten, så siden virker uansett hvilken adresse den ligger på.
  cfg.addFilter("rot", (url) => "../".repeat(url.split("/").length - 2));
  // Emneknaggene: egne på siden (emneord), ellers fagets
  cfg.addFilter("emneord", (d, fag) => d.emneord ?? fag.find((f) => f.navn === d.fag)?.emneord ?? [d.fag]);
  cfg.addFilter("forste", (liste, n) => liste.slice(0, n));
  cfg.addFilter("dato", (d) => new Intl.DateTimeFormat("nb-NO", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(d));

  return { dir: { input: "src", output: "_site" }, markdownTemplateEngine: "njk", htmlTemplateEngine: "njk" };
}
