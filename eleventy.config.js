import side from "./src/_data/side.js";

const FONTER = {
  ikoner: ["@fontsource-variable/onest/files/onest-latin-wght-normal.woff2"],
  tavle: [
    "@fontsource-variable/shantell-sans/files/shantell-sans-latin-wght-normal.woff2",
    "@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-400-normal.woff2",
    "@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-700-normal.woff2",
  ],
  fagstriper: ["@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2"],
  skrivebok: [
    "@fontsource-variable/playwrite-no/files/playwrite-no-latin-wght-normal.woff2",
    "@fontsource/andika/files/andika-latin-400-normal.woff2",
    "@fontsource/andika/files/andika-latin-700-normal.woff2",
  ],
};

export default function (cfg) {
  // Fontene ligger på vår egen side, så ingen besøksdata sendes til Google.
  for (const f of FONTER[side.design]) cfg.addPassthroughCopy({ [`node_modules/${f}`]: `fonter/${f.split("/").pop()}` });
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
