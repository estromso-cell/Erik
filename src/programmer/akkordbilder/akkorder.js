/* =========================================================================
   1. DATA  —  her legger du inn nye akkorder og sanger
   =========================================================================
   Strengene nummereres 1–6 fra den tynneste (høy E = 1) til den tykkeste
   (dyp E = 6).  Bånd telles fra sadelen: 1 = første bånd.

   En akkord kan ha flere godkjente fingersettinger (losninger).
   Hver løsning har:
      grep   : [{streng, band, finger}]   finger 1=peke 2=lang 3=ring 4=lille
      apne   : [strengenummer]            markeres med O
      dempet : [strengenummer]            markeres med X
   ========================================================================= */

const AKKORDER = {
  'E':  { fullt:'E-dur',  losninger:[
            { grep:[{streng:5,band:2,finger:2},{streng:4,band:2,finger:3},{streng:3,band:1,finger:1}],
              apne:[6,2,1], dempet:[] },
            { grep:[{streng:5,band:2,finger:3},{streng:4,band:2,finger:4},{streng:3,band:1,finger:2}],
              apne:[6,2,1], dempet:[] }
          ]},
  'A':  { fullt:'A-dur',  losninger:[
            { grep:[{streng:4,band:2,finger:1},{streng:3,band:2,finger:2},{streng:2,band:2,finger:3}],
              apne:[5,1], dempet:[6] },
            { grep:[{streng:4,band:2,finger:2},{streng:3,band:2,finger:3},{streng:2,band:2,finger:4}],
              apne:[5,1], dempet:[6] }
          ]},
  'B7': { fullt:'B7',     losninger:[
            { grep:[{streng:5,band:2,finger:2},{streng:4,band:1,finger:1},{streng:3,band:2,finger:3},{streng:1,band:2,finger:4}],
              apne:[2], dempet:[6] }
          ]},
  'Em': { fullt:'E-moll', losninger:[
            { grep:[{streng:5,band:2,finger:2},{streng:4,band:2,finger:3}], apne:[6,3,2,1], dempet:[] },
            { grep:[{streng:5,band:2,finger:1},{streng:4,band:2,finger:2}], apne:[6,3,2,1], dempet:[] }
          ]},
  'Am': { fullt:'A-moll', losninger:[
            { grep:[{streng:4,band:2,finger:2},{streng:3,band:2,finger:3},{streng:2,band:1,finger:1}],
              apne:[5,1], dempet:[6] }
          ]},
  'D':  { fullt:'D-dur',  losninger:[
            { grep:[{streng:3,band:2,finger:1},{streng:2,band:3,finger:3},{streng:1,band:2,finger:2}],
              apne:[4], dempet:[6,5] }
          ]},
  'Dm': { fullt:'D-moll', losninger:[
            { grep:[{streng:3,band:2,finger:2},{streng:2,band:3,finger:3},{streng:1,band:1,finger:1}],
              apne:[4], dempet:[6,5] }
          ]},
  'G':  { fullt:'G-dur',  losninger:[
            { grep:[{streng:6,band:3,finger:2},{streng:5,band:2,finger:1},{streng:1,band:3,finger:3}],
              apne:[4,3,2], dempet:[] },
            { grep:[{streng:6,band:3,finger:3},{streng:5,band:2,finger:2},{streng:1,band:3,finger:4}],
              apne:[4,3,2], dempet:[] }
          ]},
  'C':  { fullt:'C-dur',  losninger:[
            { grep:[{streng:5,band:3,finger:3},{streng:4,band:2,finger:2},{streng:2,band:1,finger:1}],
              apne:[3,1], dempet:[6] }
          ]},
  'A7': { fullt:'A7',     losninger:[
            { grep:[{streng:4,band:2,finger:2},{streng:2,band:2,finger:3}], apne:[5,3,1], dempet:[6] },
            { grep:[{streng:4,band:2,finger:1},{streng:2,band:2,finger:2}], apne:[5,3,1], dempet:[6] }
          ]},
  'E7': { fullt:'E7',     losninger:[
            { grep:[{streng:5,band:2,finger:2},{streng:3,band:1,finger:1}], apne:[6,4,2,1], dempet:[] }
          ]},
  'D7': { fullt:'D7',     losninger:[
            { grep:[{streng:3,band:2,finger:2},{streng:2,band:1,finger:1},{streng:1,band:2,finger:3}],
              apne:[4], dempet:[6,5] }
          ]},
  'G7': { fullt:'G7',     losninger:[
            { grep:[{streng:6,band:3,finger:3},{streng:5,band:2,finger:2},{streng:1,band:1,finger:1}],
              apne:[4,3,2], dempet:[] }
          ]},
  /* F-dur: firestrengsversjonen først (den vi lærer bort), full barré som alternativ.
     Pekefingeren ligger over streng 2 og 1 i begge – derfor to prikker med tallet 1. */
  'F':  { fullt:'F-dur',  losninger:[
            { grep:[{streng:4,band:3,finger:3},{streng:3,band:2,finger:2},
                    {streng:2,band:1,finger:1},{streng:1,band:1,finger:1}],
              apne:[], dempet:[6,5] },
            { grep:[{streng:6,band:1,finger:1},{streng:5,band:3,finger:3},{streng:4,band:3,finger:4},
                    {streng:3,band:2,finger:2},{streng:2,band:1,finger:1},{streng:1,band:1,finger:1}],
              apne:[], dempet:[] }
          ]},
  'C7': { fullt:'C7',     losninger:[
            { grep:[{streng:5,band:3,finger:3},{streng:4,band:2,finger:2},{streng:3,band:3,finger:4},{streng:2,band:1,finger:1}],
              apne:[1], dempet:[6] }
          ]},

  /* --- moll-septimer --- */
  'Em7':{ fullt:'Em7',    losninger:[
            { grep:[{streng:5,band:2,finger:2}], apne:[6,4,3,2,1], dempet:[] },
            { grep:[{streng:5,band:2,finger:1}], apne:[6,4,3,2,1], dempet:[] }
          ]},
  'Am7':{ fullt:'Am7',    losninger:[
            { grep:[{streng:4,band:2,finger:2},{streng:2,band:1,finger:1}],
              apne:[5,3,1], dempet:[6] }
          ]},
  'Dm7':{ fullt:'Dm7',    losninger:[
            { grep:[{streng:3,band:2,finger:2},{streng:2,band:1,finger:1},{streng:1,band:1,finger:1}],
              apne:[4], dempet:[6,5] },
            { grep:[{streng:3,band:2,finger:3},{streng:2,band:1,finger:1},{streng:1,band:1,finger:2}],
              apne:[4], dempet:[6,5] }
          ]},

  /* --- maj7 --- */
  'Cmaj7':{ fullt:'Cmaj7', losninger:[
            { grep:[{streng:5,band:3,finger:3},{streng:4,band:2,finger:2}], apne:[3,2,1], dempet:[6] },
            { grep:[{streng:5,band:3,finger:2},{streng:4,band:2,finger:1}], apne:[3,2,1], dempet:[6] }
          ]},
  'Amaj7':{ fullt:'Amaj7', losninger:[
            { grep:[{streng:4,band:2,finger:2},{streng:3,band:1,finger:1},{streng:2,band:2,finger:3}],
              apne:[5,1], dempet:[6] }
          ]},
  'Dmaj7':{ fullt:'Dmaj7', losninger:[
            { grep:[{streng:3,band:2,finger:1},{streng:2,band:2,finger:2},{streng:1,band:2,finger:3}],
              apne:[4], dempet:[6,5] },
            { grep:[{streng:3,band:2,finger:1},{streng:2,band:2,finger:1},{streng:1,band:2,finger:1}],
              apne:[4], dempet:[6,5] }
          ]},
  'Emaj7':{ fullt:'Emaj7', losninger:[
            { grep:[{streng:5,band:2,finger:3},{streng:4,band:1,finger:1},{streng:3,band:1,finger:2}],
              apne:[6,2,1], dempet:[] }
          ]},
  'Fmaj7':{ fullt:'Fmaj7', losninger:[
            { grep:[{streng:4,band:3,finger:3},{streng:3,band:2,finger:2},{streng:2,band:1,finger:1}],
              apne:[1], dempet:[6,5] }
          ]},
  'Gmaj7':{ fullt:'Gmaj7', losninger:[
            { grep:[{streng:6,band:3,finger:2},{streng:5,band:2,finger:1},{streng:1,band:2,finger:3}],
              apne:[4,3,2], dempet:[] }
          ]},

  /* --- add9 --- */
  'Cadd9':{ fullt:'Cadd9', losninger:[
            { grep:[{streng:5,band:3,finger:2},{streng:4,band:2,finger:1},{streng:2,band:3,finger:3}],
              apne:[3,1], dempet:[6] },
            { grep:[{streng:5,band:3,finger:2},{streng:4,band:2,finger:1},{streng:2,band:3,finger:4}],
              apne:[3,1], dempet:[6] }
          ]},
  'Aadd9':{ fullt:'Aadd9', losninger:[
            { grep:[{streng:4,band:2,finger:1},{streng:3,band:4,finger:4},{streng:2,band:2,finger:2}],
              apne:[5,1], dempet:[6] },
            { grep:[{streng:4,band:2,finger:1},{streng:3,band:4,finger:3},{streng:2,band:2,finger:2}],
              apne:[5,1], dempet:[6] }
          ]},
  'Eadd9':{ fullt:'Eadd9', losninger:[
            { grep:[{streng:5,band:2,finger:2},{streng:4,band:2,finger:3},{streng:3,band:1,finger:1},{streng:1,band:2,finger:4}],
              apne:[6,2], dempet:[] }
          ]},
  'Gadd9':{ fullt:'Gadd9', losninger:[
            { grep:[{streng:6,band:3,finger:2},{streng:5,band:2,finger:1},{streng:3,band:2,finger:3},{streng:1,band:3,finger:4}],
              apne:[4,2], dempet:[] }
          ]},
  'Fadd9':{ fullt:'Fadd9', losninger:[
            { grep:[{streng:4,band:3,finger:3},{streng:3,band:2,finger:2},{streng:2,band:1,finger:1},{streng:1,band:3,finger:4}],
              apne:[], dempet:[6,5] }
          ]},

  /* --- sus --- */
  'Asus2':{ fullt:'Asus2', losninger:[
            { grep:[{streng:4,band:2,finger:1},{streng:3,band:2,finger:2}], apne:[5,2,1], dempet:[6] },
            { grep:[{streng:4,band:2,finger:2},{streng:3,band:2,finger:3}], apne:[5,2,1], dempet:[6] }
          ]},
  'Asus4':{ fullt:'Asus4', losninger:[
            { grep:[{streng:4,band:2,finger:1},{streng:3,band:2,finger:2},{streng:2,band:3,finger:3}],
              apne:[5,1], dempet:[6] },
            { grep:[{streng:4,band:2,finger:1},{streng:3,band:2,finger:2},{streng:2,band:3,finger:4}],
              apne:[5,1], dempet:[6] }
          ]},
  'Dsus2':{ fullt:'Dsus2', losninger:[
            { grep:[{streng:3,band:2,finger:1},{streng:2,band:3,finger:3}], apne:[4,1], dempet:[6,5] },
            { grep:[{streng:3,band:2,finger:1},{streng:2,band:3,finger:2}], apne:[4,1], dempet:[6,5] }
          ]},
  'Dsus4':{ fullt:'Dsus4', losninger:[
            { grep:[{streng:3,band:2,finger:1},{streng:2,band:3,finger:2},{streng:1,band:3,finger:3}],
              apne:[4], dempet:[6,5] },
            { grep:[{streng:3,band:2,finger:1},{streng:2,band:3,finger:3},{streng:1,band:3,finger:4}],
              apne:[4], dempet:[6,5] }
          ]},
  'Esus4':{ fullt:'Esus4', losninger:[
            { grep:[{streng:5,band:2,finger:1},{streng:4,band:2,finger:2},{streng:3,band:2,finger:3}],
              apne:[6,2,1], dempet:[] },
            { grep:[{streng:5,band:2,finger:2},{streng:4,band:2,finger:3},{streng:3,band:2,finger:4}],
              apne:[6,2,1], dempet:[] }
          ]},
  'Gsus4':{ fullt:'Gsus4', losninger:[
            { grep:[{streng:6,band:3,finger:2},{streng:5,band:3,finger:3},{streng:2,band:1,finger:1},{streng:1,band:3,finger:4}],
              apne:[4,3], dempet:[] }
          ]},

  /* --- forminskede (dim) --- */
  'Edim':{ fullt:'Edim',  losninger:[
            { grep:[{streng:5,band:1,finger:1},{streng:4,band:2,finger:2}], apne:[6,3], dempet:[2,1] }
          ]},
  'Adim':{ fullt:'Adim',  losninger:[
            { grep:[{streng:4,band:1,finger:1},{streng:3,band:2,finger:3},{streng:2,band:1,finger:2}],
              apne:[5], dempet:[6,1] }
          ]},
  'Ddim':{ fullt:'Ddim',  losninger:[
            { grep:[{streng:3,band:1,finger:1},{streng:2,band:3,finger:3},{streng:1,band:1,finger:2}],
              apne:[4], dempet:[6,5] }
          ]},
  'Bdim':{ fullt:'Bdim',  losninger:[
            { grep:[{streng:5,band:2,finger:1},{streng:4,band:3,finger:2},{streng:3,band:4,finger:4},{streng:2,band:3,finger:3}],
              apne:[], dempet:[6,1] }
          ]}
};

