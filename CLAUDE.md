# Om prosjektet

Nettside med apper og artikler for ungdomsskolen, bygget med Eleventy og publisert med GitHub Pages. Eieren er ikke utvikler: svar på enkel norsk, uten faguttrykk, og gjør de tekniske valgene selv.

## «Få det ut»

Når eieren sier «få det ut», «publiser» eller lignende, skal endringen helt ut på nettsiden:

1. Kjør `npm run build` og se over sidene som er endret.
2. Commit, push grenen og få den inn i `main`. Finnes ikke `main` ennå, opprettes den fra grenen og settes som standardgren.
3. Følg arbeidsflyten «Publiser nettsiden» til den er ferdig, og sjekk at den gikk bra. Si fra med adressen, eller med hva som gikk galt.

Uten en slik beskjed skal ingenting inn i `main`.

## Innhold

- App: `src/apper/navn.md`. Felter: `title`, `fag`, `ikon`, `rekke`, `date`, `ingress`, `lenke`. `date` er tidspunktet appen ble laget (`2026-12-31T10:54:42Z`) og må alltid med, for forsiden viser de nyeste. Uten kjent `ikon` vises forbokstaven. Ikonene ligger i `src/_includes/ikon.njk`.
- App som er en egen HTML-side: legg den i `src/programmer/navn/index.html` og sett `lenke: ../programmer/navn/index.html`.
- De engelske appene (`just-talk`, `thunks`, `forbidden-words`, `ask-it`, `solo-mission`, `solo-mission-listening`, `short-stories`) bruker `stil.css` og `skjerm.js` fra nettsiden, og deler `src/programmer/engelsk.css` og `engelsk.js`. Grensesnittet er på engelsk, appsiden på norsk. Kort og spørsmål redigeres øverst i hver apps `.js`-fil. Novellene ligger i `short-stories/stories.json` med fire opplesninger hver i `lyd/`. Endres teksten i en novelle, må lyden og tidene (`times`) lages på nytt.
- Spillet «Ikke la deg lure» (KRLE): ett nivå per mappe, `src/programmer/ikke-la-deg-lure/nivaa-N/index.html`. Eleven handler først og får forklaringen etterpå. Utseende og spillregler er felles for KRLE-spillene (`src/programmer/krle.css` og `krle.js`), og hver nivåfil har bare sitt eget innhold. Hvert nivå virker alene og bruker aldri svar fra et annet nivå. Læringsmålet vises tydelig, og nivået slutter med en oppsummering som knytter innholdet til målet.
- Spillet «På jakt etter svar» (KRLE, Nyreligiøsitet og livssyn) følger de samme reglene, men med et tre som vokser i stedet for muren. Hvert nivå i `src/programmer/pa-jakt-etter-svar/nivaa-N/index.html` er en liste med steg (`lop`). Hva et steg kan inneholde, står nederst i `krle.js`.
- Spillet «Spor overalt» (KRLE, Kristendom og kulturarv) følger de samme reglene, men bygger en stavkirke (`bilde: "kirke"`). I tillegg til de andre stegene bruker det `finn` (let i en tegning) og `rekke` (riktig rekkefølge). Tegningene hentes fra `src/_includes` når siden bygges: skriv `<template data-tegning="navn"></template>` i nivåfilen. Endres en tegning, må stedene i `finn` sjekkes.
- Spillet «En god gjest» (KRLE, Hellige hus, steder og tekster) følger de samme reglene, men lager et glassvindu (`bilde: "vindu"`), som ikke hører til én religion. Eleven er gjest: beskriv, forstå, vis respekt, og ranger aldri. Bønnerommet i moskeen (`tegning-rom-moske.svg`) har ingen dyr eller mennesker, heller ikke Professor Storm.
- Spillet «Hva ville du gjort?» (KRLE, Filosofi og etikk) følger de samme reglene, men professoren går over en bro (`bilde: "bro"`). Det bruker også `skala` (fem punkter mellom to ytterpunkter). Valg uten fasit får spørsmål tilbake, ikke dom. Når et valg handler om noen som har det vondt eller blir mobbet, viser svaret alltid til en trygg voksen.
- Spillet «Plass til alle» (KRLE, Mangfold og bærekraft) følger de samme reglene, men bygger en bygd (`bilde: "bygd"`). Det bruker også `bytt` (ta på alle brillene og se den samme tegningen på nytt). Ingen av partene i en sak er skurken. Fosen-saken er ekte: Skill mellom det dommen sier, og det noen mener. Bruk ikke tegningen `skog` her, for den har en runebomme fra et annet emne.
- Spillet «Lys i mørket» (KRLE, Høytider og tradisjoner) følger de samme reglene, men tenner lykter på en snor (`bilde: "lykter"`). Det bruker også `dekk` (dekk bordet og finn ut hva tingene betyr). Nye ting tegnes i `BORDTING` i `krle.js`. Eleven er gjest hos dem som feirer, og blir aldri spurt om sin egen tro.
- Spillet «Uten merkelapp» (KRLE, Identitet og samfunn) følger de samme reglene, men syr et lappeteppe (`bilde: "teppe"`). Det bruker også `lapper` (snu merkelappene og se hva som står på baksiden). Eleven blir aldri spurt om egen familie, tro eller hvem man blir glad i, og trenger aldri å fortelle det. Folk i samme religion er uenige, og det skal synes.
- Spillet «Mens vi er her» (KRLE, Liv og død) følger de samme reglene, men får en blomstereng til å gro (`bilde: "eng"`). Det bruker også `vekt` (eleven bestemmer hvor tungt hvert argument veier, uten fasit). Tonen er rolig: Spør aldri om elevens egne tap, og ikke lag spill av Holocaust. Aktiv dødshjelp handler bare om alvorlig syke ved slutten av livet, aldri om unge som har det vondt. Alle nivåene har «Trenger du å snakke med noen?» nederst på hvert steg og sier at det er lov å ta pause.
- **Hvem og hvorfor (KRLE):** Skriver vi at «noen» eller «mange» mener noe, eller at folk er uenige, skal det stå hvem og hvorfor rett ved, kort og med kilde. Ikke bare «noen er skeptiske». Gjelder spill og artikler, og de gir samme forklaring. I spillene legges det i `mer: [["Overskrift", "Tekst"], …]` på steget, og vises under svaret. Bestemt av eieren.
- Kartquiz (`src/programmer/kartquiz/`): seks verdensdeler med Land, Hovedsteder, Flagg og Elver, og Norden i tillegg i Europa. Land og hovedsteder redigeres i `innhold.js`, quizer og spilleregler i `kartquiz.js`. Hver quiz har egen adresse: `index.html#flagg` for Europa, `index.html#afrika-flagg` for de andre. Poengene følger streaken: 1, 2, 3 og så videre, og en feil setter streaken til 0. Flagget vises sammen med navnet i Norden, Land og Hovedsteder, og alene i Flagg. Rekorder lagres bare i elevens egen nettleser. Kartene i `kart/` lages av `verktoy/kartquiz-kart.mjs`, og flaggene (pakken `flag-icons`) ligger i `flagg/`. Lista følger landene Norge anerkjenner: Kosovo og Palestina er med, Taiwan og Vest-Sahara er ikke egne oppgaver. Krim vises som en del av Ukraina, og Golanhøydene som en del av Syria. Israel og Palestina er ikke med i Hovedsteder.
  - Religiøs geografi er en egen kategori i Kartquiz (`index.html#religios-geografi`) med 38 hellige steder, valgt av eieren. Navn, land, religion, betydning og plassering redigeres i `steder.js`, og quizene per religion står nederst der. Et sted som er hellig i flere religioner, er med hos hver av dem. Kartene (`kart/religion-*.json`) lages av `verktoy/kartquiz-religion.mjs`. Der stedene ligger tett, har kartet egne utsnitt. I utsnittene tegnes ingen grenser, fordi de er omstridt.
  - Den samme quizen har egen inngang under KRLE: `src/apper/religios-geografi.md`. Siden `programmer/religios-geografi/` lages av Kartquiz når nettsiden bygges (`religiosGeografi` i `eleventy.config.js`), så alt endres bare i `kartquiz/`.
  - Terrenget (`kart/*.webp`) lages av `verktoy/kartquiz-terreng.py` etter `kartquiz-religion.mjs`. Navnene på kartet (land, hav, fjell, elver, byer) står øverst i `kartquiz-religion.mjs`. Ingen av dem skal røpe et svar. Kildene står i `kart/KILDER.txt`.
