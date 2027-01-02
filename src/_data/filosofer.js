import { existsSync } from "node:fs";

// Filosofene på siden «Møt filosofene», i rekkefølgen de kommer i stegene i «Filosofi og etikk».
// fil: artikkelen i src/artikler. Portrettet ligger i src/bilder/filosofer og bildet til dilemmaet i src/bilder/dilemmaer, med samme navn.
// dilemma: sak og spørsmål, to valg (a og b), syn (slik filosofen trolig ville tenkt), vri (én ting forandres, med a2 og b2 hvis valgene må hete noe annet da) og etter (spørsmål til slutt).
// Alle personene i dilemmaene er oppdiktet.
const liste = [
  {
    fil: "epikur", navn: "Epikur", levde: "341–270 før vår tidsregning", steg: 1, ide: "Et godt liv trenger mindre enn du tror.",
    dilemma: {
      tittel: "Jakka eller hytteturen",
      alt: "Illustrasjon: En jente står på gata om kvelden og ser på en dyr jakke i et butikkvindu. Bak henne vinker tre venner fra en snødekt skogssti mot en hytte.Professor Storm er med og ser på.",
      sak: "Selma har spart i et halvt år. Hun har råd til én ting: jakka som nesten alle i klassen har, eller en helg på hytta med tre gode venner.",
      sporsmal: "Hva gir Selma det beste livet?",
      a: "Kjøpe jakka", b: "Dra på hytta",
      syn: "Epikur skilte mellom ønsker vi trenger å få oppfylt, og ønsker som aldri tar slutt. Venner hørte til det viktigste han visste om. En jakke alle skal ha, blir fort byttet ut med neste ting alle skal ha. Men han ville ikke ha sagt at det er galt å glede seg over noe fint.",
      vri: "Selma er helt ny i klassen. Hun tror at jakka kan gjøre det lettere å bli med.",
      etter: "Er det Selma som bør forandre noe her, eller klassen?",
    },
  },
  {
    fil: "kierkegaard", navn: "Søren Kierkegaard", levde: "1813–1855", steg: 2, ide: "Du må velge selv, og stå for det.",
    dilemma: {
      tittel: "Løftet og festen",
      alt: "Illustrasjon: En jente står i en hageport i skumringen. På den ene siden er det fest i et opplyst hus. På den andre venter en venninne med to kinobilletter.Professor Storm er med og ser på.",
      sak: "Ida har lovet Mari at de skal på kino på lørdag. Så kommer invitasjonen til festen alle snakker om. Den er samme kveld.",
      sporsmal: "Hva bør Ida gjøre?",
      a: "Holde løftet til Mari", b: "Dra på festen",
      syn: "Kierkegaard ville ha spurt hvem som egentlig velger. Er det Ida, eller er det «alle»? Et valg er også et valg av hvem du vil være. Han mente at du blir deg selv når du binder deg til noe og holder fast ved det. Men ingen andre kan ta valget for henne, heller ikke han.",
      vri: "Mari sier: «Bare gå, det går fint.» Men hun ser lei seg ut.",
      etter: "Hva er forskjellen på å få lov og å gjøre det rette?",
    },
  },
  {
    fil: "sartre", navn: "Jean-Paul Sartre", levde: "1905–1980", steg: 2, ide: "Du er fri, og derfor har du ansvar.",
    dilemma: {
      tittel: "Året i utlandet",
      alt: "Illustrasjon: En gutt med koffert står i døra hjemme. Ute venter en buss. Inne sitter lillesøsteren ved bordet, og faren støtter seg på en krykke.Professor Storm er med og ser på.",
      sak: "Henrik er 16 år og har fått plass på et utvekslingsår han har drømt om. Så blir faren syk. Lillesøsteren er ni år, og det er mye å gjøre hjemme.",
      sporsmal: "Hva bør Henrik gjøre?",
      a: "Reise", b: "Bli hjemme",
      syn: "Sartre fortalte selv om en elev som måtte velge mellom å dra i krigen og å bli hos moren sin. Svaret hans var at eleven var fri, og at han måtte velge. Ingen regel kunne gjøre det for ham. Spør du noen om råd, har du allerede valgt hvem du spør.",
      vri: "Faren sier at han helst vil at Henrik skal dra, og en tante kan hjelpe til hjemme.",
      etter: "Hvor mye ansvar er det rimelig at en 16-åring tar? Hvem burde ellers ha hjulpet?",
    },
  },
  {
    fil: "simone-de-beauvoir", navn: "Simone de Beauvoir", levde: "1908–1986", steg: 2, ide: "Ikke la andres forventninger bestemme hvem du er.",
    dilemma: {
      tittel: "Danseskoene",
      alt: "Illustrasjon: En gutt holder et par dansesko over en søppelbøtte i en skolegang. En jente ved siden av ham løfter hånda for å si noe. Bak dem ler noen andre.Professor Storm er med og ser på.",
      sak: "Adrian elsker å danse. Noen i gangen ler av det, og nå vil han slutte. Han ber venninnen Nora om ikke å si det til noen.",
      sporsmal: "Hva bør Nora gjøre?",
      a: "La ham bestemme og tie om det", b: "Snakke med ham og be ham hente hjelp",
      syn: "Beauvoir mente at samfunnet lærer oss hva gutter og jenter «skal» være, og at det stjeler frihet fra alle. Velger Adrian fritt når han slutter fordi andre ler? Samtidig er det hans liv, ikke Noras. Hun kan støtte ham uten å velge for ham. Blir noen ledd av gang på gang, er det mobbing. Da må en trygg voksen få vite det.",
      vri: "Adrian sier at han faktisk har gått lei av å danse, og at det ikke har noe med de andre å gjøre.",
      etter: "Hvordan kan du vite om et valg er ditt eget?",
    },
  },
  {
    fil: "sokrates", navn: "Sokrates", levde: "ca. 470–399 før vår tidsregning", steg: 3, ide: "Still spørsmål, også til deg selv.",
    dilemma: {
      tittel: "Ryktet i garderoben",
      alt: "Illustrasjon: Fem ungdommer sitter tett sammen med telefoner i en skolegård om høsten. En jente i midten løfter hånda og stiller et spørsmål. En elev går alene i bakgrunnen.Professor Storm er med og ser på.",
      sak: "I gruppechatten står det at en i klassen har stjålet noe i garderoben. Alle deler det videre. Yasmin vet ikke om det er sant.",
      sporsmal: "Hva bør Yasmin gjøre?",
      a: "Spørre alle: «Hvordan vet vi det?»", b: "La være å dele det, men ikke si noe",
      syn: "Sokrates ville nesten helt sikkert ha spurt. Han mente at det er farlig å tro at du vet noe du ikke vet. Men han visste også hva det kunne koste, for han ble ikke populær av spørsmålene sine. Å la være å dele er en god begynnelse. Spørsmålet er om det er nok for den ryktet handler om.",
      vri: "Det er bestevennen til Yasmin som startet ryktet.",
      etter: "Hvem kan Yasmin gå til hvis ryktet ikke stopper?",
    },
  },
  {
    fil: "arendt", navn: "Hannah Arendt", levde: "1906–1975", steg: 3, ide: "Stopp og tenk, særlig når alle gjør det samme.",
    dilemma: {
      tittel: "Trappa",
      alt: "Illustrasjon: En gutt i gul genser har stoppet i en skoletrapp og ser urolig bakover. Tre andre ler sammen. En elev sitter alene med hodet bøyd. Øverst står en lærerdør åpen. Professor Storm står ved siden av ham.",
      sak: "Tobias ser at noen ler av en elev som sitter alene i trappa. Det skjer nesten hver dag. Ingen andre stopper.",
      sporsmal: "Hva bør Tobias gjøre først?",
      a: "Sette seg hos eleven", b: "Gå opp og si fra til en lærer",
      syn: "Arendt ville ha lagt merke til at Tobias har stoppet. Det er der det begynner. Å gå forbi fordi alle andre gjør det, er også noe man gjør. Begge valgene her er gode, og han kan gjøre begge deler. Men ingen skal måtte stoppe mobbing alene. En trygg voksen på skolen må få vite det.",
      vri: "De som ler, er vennene til Tobias.",
      etter: "Hva gjør det så vanskelig å være den første som stopper?",
    },
  },
  {
    fil: "platon", navn: "Platon", levde: "ca. 427–347 før vår tidsregning", steg: 4, ide: "Å gjøre urett skader den som gjør den.",
    dilemma: {
      tittel: "Pengene ingen savner",
      alt: "Illustrasjon: En jente sitter ved vinduet om natta med ansiktet lyst opp av telefonen. I karmen ligger en gullring, og speilbildet hennes ser tilbake på henne.Professor Storm er med og ser på.",
      sak: "Det kommer 500 kroner inn på kontoen til Thea fra en hun ikke kjenner. Det er tydelig en feil. Ingen har spurt etter pengene, og hun er sikker på at ingen får vite det.",
      sporsmal: "Hva bør Thea gjøre?",
      a: "Betale tilbake", b: "Beholde pengene",
      syn: "Dette er ringen til Gyges i en telefon. Platon mente at den som gjør urett i det skjulte, likevel blir skadet av det, for lysten får styre over fornuften. Hvem er Thea når ingen ser henne? Loven er også klar: Penger du får ved en feil, må du vanligvis betale tilbake.",
      vri: "Pengene kommer fra et firma som tjener milliarder.",
      etter: "Gjør det noen forskjell hvem som taper på det?",
    },
  },
  {
    fil: "aristoteles", navn: "Aristoteles", levde: "384–322 før vår tidsregning", steg: 4, ide: "Du blir det du øver på.",
    dilemma: {
      tittel: "Like før forestillingen",
      alt: "Illustrasjon: To gutter bak sceneteppet i en sal full av folk. Den ene holder en gitar og ser spent på den andre, som leter etter ord.Professor Storm er med og ser på.",
      sak: "Om fem minutter skal Noah synge på talentshowet. Han spør Emil hva han synes om sangen. Emil synes at det er ganske surt flere steder. Noah har gledet seg i månedsvis.",
      sporsmal: "Hva bør Emil si?",
      a: "Si det som det er", b: "Rose ham",
      syn: "Aristoteles ville ha lett etter midten. Den som alltid roser, smigrer. Den som alltid sier alt rett ut, kan bli brutal. En god venn sier noe som er sant, og som den andre kan bruke akkurat nå: «Refrenget er det beste. Syng det rett til meg.» Men nøyaktig hvor midten ligger, må du finne ut i hver situasjon.",
      vri: "Det er en hel uke igjen til showet, så Noah rekker å øve.",
      etter: "Hvordan kan det samme mennesket gjøre rett ved å svare ulikt to ganger?",
    },
  },
  {
    fil: "konfutse", navn: "Konfutse", levde: "551–479 før vår tidsregning", steg: 4, ide: "Du er alltid noens: barn, søsken, venn.",
    dilemma: {
      tittel: "Tvillingbroren",
      alt: "Illustrasjon: To tvillinggutter står på et kjøkken. Den ene ser bedende på broren sin. Moren står på den andre siden av bordet og ser spørrende på dem.Professor Storm er med og ser på.",
      sak: "Mamma har funnet en vape og spør Sander om den er brorens. Sander vet at den er det. Broren ser på ham og håper at han tier.",
      sporsmal: "Hva bør Sander gjøre?",
      a: "Si sannheten til mamma med en gang", b: "Be om litt tid og snakke med broren først",
      syn: "Konfutse mente at familie skylder hverandre noe helt spesielt. Trolig ville han ha likt at broren får sjansen til å si det selv. Men å være en god bror er mer enn å tie. Du skal også hjelpe ham til å gjøre det rette, og du skylder moren din respekt.",
      vri: "Broren har begynt å hoste og sover dårlig, og han klarer ikke å slutte.",
      etter: "Når går lojalitet over til å bli farlig? Hvem er en voksen Sander kan snakke med?",
    },
  },
  {
    fil: "kants-etikk", navn: "Immanuel Kant", levde: "1724–1804", steg: 5, ide: "Gjør bare det du kan ønske at alle gjør.",
    dilemma: {
      tittel: "Vennen bak døra",
      alt: "Illustrasjon: En jente holder på håndtaket til ytterdøra om kvelden. Gjennom glasset ser vi skyggen av en voksen. Bak henne står en venn med fingeren mot leppene.Professor Storm er med og ser på.",
      sak: "En venn har gjemt seg hos Linnea og er redd. Det banker på. En voksen mann hun ikke kjenner, spør om vennen er der. Han virker truende.",
      sporsmal: "Hva bør Linnea gjøre?",
      a: "Lyve og si nei", b: "Nekte å svare, låse og ringe politiet",
      syn: "Kant mente at du aldri har lov til å lyve, heller ikke her. Men han sa ikke at du må svare. Å tie, låse døra og ringe 112 er ikke å lyve. De fleste mener at Kant gikk for langt, og at det er riktig å lyve for å redde noen.",
      vri: "Mannen sier at han går hvis hun svarer ja eller nei, og Linnea får ikke ringt noen.",
      a2: "Lyve og si nei", b2: "Si sannheten",
      etter: "Hvis løgn er greit her, hvor går grensen? Lag en regel som alle kunne fulgt.",
    },
  },
  {
    fil: "mill-og-bentham", navn: "Mill og Bentham", levde: "1806–1873 og 1748–1832", steg: 6, ide: "Det rette er det som gir mest lykke for flest.",
    portrettAlt: "John Stuart Mill",
    dilemma: {
      tittel: "To hundre kroner",
      alt: "Illustrasjon: En gutt står på gata med penger i hånda mellom venner på vei til kino og en innsamling til folk uten hjem.Professor Storm er med og ser på.",
      sak: "Oskar har 200 kroner. Han kan bli med vennene på kino, eller gi pengene til innsamlingen for folk som ikke har noe sted å bo.",
      sporsmal: "Hva bør Oskar gjøre?",
      a: "Gå på kino", b: "Gi bort pengene",
      syn: "Bentham ville ha regnet: Hvor mye glede gir pengene hvert sted? Et varmt måltid veier trolig mer enn en film. Men da burde Oskar kanskje aldri gå på kino. Mill var opptatt av at vennskap og gode opplevelser også er viktige deler av lykken. Hvor mye kan vi egentlig kreve av hverandre?",
      vri: "Oskar har lovet å spandere billetten på en venn som har bursdag.",
      etter: "Teller et løfte i regnestykket, eller er det noe annet?",
    },
  },
  {
    fil: "philippa-foot", navn: "Philippa Foot", levde: "1920–2010", steg: 7, ide: "Å skade er noe annet enn å la være å hjelpe.",
    dilemma: {
      tittel: "Sporvogna",
      alt: "Illustrasjon: Vi ser skinnene fra førerplassen i sporvogna. Foran oss deler sporet seg i to. Fem arbeidere står på det venstre sporet, én på det høyre. En person i lang frakk holder i spaken.Professor Storm er med og ser på.",
      sak: "Sporvogna har mistet bremsene og ruller mot fem arbeidere. Du står ved en spak. Drar du i den, svinger vogna inn på et annet spor. Der står det én. Ingen hører deg rope.",
      sporsmal: "Hva gjør du?",
      a: "Drar i spaken", b: "Lar spaken være",
      syn: "Foot skrev om føreren av vogna, og mente at føreren bør styre mot den ene. Føreren må skade noen uansett. Du som står ved spaken, er i en annen stilling: Uten deg skjer ulykken av seg selv. Gjør det noen forskjell? Det har filosofer vært uenige om helt siden.",
      vri: "Det er ingen spak. Den eneste måten å stoppe vogna på er å dytte en person ut foran den.",
      a2: "Dytter", b2: "Lar være",
      etter: "Regnestykket er det samme, fem mot én. Hva er det da som er annerledes?",
    },
  },
  {
    fil: "hume", navn: "David Hume", levde: "1711–1776", steg: 7, ide: "Moralen begynner med at du føler noe.",
    dilemma: {
      tittel: "Nær og langt borte",
      alt: "Illustrasjon: En gutt står på en høyde med noen mynter i hånda. Ved siden av ham sitter en venn med ødelagt sykkel. Langt borte i tåka går en rekke barn med vannkanner.Professor Storm er med og ser på.",
      sak: "Filip har 200 kroner han vil bruke på noe godt. Naboen på hans alder har fått sykkelen ødelagt og ikke råd til å reparere den. Pengene kan også gå til rent vann for mange barn langt borte.",
      sporsmal: "Hvem bør Filip hjelpe?",
      a: "Naboen", b: "Barna langt borte",
      syn: "Hume ville ha forstått godt at Filip føler mest for naboen. Sympatien er sterkest for dem som er nær. Men vi må rette på følelsene, mente han, og prøve å se saken fra et felles ståsted. Et barn blir ikke mindre tørst av at det er langt borte.",
      vri: "Filip får se et bilde av ett av barna. Hun heter Amina og er ni år.",
      etter: "Ingenting er forandret for barna. Hva har forandret seg hos deg, og kan du stole på det?",
    },
  },
  {
    fil: "rawls", navn: "John Rawls", levde: "1921–2002", steg: 8, ide: "Lag reglene før du vet hvem du blir.",
    dilemma: {
      tittel: "Klasseturen",
      alt: "Illustrasjon: Seks ungdommer sitter rundt et bord med et kart og et pengeskrin. Et tynt slør faller ned mellom dem.Professor Storm er med og ser på.",
      sak: "Klassen skal velge tur. Den ene er lang og fantastisk, men hver familie må betale selv. Den andre er kortere og enklere, og alle har råd. Flertallet vil på den lange.",
      sporsmal: "Hva bør klassen velge?",
      a: "Den lange turen", b: "Turen alle har råd til",
      syn: "Rawls ville ha bedt klassen stemme bak et slør. Du vet ikke om familien din har god råd eller ikke. Hva velger du da? Han mente at du ville sørget for at også den som har minst, kommer godt ut. Det er noe annet enn å spørre hva flertallet har lyst til.",
      vri: "En rik giver vil betale for dem som ikke har råd. Men da får alle i klassen vite hvem det gjelder.",
      etter: "Kan klassen finne en tredje løsning som alle kunne godtatt bak sløret?",
    },
  },
  {
    fil: "arne-naess", navn: "Arne Næss", levde: "1912–2009", steg: 8, ide: "Naturen har verdi i seg selv.",
    dilemma: {
      tittel: "Fabrikken og elva",
      alt: "Illustrasjon: En jente i rød regnjakke står på et fjell og ser ned på en fjordbygd. Til venstre er det en foss og skog. Til høyre ligger en fabrikk, hus og en skole.Professor Storm er med og ser på.",
      sak: "I bygda til Ingrid vil et firma bygge et smelteverk. Det gir 200 arbeidsplasser, og skolen slipper å legges ned. Men fossen må legges i rør, og dyrelivet langs elva blir borte.",
      sporsmal: "Hva bør bygda si?",
      a: "Ja til verket", b: "Nei til verket",
      syn: "Næss mente at elva, fiskene og skogen har verdi i seg selv, ikke bare når vi har nytte av dem. Han satt selv foran en foss i protest. Samtidig var han opptatt av å møte motstanderne med respekt og forstå hva de er redde for. Folk som mister jobben og skolen, har også gode grunner.",
      vri: "Verket skal lage metall til batterier som kan gjøre klimautslippene mindre.",
      etter: "Hvordan veier du natur her mot natur et annet sted?",
    },
  },
  {
    fil: "hans-jonas", navn: "Hans Jonas", levde: "1903–1993", steg: 8, ide: "Jo mer makt vi har, jo større ansvar.",
    dilemma: {
      tittel: "Myggen som ikke kan hentes tilbake",
      alt: "Illustrasjon: En forsker i hvit frakk står ved et åpent vindu med et glass mygg i hånda. Hånda hviler på lokket. Ute ligger et grønt landskap med en elv og en landsby.Professor Storm er med og ser på.",
      sak: "Malaria tar livet av flere hundre tusen mennesker i året, de fleste små barn. Forskere har forandret genene til en mygg, så den kan stoppe smitten. Men slippes den ut, sprer den seg av seg selv og kan ikke hentes tilbake.",
      sporsmal: "Bør forskerne slippe den ut?",
      a: "Ja, nå", b: "Nei, ikke ennå",
      syn: "Jonas mente at når vi ikke vet hvordan det går, bør vi lytte mest til det verste som kan skje. Særlig når noe ikke kan gjøres om, og når de som får følgene, ikke er født. Men også det å vente har en pris. Barna som blir syke i dag, kan heller ikke vente.",
      vri: "Myggen har vært prøvd på en øy i ti år, og ingen har funnet noe galt.",
      etter: "Hvem bør få bestemme: forskerne, landene med malaria eller hele verden?",
    },
  },
];

const bilde = (mappe, fil) => existsSync(new URL(`../bilder/${mappe}/${fil}.webp`, import.meta.url)) && `bilder/${mappe}/${fil}.webp`;

export default liste.map((f, i) => ({
  ...f,
  nr: i + 1,
  portrett: bilde("filosofer", f.fil),
  dilemma: { ...f.dilemma, bilde: bilde("dilemmaer", f.fil) },
}));
