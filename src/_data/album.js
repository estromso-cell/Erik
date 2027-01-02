// Fotoalbumet til moren til Professor John Storm (src/album.njk). Hver { } i «sider» er én side, i rekkefølge.
// Partallssider ligger til høyre i boka. Side 0 er forsiden og den siste er baksiden, så antallet sider må være partall.
// Mammas stemme: kort, varm og tørr. Hun står alltid bak kameraet, og hun har ikke noe navn.
//   bilde: fila i src/bilder/storm/album · hoy: true er et stående bilde · tekst: under bildet · bak: på baksiden av bildet
//   utklipp: avisutklipp med avis, dag, tittel, tekst, under (bildeteksten) og penn (det mamma har skrevet på)
//   hull: navnet på et kaninhull nederst i fila · fane: starter en ny del av albumet
export const sider = [
  { omslag: true },
  { fane: "Liten", brev: ["Dette er John.", "Han mister ting. Jeg tar vare på dem.", "Trykk på et bilde for å se det stort. Snu det også, for jeg skriver bakpå.", "Hullene er dypere enn de ser ut. Si fra hjemme før du går ned.", "Mamma"] },
  { bilde: "egg", hoy: true, alt: "Et spettet egg i en kurv med blått strikketøy. To lange kaninører stikker opp av skallet.", tekst: "Ørene kom først. Resten kom på tirsdag.", bak: "Jordmora spurte om det var en ugle eller en kanin. «Ja», sa jeg." },
  { bilde: "kurv", alt: "En nyklekket kaninugle ligger på ryggen i en kurv og stirrer på en blank skje som henger over ham.", tekst: "Én uke gammel. Han så på skjeen i tre timer.", bak: "Så oppdaget han sin egen hånd. Da ble det kveld." },
  { bilde: "hage", alt: "To lodne bein stikker rett opp av et hull i plenen. Ved siden av ligger en skje og en veltet kopp.", tekst: "3 år. Han skulle bare sjekke én ting.", bak: "Det var ingenting nede i hullet. Likevel kom han opp med fire spørsmål." },
  { bilde: "genser", hoy: true, alt: "Lille John i blå genser med gylne ranker. Han ser på en bille som sitter på ermet.", tekst: "5 år. Genseren har jeg strikket selv.", bak: "Jeg ba ham se på kameraet. Han så på billen. Billen så på kameraet." },
  { bilde: "skoledag", hoy: true, alt: "John sitter på huk ved skoleporten og ser på en snegle. De andre barna er på vei inn døra.", tekst: "Første skoledag. De andre er allerede inne.", bak: "Sneglen brukte førti minutter over stolpen. Det gjorde John også." },
  { bilde: "monokkel", hoy: true, alt: "John med gullmonokkel holder et grønt blad opp foran øyet og gaper av begeistring.", tekst: "8 år. Farfars monokkel. Han skulle bare låne den til et blad.", bak: "Han så ikke dårlig. Han ville bare se mer." },
  { bilde: "klasse", alt: "Klassebilde med ti dyr. Ni smiler til fotografen. John ser på en sommerfugl.", tekst: "3. klasse. Alle ser på fotografen. Nesten.", bak: "Fotografen tok fjorten bilder. Dette er det beste." },
  { bilde: "ur", alt: "John ved kjøkkenbordet med pinsett og monokkel. Bordet er fullt av tannhjul fra et lommeur.", tekst: "9 år. Farfars klokke gikk helt fint. Før.", bak: "Han fikk den sammen igjen. Det ble tre deler til overs, og den går fortsatt. Bare ikke like fort som andre klokker." },
  { fane: "Idrett", utklipp: { avis: "Rotbladet", dag: "Mandag", tittel: "Reddet straffen, glemte kampen", bilde: "keeper", alt: "Keeper John står i målet og studerer ballen. Lagkameratene kommer jublende mot ham.", under: "<s>Kaninen</s> <ins>Kaninugla</ins> i målet ville ikke gi fra seg ballen.",
    tekst: ["Rotskog slo Steinrøysa 1–0 søndag. Keeper John Storm (11) reddet straffe i det 89. minutt, og der ble han stående.", "– Den er satt sammen av to slags lapper, sier Storm. – Visste dere det?", "Det visste ikke dommeren. Kampen ble blåst av mens de telte."] }, penn: "Jeg har ringt avisen." },
  { bilde: "pokal", alt: "John i grønn genser ser ned i en stor gullpokal mens lagkameratene jubler rundt ham.", tekst: "Pokalen! Laget jubler. John ser ned i den.", bak: "Speilbildet hans sto opp ned inni pokalen. Jeg måtte komme ut på banen og se." },
  { utklipp: { avis: "Rotbladet", dag: "Tirsdag", tittel: "Ledet løpet. Så kom snøfnugget", bilde: "ski", alt: "John på ski med rød lue holder fram et snøfnugg. Tre løpere går forbi.", under: "<s>Ugla</s> <ins>Kaninugla</ins> fra Rotskog stoppet 400 meter før mål.",
    tekst: ["John Storm (12) ledet skirennet med nesten ett minutt. Da landet det et snøfnugg på votten.", "– Seks armer, sier Storm. – Hvorfor ikke fem?", "Han ble nummer elleve av elleve. – Jeg vil kalle det en god dag, sier Storm."] }, penn: "Snøfnugget smeltet. Spørsmålet har han ennå." },
  { utklipp: { avis: "Rotbladet", dag: "Mandag", tittel: "Fant alle postene. Og tre til", bilde: "orientering", hoy: true, alt: "En gjørmete John løper leende i mål i skumringen med neven full av postflagg. Arrangøren sover i en stol.", under: "Kaninugla John Storm (12) i mål. Arrangøren hviler.",
    tekst: ["Orienteringsløpet sluttet klokka 18. John Storm kom i mål 21.40.", "Han hadde med alle ti postene og tre som ikke sto på kartet. To av dem var fra i fjor. Ingen vet hvor den siste kommer fra.", "– Jeg gikk feil, sier Storm. – Men det var en veldig fin feil."] }, penn: "«Kaninugla»! Endelig." },
  { bilde: "sloyfe", hoy: true, alt: "John i gul vest og rød, prikkete sløyfe. I gardinen bak ham er det klippet ut et hull formet som en sløyfe.", tekst: "14 år og skoleball. Han manglet en sløyfe. Så manglet jeg en gardin.", bak: "Jeg ble ikke sint. Det er pene gardiner. Resten brukte jeg til omslaget på dette albumet." },
  { fane: "Musikk", bilde: "gitar", hoy: true, alt: "John sitter på sengekanten og spiller gitar med lukkede øyne. Gulvet er fullt av plater.", tekst: "15 år. Tre grep og alle følelsene.", bak: "Jeg sto utenfor døra i en time. Det trenger han ikke å vite." },
  { bilde: "band", alt: "Fire dyr spiller i en låve. John hopper høyt med en blå elgitar. De andre ser på ham.", tekst: "John hopper. De andre venter på refrenget.", bak: "De kunne én sang. Den hadde 23 vers.", billett: true },
  { utklipp: { avis: "Rotbladet", dag: "Mandag", tittel: "Blåste av kampen for å rose en pasning", bilde: "floyte", alt: "John blåser i fløyta og strekker armen i været på en gjørmete bane. En liten mus holder ballen og stråler.", under: "John Storm og dagens beste pasning.",
    tekst: ["Det sto 2–2 da dommer John Storm stoppet alt. – Så dere den? ropte han.", "Pasningen kom fra en liten mus som pleier å sitte på benken. Begge lag klappet.", "Kampen kom aldri i gang igjen. Ingen husket hvem som hadde ballen."] }, penn: "Fløyta er fra meg. Den var ment for å si stopp." },
  { fane: "Lærdom", bilde: "student", hoy: true, alt: "John titter fram mellom høye stabler av bøker. Røde tråder går fra lapp til lapp.", tekst: "Hybelen. Han har et system. Jeg fant ham på tredje forsøk.", bak: "Lappen nederst er til meg. Jeg svarte på spørsmålet. Det tok en helg." },
  { bilde: "kopper", alt: "En trøtt John sitter med hodet i hendene foran to helt like hvite kopper mens sola står opp.", tekst: "Master i overtenkning. Her velger han kopp.", bak: "De er helt like. Jeg kjøpte dem sammen. Det sa jeg først etter frokost." },
  { bilde: "sybord", hoy: true, alt: "En blå frakk med gylne ranker henger på en syfigur. På stolen ligger den lille barnegenseren med samme mønster.", tekst: "Genseren ble for liten. Mønsteret tok vi med videre.", bak: "Han fikk frakken til den store dagen. Han kjente igjen rankene med en gang. Da ble han stille, og det hender ikke ofte." },
  { utklipp: { avis: "Akademisk Kvarter", dag: "Fredag", tittel: "Doktor i avsporinger", bilde: "disputas", hoy: true, alt: "John snakker ivrig fra en talerstol. Manuset hans renner ned trappa. To av tre dommere sover.", under: "<s>Uglekaninen</s> <ins>Kaninugla!</ins> forklarer. Manuset fortsetter til venstre.",
    tekst: ["John Storm har forsvart avhandlingen «Hvor var jeg? Om veien tilbake til poenget». Det skulle ta to timer. Det tok seks.", "– En avsporing er ikke å miste tråden, sa Storm. – Det er å finne en tråd til.", "Komiteen kalte arbeidet «grundig, særlig der det ikke var nødvendig»."] }, penn: "Jeg har lest alle 900 sidene. Det er en skrivefeil på side 412." },
  { utklipp: { avis: "Akademisk Kvarter", dag: "Onsdag", tittel: "Årsmøtet ble ikke ferdig", bilde: "arsmote", alt: "Et årsmøte der alle undersøker noe annet enn møtet. En muldvarp ser på en maur gjennom lupe. John ser på medaljen sin.", under: "Æresmedlem John Storm (til høyre) og mauren.",
    tekst: ["Foreningen for folk som bare skulle sjekke én ting holdt årsmøte tirsdag.", "Sak 1 var å godkjenne innkallingen. Da gikk det en maur over papiret.", "John Storm ble æresmedlem. Ingen stemte imot, for ingen hørte etter."] }, penn: "Jeg fant medaljen i brødboksen." },
  { fane: "Kaninhull", bilde: "hullet", hoy: true, alt: "John henger i et tau over et blått, lysende kaninhull med bøker under armen og klokka i hånda.", tekst: "Nå er han voksen. Hullene også. Men han har fått seg tau.", bak: "Tauet må festes i noe, John." },
  { utklipp: { avis: "Akademisk Kvarter", dag: "Torsdag", tittel: "Fant forskjellen på binders 11 og 12", bilde: "binders", alt: "John bøyer seg over en lang rekke med binders og ser på dem gjennom en lupe.", under: "Professor Storm og det han kaller «materialet».", binders: true,
    tekst: ["Studien «En sammenligning av 17 nesten identiske binders» er ferdig etter fire måneder.", "– Jeg mistenkte 12 hele tiden, sier Storm. Han sier at funnet ikke kan brukes til noe. – Ennå."] }, penn: "Jeg teller bare 16. Hvor er nummer 17?", hull: "binders" },
  { bilde: "fotball", alt: "John holder en svart, femkantet lapp opp i lampelyset. Foran ham ligger en fotball med et femkantet hull.", tekst: "Han skulle lappe en ball. Jeg fikk den tilbake i 32 deler.", bak: "John sier at de løse hvite lappene skal ha seks kanter. På bildet har de fem. Han har klaget til fotografen. Det er meg.", hull: "fotball" },
  { bilde: "metronomer", alt: "John ligger på gulvet og ser på fem metronomer som står på en planke oppå to hermetikkbokser.", tekst: "Fem metronomer, en planke og to bokser. Det var mine erter.", bak: "Klokka var halv tre om natta. Han ringte for at jeg skulle få høre.", hull: "metronomer" },
  { bilde: "smultring", hoy: true, alt: "John sammenligner mistenksomt en smultring med en kaffekopp. Han har sukker på nebbet.", tekst: "«Mamma, dette er samme ting.» Nei, John. Den ene er kaffe.", bak: "Han hadde rett. Det tok meg en uke å innrømme det.", hull: "smultring" },
  { tomt: "Her skulle det vært et bilde av John som er ferdig i tide." },
  { fane: "Læreren", bilde: "klasserom", alt: "John står med armene ut midt i et nesten tomt klasserom med flyttekasser, gitar og fotball.", tekst: "Første dag som lærer. «Rommet er tomt», sa han. «Nei», sa jeg. «Du er der.»", bak: "Han hadde pakket elleve kasser med bøker og ingen mat." },
  { bilde: "elev", alt: "John sitter på gulvet ved pulten til en liten mus og lytter mens musa forklarer.", tekst: "Alle tror at han er best til å snakke. Se på ørene.", bak: "Musa satt fast. John sa ingenting på elleve minutter. Så sa musa: «Å! Nå skjønner jeg.»" },
  { bilde: "sovnet", alt: "John har sovnet i en lenestol med en bok i fanget. Over ham ligger et blått strikketeppe.", tekst: "Hjemme en helg. Han skulle bare hvile øynene.", bak: "Det er min bok. Han har skrevet spørsmål i margen på hver side. Jeg har begynt å svare." },
  { bilde: "mamma", alt: "En grønn strikkejakke, et forkle og to lodne hender med en eplekake. Hodet er utenfor bildet. Et uskarpt kaninøre er med i hjørnet.", tekst: "Det eneste bildet av meg. John tok det. Kaken ble fin.", bak: "Han var seks år. Jeg har aldri hatt et bedre portrett." },
  { bilde: "dora", hoy: true, alt: "John vinker utenfor døra hjemme om kvelden med en kakeboks under armen. En bille sitter på ermet.", tekst: "Kom hjem til middag. Du trenger ikke å ha funnet svaret.", bak: "Se på ermet. Jeg tror det er den samme billen." },
  { brev: ["Resten har ikke skjedd ennå.", "Lurte du på noe underveis? Spør ham. Han har alltid tid.", "Mamma"], rom: true },
  { bakside: true },
];