- Musikkappene (`trommevenn`, `akkordbilder`, `gripebrettet`, `akkordkart`, `akkordvinduet`, `akkordjakten`) bruker `stil.css` og `skjerm.js` fra nettsiden. Hver app skal gjøre én ting og ha få museklikk. Gitarappene deler `gitar.css`, `gitar.js`, `gitarhals.js` og `akkordnavn.js` i `src/programmer/`. I Akkordjakten teller et grep som et nytt sted når det laveste båndet er nytt.
- Lydopptaker (`src/programmer/lydopptaker/`, Musikk): opptaket lagres urørt, og støyfilter (`stoy.js`), tone og volum legges på etterpå, likt i avspilling og fil (`kjede` i `lydopptaker.js`). Støyen måles i nedtellingen før opptaket. Lyden forlater aldri maskinen, og det skal den fortsette med.
- **Verktøykasse** er et eget område for tekniske verktøy (Videoripperen og flere som kommer), bestemt av eieren. Nye tekniske verktøy får `fag: Verktøykasse`. Verktøy til selve timen ligger i Klasserommet.
  - Videoripperen (`src/programmer/videoripper/`): henter lyd (MP3), klipp (MP4) og stillbilde ut av en videofil på maskinen. Alt skjer i nettleseren med Mediabunny, og filen sendes aldri noe sted. Den henter ikke video fra lenker, og det skal den ikke gjøre.
