# Nettsiden

Apper og artikler for ungdomsskolen. Når noe kommer inn på `main`, publiseres siden automatisk etter et par minutter.

Adresse: https://estromso-cell.github.io/Erik/

## Legge til noe

Be Claude om det, for eksempel «legg til en app som heter …» eller «skriv en artikkel om …». Si «få det ut» når det skal på nettsiden.

Vil du gjøre det selv, kopierer du en fil i en av mappene og endrer teksten:

| Hva | Mappe |
| --- | --- |
| Apper | `src/apper/` |
| Artikler | `src/artikler/` |
| Navn, om-tekst, fag og farger | `src/_data/side.js` |
| Bilder | `src/bilder/` |
| Apper som skal ligge på selve siden | `src/programmer/navn/index.html` |

## Kjøre på egen maskin

`npm install`, deretter `npm start`.
