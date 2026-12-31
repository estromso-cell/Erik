import { readFile, readdir, writeFile } from "node:fs/promises";
import side from "./src/_data/side.js";

// Appene i src/programmer er ferdige HTML-sider. Etter byggingen får de samme fagmeny og fagnavn som appsiden sin,
// så menyen bare lages ett sted (base.njk). Knapper som hører til appen, for eksempel fullskjerm, blir stående.
async function fagIProgrammer(ut) {
  for (const navn of await readdir(`${ut}/programmer`)) {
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
        ? html.replace(/(<nav class="dokk".*?<\/time>)/s, (m) => m + flytt(meny)).replace('<a class="nyest"', (m) => `${flytt(fagnavn)}\n${m}`)
        : html.replace("<header>", (m) => m + flytt(fagnavn));
      await writeFile(fil, ny);
    }
  }
}

export default function (cfg) {
  cfg.on("eleventy.after", ({ directories }) => fagIProgrammer(directories.output));
  cfg.addCollection("fagsider", () => side.fag.filter((f) => !f.ikkeFag));
  cfg.addFilter("iFag", (liste, fag) => liste.filter((a) => a.data.fag === fag));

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
