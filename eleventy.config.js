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
  // Skriften ligger på vår egen side, så ingen besøksdata sendes til Google.
  cfg.addPassthroughCopy({ "node_modules/@fontsource-variable/onest/files/onest-latin-wght-normal.woff2": "skrift.woff2" });
  cfg.addPassthroughCopy({ "src/stil.css": "stil.css", "src/skjerm.js": "skjerm.js", "src/bilder": "bilder" });
  // Hele apper: src/programmer/navn/index.html blir til /programmer/navn/
  cfg.addPassthroughCopy({ "src/programmer": "programmer" });
  cfg.ignores.add("src/programmer/**");

  cfg.addCollection("apper", (c) =>
    c.getFilteredByGlob("src/apper/*.md").sort((a, b) => (a.data.rekke ?? 99) - (b.data.rekke ?? 99) || a.data.title.localeCompare(b.data.title, "nb")));
  cfg.addCollection("artikler", (c) => c.getFilteredByGlob("src/artikler/*.md").sort((a, b) => b.date - a.date));

  // Relativ vei til roten, så siden virker uansett hvilken adresse den ligger på.
  cfg.addFilter("rot", (url) => "../".repeat(url.split("/").length - 2));
  cfg.addFilter("forste", (liste, n) => liste.slice(0, n));
  cfg.addFilter("dato", (d) => new Intl.DateTimeFormat("nb-NO", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(d));

  return { dir: { input: "src", output: "_site" }, markdownTemplateEngine: "njk", htmlTemplateEngine: "njk" };
}