- **Spill** er et eget område ved siden av fagene (egen knapp i menyen og på forsiden, side `fag/spill.html`), med Hnefatafl, Sudoku, Sjakk og Texas Hold'em. De to første er hentet fra eierens egne artifacts og begynner med opplæring steg for steg første gang. Nye spill får `fag: Spill`.
  - Hnefatafl (`src/programmer/hnefatafl/`): regler og motstander i `motor.js`, leksjoner, oppgaver og historie i `hnefatafl.js`. Siden skiller mellom funn og rekonstruksjon, og det skal den fortsette med.
  - Texas Hold'em (`src/programmer/texas-holdem/`) lærer sannsynlighet: de ni stegene redigeres i `laer.js`, kortregningen ligger i `motor.js`, resten i `texas.js`. Bare poeng, aldri penger. Eleven gjetter før svaret vises, og spillet belønner gode valg, ikke flaks. I spillet setter eleven opp tre regnestykker per runde og får 3 stjerner for hvert uten hjelp. Bare hint koster stjerner, aldri oppsett, merking av kort eller gale forsøk (bestemt av eieren). Motstanderen er Professor Storm. Han ser aldri på kortene sine og satser tilfeldig, for ellers stemmer ikke regnestykkene.
  - Sudoku (`src/programmer/sudoku/`): opplæringen i `laer.js`, spillet i `sudoku.js` (bruker React, som ligger i samme mappe). Fremdrift lagres bare i elevens egen nettleser.
