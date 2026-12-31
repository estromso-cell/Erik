# Om prosjektet

Nettside med apper og artikler for ungdomsskolen, bygget med Eleventy og publisert med GitHub Pages. Eieren er ikke utvikler: svar på enkel norsk, uten faguttrykk, og gjør de tekniske valgene selv.

## «Få det ut»

Når eieren sier «få det ut», «publiser» eller lignende, skal endringen helt ut på nettsiden:

1. Kjør `npm run build` og se over sidene som er endret.
2. Commit, push grenen og få den inn i `main`. Finnes ikke `main` ennå, opprettes den fra grenen og settes som standardgren.
3. Følg arbeidsflyten «Publiser nettsiden» til den er ferdig, og sjekk at den gikk bra. Si fra med adressen, eller med hva som gikk galt.

Uten en slik beskjed skal ingenting inn i `main`.

## Innhold

- App: `src/apper/navn.md`. Felter: `title`, `fag`, `ord`, `ikon`, `rekke`, `ingress`, `lenke`. Uten kjent `ikon` vises forbokstaven. Ikonene ligger i `src/_includes/ikon.njk`.
- App som er en egen HTML-side: legg den i `src/programmer/navn/index.html` og sett `lenke: ../programmer/navn/index.html`.
- Apper som er egne sider skal også ha Erik sitt design: bruk `../../stil.css` og `../../skjerm.js`, og sett `--fag` og `--paa`. Se `src/programmer/trommevenn` som mønster.
- Hver app skal gjøre én ting og ha få museklikk. Det store Akkordverkstedet er delt opp i fem gitarapper: Akkordbilder, Gripebrettet, Akkordkart (tonearter, Nashville-tall og egne akkordrekker, laget for komponering), Akkordvinduet og Akkordjakten. Felles filer i `src/programmer/`: `gitar.css` og `gitar.js` (utseende og lyd), `gitarhals.js` (halsen), `grep.css` og `grep.js` (sette grep, for Akkordvinduet og Akkordjakten).
- Artikkel: `src/artikler/navn.md`. Felter: `title`, `fag`, `ord`, `ikon`, `date`, `ingress`.
- `fag` må finnes i `src/_data/side.js`. Hvert fag får automatisk en brikke på forsiden og sin egen side (`src/fag.njk`).
- `ord` er tilknytningsord, for eksempel `[rytme, komponering]`. Er et av ordene et fagnavn, vises innholdet under det faget også. Andre ord lenker til søket.
- Apper sorteres under fag, artikler etter dato med nyeste først.
- Innhold med `eksempel: true` er oppdiktet og merkes «Eksempel». Slett eksemplet i et fag når ekte innhold er på plass der.

## Regler

- Repoet og nettsiden er offentlige. Aldri legg inn elevnavn, bilder av elever, passord eller nøkler.
- Fonter og skript ligger på egen side, ikke hos tredjepart, av hensyn til personvern.
- Bruk relative lenker (filteret `rot`), siden nettsiden ligger under `/Erik/`.

## Design

Eieren har valgt et utseende etter bilskjermen i CarPlay/Spotify, med de fargerike appikonene fra retningen «Ikoner»:

- Fast snarveislinje til venstre (nederst på mobil) med klokke, de tre første appene etter `rekke` og hjem-knapp.
- Faner i en hvit, rund linje øverst: Hjem, Apper, Artikler, Søk. Nyeste artikkel vises øverst til høyre.
- Avlange knapper i to kolonner, og rader som blas sidelengs.
- Dybde og glans, valgt av eieren som en blanding av tre forslag:
  - Silke: varmt lys som glir over i kjølig.
  - Fargelys: bakgrunnen tar farge fra faget til det man peker på eller har åpnet (ett lyslag per fag i `base.njk`, tent av `skjerm.js`).
  - Klarlakk: et diskret, buet gjenskinn på knapper og ikoner. Det skal være et lite preg, ikke dominere.
- Roen skal beholdes: samme oppsett overalt, og bakgrunnen ligger stille til man peker på noe.
- Siden skal være rask på trege skolemaskiner: ikke animer farger eller store flater, og ikke bruk `backdrop-filter`. Bare `opacity` og `transform` skal bevege seg.

Alt utseende ligger i `src/stil.css`, og klokke, rader og søk i `src/skjerm.js`. Gjenbrukte biter ligger i `src/_includes/biter.njk`.
