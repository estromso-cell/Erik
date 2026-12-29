// Innstillinger for hele nettsiden.
export default {
  navn: "Erik",
  tittel: "Apper og artikler for ungdomsskolen",
  om: "Jeg heter Erik og jobber på en ungdomsskole. Her samler jeg appene jeg har laget, og artikler om hvordan de kan brukes.",

  // Hvilket design som brukes: ikoner, tavle, fagstriper eller skrivebok
  design: process.env.DESIGN || "ikoner",

  // Viser «dette er eksempler» på siden. Sett til false når innholdet er ekte.
  eksempel: true,

  // Fagene og fargene deres. «paa» er tekstfargen oppå fagfargen.
  fag: [
    { navn: "Matematikk", farge: "#2455e6", paa: "#ffffff" },
    { navn: "Norsk", farge: "#d3263a", paa: "#ffffff" },
    { navn: "Samfunnsfag", farge: "#ffc917", paa: "#14161a" },
    { navn: "Programmering", farge: "#0b7a4e", paa: "#ffffff" },
    { navn: "Klasserommet", farge: "#ffb0cd", paa: "#14161a" },
  ],
};
