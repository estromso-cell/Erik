// Bygger nettsiden og legger designforslagene oppå, med en velger foran. Resultat: _forslag/
import { execSync } from "node:child_process";
import { cpSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
rmSync("_forslag", { recursive: true, force: true });
execSync("npx eleventy --quiet --output=_forslag", { stdio: "inherit" });
cpSync("forslag/v", "_forslag/v", { recursive: true });
cpSync("forslag/dybde.css", "_forslag/v/dybde.css");
// Rammen heter det samme som forslaget, og navnet følger med når man klikker seg videre
for (const f of readdirSync("_forslag", { recursive: true }).filter((f) => f.endsWith(".html"))) {
  const r = f.includes("/") ? "../" : "";
  const s = `<script>if(/^[a-z]+$/.test(window.name)&&window.name!=="idag")document.write('<link rel="stylesheet" href="${r}v/dybde.css"><link rel="stylesheet" href="${r}v/'+window.name+'.css">')</script>\n</head>`;
  writeFileSync(`_forslag/${f}`, readFileSync(`_forslag/${f}`, "utf8").replace("</head>", s));
}
cpSync("_forslag/index.html", "_forslag/forside.html");
for (const f of readdirSync("_forslag", { recursive: true }).filter((f) => f.endsWith(".html")))
  writeFileSync(`_forslag/${f}`, readFileSync(`_forslag/${f}`, "utf8").replaceAll('index.html"', 'forside.html"'));
cpSync("forslag/velger.html", "_forslag/index.html");
