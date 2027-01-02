import { existsSync } from "node:fs";

// Menneskene bak retningene i «Alternative trosretninger». Samme oppsett som filosofer.js, men de er ikke filosofer.
// Derfor sier dilemmaet aldri hva personen ville ha ment. Det viser to måter å se saken på.
// fil: artikkelen i src/artikler. Portrettet ligger i src/bilder/personer/<fil>.webp, og vises når bildet finnes.
// Bare mennesker som er døde. Greven er bevisst ikke med, og Báb og Bahá'u'lláh vises ikke, av respekt for bahá'íer.
// Alle personene i dilemmaene er oppdiktet.
const liste = [
  {
    fil: "marcello-haugen", navn: "Marcello Haugen", levde: "1878–1967", ide: "Lokomotivpusseren som så det andre ikke så.",
    dilemma: {
      tittel: "Bestefar og healeren",
      sak: "Bestefaren til Nora har hatt vondt i ryggen i mange år. Nå går han til en healer og blir i godt humør av det. Nora har lest at healing ikke virker når det blir testet.",
      sporsmal: "Hva bør Nora gjøre?",
      a: "Si det hun har lest", b: "La ham ha det i fred",
      syn: "Ett syn er at han fortjener å få vite det, så han kan velge selv. Et annet er at han er voksen, og at det å bli sett og lyttet til også er verdt noe. Begge vil bestefaren godt.",
      vri: "Healeren har sagt at han kan slutte med hjertemedisinen.",
      etter: "Hva gjorde at saken ble en annen? Hvem ville du ha sagt fra til?",
    },
  },
  {
    fil: "teosofi", navn: "Helena Blavatsky", levde: "1831–1891", ide: "Hun mente at alle religioner har samme skjulte kjerne.",
    dilemma: {
      tittel: "Den felles bønnen",
      sak: "Klassen til Amir skal ha en minnestund. Læreren vil lage én bønn som passer for alle religioner. Amir synes at den ikke passer for noen.",
      sporsmal: "Hva er best?",
      a: "Én felles tekst", b: "Flere ulike tekster",
      syn: "Den som vil ha én tekst, vil samle folk og vise at vi har mye felles. Den som vil ha flere, mener at forskjellene er viktige, og at ingen skal måtte be på en måte som ikke er deres.",
      vri: "Læreren foreslår ett minutt stillhet i stedet.",
      a2: "Stillhet for alle", b2: "Ulike tekster likevel",
      etter: "Når samler det å være like, og når skjuler det noe?",
    },
  },
  {
    fil: "antroposofi", navn: "Rudolf Steiner", levde: "1861–1925", ide: "Han ville forske på det åndelige og startet en skole.",
    dilemma: {
      tittel: "Den fine skolen",
      sak: "Foreldrene til Liv har funnet en skole med mye kunst, skog og håndverk. Så leser de at grunnleggeren skrev rasistiske ting for hundre år siden. Skolen tar avstand fra det.",
      sporsmal: "Bør de velge skolen?",
      a: "Ja", b: "Nei",
      syn: "Noen vil si at skolen må dømmes etter det den gjør i dag. Andre vil si at ideer setter spor, og at man må undersøke hvor de ble av. De kan være enige om én ting: Spør skolen.",
      vri: "Da de spør, svarer rektor: «Det snakker vi helst ikke om.»",
      etter: "Hva er det beste svaret rektor kunne ha gitt?",
    },
  },
  {
    fil: "aleister-crowley", navn: "Aleister Crowley", levde: "1875–1947", ide: "Gutten som ble kalt Dyret, og bestemte seg for å bli det.",
    dilemma: {
      tittel: "Kallenavnet",
      sak: "I klassen blir Jonas kalt «Psyko». Han ler og skriver det på sekken sin. Ida tror at han gjør det for at det ikke skal gjøre vondt.",
      sporsmal: "Hva bør Ida gjøre?",
      a: "Spørre ham alene", b: "La det være, han ler jo",
      syn: "Noen tar et skjellsord og gjør det til sitt eget. Det kan gi makt tilbake. Andre ler fordi de ikke ser noen annen utvei. Utenfra ser det helt likt ut. Det er derfor det er lurt å spørre, og å si fra til en voksen man stoler på hvis det fortsetter.",
      vri: "Jonas sier: «Jeg fant på navnet selv.»",
      etter: "Hvordan merker du forskjell på en som spøker, og en som skjuler noe?",
    },
  },
  {
    fil: "krishnamurti", navn: "Jiddu Krishnamurti", levde: "1895–1986", ide: "Han skulle bli verdensfrelser, men sa nei.",
    dilemma: {
      tittel: "Talentet",
      sak: "Alle sier at Oskar er født til å spille fiolin. Foreldrene har brukt mye penger og tid. Oskar er 14 år, og han har begynt å lure på om han liker det.",
      sporsmal: "Hva bør Oskar gjøre?",
      a: "Slutte", b: "Fortsette litt til",
      syn: "Noen vil si at livet er hans, og at ingen andre kan bestemme hvem han er. Andre vil si at det er vanlig å være lei, og at man noen ganger må gå gjennom det kjedelige. Ingen av dem kan vite hva han kjenner.",
      vri: "Han har fått plass på en skole som tar inn fem elever i året.",
      etter: "Hvor mye skylder vi dem som har trodd på oss?",
    },
  },
  {
    fil: "sveinbjorn-beinteinsson", navn: "Sveinbjörn Beinteinsson", levde: "1924–1993", ide: "Sauebonden som fikk de gamle gudene godkjent.",
    dilemma: {
      tittel: "Torshammeren",
      sak: "Emil er åsatroer og har torshammer rundt halsen. En elev sier at den minner ham om nazister, og at den bør bort fra skolen.",
      sporsmal: "Hva bør skolen gjøre?",
      a: "La ham bruke den", b: "Be ham ta den av",
      syn: "Den som sier ja, mener at Emil ikke skal miste symbolet sitt fordi andre har misbrukt det. Den som sier nei, tenker på hvordan det føles for eleven som er redd. En samtale mellom de to kan være bedre enn en regel.",
      vri: "Emil har ikke bare hammeren. Han har også et merke fra en gruppe som vil ha innvandrere ut av landet.",
      etter: "Hva var det som forandret betydningen av det samme smykket?",
    },
  },
  {
    fil: "wicca-blir-til", navn: "Gerald Gardner", levde: "1884–1964", ide: "Han sa at wicca var eldgammelt. Det var det ikke.",
    dilemma: {
      tittel: "Den gamle tradisjonen",
      sak: "Korpset skal feire 100 år. Sara finner ut at den «eldgamle» åpningsseremonien ble funnet på i 1994. Ingen andre vet det, og alle er så glade i den.",
      sporsmal: "Hva bør Sara gjøre?",
      a: "Fortelle det", b: "Holde det for seg selv",
      syn: "Noen vil si at sannheten er viktigere enn stemningen. Andre vil si at seremonien betyr like mye uansett alder. Kanskje går det an å si begge deler: Den er ny, og den er vår.",
      vri: "Korpset har søkt om penger til å ta vare på gamle tradisjoner.",
      etter: "Når går en god historie over til å bli en løgn?",
    },
  },
  {
    fil: "ailo-gaup", navn: "Ailo Gaup", levde: "1944–2014", ide: "Gutten som lette etter trommen sin.",
    dilemma: {
      tittel: "Trommekurset",
      sak: "En lærer i Bergen vil la klassen lage trommer med samiske tegn og dra på en «trommereise». Máret, som er samisk, kjenner at det ikke er helt greit.",
      sporsmal: "Hva bør læreren gjøre?",
      a: "Gjennomføre kurset", b: "Finne på noe annet",
      syn: "Noen vil si at man lærer best ved å prøve, og at det er fint at flere blir kjent med samisk kultur. Andre vil si at samene ble straffet for disse trommene, og at tegnene er hellige for noen. Også samer er uenige om dette.",
      vri: "En samisk kunstner tilbyr seg å komme og fortelle, med sin egen tromme.",
      a2: "Ja, inviter kunstneren", b2: "Nei, la det ligge",
      etter: "Hvorfor betyr det noe hvem som forteller?",
    },
  },
  {
    fil: "abdul-baha", navn: "'Abdu'l-Bahá", levde: "1844–1921", ide: "Fangen som reiste ut for å snakke om fred.",
    dilemma: {
      tittel: "Billetten",
      sak: "Klassen har samlet inn 6000 kroner til en tur i badeland. Samme uke brenner huset til en familie i nabogata.",
      sporsmal: "Hva bør klassen gjøre?",
      a: "Dra på turen", b: "Gi bort pengene",
      syn: "Noen vil si at den som har, skal gi til den som trenger det. Andre vil si at klassen har jobbet for dette, og at én som har gledet seg lenge, kanskje aldri får dratt i badeland ellers. Det går også an å spørre familien hva de trenger.",
      vri: "Forsikringen betaler for det meste, men familien mangler klær i to uker.",
      etter: "Er en gave finere når den koster deg noe?",
    },
  },
  {
    fil: "l-ron-hubbard", navn: "L. Ron Hubbard", levde: "1911–1986", ide: "Forfatteren som skrev en religion.",
    dilemma: {
      tittel: "Den gratis testen",
      sak: "Broren til Aisha har tatt en gratis test på nettet. Den sier at han har «store sperrer», og at et kurs til 900 kroner kan hjelpe. Han har hatt en tung høst og har lyst til å prøve.",
      sporsmal: "Hva bør Aisha si?",
      a: "Ikke gjør det", b: "Prøv, men vær forsiktig",
      syn: "Noen vil si at en test som alltid finner noe galt, er laget for å selge. Andre vil si at det er hans penger, og at det er verre hvis han slutter å fortelle henne ting. Begge bør spørre hvordan han egentlig har det.",
      vri: "Etter kurset får han beskjed om ikke å snakke med folk som er negative.",
      etter: "Hvorfor er akkurat den beskjeden et varsko?",
    },
  },
  {
    fil: "anton-lavey", navn: "Anton LaVey", levde: "1930–1997", ide: "Orgelspilleren som startet Satans kirke.",
    dilemma: {
      tittel: "Den snille",
      sak: "Tiril låner alltid bort notatene sine. Mathias sier aldri takk, og han hjelper aldri henne. Nå spør han igjen, kvelden før prøven.",
      sporsmal: "Hva bør Tiril gjøre?",
      a: "Låne dem bort", b: "Si nei",
      syn: "Noen vil si at du bare skal være snill mot dem som fortjener det, ellers blir du utnyttet. Andre vil si at godhet ikke er en byttehandel. Mange havner midt imellom: Du kan si ja og samtidig si hva du synes.",
      vri: "Hun får vite at Mathias passer på to småsøsken hver kveld.",
      etter: "Kan du noen gang vite nok til å si hvem som fortjener hjelp?",
    },
  },
  {
    fil: "russells-tekanne", navn: "Bertrand Russell", levde: "1872–1970", ide: "Den som påstår noe, må vise hvorfor.",
    dilemma: {
      tittel: "Nissen på låven",
      sak: "Hver jul setter oldemor ut grøt til nissen på låven. Viljar er 13 år. Lillebroren spør ham: «Finnes nissen på ordentlig?» Oldemor hører på.",
      sporsmal: "Hva bør Viljar svare?",
      a: "Nei", b: "Hva tror du selv?",
      syn: "Noen vil si at et ærlig spørsmål skal få et ærlig svar. Andre vil si at broren lærer mer av å tenke selv, og at grøten handler om mer enn nissen. Ingen av svarene er løgn.",
      vri: "Lillebroren har hørt at nissen tar barn som er slemme, og han får ikke sove.",
      etter: "Når er det viktig å si tydelig hva som er sant?",
    },
  },
];

const bilde = (mappe, fil) => existsSync(new URL(`../bilder/${mappe}/${fil}.webp`, import.meta.url)) && `bilder/${mappe}/${fil}.webp`;

export default liste.map((p, i) => ({ ...p, nr: i + 1, portrett: bilde("personer", p.fil), dilemma: { ...p.dilemma, bilde: bilde("dilemmaer", p.fil) } }));