- **Grunnprinsipp for alle temaer:** Spill, artikler og presentasjon har samme rekkefølge, nummer og navn, også inni hvert steg. Rekkefølgen følger den opprinnelige læringsstien og står i `PLAN.md`. Presentasjonen lages til slutt og er den røde tråden på storskjermen. Endres rekkefølgen ett sted, endres den overalt.
- Planen for KRLE-opplegget (nivåer, artikler, presentasjon) står i `PLAN.md`. Oppdater den når noe er ferdig.
- Artikkel: `src/artikler/navn.md`. Felter: `title`, `fag`, `ikon`, `date`, `ingress`.
- Henvisninger til Bibelen er alltid lenket til kapitlet i Bibelselskapets nettbibel: `https://bibel.no/nettbibelen/les/nb-2024/GEN/GEN.18` (bokkode, så kapittel). Bruk `bibel.no`, for `bibelen.no` sender bare videre til forsiden. Bestemt av eieren. Koranen lenkes til suren på `https://surahquran.com/surah-96-no.html`, og buddhistiske tekster til Kåre A. Lies oversettelser på `https://suttacentral.net/sn56.11/no/lie`. Bhagavadgita, Vedaene og Upanishadene fant vi ikke gratis på norsk. Derfor har siden egne oversettelser av utvalgte vers (`vedaene.md`, `upanishadene.md`, `bhagavadgita.md` i `src/artikler/`), og henvisninger lenkes dit. De skal alltid være tydelig merket som oversatt med KI, og nye vers oversettes fra sanskrit og kontrolleres mot en eldre engelsk oversettelse. Bestemt av eieren.
- Dybdeartikkel: ligger på nivået under en annen artikkel og setter et menneske eller en idé inn i samtiden. Felter: de vanlige, og `under` (filnavnet på hovedartikkelen), `nr` (rekkefølgen, den samme som i hovedartikkelen) og `tegning`. Ikke `tema`, `del` eller `mal`. Hovedartikkelen beholdes kort og får bare en lenke rett etter avsnittet: `<a class="dypere" href="voltaire.html">…</a>` («Gå dypere» kommer av seg selv). Dybdeartikler vises ikke på forsiden eller i listene, men søk finner dem. Hvert steg 1–8 i KRLE-emnene har minst én, bestemt av eieren. De begynner med en konkret scene, forklarer samtiden, viser også kritikk og skyggesider, og merker det som er tenkt eller usikkert.
- KRLE-siden har fire innganger, bestemt av eieren: 8. trinn, 9. trinn, 10. trinn og «Møt filosofene». De ligger i `src/samling/` (utseende i `samling.njk`). Et hovedemne havner på riktig trinn med feltet `trinn` i `src/tema/navn.md`. Uten `trinn` vises det rett på fagsiden.
- Filosofene (KRLE): 16 portretter i den egne samlingen «Møt filosofene» (`src/samling/mot-filosofene.md`), sammen med dilemmaene, hver med sin artikkel og sitt dilemma. Navn, årstall, rekkefølge og dilemmaer redigeres bare i `src/_data/filosofer.js`. En artikkel som står der, får portrett øverst, dilemma nederst og «Neste filosof» av seg selv, og trenger ikke `tegning`. Alle dilemmaene samles på `ov-pa-dilemmaer.html`.
  - Øvelsen går slik: velg, hør hva filosofen trolig ville ha tenkt, én ting forandres, velg igjen. Ingen fasit, og ingenting lagres. Personene er oppdiktet.
  - Bildene (`src/bilder/filosofer/` og `src/bilder/dilemmaer/`, webp) er laget med Pollo (verktøyet Flux 3.1, valgt av eieren) i verdenen til Professor Storm: detaljert eventyrillustrasjon med røtter, eføy, lanternelys og messing. Storm er bare med i dilemmaene, aldri i portrettene, og han peker aldri mot et svar. Bakgrunnen viser tiden og tankene til filosofen, aldri konsentrasjonsleirer. Det skal stå at de er laget med KI.
- Tema: artikler som hører sammen, samles bak én lenke. Temaet ligger i `src/tema/navn.md`, og hver artikkel får `tema` (navnet på temaet) og `del` (nummeret i rekkefølgen). «Kritisk tenkning» følger rekkefølgen i den opprinnelige læringsstien. Listene viser temaet, ikke artiklene i det, men søk finner dem.
- Et tema er et **hovedemne**. Det står alltid til venstre (eller øverst på mobil), stort og i fagets farge. Appene som hører til, står til høyre med en linje inn til emnet og teksten «Hører til …». En app knyttes til emnet med `tema` i `src/apper/navn.md`. Rekkefølgen styres av `rekke` i `src/tema/navn.md`. Lages av `emne` i `biter.njk` og er likt på forsiden, under Apper og i søk.
- **Kan du dette, har du god kontroll:** Hvert hovedemne har en liste der eleven ser nøyaktig hva som skal til. Den ligger i feltet `kontroll` i `src/tema/navn.md` (`del` er steget, `kan` er punktene etter «Jeg kan forklare»), i samme rekkefølge som stegene, og lages av `kontroll` i `biter.njk`. Kryssene lagres bare i elevens egen nettleser.
- Artikler i et tema har også `tegning` (bildet på kortet), `mal` (læringsmålet, skrives bare her) og `nivaa` (lenke til spillnivået). Kortene lages av `steg` i `biter.njk`, og brukes både på temasiden og på appsiden.
- Hovedemnene fra Unibok 8, 9 og 10 (KRLE) følger kapitlene i læreboka og har ni steg hver. Alle har artikler. Alle har også spill. Hovedemner uten app vises på fagsiden og i søk, ikke på forsiden og under Apper (samlingen `emnerMedApp`). Artikler om døden og andre tunge temaer slutter med «Trenger du å snakke med noen?».
- En appside skal være kort, bilder og ikoner, ikke en tekstvegg. Felter i `src/apper/navn.md`: `tegning` (stort bilde), `slik` og `timen` (tre faktakort hver: ikon, overskrift, tekst), `slikTittel` (overskrift i stedet for «Slik spiller du»), `nivaaer: true` (nivåkort fra hovedemnet i `tema`) og `knapp` (teksten på knappen).
- KRLE-artiklene bruker egne felt fra `stil.css`: `.tegning`, `.viktig` (det viktigste), `details` («Tenk først»), `.mal` (læringsmålet) og `.apne` (knapp til nivået). Tegningene ligger i `src/_includes/tegning-*.svg`.
- `fag` må finnes i `src/_data/side.js`. Fagene ligger i venstremenyen under klokken, i rekkefølgen der, og åpner fagsiden. Nytt fag får også `ikon`, og `kort` hvis navnet er for langt til menyen. `ikkeFag: true` holder et område utenfor menyen. **Klasserommet** (verktøy til timen) er et eget område og ligger øverst, rett under klokken, bestemt av eieren.
- Alle lenker til apper, artikler og hovedemner har emneknagger i fagets farge nederst på knappen. De kommer fra `emneord` på faget i `side.js` (Engelsk har «Engelsk» og «Engelsk fordypning»), ellers fagets navn. En enkelt side kan få egne med feltet `emneord`. Lages av `knagger` i `biter.njk`.
- Innholdet nå er eksempler. Når ekte innhold er på plass, slettes eksemplene og `eksempel` settes til `false`.

