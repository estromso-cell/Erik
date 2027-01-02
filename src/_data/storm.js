// Professor John Storm i KRLE: hva han sier, og hvilket uttrykk han har (01–36, bildene i src/bilder/storm).
// Regler: Han spøker bare med sin egen distraksjon, aldri med elevene eller noens tro. Maks én spøk om gangen.
// Ved tunge temaer er han stille og rolig, uten spøk.
// Uttrykk: 01 velkommen, 02 lytter, 03 rolig, 04 klapper, 05 undrer, 06 konsentrert, 07 «Der var den!», 08 ler,
// 09 forvirret, 10 tiden!, 11 forlegen, 17 skeptisk, 20 bestemt, 29 øynene igjen, 31 rørt, 32 varm, 33 uskyldig, 35 innsikt, 36 jubler

// Øverst på siden. Nøkkelen er tittelen på siden.
export const hilsen = {
  "KRLE": ["01", "Der er du! Kom inn. Jeg skulle bare sjekke én ting. Nå har jeg to spørsmål."],
  "8. trinn": ["05", "Et kors, en kirke, et vanskelig valg. Hva la du merke til på veien hit?"],
  "9. trinn": ["07", "Tre venner ser på den samme skogen og ser tre ulike ting. Det er ikke et problem. Det er timen!"],
  "10. trinn": ["06", "Nå blir det vanskelig. Bra! Jeg skal prøve å være stille mens du tenker."],
  "Møt filosofene": ["08", "Seksten mennesker som ikke klarte å la et spørsmål ligge. Jeg føler meg hjemme."],
  "Kritisk tenkning": ["17", "Jeg er ikke sur. Jeg er skeptisk. Det er en mye triveligere følelse."],
  "Nyreligiøsitet og livssyn": ["09", "Jeg hadde et livssyn her et sted. Hvordan finner folk sitt, egentlig?"],
  "Liv og død": ["03", "Her har vi god tid. Vi kan stille store spørsmål uten å ha svar på dem."],
  "Kristendom og kulturarv": ["05", "Du går forbi spor hele dagen. Jeg også, men jeg snubler som regel i dem."],
  "Hellige hus, steder og tekster": ["02", "Her er vi gjester. Jeg har øvd på å hviske siden tirsdag."],
  "Filosofi og etikk": ["09", "Hva er riktig? Jeg har tenkt på det i tretti år og fått et nytt spørsmål."],
  "Mangfold og bærekraft": ["35", "Hvordan ser det ut fra der du står? Jeg har bare ett brilleglass, så jeg trenger hjelp."],
  "Høytider og tradisjoner": ["04", "Noen tenner lys. Noen faster. Alle har en grunn. Skal vi spørre hva den er?"],
  "Identitet og samfunn": ["32", "Jeg har fem titler på døra. Ingen av dem forteller hvem jeg er."],
  "Ikke la deg lure": ["20", "Noen prøver å lure deg. Jeg klarte å lure meg selv i går. Vi øver sammen."],
  "På jakt etter svar": ["05", "Jeg hadde et svar. Det var her nettopp. Blir du med og leter?"],
  "Spor overalt": ["07", "Lupa ligger alltid der jeg la den. Det er jeg som har flyttet meg."],
  "En god gjest": ["01", "Skoene av og ørene opp. Vi skal på besøk."],
  "Hva ville du gjort?": ["11", "Det står ingen fasit bakerst i boka. Jeg har sett etter."],
  "Plass til alle": ["02", "Hør på alle før du bestemmer deg. Jeg har to store ører til akkurat det."],
  "Lys i mørket": ["04", "Vi er gjester på festen. Spør gjerne hva tingene betyr."],
  "Uten merkelapp": ["05", "Merkelapper er fine på syltetøy. Mennesker er mer innviklet."],
  "Mens vi er her": ["03", "Vi går rolig fram. Du kan ta pause når du vil."],
  "Religiøs geografi": ["11", "Jeg vet nøyaktig hvor vi er. Det er bare kartet som er opp ned."],
  "Øv på dilemmaer": ["05", "Velg først. Tenk høyt. Det er lov å skifte mening."],
};

// Nederst i artiklene. Hver artikkel får alltid den samme.
export const avslutning = [
  ["09", "Jeg hadde et poeng til. Det var her nettopp. Har du et?"],
  ["33", "Det var den korte forklaringen. Vi tar den lange i neste skoleår."],
  ["05", "Jeg skulle bare lese én side. Nå har jeg to spørsmål. Hva lurer du på?"],
  ["02", "Er du uenig i noe? Fint. Da er du allerede i gang med å tenke."],
  ["11", "Jeg leste hele denne med boka opp ned i går. Du gjorde det bedre."],
  ["07", "Hva henger dette sammen med? Der var den! Nei, vent. Se etter, du også."],
  ["10", "Er klokka allerede så mye? Rekker du å forklare det viktigste til en annen?"],
  ["06", "Hva vil du huske av dette? Skriv det ned. Ikke på en løs lapp, slik jeg gjør."],
];
export const avslutningStille = [
  ["03", "Det er mye å tenke på. Ta den tiden du trenger."],
  ["29", "Du trenger ikke å mene noe med en gang. Det er lov å bare tenke litt."],
  ["02", "Hva ble du sittende igjen med? Snakk gjerne med noen om det."],
];

// Artikler om død, forfølgelse og urett får den rolige professoren. Alt i hovedemnet «Liv og død» får det av seg selv.
export const stille = ["abraham-i-tre-boker", "alta-saken", "ander", "anders-poulsen", "arendt", "bilal", "moskeen", "chipko", "eichmann", "ferga-hydro", "fornorskingen", "hans-jonas", "jane-elliott", "kim-friele", "korset-i-romerriket", "kritikk-eller-hets", "wergeland", "le-chambon", "makkabeerne", "malcolm-x-i-mekka", "menneskerettighetene-blir-til", "menneskeverd-og-rettigheter", "popper", "sartre", "samiske-tradisjoner", "sokrates", "spirituals", "svastika", "synagogen-i-trondheim", "tempelet-som-forsvant", "trolldomsprosessene", "katti-anker-moller", "hume", "philippa-foot", "fem-bonner", "bonn", "mill-og-bentham"];
// Uten professoren: sider om bønnerommet i moskeen, der det er vanlig å unngå bilder av dyr og mennesker
export const uten = ["bilal", "moskeen"];

export default { hilsen, avslutning, avslutningStille, stille, uten };
