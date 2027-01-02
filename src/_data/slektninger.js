// Artikler som henger sammen, og som skal lenke til hverandre begge veier. Skriv lenken bare her, under artikkelen om religionen.
// Listen «Henger sammen med» nederst i begge artiklene lages av seg selv (artikkel.njk).
const par = {
  kristendommen: ["kirken", "kristne-hoytider", "korset-i-romerriket", "da-kirken-delte-seg", "luther-og-reformasjonen", "fra-norront-til-kristent", "olav-og-nidarosdomen", "et-tegn-du-kjenner-igjen", "tanakh-bibelen-koranen", "julens-historie"],
  jodedommen: ["synagogen", "hoytider-i-jodedommen", "tempelet-som-forsvant", "synagogen-i-trondheim", "makkabeerne", "dodehavsrullene", "tanakh-bibelen-koranen", "abraham-i-tre-boker"],
  islam: ["moskeen", "hoytider-i-islam", "bilal", "malcolm-x-i-mekka", "tanakh-bibelen-koranen", "abraham-i-tre-boker", "bonn"],
  hinduismen: ["templene", "hoytider-i-hinduismen", "veda-og-tripitaka", "bhagavadgita", "upanishadene", "vedaene", "rama-og-sita", "yoga-til-vesten"],
  buddhismen: ["templene", "hoytider-i-buddhismen", "buddhas-reise", "veda-og-tripitaka", "sennepsfroet", "svastika"],
  "likheter-og-ulikheter": ["hva-er-hellig", "bonn", "fem-bonner", "den-gylne-regel", "fortellinger-om-regelen", "abraham-i-tre-boker", "hva-skjer-etter-doden", "ulike-tanker-om-liv-og-dod", "skapelsesfortellinger", "religion-og-jorda", "elefanten", "samme-tekst-ulike-lesemater", "mangfoldet-i-norge", "to-par-briller"],
};
const begge = {};
for (const [a, liste] of Object.entries(par)) for (const b of liste) { (begge[a] ??= []).push(b); (begge[b] ??= []).push(a); }
export default begge;
