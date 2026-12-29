# Om prosjektet

Nettside med apper og artikler for ungdomsskolen, bygget med Eleventy og publisert med GitHub Pages. Eieren er ikke utvikler: svar på enkel norsk, uten faguttrykk, og gjør de tekniske valgene selv.

## «Få det ut»

Når eieren sier «få det ut», «publiser» eller lignende, skal endringen helt ut på nettsiden:

1. Kjør `npm run build` og se over sidene som er endret.
2. Commit, push grenen og få den inn i `main`. Finnes ikke `main` ennå, opprettes den fra grenen og settes som standardgren.
3. Følg arbeidsflyten «Publiser nettsiden» til den er ferdig, og sjekk at den gikk bra. Si fra med adressen, eller med hva som gikk galt.

Uten en slik beskjed skal ingenting inn i `main`.

## Innhold

- App: `src/apper/navn.md`. Felter: `title`, `fag`, `ikon`, `rekke`, `ingress`, `lenke`. Uten kjent `ikon` vises forbokstaven. Ikonene ligger i `src/_includes/ikon.njk`.
- App som er en egen HTML-side: legg den i `src/programmer/navn/index.html` og sett `lenke: ../programmer/navn/index.html`.
- Artikkel: `src/artikler/navn.md`. Felter: `title`, `fag`, `date`, `ingress`.
- `fag` må finnes i `src/_data/side.js`.
- Innholdet nå er eksempler. Når ekte innhold er på plass, slettes eksemplene og `eksempel` settes til `false`.

## Regler

- Repoet og nettsiden er offentlige. Aldri legg inn elevnavn, bilder av elever, passord eller nøkler.
- Fonter og skript ligger på egen side, ikke hos tredjepart, av hensyn til personvern.
- Bruk relative lenker (filteret `rot`), siden nettsiden ligger under `/Erik/`.

## Design

Eieren har valgt retningen «Ikoner» og skal velge mellom varianter av den. Hver variant er en `stil.css` i `src/_includes/design/navn/` oppå `basis.css`, valgt med `design` i `src/_data/side.js`. `npm run forslag` bygger alle med en velger foran. Når eieren har valgt: sett `design`, og slett de andre, `forslag/`, skriptet og ubrukte fontpakker.
