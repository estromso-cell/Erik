// Innstillinger for hele nettsiden.
export default {
  navn: "Apper og artikler",
  tittel: "Apper og artikler for ungdomsskolen",

  // Viser «dette er eksempler» på siden. Sett til false når innholdet er ekte.
  eksempel: true,

  // Fagene og fargene deres, i den rekkefølgen de vises i venstremenyen.
  // «paa» er tekstfargen oppå fagfargen. «emneord» er knaggene på alle lenker i faget (ellers brukes navnet).
  // «kort» er navnet under ikonet når fagnavnet er for langt. «ikkeFag» holder området utenfor menyen.
  fag: [
    { navn: "Klasserommet", kort: "Klasse", ikon: "tavle", farge: "#ffb0cd", paa: "#14161a", ingress: "Verktøy til timen" },
    { navn: "Engelsk", ikon: "unionjack", farge: "#2455e6", paa: "#ffffff", emneord: ["Engelsk", "Engelsk fordypning"] },
    { navn: "KRLE", ikon: "stearinlys", farge: "#6b2a86", paa: "#ffffff" },
    { navn: "Musikk", ikon: "note", farge: "#ff8a1f", paa: "#14161a" },
    { navn: "Produksjon for scene", kort: "Scene", ikon: "scene", farge: "#c4213a", paa: "#ffffff" },
    { navn: "Samfunnsfag", kort: "Samfunn", ikon: "globus", farge: "#ffc917", paa: "#14161a" },
    { navn: "Spill", ikon: "spill", farge: "#0f7f54", paa: "#ffffff", ingress: "Brettspill og hjernetrim" },
    { navn: "Verktøykasse", kort: "Verktøy", ikon: "verktoy", farge: "#14b8c4", paa: "#14161a", ingress: "Tekniske verktøy for lyd, bilde og video" },
  ],
};
