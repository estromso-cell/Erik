// Kartene til artiklene om verdensreligionene. De bruker de samme kartene og plasseringene som «Religiøs geografi» i Kartquiz.
// p = stedene (nøkkelen fra steder.js, eller navnet på byen), hav = navn på havet som vises på kartet.
import { readFileSync } from "node:fs";

const HAV = { kristendom: ["Svartehavet"], jodedom: ["Middelhavet"], islam: ["Middelhavet", "Rødehavet"], flere: ["Svartehavet", "Arabiahavet"], india: [], verden: ["Indiahavet"] };
// Steder som bare trengs i artiklene. Regnet ut fra steder i nærheten på det samme kartet.
const EKSTRA = { islam: { egypt: [294, 203], babylon: [795, 109] } };
export default Object.fromEntries(Object.keys(HAV).map((navn) => {
  const k = JSON.parse(readFileSync(new URL(`../programmer/kartquiz/kart/religion-${navn}.json`, import.meta.url)));
  const byer = Object.fromEntries(k.navn.filter(([slag]) => slag !== "hav").map(([, n, x, y]) => [n, [x, y]]));
  const hav = HAV[navn].map((h) => k.navn.findLast(([slag, n, x]) => slag === "hav" && n === h && x > 0).slice(1));
  return [navn, { fil: k.terreng.fil, boks: k.terreng.boks, p: { ...byer, ...k.steder, ...EKSTRA[navn] }, hav }];
}));