## Regler

- Repoet og nettsiden er offentlige. Aldri legg inn elevnavn, bilder av elever, passord eller nøkler.
- Fonter og skript ligger på egen side, ikke hos tredjepart, av hensyn til personvern.
- Bruk relative lenker (filteret `rot`), siden nettsiden ligger under `/Erik/`.

## Andre KI-tjenester

- Gemini: `python3 verktoy/gemini.py "oppgave"` (`--fil` legger ved en tekstfil, `--ut` lagrer svaret). Brukes til mye tekst og enkle førsteutkast, eller når eieren ber om det. Små oppgaver gjøres direkte. Se alltid over fakta og språk før noe brukes på nettsiden.
- Nøkkelen ligger i skymiljøet «Erik» og finnes ikke i repoet. Bruk gratiskvoten: si fra når den er brukt opp, og ikke foreslå betaling uten å forklare kostnaden.
- Pollo: bilder, lyd og video. Si hva det koster i kreditter og få ja først.
- ChatGPT (Codex) er koblet til repoet på GitHub og går av eierens abonnement. Brukes når eieren ber om det:
  - Kontroll før publisering: push grenen, lag en pull request som utkast mot `main`, og skriv kommentaren `@codex review`. Codex svarer på GitHub, som regel innen et par minutter. Vurder funnene selv og forklar dem enkelt. Kontrollen finner mest tekniske feil, så fakta og språk må fortsatt sjekkes. Legg ikke utkastet inn i `main` før eieren sier fra.
  - Forslag og ideer: frie oppgaver via GitHub virket ikke da det ble testet 30. desember 2026. Skriv oppgaven ferdig, så limer eieren den inn på chatgpt.com/codex og svaret tilbake hit.
  - Kommentarene står i eierens navn og er offentlige.
- Send aldri elevnavn, elevtekster eller vurderinger til noen av dem.

## Professor Storm (hele nettsiden)

Hele nettsiden følger eierens design «Professor John Storm» (designmanualen ligger på eierens Google Disk). Først KRLE, så alt annet, bestemt av eieren. Storm er med på alle sider og i alle appene.