// Kaninhullene. Fakta her er ekte og har kilder nederst. kl: klokkeslettet, m: hvor langt ned.
// gjett: spørsmål, svar (svar nummer «rett» teller fra 0) og forklaringen som kommer etterpå.
export const hull = {
  binders: { navn: "Bindersen", trinn: [
    { kl: "19.04", m: 0, t: "Jeg skulle bare feste to ark." },
    { kl: "19.20", m: 3, t: "Hvem fant opp bindersen?", p: "Nordmannen Johan Vaaler, sier mange. Han fikk patent på en binders i Tyskland og USA i 1901. Et patent betyr at ingen andre har lov til å lage det du har funnet opp." },
    { kl: "20.41", m: 9, gjett: "Hvem har patent på den bindersen vi bruker i dag?", svar: ["Johan Vaaler", "Et britisk firma", "Ingen"], rett: 2, p: "Den vanlige bindersen heter «Gem», og ingen tok patent på den. Den var trolig i salg før Vaaler fikk sitt. Hans manglet den siste bøyen, holdt dårligere på arkene og kom aldri i butikken." },
    { kl: "22.15", m: 20, t: "Statuen viser feil binders", p: "I 1989 fikk Vaaler en sju meter høy binders i Sandvika. Men den ligner på Gem-bindersen, ikke på hans. Nå står den i Oslo." },
    { kl: "23.58", m: 41, t: "En liten ting kan bety noe stort", p: "Under krigen festet nordmenn binders på jakka. Den holder ting sammen, og det var det de ville si: Vi holder sammen." },
    { kl: "02.30", m: 67, slutt: ["Hva annet «vet» vi bare fordi noen har laget en statue av det?", "Og hvor er binders nummer 17?"] } ],
    kilder: [["Johan Vaaler", "https://en.wikipedia.org/wiki/Johan_Vaaler"], ["Bindersens historie", "https://en.wikipedia.org/wiki/Paper_clip"]] },
  fotball: { navn: "Fotballen", trinn: [
    { kl: "16.12", m: 0, t: "Jeg skulle bare lappe en ball." },
    { kl: "16.30", m: 4, gjett: "Hvor mange svarte lapper har den klassiske fotballen?", svar: ["10", "12", "20"], rett: 1, p: "Tolv svarte femkanter og tjue hvite sekskanter. Det blir 32 lapper." },
    { kl: "17.55", m: 11, t: "Den ble laget for dårlige TV-er", p: "Ballen het Telstar og ble brukt i VM i Mexico i 1970. Mange hadde svart-hvitt-TV, og da var det lettere å se en ball med svarte og hvite felt." },
    { kl: "19.47", m: 24, t: "Det må være tolv", p: "Bare sekskanter blir flatt, som et badegulv. Femkantene får flaten til å bøye seg. Skal den lukke seg til en ball med tre lapper i hvert hjørne, trengs det nøyaktig tolv femkanter, uansett hvor stor ballen er." },
    { kl: "22.10", m: 52, t: "Naturen hadde funnet den først", p: "I 1985 fant forskere et molekyl med 60 karbonatomer. Det er bygd akkurat som fotballen, men er så lite at ingen kan se det. I 1996 fikk de Nobelprisen." },
    { kl: "01.20", m: 80, slutt: ["Hva annet har tolv av noe uten at vi har tenkt på hvorfor?", "Og hvor la jeg ballen?"] } ],
    kilder: [["Ballen Telstar", "https://en.wikipedia.org/wiki/Adidas_Telstar"], ["Formen på ballen", "https://en.wikipedia.org/wiki/Truncated_icosahedron"], ["Regnestykket", "https://mathworld.wolfram.com/SoccerBall.html"]] },
  metronomer: { navn: "Metronomene", trinn: [
    { kl: "21.30", m: 0, t: "Jeg skulle bare øve i takt." },
    { kl: "21.52", m: 5, t: "Fem metronomer, hver sin takt", forsok: true, p: "Start dem på gulvet først. Legg så planken på boksene, slik at den kan rulle." },
    { kl: "23.05", m: 16, t: "Planken sladrer", p: "Hver gang en pendel svinger, dytter den planken bitte litt. Planken dytter de andre. Etter en stund går alle i takt, uten at noen bestemmer." },
    { kl: "00.40", m: 33, t: "Han oppdaget det fra senga", p: "I 1665 lå Christiaan Huygens syk. To klokker hang på samme bjelke, og pendlene svingte nøyaktig mot hverandre. Stoppet han dem, fant de tilbake. Han kalte det en slags «sympati»." },
    { kl: "01.55", m: 58, t: "Du har gjort det selv", p: "Etter en konsert kan hundrevis av mennesker plutselig klappe i takt. Ingen har sagt det. Forskere har målt det med mikrofoner." },
    { kl: "02.30", m: 71, slutt: ["Hva er planken i et klasserom?", "Og hvorfor går klokka mi fortsatt feil?"] } ],
    kilder: [["Klokkene til Huygens", "https://physicsworld.com/a/the-secret-of-the-synchronized-pendulums/"], ["Nyere forsøk med klokkene", "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4810368/"], ["Klapping i takt", "https://www.doi.org/10.1038/35002660"]] },
  smultring: { navn: "Koppen og smultringen", trinn: [
    { kl: "10.05", m: 0, t: "Jeg skulle bare ha en smultring." },
    { kl: "10.17", m: 3, gjett: "Hvor mange hull er det i en kaffekopp?", svar: ["Ingen", "Ett", "To"], rett: 1, p: "Hullet er i hanken. Der du heller kaffen, er det bare en grop. Et hull må gå tvers gjennom." },
    { kl: "11.32", m: 12, t: "Da er koppen en smultring", p: "Tenk deg en kopp av myk leire. Trykk gropa flat uten å rive eller lime, og du ender med en ring. Matematikere som arbeider med dette, driver med topologi. De bryr seg om hull, ikke om hvordan ting ser ut." },
    { kl: "13.08", m: 25, gjett: "Hvor mange hull har et sugerør?", svar: ["Ett", "To", "Ingen"], rett: 0, p: "Ett langt hull med to åpninger. Press sugerøret sammen til det er kort, så ser du en ring." },
    { kl: "15.45", m: 49, t: "Genseren har tre hull", p: "Den har fire åpninger: hals, to armer og bunn. Men brett den ut flatt, så blir bunnen selve kanten rundt. Igjen er det tre hull. Mamma strikket altså en smultring for tre." },
    { kl: "18.20", m: 70, slutt: ["Hvor mange hull har et kaninhull med to utganger?", "Og hvem spiste smultringen?"] } ],
    kilder: [["Topologi på ett minutt", "https://plus.maths.org/content/maths-minute-topology"], ["Smultringen i matematikken", "https://www.scientificamerican.com/blog/roots-of-unity/a-few-of-my-favorite-spaces-the-torus/"]] },
};
export default { sider, hull };
