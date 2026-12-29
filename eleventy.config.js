import side from "./src/_data/side.js";

const FONT = {
  ikoner: "onest", sentrert: "onest", strek: "figtree", pastell: "nunito",
  natt: "lexend", fliser: "schibsted-grotesk", sok: "hanken-grotesk", blaa: "instrument-sans",
}[side.design];

export default function (cfg) {
  // Fontene ligger på vår egen side, så ingen besøksdata sendes til Google.
  cfg.addPassthroughCopy({ [`node_modules/@fontsource-variable/${FONT}/files/${FONT}-latin-wght-normal.woff2`]: "fonter/skrift.woff2" });
  cfg.addPassthroughCopy({ "src/_includes/design/basis.css": "basis.css" });
  cfg.addPassthroughCopy({ "src/felles.css": "felles.css" });
  cfg.addPassthroughCopy({ [`src/_includes/design/${side.design}/stil.css`]: "stil.css" });
  cfg.addPassthroughCopy({ "src/bilder": "bilder" });
  // Hele apper: src/programmer/navn/index.html blir til /programmer/navn/
  cfg.addPassthroughCopy({ "src/programmer": "programmer" });
  cfg.ignores.add("src/programmer/**");

  cfg.addCollection("apper", (c) =>
    c.getFilteredByGlob("src/apper/*.md").sort((a, b) => (a.data.rekke ?? 99) - (b.data.rekke ?? 99) || a.data.title.localeCompare(b.data.title, "nb")));
  cfg.addCollection("artikler", (c) => c.getFilteredByGlob("src/artikler/*.md").sort((a, b) => b.date - a.date));

  // Relativ vei til roten, så siden virker uansett hvilken adresse den ligger på.
  cfg.addFilter("rot", (url) => "../".repeat(url.split("/").length - 2));
  cfg.addFilter("iFag", (liste, fag) => liste.filter((x) => x.data.fag === fag));
  cfg.addFilter("dato", (d) => new Intl.DateTimeFormat("nb-NO", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(d));

  return { dir: { input: "src", output: process.env.UT || "_site" }, markdownTemplateEngine: "njk", htmlTemplateEngine: "njk" };
}
