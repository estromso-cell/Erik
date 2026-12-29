// Bygger nettsiden én gang per design, og legger en velger foran. Resultat: _forslag/
import { execSync } from "node:child_process";
import { cpSync } from "node:fs";
for (const d of ["ikoner", "sentrert", "strek", "pastell", "natt", "fliser", "sok", "blaa"])
  execSync("npx eleventy --quiet", { stdio: "inherit", env: { ...process.env, DESIGN: d, UT: `_forslag/${d}` } });
cpSync("forslag/velger.html", "_forslag/index.html");
