---
title: "ROMMELS: sju sider av en religion"
fag: KRLE
ikon: briller
date: 2027-01-02T12:00:00Z
under: likheter-og-ulikheter
nr: 1
tegning: sju-skap
ingress: "En ung soldat fikk i oppgave å lære kinesisk. Det forandret måten vi lærer om religion på."
---
{% from "religion.njk" import stil, rom %}
{{ stil() }}

England, 1945. Ninian Smart er tenåring og nettopp blitt soldat. Hæren setter ham til å lære kinesisk, og bøkene han øver på, er tekstene etter Konfutse. Senere møter han buddhister fra Sri Lanka.

Han har vokst opp i et land der «religion» nesten alltid betydde kristendom. Nå møter han mennesker som lever hele livet sitt etter noe annet. Selv sa han at dette vekket ham.

## Hva han la merke til

Det er lett å spørre bare: «Hva tror de på?» Men det er for lite, hvis du vil forstå en religion. En religion er også noe folk *gjør*, *kjenner*, *forteller*, *lager* og *er sammen om*. Derfor delte han religion i sju sider, eller **dimensjoner**.

I 1967 ble han den første professoren i religionsvitenskap ved universitetet i Lancaster. Der skulle studentene forstå religionene, ikke lære å tro på én av dem. Det ligner på det du gjør i KRLE.

**ROMMELS** er en norsk huskeregel for de sju sidene. Hver bokstav er et spørsmål du kan stille. Den andre M-en, det materielle, kom sist. Den la Smart til i 1989.

{% for s in rommels.sider %}
{{ rom(s[0] | lower, s[1], s[2]) }}

{{ s[3] }}

<details><summary>Se eksempler fra KRLE</summary><ul>{% for a in collections.artikler %}{% if a.data.tema %}{% for e in rommels.artikler[a.fileSlug] %}{% if e[0] == s[0] %}<li>{{ e[1] }} <a href="{{ a.fileSlug }}.html">{{ a.data.title }}{% if a.data.title == "Vis hva du kan" %} ({{ a.data.tema }}){% endif %}</a></li>{% endif %}{% endfor %}{% endif %}{% endfor %}</ul></details>
{% endfor %}

## Slik bruker du bokstavene

1. Velg noe du vil undersøke: en høytid, et bygg, en fortelling eller en nyhet.
2. Gå gjennom bokstavene og skriv ned det du finner.
3. Se etter hvilke bokstaver som er store, og hvilke som er små. Det er ikke likt i alle religioner.
4. Sammenlign alltid den samme bokstaven: ritual med ritual, lære med lære.

Ofte hører én ting til under flere bokstaver. Et julelys er en ting, det tennes i et ritual, og det kan gi en følelse av håp. Da er det ikke galt svar å velge to.

## Det modellen ikke viser

- **Er det sant?** ROMMELS beskriver religioner. Den sier ikke om det folk tror, er riktig.
- **Hvem har makt, og hvem har penger?** Smart la senere til to sider, den politiske og den økonomiske. De er ikke med i ROMMELS, så her må du spørre selv.
- **Hva er egentlig en religion?** Smart brukte sidene også på politiske ideologier. Du kan finne nesten alle bokstavene hos et fotballag. Modellen sier altså ikke hvor grensen går.

<p class="viktig">ROMMELS hjelper deg å se hele religionen, ikke bare det folk tror. Men det er et verktøy, og ikke et fasitsvar.</p>

## Snakk sammen

- Hvilken bokstav tenkte du på først da du hørte ordet «religion»?
- 17. mai har ritualer, fortellinger, ting og fellesskap. Hvorfor er den likevel ikke en religion?
- Hvilken bokstav tror du er viktigst for en som selv tror? Hvorfor?

## Kilder

- [Religion](https://snl.no/religion), Store norske leksikon (om de sju dimensjonene, og de to som kom senere)
- [Ninian Smart](https://en.wikipedia.org/wiki/Ninian_Smart), Wikipedia (på engelsk)
