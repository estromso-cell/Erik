// Sjekker den ferdig bygde nettsiden (_site). Finner den en feil, stopper publiseringen.
// Kjør: npm run build && npm run sjekk
import { readdirSync, readFileSync, existsSync, statSync, writeFileSync, mkdtempSync } from "node:fs";
import { resolve, dirname, join, relative } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import vm from "node:vm";

const ROT = resolve(process.argv[2] || "_site");
const filer = existsSync(ROT) ? readdirSync(ROT, { recursive: true }) : [];
const sider = filer.filter((f) => f.endsWith(".html"));
const stiler = filer.filter((f) => f.endsWith(".css"));
const feil = new Set();
let lenker = 0;

const les = (f) => readFileSync(join(ROT, f), "utf8");
const ekstern = (u) => /^(https?:)?\/\//i.test(u);
const annet = (u) => /^(data|blob|mailto|tel|javascript|about):/i.test(u);
const ider = new Map();
function harId(fil, id) {
  if (!ider.has(fil)) ider.set(fil, new Set([...readFileSync(fil, "utf8").matchAll(/\s(?:id|name)=["']?([^"'\s>]+)/g)].map((m) => m[1])));
  return ider.get(fil).has(id);
}

function sjekk(fra, adresse) {
  const u = adresse.replaceAll("&amp;", "&").trim();
  if (!u || ekstern(u) || annet(u)) return;
  lenker++;
  if (u.startsWith("/")) return feil.add(`${fra}: «${u}» begynner med /, og virker ikke under /Erik/`);
  const [, sti, anker] = u.match(/^([^?#]*)(?:\?[^#]*)?(?:#(.*))?$/s);
  let mal;
  try { mal = sti ? resolve(ROT, dirname(fra), decodeURIComponent(sti)) : join(ROT, fra); }
  catch { return feil.add(`${fra}: «${u}» er ikke en gyldig adresse`); }
  if (relative(ROT, mal).startsWith("..")) return feil.add(`${fra}: «${u}» peker ut av nettsiden`);
  if (existsSync(mal) && statSync(mal).isDirectory()) mal = join(mal, "index.html");
  if (!existsSync(mal)) return feil.add(`${fra}: «${u}» finnes ikke`);
  // Appene og albumet finner fram med skript, så stedet på siden sjekkes bare utenfor dem.
  if (anker && mal.endsWith(".html") && !/^programmer|professor-storm-album/.test(relative(ROT, mal)) && !harId(mal, decodeURIComponent(anker)))
    feil.add(`${fra}: «${u}» peker til et sted som ikke finnes på siden`);
}
const urler = (fra, css) => { for (const m of css.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)"'\s]*))\s*\)/g)) {
  const u = m[1] ?? m[2] ?? m[3];
  if (ekstern(u)) feil.add(`${fra}: henter «${u}» fra en annen nettside`);
  else if (!u.startsWith("#")) sjekk(fra, u);
} };

const moduler = new Map();
function skript(navn, kode, modul) {
  if (modul) return moduler.set(navn, kode);
  try { new vm.Script(kode, { filename: navn }); } catch (e) { feil.add(`${navn}: skrivefeil i skriptet (${e.message})`); }
}

for (const f of sider) {
  const hel = les(f).replace(/<!--[\s\S]*?-->/g, "");
  let nr = 0;
  for (const [, attr, kode] of hel.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    nr++;
    const type = attr.match(/\btype=["']?([^"'\s>]+)/i)?.[1] ?? "";
    if (type && !/^(module|text\/javascript)$/i.test(type)) continue;
    const src = attr.match(/\bsrc=["']?([^"'\s>]+)/i)?.[1];
    if (!src) skript(`${f} (skript ${nr})`, kode, type === "module");
    else if (!ekstern(src)) {
      const sti = resolve(ROT, dirname(f), src.replace(/[?#].*/, ""));
      const navn = relative(ROT, sti);
      if (existsSync(sti) && !skript[navn]) { skript[navn] = 1; skript(navn, readFileSync(sti, "utf8"), type === "module"); }
    }
  }
  const h = hel.replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi, "$1</script>");
  for (const [tagg, navn] of h.matchAll(/<([a-zA-Z][\w-]*)\b(?:[^>"']|"[^"]*"|'[^']*')*>/g)) {
    for (const [, a, x, y] of tagg.matchAll(/\s((?:xlink:)?href|src|poster|srcset|style)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
      const v = x ?? y;
      if (a === "style") urler(f, v);
      else if (a === "srcset") v.split(/,\s+/).forEach((d) => sjekk(f, d.trim().split(/\s+/)[0]));
      else if (/^(storm|krle|apper|symboler|ting):/.test(v)) feil.add(`${f}: «${v}» er ikke gjort om til en vanlig adresse`);
      else {
        if (ekstern(v) && !/^a$/i.test(navn) && !/rel=["']?(canonical|license)/i.test(tagg)) feil.add(`${f}: henter «${v}» fra en annen nettside`);
        sjekk(f, v);
      }
    }
  }
  for (const [, css] of h.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) urler(f, css);
}
for (const f of stiler) urler(f, les(f).replace(/\/\*[\s\S]*?\*\//g, ""));

const mappe = moduler.size ? mkdtempSync(join(tmpdir(), "sjekk-")) : "";
let i = 0;
for (const [navn, kode] of moduler) {
  const t = join(mappe, `${i++}.mjs`);
  writeFileSync(t, kode);
  try { execFileSync(process.execPath, ["--check", t], { stdio: "pipe" }); }
  catch (e) { feil.add(`${navn}: skrivefeil i skriptet (${String(e.stderr).match(/\w*Error: .*/)?.[0] ?? "ukjent"})`); }
}

// Er nesten ingenting bygget, er noe galt selv om ingen lenker er døde.
if (!existsSync(join(ROT, "index.html")) || sider.length < 50) feil.add(`Bare ${sider.length} sider er bygget`);

console.log(`Sjekket ${sider.length} sider, ${lenker} lenker og bilder og ${moduler.size} moduler.`);
if (feil.size) {
  console.error(`\n${feil.size} feil. Nettsiden blir ikke publisert før de er rettet:\n`);
  for (const x of feil) console.error("- " + x);
  process.exit(1);
}
console.log("Ingen feil.");
