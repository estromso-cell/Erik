// Innstillinger for hele nettsiden.
export default {
  navn: "Apper og artikler",
  tittel: "Apper og artikler for ungdomsskolen",

  // Viser «dette er eksempler» på siden. Sett til false når innholdet er ekte.
  eksempel: true,

  // Fagene og fargene deres, i den rekkefølgen de vises i venstremenyen.
  // Hvert fag er en skinnbok i professorens hylle: samme gull og samme lær, men egen innfarging (farge).
  // «ting» er gjenstanden fra klasserommet (src/bilder/storm/ting-navn.webp), og «rom» er hjørnet øverst på fagsiden.
  // «paa» er tekstfargen oppå fagfargen. «emneord» er knaggene på alle lenker i faget (ellers brukes navnet).
  // «kort» er navnet under ikonet når fagnavnet er for langt. «ikkeFag» holder området utenfor menyen.
  fag: [
    { navn: "Klasserommet", kort: "Klasse", ikon: "lommeur", ting: "klasserommet", rom: "tavle", farge: "#46525a", paa: "#fff1d6", ingress: "Verktøy til timen" },
    { navn: "Engelsk", ikon: "grammofon", ting: "engelsk", rom: "krok", farge: "#22477a", paa: "#fff1d6", emneord: ["Engelsk", "Engelsk fordypning"] },
    { navn: "KRLE", ikon: "vekt", ting: "krle", rom: "tavle", farge: "#7b2438", paa: "#fff1d6" },
    { navn: "Musikk", ikon: "elgitar", ting: "musikk", rom: "musikk", farge: "#8f4710", paa: "#fff1d6" },
    { navn: "Produksjon for scene", kort: "Scene", ikon: "applausskilt", ting: "scene", rom: "scene", farge: "#5b2f6e", paa: "#fff1d6" },
    { navn: "Samfunnsfag", kort: "Samfunn", ikon: "globus", ting: "samfunnsfag", rom: "krok", farge: "#775a0c", paa: "#fff1d6" },
    { navn: "Spill", ikon: "spillkort", ting: "spill", rom: "krok", farge: "#1c6240", paa: "#fff1d6", ingress: "Brettspill og hjernetrim" },
    { navn: "Verktøykasse", kort: "Verktøy", ikon: "forsterker", ting: "verktoykasse", rom: "urverk", farge: "#17656b", paa: "#fff1d6", ingress: "Tekniske verktøy for lyd, bilde og video" },
  ],
};
