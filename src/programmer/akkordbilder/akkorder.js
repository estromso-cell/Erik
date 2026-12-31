/* =========================================================================
   1. DATA  —  her legger du inn nye grep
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
  'D':  { fullt:'D-dur',  losninger:[
            { grep:[{streng:3,band:2,finger:1},{streng:2,band:3,finger:3},{streng:1,band:2,finger:2}],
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
  /* F uten barregrep: enten dekker pekefingeren streng 2 og 1, eller så brukes alle fire fingrene. */
  'F':  { fullt:'F-dur',  tips:'To måter fungerer: La pekefingeren dekke streng 2 og 1, eller bruk alle fire fingrene. Oppskriften følger måten du velger.', losninger:[
            { grep:[{streng:4,band:3,finger:3},{streng:3,band:2,finger:2},{streng:2,band:1,finger:1},{streng:1,band:1,finger:1}],
              apne:[], dempet:[6,5] },
            { grep:[{streng:4,band:3,finger:4},{streng:3,band:2,finger:3},{streng:2,band:1,finger:1},{streng:1,band:1,finger:2}],
              apne:[], dempet:[6,5] }
          ]},
  'Em': { fullt:'E-moll', losninger:[
            { grep:[{streng:5,band:2,finger:2},{streng:4,band:2,finger:3}], apne:[6,3,2,1], dempet:[] },
            { grep:[{streng:5,band:2,finger:1},{streng:4,band:2,finger:2}], apne:[6,3,2,1], dempet:[] }
          ]},
  'Am': { fullt:'A-moll', losninger:[
            { grep:[{streng:4,band:2,finger:2},{streng:3,band:2,finger:3},{streng:2,band:1,finger:1}],
              apne:[5,1], dempet:[6] }
          ]},
  'Dm': { fullt:'D-moll', losninger:[
            { grep:[{streng:3,band:2,finger:2},{streng:2,band:3,finger:3},{streng:1,band:1,finger:1}],
              apne:[4], dempet:[6,5] }
          ]},
  'E7': { fullt:'E7',     losninger:[
            { grep:[{streng:5,band:2,finger:2},{streng:3,band:1,finger:1}], apne:[6,4,2,1], dempet:[] }
          ]},
  'A7': { fullt:'A7',     losninger:[
            { grep:[{streng:4,band:2,finger:2},{streng:2,band:2,finger:3}], apne:[5,3,1], dempet:[6] },
            { grep:[{streng:4,band:2,finger:1},{streng:2,band:2,finger:2}], apne:[5,3,1], dempet:[6] }
          ]},
  'D7': { fullt:'D7',     losninger:[
            { grep:[{streng:3,band:2,finger:2},{streng:2,band:1,finger:1},{streng:1,band:2,finger:3}],
              apne:[4], dempet:[6,5] }
          ]},
  'Am7':{ fullt:'Am7',    losninger:[
            { grep:[{streng:4,band:2,finger:2},{streng:2,band:1,finger:1}],
              apne:[5,3,1], dempet:[6] }
          ]},
  /* --- barregrep: form er grepet de er laget av, fra er den tykkeste strengen pekefingeren dekker,
         flytt er akkorden to bånd lenger ut --- */
  'E-form':{ fullt:'F-dur', form:'E-dur', fra:6, flytt:'G-dur', losninger:[
            { grep:[{streng:6,band:1,finger:1},{streng:5,band:3,finger:3},{streng:4,band:3,finger:4},{streng:3,band:2,finger:2},{streng:2,band:1,finger:1},{streng:1,band:1,finger:1}], apne:[], dempet:[] }
          ]},
  'Em-form':{ fullt:'F-moll', form:'E-moll', fra:6, flytt:'G-moll', losninger:[
            { grep:[{streng:6,band:1,finger:1},{streng:5,band:3,finger:3},{streng:4,band:3,finger:4},{streng:3,band:1,finger:1},{streng:2,band:1,finger:1},{streng:1,band:1,finger:1}], apne:[], dempet:[] }
          ]},
  'A-form':{ fullt:'B-dur', form:'A-dur', fra:5, flytt:'C♯-dur', losninger:[
            { grep:[{streng:5,band:2,finger:1},{streng:4,band:4,finger:2},{streng:3,band:4,finger:3},{streng:2,band:4,finger:4},{streng:1,band:2,finger:1}], apne:[], dempet:[6] },
            { grep:[{streng:5,band:2,finger:1},{streng:4,band:4,finger:3},{streng:3,band:4,finger:3},{streng:2,band:4,finger:3},{streng:1,band:2,finger:1}], apne:[], dempet:[6] },
            { grep:[{streng:5,band:2,finger:1},{streng:4,band:4,finger:3},{streng:3,band:4,finger:3},{streng:2,band:4,finger:3}], apne:[], dempet:[6,1] }
          ]},
  'Am-form':{ fullt:'B-moll', form:'A-moll', fra:5, flytt:'C♯-moll', losninger:[
            { grep:[{streng:5,band:2,finger:1},{streng:4,band:4,finger:3},{streng:3,band:4,finger:4},{streng:2,band:3,finger:2},{streng:1,band:2,finger:1}], apne:[], dempet:[6] }
          ]}
};

/* Valgene i menyen under «Bygg grepet» */
const SETT = [
  { tittel:'Dur',       akkorder:['E','A','D','G','C','F'] },
  { tittel:'Moll',      akkorder:['Em','Am','Dm'] },
  { tittel:'Septim',    akkorder:['E7','A7','D7','Am7'] },
  { tittel:'Barregrep', akkorder:['E-form','Em-form','A-form','Am-form'] }
];