- Utseendet ligger i `src/storm.css` (lastes på alle sider etter `stil.css`) og nederst i `src/programmer/krle.css` for KRLE-spillene. Mørkt tre og lanternelys rundt, pergament der det leses, messing på knapper, læringsmålet på tavle, og kaldt blått bare på kaninhullet («Gå dypere» og dybdeartiklene). Alltid lys tekst på tre og mørk tekst på pergament.
- **Farger og symboler:** Alle fagene er samme materiale, skinn med gullkant og gullsymbol. Bare fargen på skinnet skiller dem. Hvert fag har også en ting fra klasserommet til Storm: lommeur (Klasserommet), grammofon (Engelsk), vekt (KRLE), gitar (Musikk), applausskilt (Scene), globus (Samfunnsfag), spillkort (Spill) og forsterker (Verktøykasse). Farge, `ting` og `rom` (bakgrunnen øverst på fagsiden) står i `src/_data/side.js`, bildene i `src/bilder/storm/` (`ting-*.webp`, `rom-*.webp`). Nytt fag trenger alle tre.
- På forsiden står fagene som ting på hylla i klasserommet.
- Nye apper i `src/programmer` får utseendet, fagfargen, portrettet øverst og replikken nederst av seg selv når siden bygges (`stormIApp` i `eleventy.config.js`). Replikken skrives i `iApp` i `src/_data/storm.js` og hilsenen på appsiden i `hilsen`. Engelske apper har engelsk replikk. Timeglass har sitt eget utseende i egen fil, med Storm nederst til høyre.
- Rommene: tavla (fag, trinn, hovedemner), lesekroken (artikler), scenen (spill) og kaninhullet (dybdeartikler). Forsiden til KRLE er selve rommet: `src/_includes/storm-rom.njk`, med lenker på skiltene og tre ting man kan trykke på.
- Figuren: 36 uttrykk i `src/bilder/storm/` (`01.webp`, og `01-liten.webp` til tegninger). Aldri speilvendt. I tegningene skrives han `<image class="storm" href="storm:05-liten.webp" …>`, og riktig vei settes når siden bygges.
- Det han sier, ligger i `src/_data/storm.js` (sidene) og øverst i `krle.js` (`RETT` og `IGJEN` i spillene). Han tar elevene og faget på alvor, og spøker bare med sin egen distraksjon. Høyst én spøk om gangen.
- Tunge temaer: rolig professor uten spøk. Hele «Liv og død» får det av seg selv, andre artikler står i `stille` i `storm.js`, og spillnivåer får `rolig: true`. Ingen professor på sidene om bønnerommet i moskeen (`uten`).
- I tegningen `dele-skog` er ugla en ekte skogsugle som hører til saken. Den skal ikke byttes ut.

## Design

Oppsettet under (menyer, rekkefølge, fart) gjelder alle sider. Farger og stemning kommer fra Professor Storm over.

Oppsettet er etter bilskjermen i CarPlay/Spotify:

- Fast snarveislinje til venstre (nederst på mobil) med klokke øverst og hjem-knapp nederst. Mellom dem:
  - Forsiden og fellessidene (Fag, Apper, Artikler, Søk): alle fagene. Hvert fag er én blank knapp i fagets farge med bare symbolet. Navnet kommer fram i en hvit lapp ved siden av når man peker med mus (gjelder også appene). På mobil og nettbrett, der man ikke kan peke, står navnet i knappen. Ingen apper her.
  - Inne i et fag (fagsiden, artikler, appsider og selve appene): faget rett under klokken, og appene i faget nedover under det. Appikonene er tydelig mindre enn fagknappen. Appen man er i, er markert.
- Fagnavnet står alltid stort rett på bakgrunnen inne i et fag: som overskrift på fagsiden, ellers ved siden av fanene. KRLE-spillene har ikke meny, bare fagnavnet øverst.
- Fagsidene lages av `src/fag.njk` og har samme topp som appsidene (stort ikon, navn, kort tekst). Siden Apper er sortert etter fag.
- Stil og skript får et merke i adressen ved bygging, så ingen ser nye sider med gammel stil. Gjelder alle HTML-sider, også appene.
- Menyen og fagnavnet lages bare i `base.njk` og legges inn i appene i `src/programmer` når siden bygges (`eleventy.config.js`). Skriv dem aldri inn i appene for hånd.
- Forsiden har denne rekkefølgen, bestemt av eieren: Fag (alle fagene på en linje, også på mobil), Nyeste apper, Nyeste artikler. Bare de fire nyeste av hver, og ingen hovedemner. Alt ligger på sidene Apper og Artikler. Ingen overskrift eller slagord over. Fagene er kort laget av `fagkort` i `biter.njk`, som også brukes på siden Fag (`src/fagoversikt.njk`).
- Faner i en rund linje øverst: Hjem, Fag, Apper, Artikler, Søk. Nyeste artikkel vises øverst til høyre.
- Avlange knapper i to kolonner, og rader som blas sidelengs.
- Alle undersider følger forsiden: ikonfliser, kort av pergament, runde knapper og egne tegninger med Professor Storm. Lange tekster ligger bare i artikler.
- Roen skal beholdes: samme oppsett overalt, og bakgrunnen ligger stille til man peker på noe.
- Siden skal være rask på trege skolemaskiner: ikke animer farger eller store flater, og ikke bruk `backdrop-filter`. Bare `opacity` og `transform` skal bevege seg.

Oppsettet ligger i `src/stil.css`, utseendet i `src/storm.css`, og klokke, rader og søk i `src/skjerm.js`. Gjenbrukte biter ligger i `src/_includes/biter.njk`.