const SANGER = [
  { tittel:'Blues for Cathrine', gruppe:'Sanger', akkorder:['E','A','B7'] },
  { tittel:'Egenvalgt sang (Em – C – D – G)', gruppe:'Sanger', akkorder:['Em','C','D','G'] },

  { tittel:'De første åpne grepene',   gruppe:'Øvingssett', akkorder:['Em','Am','D','G'] },
  { tittel:'Åpne durakkorder',         gruppe:'Øvingssett', akkorder:['C','A','G','E','D','F'] },
  { tittel:'Åpne mollakkorder',        gruppe:'Øvingssett', akkorder:['Am','Em','Dm'] },
  { tittel:'Åpne septimakkorder',      gruppe:'Øvingssett', akkorder:['E7','A7','B7','C7','D7','G7','Em7','Am7','Dm7'] },
  { tittel:'Åpne maj7-akkorder',       gruppe:'Øvingssett', akkorder:['Cmaj7','Amaj7','Dmaj7','Emaj7','Fmaj7','Gmaj7'] },
  { tittel:'Åpne add9-akkorder',       gruppe:'Øvingssett', akkorder:['Cadd9','Aadd9','Eadd9','Gadd9','Fadd9'] },
  { tittel:'Sus-akkorder',             gruppe:'Øvingssett', akkorder:['Asus2','Asus4','Dsus2','Dsus4','Esus4','Gsus4'] },
  { tittel:'Forminskede akkorder (dim)', gruppe:'Øvingssett', akkorder:['Edim','Adim','Ddim','Bdim'] }
];
