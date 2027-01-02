const {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef
} = React;
/* ── Lagring i nettleseren. Feiler stille der den ikke er tilgjengelig. ── */
const SAVE_KEY = "sudoku-nb-v1";
const store = {
  ok: (() => {
    try {
      window.localStorage.setItem("__test__", "1");
      window.localStorage.removeItem("__test__");
      return true;
    } catch (e) {
      return false;
    }
  })(),
  get(k) {
    try {
      const raw = window.localStorage.getItem(k) || window.sessionStorage.getItem(k);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  },
  set(k, v) {
    const raw = JSON.stringify(v);
    try {
      window.localStorage.setItem(k, raw);
    } catch (e) {/* prøver økt-lagring i stedet */}
    try {
      window.sessionStorage.setItem(k, raw);
    } catch (e) {/* ingen lagring tilgjengelig */}
  }
};

/* ─────────────────────────────  MOTOR  ───────────────────────────── */

const BOX = new Int8Array(81);
for (let i = 0; i < 81; i++) BOX[i] = (i / 27 | 0) * 3 + (i % 9 / 3 | 0);
const UNITS = [];
for (let r = 0; r < 9; r++) UNITS.push(Array.from({
  length: 9
}, (_, c) => r * 9 + c));
for (let c = 0; c < 9; c++) UNITS.push(Array.from({
  length: 9
}, (_, r) => r * 9 + c));
for (let b = 0; b < 9; b++) {
  const br = (b / 3 | 0) * 3,
    bc = b % 3 * 3;
  UNITS.push(Array.from({
    length: 9
  }, (_, k) => (br + (k / 3 | 0)) * 9 + bc + k % 3));
}
const PEERS = [];
for (let i = 0; i < 81; i++) {
  const s = new Set();
  const r = i / 9 | 0,
    c = i % 9,
    b = BOX[i];
  for (let k = 0; k < 9; k++) {
    s.add(r * 9 + k);
    s.add(k * 9 + c);
  }
  UNITS[18 + b].forEach(x => s.add(x));
  s.delete(i);
  PEERS.push([...s]);
}
const ALL = 0x3fe;
const BITV = {};
for (let v = 1; v <= 9; v++) BITV[1 << v] = v;
const pop = x => {
  let n = 0;
  while (x) {
    x &= x - 1;
    n++;
  }
  return n;
};
const shuffle = a => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.random() * (i + 1) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
function fullGrid() {
  const g = new Int8Array(81);
  const R = new Int16Array(9),
    C = new Int16Array(9),
    B = new Int16Array(9);
  const rec = p => {
    if (p === 81) return true;
    const r = p / 9 | 0,
      c = p % 9,
      b = BOX[p];
    let m = ~(R[r] | C[c] | B[b]) & ALL;
    const opts = [];
    while (m) {
      const bit = m & -m;
      m ^= bit;
      opts.push(bit);
    }
    shuffle(opts);
    for (const bit of opts) {
      g[p] = BITV[bit];
      R[r] |= bit;
      C[c] |= bit;
      B[b] |= bit;
      if (rec(p + 1)) return true;
      g[p] = 0;
      R[r] ^= bit;
      C[c] ^= bit;
      B[b] ^= bit;
    }
    return false;
  };
  rec(0);
  return g;
}
function countSolutions(board, limit) {
  const g = Int8Array.from(board);
  const R = new Int16Array(9),
    C = new Int16Array(9),
    B = new Int16Array(9);
  for (let i = 0; i < 81; i++) {
    const v = g[i];
    if (v) {
      const bit = 1 << v;
      R[i / 9 | 0] |= bit;
      C[i % 9] |= bit;
      B[BOX[i]] |= bit;
    }
  }
  let found = 0;
  const rec = () => {
    let best = -1,
      bestMask = 0,
      bestCnt = 10;
    for (let i = 0; i < 81; i++) {
      if (g[i]) continue;
      const avail = ~(R[i / 9 | 0] | C[i % 9] | B[BOX[i]]) & ALL;
      const n = pop(avail);
      if (n < bestCnt) {
        bestCnt = n;
        best = i;
        bestMask = avail;
        if (n <= 1) break;
      }
    }
    if (best === -1) {
      found++;
      return found >= limit;
    }
    if (bestCnt === 0) return false;
    const r = best / 9 | 0,
      c = best % 9,
      b = BOX[best];
    let m = bestMask;
    while (m) {
      const bit = m & -m;
      m ^= bit;
      g[best] = BITV[bit];
      R[r] |= bit;
      C[c] |= bit;
      B[b] |= bit;
      const stop = rec();
      g[best] = 0;
      R[r] ^= bit;
      C[c] ^= bit;
      B[b] ^= bit;
      if (stop) return true;
    }
    return false;
  };
  rec();
  return found;
}

/* Kan brettet løses med bare naked/hidden singles? Brukes til å skille nivåene. */
function solvableBySingles(board) {
  const g = Int8Array.from(board);
  const R = new Int16Array(9),
    C = new Int16Array(9),
    B = new Int16Array(9);
  let filled = 0;
  for (let i = 0; i < 81; i++) {
    const v = g[i];
    if (v) {
      const bit = 1 << v;
      R[i / 9 | 0] |= bit;
      C[i % 9] |= bit;
      B[BOX[i]] |= bit;
      filled++;
    }
  }
  const put = (i, bit) => {
    g[i] = BITV[bit];
    R[i / 9 | 0] |= bit;
    C[i % 9] |= bit;
    B[BOX[i]] |= bit;
    filled++;
  };
  const cand = i => ~(R[i / 9 | 0] | C[i % 9] | B[BOX[i]]) & ALL;
  while (filled < 81) {
    let moved = false;
    for (let i = 0; i < 81; i++) {
      if (g[i]) continue;
      const a = cand(i);
      if (a === 0) return false;
      if (pop(a) === 1) {
        put(i, a);
        moved = true;
      }
    }
    if (!moved) {
      outer: for (const unit of UNITS) {
        for (let v = 1; v <= 9; v++) {
          const bit = 1 << v;
          let spot = -1,
            n = 0,
            taken = false;
          for (const i of unit) {
            if (g[i] === v) {
              taken = true;
              break;
            }
            if (!g[i] && cand(i) & bit) {
              n++;
              spot = i;
            }
          }
          if (taken) continue;
          if (n === 0) return false;
          if (n === 1) {
            put(spot, bit);
            moved = true;
            break outer;
          }
        }
      }
    }
    if (!moved) return false;
  }
  return true;
}
const BOXNAME = ["øverst til venstre", "øverst i midten", "øverst til høyre", "midt til venstre", "midt i midten", "midt til høyre", "nederst til venstre", "nederst i midten", "nederst til høyre"];
const pos = i => `rad ${(i / 9 | 0) + 1}, kolonne ${i % 9 + 1}`;
const listUp = arr => arr.length > 1 ? `${arr.slice(0, -1).join(", ")} og ${arr[arr.length - 1]}` : `${arr[0]}`;

/* Bygger kandidatlista for alle tomme ruter. */
function candGrid(values) {
  const R = new Int16Array(9),
    C = new Int16Array(9),
    B = new Int16Array(9);
  for (let i = 0; i < 81; i++) {
    const v = values[i];
    if (v) {
      const bit = 1 << v;
      R[i / 9 | 0] |= bit;
      C[i % 9] |= bit;
      B[BOX[i]] |= bit;
    }
  }
  const cand = new Int16Array(81);
  for (let i = 0; i < 81; i++) if (!values[i]) cand[i] = ~(R[i / 9 | 0] | C[i % 9] | B[BOX[i]]) & ALL;
  return cand;
}
const unitLabel = u => u < 9 ? `rad ${u + 1}` : u < 18 ? `kolonne ${u - 8}` : `boksen ${BOXNAME[u - 18]}`;
const compact = i => `R${(i / 9 | 0) + 1}K${i % 9 + 1}`;
const cellsOf = list => listUp(list.map(compact));
/* Finner en konkret rute som hindrer at v kan stå i i. */
function blockerOf(values, i, v) {
  const r = i / 9 | 0,
    c = i % 9,
    b = BOX[i];
  for (const [unit, name] of [[UNITS[r], "raden"], [UNITS[9 + c], "kolonnen"], [UNITS[18 + b], "boksen"]]) {
    for (const j of unit) if (j !== i && values[j] === v) return {
      j,
      name
    };
  }
  return null;
}
const definite = u => u < 9 ? "raden" : u < 18 ? "kolonnen" : "boksen";

/* Neste steg i resonnementet. Tar med kandidatlista, så gjentatte hint går videre i kjeden. */
function nextStep(values, cand, solution, log = {}) {
  const empt = i => !values[i];
  const logged = (i, d) => log[`${i}:${d}`];
  for (let i = 0; i < 81; i++) {
    if (values[i] && values[i] !== solution[i]) {
      return {
        kind: "feil",
        index: i,
        value: 0,
        focus: [i],
        text: `Tallet i ${pos(i)} kan ikke stemme. Slett det før du leter videre — alt du bygger på det blir feil.`
      };
    }
  }

  /* Eneste mulighet */
  for (let i = 0; i < 81; i++) {
    if (!empt(i) || pop(cand[i]) !== 1) continue;
    const v = BITV[cand[i] & -cand[i]];
    const bullets = [],
      support = [];
    let direct = 0,
      chained = 0;
    for (let d = 1; d <= 9; d++) {
      if (d === v) continue;
      const b = blockerOf(values, i, d);
      if (b) {
        bullets.push(`${d} er utelukket: ${compact(b.j)} i ${b.name}`);
        support.push(b.j);
        direct++;
        continue;
      }
      const why = logged(i, d);
      if (why) {
        bullets.push(`${d} ble strøket i steget om ${why} lenger opp`);
        chained++;
        continue;
      }
      bullets.push(`${d} er utelukket av tallene som allerede står i denne ruta sin rad, kolonne og boks`);
    }
    const intro = chained ? `Se på ${pos(i)} alene. ${direct} av tallene er i sikte fra ruta, og ${chained} ble strøket i tidligere hint-steg:` : `Se på ${pos(i)} alene. ${direct} av de ni tallene er allerede i sikte fra denne ruta — i raden, kolonnen eller boksen den ligger i:`;
    return {
      kind: "eneste mulighet",
      index: i,
      value: v,
      focus: [i],
      support,
      log,
      unit: [...new Set([...UNITS[i / 9 | 0], ...UNITS[9 + i % 9], ...UNITS[18 + BOX[i]]])],
      text: intro,
      bullets,
      after: `Bare ${v} er igjen. Da må ${v} stå her.`
    };
  }

  /* Eneste plass i en enhet */
  for (let u = 0; u < 27; u++) {
    for (let v = 1; v <= 9; v++) {
      const bit = 1 << v;
      let spot = -1,
        n = 0,
        taken = false;
      for (const i of UNITS[u]) {
        if (values[i] === v) {
          taken = true;
          break;
        }
        if (empt(i) && cand[i] & bit) {
          n++;
          spot = i;
        }
      }
      if (taken || n !== 1) continue;
      const empties = UNITS[u].filter(empt);
      const others = empties.filter(i => i !== spot);
      const bullets = [],
        support = [],
        cuts = [];
      for (const i of others) {
        const b = blockerOf(values, i, v);
        if (b) {
          bullets.push(`${compact(i)} ser ${v} i ${compact(b.j)} (${b.name})`);
          support.push(b.j);
        } else {
          const why = logged(i, v);
          bullets.push(why ? `${compact(i)}: ${v} ble strøket der i steget om ${why} lenger opp` : `${compact(i)} kan ikke ta ${v}`);
        }
        cuts.push({
          i,
          v
        });
      }
      return {
        kind: "eneste plass",
        index: spot,
        value: v,
        focus: [spot],
        unit: UNITS[u],
        support,
        cuts,
        log,
        text: `Se bare på ${unitLabel(u)}. ${v} må stå et sted der, og de tomme rutene er ${cellsOf(empties)}. Én etter én faller de bort:`,
        bullets,
        after: `${compact(spot)} er den eneste som ikke ser en ${v} noe sted. Derfor må ${v} stå der. (De andre rutene i ${unitLabel(u)} er allerede fylt med andre tall.)`
      };
    }
  }
  const cut = (list, reason) => {
    const nc = Int16Array.from(cand);
    const nl = {
      ...log
    };
    list.forEach(({
      i,
      v
    }) => {
      nc[i] &= ~(1 << v);
      nl[`${i}:${v}`] = reason;
    });
    return {
      cand: nc,
      log: nl
    };
  };

  /* Låst kandidat: peker ut av boksen */
  for (let b = 0; b < 9; b++) {
    for (let v = 1; v <= 9; v++) {
      const bit = 1 << v;
      const cells = UNITS[18 + b].filter(i => empt(i) && cand[i] & bit);
      if (cells.length < 2) continue;
      const rows = new Set(cells.map(i => i / 9 | 0));
      const cols = new Set(cells.map(i => i % 9));
      for (const [set, unitOff, name] of [[rows, 0, "rad"], [cols, 9, "kolonne"]]) {
        if (set.size !== 1) continue;
        const k = [...set][0];
        const line = UNITS[unitOff + k];
        const cuts = line.filter(i => BOX[i] !== b && empt(i) && cand[i] & bit).map(i => ({
          i,
          v
        }));
        if (!cuts.length) continue;
        return {
          kind: "låst kandidat",
          value: 0,
          focus: cells,
          support: cells,
          cuts,
          unit: line,
          ...cut(cuts, "låst kandidat"),
          text: `I boksen ${BOXNAME[b]} kan ${v} bare stå i ${name} ${k + 1} (${cellsOf(cells)}). Uansett hvilken av dem som blir riktig, havner boksens ${v} i den ${name}en — og da er det ikke plass til ${v} i ${cellsOf(cuts.map(c => c.i))}. Stryk ${v} der.`
        };
      }
    }
  }

  /* Låst kandidat: låst inne i én boks */
  for (let u = 0; u < 18; u++) {
    for (let v = 1; v <= 9; v++) {
      const bit = 1 << v;
      const cells = UNITS[u].filter(i => empt(i) && cand[i] & bit);
      if (cells.length < 2) continue;
      const boxes = new Set(cells.map(i => BOX[i]));
      if (boxes.size !== 1) continue;
      const b = [...boxes][0];
      const cuts = UNITS[18 + b].filter(i => !cells.includes(i) && empt(i) && cand[i] & bit).map(i => ({
        i,
        v
      }));
      if (!cuts.length) continue;
      return {
        kind: "låst kandidat",
        value: 0,
        focus: cells,
        support: cells,
        cuts,
        unit: UNITS[18 + b],
        ...cut(cuts, "låst kandidat"),
        text: `I ${unitLabel(u)} kan ${v} bare stå inne i boksen ${BOXNAME[b]} (${cellsOf(cells)}). Den ${definite(u)} må ha sin ${v}, så boksens ${v} er brukt opp der — stryk ${v} i ${cellsOf(cuts.map(c => c.i))}.`
      };
    }
  }

  /* Nakent par */
  for (let u = 0; u < 27; u++) {
    const two = UNITS[u].filter(i => empt(i) && pop(cand[i]) === 2);
    for (let a = 0; a < two.length; a++) {
      for (let b2 = a + 1; b2 < two.length; b2++) {
        if (cand[two[a]] !== cand[two[b2]]) continue;
        const m = cand[two[a]];
        const ds = [];
        for (let v = 1; v <= 9; v++) if (m & 1 << v) ds.push(v);
        const cuts = [];
        for (const i of UNITS[u]) {
          if (i === two[a] || i === two[b2] || !empt(i)) continue;
          ds.forEach(v => {
            if (cand[i] & 1 << v) cuts.push({
              i,
              v
            });
          });
        }
        if (!cuts.length) continue;
        const pair = [two[a], two[b2]];
        return {
          kind: "nakent par",
          value: 0,
          focus: pair,
          support: pair,
          cuts,
          unit: UNITS[u],
          ...cut(cuts, "nakent par"),
          text: `${cellsOf(pair)} i ${unitLabel(u)} har begge nøyaktig de samme to mulighetene: ${ds[0]} og ${ds[1]}. To ruter som deler to tall må bruke opp begge — hvilken som får hva vet vi ikke, men ingen andre kan få dem. Stryk ${ds[0]} og ${ds[1]} i de andre tomme rutene i ${unitLabel(u)}.`
        };
      }
    }
  }

  /* X-ving */
  for (let v = 1; v <= 9; v++) {
    const bit = 1 << v;
    for (const [off, otherOff, aName, bName, aPl, bPl] of [[0, 9, "rad", "kolonne", "radene", "kolonnene"], [9, 0, "kolonne", "rad", "kolonnene", "radene"]]) {
      const spots = [];
      for (let k = 0; k < 9; k++) {
        const sp = UNITS[off + k].filter(i => empt(i) && cand[i] & bit);
        spots[k] = sp.length === 2 ? sp : null;
      }
      for (let k1 = 0; k1 < 9; k1++) {
        for (let k2 = k1 + 1; k2 < 9; k2++) {
          if (!spots[k1] || !spots[k2]) continue;
          const line = i => off === 0 ? i % 9 : i / 9 | 0;
          const p1 = spots[k1].map(line),
            p2 = spots[k2].map(line);
          if (p1[0] !== p2[0] || p1[1] !== p2[1]) continue;
          const cuts = [];
          for (const c of p1) {
            for (const i of UNITS[otherOff + c]) {
              const own = off === 0 ? i / 9 | 0 : i % 9;
              if (own === k1 || own === k2 || !empt(i) || !(cand[i] & bit)) continue;
              cuts.push({
                i,
                v
              });
            }
          }
          if (!cuts.length) continue;
          const corners = [...spots[k1], ...spots[k2]];
          return {
            kind: "x-ving",
            value: 0,
            focus: corners,
            support: corners,
            cuts,
            unit: [...UNITS[otherOff + p1[0]], ...UNITS[otherOff + p1[1]]],
            ...cut(cuts, "x-ving"),
            text: `Se på ${aName} ${k1 + 1} og ${aName} ${k2 + 1}: i begge kan ${v} bare stå i ${bName} ${p1[0] + 1} og ${bName} ${p1[1] + 1} — fire ruter i et rektangel (${cellsOf(corners)}). Uansett hvordan de to ${aPl} løses, må ${v} opptre én gang i hver av de to ${bPl}. Da er det ingen plass igjen til ${v} ellers i ${bName} ${p1[0] + 1} og ${bName} ${p1[1] + 1}: stryk den i ${cellsOf(cuts.map(c => c.i))}.`
          };
        }
      }
    }
  }
  const empties = [];
  for (let i = 0; i < 81; i++) if (empt(i)) empties.push(i);
  if (!empties.length) return null;
  const i = empties[Math.random() * empties.length | 0];
  return {
    kind: "avslørt",
    index: i,
    value: solution[i],
    focus: [i],
    text: `Nå er alle teknikkene jeg kan forklare i ett steg brukt opp — dette brettet krever lengre kjeder av «hvis dette, så dette». Fasiten i ${pos(i)} er ${solution[i]}.`
  };
}

/* Kunne tallet finnes med ett enkelt argument? Enten er det eneste mulighet i ruta,
   eller ruta er eneste plass for tallet i raden, kolonnen eller boksen. */
function wasEasyStep(values, i, d) {
  const cand = candGrid(values);
  if (pop(cand[i]) === 1) return true;
  const bit = 1 << d;
  return [UNITS[i / 9 | 0], UNITS[9 + i % 9], UNITS[18 + BOX[i]]].some(u => u.every(q => q === i || !(cand[q] & bit)));
}

/* Forklarer én bestemt rute: hva kan stå her, og hvorfor ikke resten. */
function explainCell(values, notes, i) {
  const r = (i / 9 | 0) + 1,
    c = i % 9 + 1;
  if (values[i]) {
    return {
      kind: "ruteanalyse",
      index: i,
      value: 0,
      focus: [i],
      unit: [...new Set([...UNITS[r - 1], ...UNITS[9 + c - 1], ...UNITS[18 + BOX[i]]])],
      text: `I ${pos(i)} står allerede ${values[i]}. Den sperrer ${values[i]} i hele rad ${r}, hele kolonne ${c} og boksen ${BOXNAME[BOX[i]]} — de markerte rutene.`,
      bullets: [],
      after: "Velg en tom rute for å få mulighetene der."
    };
  }
  const cand = candGrid(values);
  const mine = [],
    gone = [],
    support = [];
  for (let d = 1; d <= 9; d++) {
    if (cand[i] & 1 << d) {
      mine.push(d);
      continue;
    }
    const b = blockerOf(values, i, d);
    if (b) {
      gone.push(`${d} er utelukket: ${compact(b.j)} i ${b.name}`);
      support.push(b.j);
    }
  }
  const noted = [];
  for (let d = 1; d <= 9; d++) if (notes[i] & 1 << d) noted.push(d);
  const feil = noted.filter(d => !mine.includes(d));
  const mangler = mine.filter(d => !noted.includes(d));
  let after;
  if (mine.length === 1) after = `Bare ${mine[0]} står igjen. Da må ${mine[0]} stå her.`;else after = `${mine.length} muligheter står igjen: ${listUp(mine)}. For å komme videre må du enten utelukke flere herfra, eller finne et argument i raden, kolonnen eller boksen som peker akkurat hit.`;
  if (noted.length) {
    if (feil.length) after += ` Notatene dine har ${listUp(feil)} som mulighet${feil.length > 1 ? "er" : ""} — den kan strykes.`;
    if (mangler.length) after += ` Du mangler ${listUp(mangler)} i notatene her.`;
    if (!feil.length && !mangler.length) after += " Notatene dine stemmer nøyaktig med dette.";
  }
  return {
    kind: "ruteanalyse",
    index: i,
    value: mine.length === 1 ? mine[0] : 0,
    focus: [i],
    support,
    unit: [...new Set([...UNITS[r - 1], ...UNITS[9 + c - 1], ...UNITS[18 + BOX[i]]])],
    text: `${pos(i)} er tom. Fra denne ruta ser du hele rad ${r}, hele kolonne ${c} og boksen ${BOXNAME[BOX[i]]}. ${gone.length} av tallene er allerede i sikte:`,
    bullets: gone,
    after
  };
}

/* ── Hardhetsmåling ─────────────────────────────────────────────────
   To uavhengige akser, lagt sammen til ett tall:
   · hvor mange ruter som står igjen når alle teknikkene jeg kan er brukt opp
   · hvor mange gjetninger et søk trenger når bare enkle trekk propageres
   Summen gir en fin, heltallig skala med rikelig rom oppover.          */

const bitsOf = m => {
  const a = [];
  for (let v = 1; v <= 9; v++) if (m & 1 << v) a.push(v);
  return a;
};
const combos = (arr, k, start = 0, acc = []) => {
  if (acc.length === k) return [acc];
  const out = [];
  for (let z = start; z < arr.length; z++) out.push(...combos(arr, k, z + 1, [...acc, arr[z]]));
  return out;
};

/* Løser så langt som mulig med enkle trekk, låste kandidater, par,
   trillinger, X-ving, XY-ving og svordfisk. Gir antall ruter den ikke knakk. */
function techniqueStuck(puzzle) {
  const g = Int8Array.from(puzzle);
  const cand = new Int16Array(81);
  let filled = 0;
  for (let i = 0; i < 81; i++) if (g[i]) filled++;
  {
    const R = new Int16Array(9),
      C = new Int16Array(9),
      B = new Int16Array(9);
    for (let i = 0; i < 81; i++) {
      const v = g[i];
      if (v) {
        const b = 1 << v;
        R[i / 9 | 0] |= b;
        C[i % 9] |= b;
        B[BOX[i]] |= b;
      }
    }
    for (let i = 0; i < 81; i++) cand[i] = g[i] ? 0 : ~(R[i / 9 | 0] | C[i % 9] | B[BOX[i]]) & ALL;
  }
  const put = (i, v) => {
    g[i] = v;
    cand[i] = 0;
    filled++;
    const b = 1 << v;
    for (const q of PEERS[i]) cand[q] &= ~b;
  };
  for (let guard = 0; guard < 400 && filled < 81; guard++) {
    let did = false;
    for (let i = 0; i < 81; i++) {
      if (g[i]) continue;
      if (cand[i] === 0) return 81 - filled;
      if (pop(cand[i]) === 1) {
        put(i, BITV[cand[i] & -cand[i]]);
        did = true;
      }
    }
    if (did) continue;
    for (const u of UNITS) {
      for (let v = 1; v <= 9; v++) {
        const b = 1 << v;
        let spot = -1,
          n = 0,
          taken = false;
        for (const i of u) {
          if (g[i] === v) {
            taken = true;
            break;
          }
          if (!g[i] && cand[i] & b) {
            n++;
            spot = i;
          }
        }
        if (taken) continue;
        if (n === 0) return 81 - filled;
        if (n === 1) {
          put(spot, v);
          did = true;
        }
      }
    }
    if (did) continue;
    for (let v = 1; v <= 9 && !did; v++) {
      const b = 1 << v;
      for (let bx = 0; bx < 9; bx++) {
        const cells = UNITS[18 + bx].filter(i => !g[i] && cand[i] & b);
        if (cells.length < 2) continue;
        const rows = new Set(cells.map(i => i / 9 | 0)),
          cols = new Set(cells.map(i => i % 9));
        for (const [set, off] of [[rows, 0], [cols, 9]]) {
          if (set.size !== 1) continue;
          for (const i of UNITS[off + [...set][0]]) if (BOX[i] !== bx && !g[i] && cand[i] & b) {
            cand[i] &= ~b;
            did = true;
          }
        }
      }
      for (let u = 0; u < 18; u++) {
        const cells = UNITS[u].filter(i => !g[i] && cand[i] & b);
        if (cells.length < 2) continue;
        const boxes = new Set(cells.map(i => BOX[i]));
        if (boxes.size !== 1) continue;
        const bx = [...boxes][0];
        for (const i of UNITS[18 + bx]) if (!cells.includes(i) && !g[i] && cand[i] & b) {
          cand[i] &= ~b;
          did = true;
        }
      }
    }
    if (did) continue;
    for (const size of [2, 3]) {
      for (const u of UNITS) {
        const open = u.filter(i => !g[i] && pop(cand[i]) >= 2 && pop(cand[i]) <= size);
        if (open.length <= size) continue;
        for (const set of combos(open, size)) {
          let m = 0;
          set.forEach(i => {
            m |= cand[i];
          });
          if (pop(m) !== size) continue;
          for (const i of u) {
            if (set.includes(i) || g[i]) continue;
            if (cand[i] & m) {
              cand[i] &= ~m;
              did = true;
            }
          }
        }
      }
      if (did) break;
    }
    if (did) continue;
    for (const size of [2, 3]) {
      for (const u of UNITS) {
        const digs = [];
        for (let v = 1; v <= 9; v++) {
          const b = 1 << v;
          const cells = u.filter(i => !g[i] && cand[i] & b);
          if (cells.length >= 2 && cells.length <= size) digs.push({
            b,
            cells
          });
        }
        if (digs.length < size) continue;
        for (const set of combos(digs, size)) {
          const cells = new Set();
          set.forEach(d => d.cells.forEach(i => cells.add(i)));
          if (cells.size !== size) continue;
          let mask = 0;
          set.forEach(d => {
            mask |= d.b;
          });
          cells.forEach(i => {
            if (cand[i] & ~mask & ALL) {
              cand[i] &= mask;
              did = true;
            }
          });
        }
      }
      if (did) break;
    }
    if (did) continue;
    for (let v = 1; v <= 9 && !did; v++) {
      const b = 1 << v;
      for (const [off, other] of [[0, 9], [9, 0]]) {
        const lines = [];
        for (let k = 0; k < 9; k++) {
          const sp = UNITS[off + k].filter(i => !g[i] && cand[i] & b);
          lines[k] = sp.length === 2 ? sp : null;
        }
        const idx = i => off === 0 ? i % 9 : i / 9 | 0;
        for (let a = 0; a < 9 && !did; a++) for (let c = a + 1; c < 9 && !did; c++) {
          if (!lines[a] || !lines[c]) continue;
          const p1 = lines[a].map(idx),
            p2 = lines[c].map(idx);
          if (p1[0] !== p2[0] || p1[1] !== p2[1]) continue;
          for (const col of p1) for (const i of UNITS[other + col]) {
            const own = off === 0 ? i / 9 | 0 : i % 9;
            if (own === a || own === c || g[i] || !(cand[i] & b)) continue;
            cand[i] &= ~b;
            did = true;
          }
        }
      }
    }
    if (did) continue;
    {
      const biv = [];
      for (let i = 0; i < 81; i++) if (!g[i] && pop(cand[i]) === 2) biv.push(i);
      for (const p of biv) {
        if (did) break;
        const [x, y] = bitsOf(cand[p]);
        for (const q of biv) {
          if (q === p || !PEERS[p].includes(q)) continue;
          const qb = bitsOf(cand[q]);
          if (!qb.includes(x)) continue;
          const z = qb.find(d => d !== x);
          if (z === undefined || z === y) continue;
          for (const r of biv) {
            if (r === p || r === q || !PEERS[p].includes(r)) continue;
            const rb = bitsOf(cand[r]);
            if (!(rb.includes(y) && rb.includes(z))) continue;
            const zb = 1 << z;
            for (let i = 0; i < 81; i++) {
              if (g[i] || i === p || i === q || i === r) continue;
              if (!PEERS[q].includes(i) || !PEERS[r].includes(i)) continue;
              if (cand[i] & zb) {
                cand[i] &= ~zb;
                did = true;
              }
            }
            if (did) break;
          }
          if (did) break;
        }
      }
    }
    if (did) continue;
    for (let v = 1; v <= 9 && !did; v++) {
      const b = 1 << v;
      for (const [off, other] of [[0, 9], [9, 0]]) {
        const lines = [];
        for (let k = 0; k < 9; k++) {
          const sp = UNITS[off + k].filter(i => !g[i] && cand[i] & b);
          lines[k] = sp.length >= 2 && sp.length <= 3 ? sp : null;
        }
        const idx = i => off === 0 ? i % 9 : i / 9 | 0;
        for (let a = 0; a < 9 && !did; a++) for (let c = a + 1; c < 9 && !did; c++) for (let e = c + 1; e < 9 && !did; e++) {
          if (!lines[a] || !lines[c] || !lines[e]) continue;
          const cols = new Set([...lines[a], ...lines[c], ...lines[e]].map(idx));
          if (cols.size !== 3) continue;
          for (const col of cols) for (const i of UNITS[other + col]) {
            const own = off === 0 ? i / 9 | 0 : i % 9;
            if (own === a || own === c || own === e || g[i] || !(cand[i] & b)) continue;
            cand[i] &= ~b;
            did = true;
          }
        }
      }
    }
    if (!did) break;
  }
  return 81 - filled;
}

/* Hvor mange gjetninger trenger et søk som bare propagerer enkle trekk? */
function searchEffort(puzzle) {
  let nodes = 0;
  const prop = (g, cand) => {
    let filled = 0;
    for (let i = 0; i < 81; i++) if (g[i]) filled++;
    let prog = true;
    while (prog && filled < 81) {
      prog = false;
      for (let i = 0; i < 81; i++) {
        if (g[i]) continue;
        if (!cand[i]) return -1;
        if (pop(cand[i]) === 1) {
          const v = BITV[cand[i] & -cand[i]];
          g[i] = v;
          cand[i] = 0;
          filled++;
          const b = 1 << v;
          for (const q of PEERS[i]) cand[q] &= ~b;
          prog = true;
        }
      }
      if (prog) continue;
      for (const u of UNITS) {
        for (let v = 1; v <= 9; v++) {
          const b = 1 << v;
          let spot = -1,
            n = 0,
            taken = false;
          for (const i of u) {
            if (g[i] === v) {
              taken = true;
              break;
            }
            if (!g[i] && cand[i] & b) {
              n++;
              spot = i;
            }
          }
          if (taken) continue;
          if (n === 0) return -1;
          if (n === 1) {
            g[spot] = v;
            cand[spot] = 0;
            filled++;
            for (const q of PEERS[spot]) cand[q] &= ~b;
            prog = true;
          }
        }
      }
    }
    return filled;
  };
  const solve = (g, cand) => {
    const f = prop(g, cand);
    if (f === -1) return false;
    if (f === 81) return true;
    let best = -1,
      bc = 10;
    for (let i = 0; i < 81; i++) {
      if (g[i]) continue;
      const n = pop(cand[i]);
      if (n < bc) {
        bc = n;
        best = i;
      }
    }
    nodes++;
    for (let v = 1; v <= 9; v++) {
      if (!(cand[best] & 1 << v)) continue;
      const g2 = Int8Array.from(g),
        c2 = Int16Array.from(cand);
      g2[best] = v;
      c2[best] = 0;
      const b = 1 << v;
      for (const q of PEERS[best]) c2[q] &= ~b;
      if (solve(g2, c2)) return true;
    }
    return false;
  };
  const g = Int8Array.from(puzzle),
    cand = new Int16Array(81);
  const R = new Int16Array(9),
    C = new Int16Array(9),
    B = new Int16Array(9);
  for (let i = 0; i < 81; i++) {
    const v = g[i];
    if (v) {
      const b = 1 << v;
      R[i / 9 | 0] |= b;
      C[i % 9] |= b;
      B[BOX[i]] |= b;
    }
  }
  for (let i = 0; i < 81; i++) cand[i] = g[i] ? 0 : ~(R[i / 9 | 0] | C[i % 9] | B[BOX[i]]) & ALL;
  solve(g, cand);
  return nodes;
}
function rateBoard(puzzle) {
  const stuck = techniqueStuck(puzzle);
  const nodes = searchEffort(puzzle);
  return {
    stuck,
    nodes,
    score: 8 * nodes + stuck
  };
}

/* Usymmetrisk graving — når lenger ned i hint, og gir langt hardere brett. */
function digAsym(target) {
  const solution = fullGrid();
  const puzzle = Int8Array.from(solution);
  let clues = 81;
  for (const i of shuffle([...Array(81).keys()])) {
    if (clues <= target) break;
    const a = puzzle[i];
    puzzle[i] = 0;
    if (countSolutions(puzzle, 2) !== 1) puzzle[i] = a;else clues--;
  }
  return {
    puzzle: Array.from(puzzle),
    solution: Array.from(solution),
    clues
  };
}

/* Stigen: ett poeng hardere for hvert trinn, uten tak og uten platå.
   Trinn 1 ligger der den gamle stigen stoppet. */
const CLIMB_BASE = 73;
const climbCfg = step => ({
  target: CLIMB_BASE + step,
  clues: Math.max(20, 29 - Math.floor(step / 10)),
  budget: Math.min(1500 + step * 30, 9000)
});
const withRating = g => ({
  ...g,
  clues: g.puzzle.filter(v => v).length,
  ...rateBoard(g.puzzle)
});

/* Én linje med etterprøvbare fakta om brettet du sitter med. */
function boardFacts(b) {
  if (!b) return "";
  const clues = b.clues != null ? b.clues : b.puzzle.filter(v => v).length;
  const part = [`${clues} tall på brettet fra start`];
  if (b.score != null) {
    part.push(b.score === 0 ? "teknikkene løser hele brettet" : `hardhet ${b.score}`);
    if (b.target != null && b.score < b.target) part.push("hardeste som lot seg lage");
  } else if (b.stuck != null) part.push(b.stuck === 0 ? "teknikkene løser resten" : `teknikkene stopper med ${b.stuck} ruter igjen`);
  return part.join(" · ");
}
const TARGET = [52, 46, 40, 34, 30, 24];
function digOne(target) {
  const solution = fullGrid();
  const puzzle = Int8Array.from(solution);
  let clues = 81;
  for (const i of shuffle([...Array(81).keys()])) {
    if (clues <= target) break;
    if (!puzzle[i]) continue;
    const j = 80 - i;
    const a = puzzle[i],
      b = puzzle[j];
    puzzle[i] = 0;
    let removed = 1;
    if (j !== i && puzzle[j]) {
      puzzle[j] = 0;
      removed = 2;
    }
    if (countSolutions(puzzle, 2) !== 1) {
      puzzle[i] = a;
      if (removed === 2) puzzle[j] = b;
    } else clues -= removed;
  }
  return {
    puzzle: Array.from(puzzle),
    solution: Array.from(solution),
    clues
  };
}
function generate(level) {
  const target = TARGET[level - 1];
  const wantSingles = level <= 2;
  const wantHard = level >= 5;
  const t0 = Date.now();
  let fallback = null;
  for (let attempt = 0; attempt < 40; attempt++) {
    const result = digOne(target);
    const easy = solvableBySingles(result.puzzle);
    if (wantSingles && !easy || wantHard && easy) {
      if (!fallback) fallback = result;
      if (Date.now() - t0 > 2500) break;
      continue;
    }
    return result;
  }
  return fallback || digOne(TARGET[2]);
}

/* ─────────────────────────────  NIVÅER  ───────────────────────────── */

const LEVELS = [{
  n: 1,
  name: "Rolig",
  blurb: "Alt ligger åpent",
  rgb: "125,211,252",
  ink: "23,101,107"
}, {
  n: 2,
  name: "Lett",
  blurb: "Ett steg om gangen",
  rgb: "96,165,250",
  ink: "34,71,122"
}, {
  n: 3,
  name: "Middels",
  blurb: "Krever en plan",
  rgb: "167,139,250",
  ink: "91,47,110"
}, {
  n: 4,
  name: "Krevende",
  blurb: "Notater lønner seg",
  rgb: "244,197,66",
  ink: "119,90,12"
}, {
  n: 5,
  name: "Hard",
  blurb: "Ingen enkle trekk igjen",
  rgb: "251,146,60",
  ink: "143,71,16"
}, {
  n: 6,
  name: "Nådeløs",
  blurb: "Bare de tynne trådene",
  rgb: "244,114,182",
  ink: "123,36,56"
}];
const COMBOS = [{
  id: "level",
  name: "Følg nivå",
  follow: true
}, {
  id: "blueyellow",
  name: "Blå & gul",
  entry: {
    rgb: "125,190,255",
    ink: "21,84,180"
  },
  mark: {
    rgb: "250,204,21",
    ink: "133,90,0"
  }
}, {
  id: "violetorange",
  name: "Lilla & oransje",
  entry: {
    rgb: "179,151,255",
    ink: "88,28,180"
  },
  mark: {
    rgb: "251,146,60",
    ink: "154,68,4"
  }
}, {
  id: "tealpink",
  name: "Turkis & rosa",
  entry: {
    rgb: "94,215,224",
    ink: "14,116,144"
  },
  mark: {
    rgb: "244,114,182",
    ink: "157,23,105"
  }
}, {
  id: "mono",
  name: "Uten farge",
  entry: {
    rgb: "170,192,198",
    ink: "72,84,88"
  },
  mark: {
    rgb: "215,228,232",
    ink: "120,134,140"
  }
}];
const HILITES = [{
  id: "strong",
  name: "Sterk"
}, {
  id: "mild",
  name: "Mild"
}, {
  id: "only",
  name: "Kun valgt rute"
}];
const FEEDBACKS = [{
  id: "instant",
  name: "Bekreft med én gang"
}, {
  id: "conflict",
  name: "Bare ved konflikt"
}];
const GRIDS = [{
  id: "standard",
  name: "Standard"
}, {
  id: "full",
  name: "Fullt rutenett"
}, {
  id: "soft",
  name: "Dempet"
}];
const THEMES = [{
  id: "light",
  name: "Lys"
}, {
  id: "dark",
  name: "Mørk"
}, {
  id: "cream",
  name: "Krem"
}, {
  id: "blue",
  name: "Dus blå"
}, {
  id: "peach",
  name: "Fersken"
}];
const fmt = s => `${String(s / 60 | 0).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

/* ── Små diagrammer. Én serie og én farge hver, med tallet skrevet ut,
      så fargen aldri bærer informasjonen alene. ── */

function HBars({
  rows,
  unit
}) {
  const top = Math.max(1, ...rows.map(r => r.v));
  return /*#__PURE__*/React.createElement("div", {
    className: "hbars"
  }, rows.map((r, k) => /*#__PURE__*/React.createElement("div", {
    className: "hrow",
    key: k
  }, /*#__PURE__*/React.createElement("span", {
    className: "hlab"
  }, r.label), /*#__PURE__*/React.createElement("span", {
    className: "htrack"
  }, /*#__PURE__*/React.createElement("span", {
    className: "hfill",
    style: {
      width: `${Math.max(r.v ? 3 : 0, r.v / top * 100)}%`
    }
  })), /*#__PURE__*/React.createElement("span", {
    className: "hval"
  }, r.v, unit || ""))));
}
function Trend({
  points,
  label
}) {
  const top = Math.max(1, ...points.map(p => p.v));
  return /*#__PURE__*/React.createElement("div", {
    className: "trend"
  }, /*#__PURE__*/React.createElement("div", {
    className: "tcols"
  }, points.map((p, k) => /*#__PURE__*/React.createElement("span", {
    className: "tcol",
    key: k,
    title: p.title
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      height: `${Math.max(p.v ? 4 : 1.5, p.v / top * 100)}%`
    }
  })))), /*#__PURE__*/React.createElement("div", {
    className: "tfoot"
  }, /*#__PURE__*/React.createElement("span", null, label), /*#__PURE__*/React.createElement("span", null, "høyeste: ", top)));
}

/* Leter i småbiter, så siden holder seg levende mens den jobber. */
function buildClimbBoard(step, onTick, done) {
  const cfg = climbCfg(step);
  const t0 = Date.now();
  let best = null,
    bestScore = -1;
  const slice = () => {
    const end = Date.now() + 160;
    while (Date.now() < end) {
      const c = digAsym(cfg.clues);
      const r = rateBoard(c.puzzle);
      if (r.score > bestScore) {
        bestScore = r.score;
        best = {
          ...c,
          clues: c.puzzle.filter(v => v).length,
          target: cfg.target,
          ...r
        };
      }
      if (r.score >= cfg.target) return done(best);
    }
    if (Date.now() - t0 >= cfg.budget) return done(best);
    onTick((Date.now() - t0) / cfg.budget, bestScore, cfg.target);
    setTimeout(slice, 0);
  };
  setTimeout(slice, 0);
}

/* ─────────────────────────────  APP  ───────────────────────────── */

function Sudoku() {
  const [level, setLevel] = useState(3);
  const [board, setBoard] = useState(null);
  const [values, setValues] = useState([]);
  const [notes, setNotes] = useState([]);
  const [hinted, setHinted] = useState([]);
  const [sel, setSel] = useState(40);
  const [notesMode, setNotesMode] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [hintCount, setHintCount] = useState(0);
  const [secs, setSecs] = useState(0);
  const [paused, setPaused] = useState(false);
  const [status, setStatus] = useState("loading");
  const [history, setHistory] = useState([]);
  const [pendingLevel, setPendingLevel] = useState(null);
  const [flash, setFlash] = useState(null);
  const [theme, setTheme] = useState("light");
  const [comboId, setComboId] = useState("level");
  const [grid, setGrid] = useState("standard");
  const [hilite, setHilite] = useState("mild");
  const [feedback, setFeedback] = useState("instant");
  const [hintInfo, setHintInfo] = useState(null);
  const [blocked, setBlocked] = useState(null);
  const [focusDigit, setFocusDigit] = useState(0);
  const [climb, setClimb] = useState(false);
  const [step, setStep] = useState(1);
  const [warn, setWarn] = useState(null);
  const [cheer, setCheer] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [gen, setGen] = useState(null);
  const [backupText, setBackupText] = useState(null);
  const boardRef = useRef(null);
  const applyBoard = useCallback(g => {
    setBoard(g);
    setValues(g.puzzle.slice());
    setNotes(new Array(81).fill(0));
    setHinted(new Array(81).fill(false));
    setHistory([]);
    setMistakes(0);
    setHintCount(0);
    setSecs(0);
    setPaused(!document.getElementById("laer").hidden);
    setNotesMode(false);
    setSel(g.puzzle.findIndex(v => v === 0));
    setHintInfo(null);
    setWarn(null);
    setCheer(null);
    setBlocked(null);
    setLog([]);
    setBlockedTries(0);
    setStatus("playing");
  }, []);
  const start = useCallback(lv => {
    setStatus("loading");
    setPendingLevel(null);
    setClimb(false);
    setLevel(lv);
    setTimeout(() => applyBoard(withRating(generate(lv))), 40);
  }, [applyBoard]);
  const startClimb = useCallback(st => {
    setStatus("loading");
    setPendingLevel(null);
    setClimb(true);
    setStep(st);
    setLevel(1 + Math.floor((st - 1) / 25) % 6);
    setGen({
      pct: 0,
      best: 0,
      target: climbCfg(st).target
    });
    buildClimbBoard(st, (pct, best, target) => setGen({
      pct,
      best,
      target
    }), board => {
      setGen(null);
      applyBoard(board);
    });
  }, [applyBoard]);
  const [restored, setRestored] = useState(false);
  const [climbBest, setClimbBest] = useState(0);
  const [solved, setSolved] = useState(0);
  const [log, setLog] = useState([]); /* feil på brettet du spiller nå */
  const [blockedTries, setBlockedTries] = useState(0);
  const [games, setGames] = useState([]); /* ett innslag per løst brett */
  const fileRef = useRef(null);
  useEffect(() => {
    const s0 = store.get(SAVE_KEY) || {};
    const st = s0.settings;
    if (st) {
      if (st.theme) setTheme(st.theme);
      if (st.comboId) setComboId(st.comboId);
      if (st.grid) setGrid(st.grid);
      if (st.hilite) setHilite(st.hilite);
      if (st.feedback) setFeedback(st.feedback);
    }

    /* Fremdriften lever utenfor brettet, så den overlever et løst brett. */
    /* Hardhetsskalaen ble lagt om. Statistikken følger med; trinntallet
       starter på nytt, fordi det gamle tallet ikke betyr det samme. */
    const raw = s0.progress || {};
    const fresh = raw.scale !== 2;
    const pr = fresh ? {
      climb: !!raw.climb,
      step: 1,
      climbBest: 0,
      level: raw.level,
      solved: raw.solved
    } : raw;
    const best = pr.climbBest || 0;
    setClimbBest(best);
    setSolved(pr.solved || (Array.isArray(s0.games) ? s0.games.length : 0));
    setGames(Array.isArray(s0.games) ? s0.games : []);
    const g = s0.game;
    if (g && g.board && Array.isArray(g.values) && g.values.some(v => !v)) {
      setBoard(g.board);
      setValues(g.values);
      setNotes(g.notes || new Array(81).fill(0));
      setHinted(g.hinted || new Array(81).fill(false));
      setMistakes(g.mistakes || 0);
      setHintCount(g.hintCount || 0);
      setSecs(g.secs || 0);
      setLevel(g.level || 3);
      setClimb(!!g.climb);
      setStep(g.step || 1);
      setLog(Array.isArray(g.log) ? g.log : []);
      setBlockedTries(g.blockedTries || 0);
      setSel(g.values.findIndex(v => !v));
      setHistory([]);
      setPaused(!document.getElementById("laer").hidden);
      setStatus("playing");
      setRestored(true);
      return;
    }

    /* Uten brett å gjenoppta: start der stigningen slapp. */
    if (pr.climb) {
      setRestored(true);
      startClimb(Math.max(pr.step || 1, best + 1));
    } else if (pr.level) {
      setRestored(true);
      start(pr.level);
    } else {
      start(3);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Siste tilstand, alltid fersk — det er denne som skrives til lagring. */
  const snapRef = useRef(null);
  snapRef.current = {
    settings: {
      theme,
      comboId,
      grid,
      hilite,
      feedback
    },
    progress: {
      scale: 2,
      climb,
      step,
      climbBest,
      level,
      solved
    },
    games,
    game: status === "playing" && board ? {
      board,
      values,
      notes,
      hinted,
      mistakes,
      hintCount,
      secs,
      level,
      climb,
      step,
      log,
      blockedTries
    } : null
  };
  const flush = useCallback(() => {
    if (snapRef.current && snapRef.current.progress) store.set(SAVE_KEY, snapRef.current);
  }, []);

  /* Lagrer ved hver endring som betyr noe — men ikke for hvert sekund. */
  useEffect(() => {
    if (status === "loading") return;
    flush();
  }, [status, board, values, notes, hinted, mistakes, hintCount, level, climb, step, climbBest, solved, games, theme, comboId, grid, hilite, feedback, flush]);

  /* Og uansett jevnlig, samt i det fanen forlates eller legges bort. */
  useEffect(() => {
    const t = setInterval(flush, 10000);
    const onHide = () => flush();
    const onVis = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("pagehide", onHide);
    window.addEventListener("beforeunload", onHide);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      clearInterval(t);
      window.removeEventListener("pagehide", onHide);
      window.removeEventListener("beforeunload", onHide);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [flush]);
  useEffect(() => {
    if (status !== "playing" || paused) return;
    const t = setInterval(() => setSecs(s => s + 1), 1000);
    return () => clearInterval(t);
  }, [status, paused]);
  useEffect(() => {
    const stans = () => setPaused(true);
    if (document.getElementById("laer").hidden === false) stans();
    const gaa = () => setPaused(false);
    window.addEventListener("sudoku-pause", stans);
    window.addEventListener("sudoku-start", gaa);
    return () => {
      window.removeEventListener("sudoku-pause", stans);
      window.removeEventListener("sudoku-start", gaa);
    };
  }, []);
  const stats = useMemo(() => {
    const n = games.length;
    if (!n) return null;
    const sum = f => games.reduce((a, g) => a + (f(g) || 0), 0);
    const digits = new Array(10).fill(0);
    const conf = new Map();
    const phase = [0, 0, 0];
    let wrongTotal = 0;
    games.forEach(g => {
      (g.log || []).forEach(w => {
        wrongTotal++;
        digits[w.d] = (digits[w.d] || 0) + 1;
        const key = `${w.c}→${w.d}`;
        conf.set(key, (conf.get(key) || 0) + 1);
        const f = w.fill || 0;
        phase[f < 0.5 ? 0 : f < 0.78 ? 1 : 2]++;
      });
    });
    const recent = games.slice(-20);
    const climbGames = games.filter(g => g.climb);
    return {
      n,
      secs: Math.round(sum(g => g.secs) / n),
      mistakes: sum(g => g.mistakes) / n,
      hints: sum(g => g.hints) / n,
      blocked: sum(g => g.blocked),
      best: Math.min(...games.map(g => g.secs)),
      digits: digits.slice(1).map((v, k) => ({
        label: String(k + 1),
        v
      })),
      conf: [...conf.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => ({
        label: k,
        v
      })),
      phase: [{
        label: "Tidlig",
        v: phase[0]
      }, {
        label: "Midtveis",
        v: phase[1]
      }, {
        label: "Mot slutten",
        v: phase[2]
      }],
      wrongTotal,
      recentMist: recent.map(g => ({
        v: g.mistakes,
        title: `${g.climb ? `trinn ${g.n}` : `nivå ${g.n}`} · ${g.mistakes} feil · ${fmt(g.secs)}`
      })),
      recentTime: recent.map(g => ({
        v: g.secs,
        title: `${g.climb ? `trinn ${g.n}` : `nivå ${g.n}`} · ${fmt(g.secs)}`
      })),
      climbN: climbGames.length,
      climbMist: climbGames.length ? climbGames.reduce((a, g) => a + g.mistakes, 0) / climbGames.length : 0
    };
  }, [games]);
  const given = board ? board.puzzle : [];
  const solution = board ? board.solution : [];
  const wrong = useMemo(() => {
    const w = new Set();
    if (feedback !== "instant" || !values.length || !solution.length) return w;
    for (let i = 0; i < 81; i++) if (values[i] && !given[i] && values[i] !== solution[i]) w.add(i);
    return w;
  }, [values, solution, given, feedback]);
  const conflicts = useMemo(() => {
    const bad = new Set();
    if (!values.length) return bad;
    for (const unit of UNITS) {
      const seen = new Map();
      for (const i of unit) {
        const v = values[i];
        if (!v) continue;
        if (seen.has(v)) {
          bad.add(i);
          bad.add(seen.get(v));
        } else seen.set(v, i);
      }
    }
    return bad;
  }, [values]);
  const left = useMemo(() => {
    const c = new Array(10).fill(9);
    values.forEach(v => {
      if (v) c[v]--;
    });
    return c;
  }, [values]);
  useEffect(() => {
    if (status !== "playing" || !values.length) return;
    if (values.every(v => v) && conflicts.size === 0) {
      setStatus("won");
      setSolved(n => n + 1);
      if (climb) setClimbBest(b => Math.max(b, step));
      setGames(gs => [...gs.slice(-299), {
        at: Date.now(),
        climb,
        n: climb ? step : level,
        secs,
        mistakes,
        hints: hintCount,
        blocked: blockedTries,
        clues: board && board.clues,
        stuck: board && board.stuck,
        score: board && board.score,
        log
      }]);
      setCheer(null);
      setWarn(null);
      setBlocked(null);
      setHintInfo(null);
      setFlash(null);
    }
  }, [values, conflicts, status]);
  const snapshot = () => setHistory(h => [...h.slice(-59), {
    values: values.slice(),
    notes: notes.slice(),
    hinted: hinted.slice(),
    mistakes
  }]);
  const place = d => {
    if (status !== "playing" || paused) return;
    setFocusDigit(d);
    if (sel < 0 || given[sel]) return;

    /* Tall som allerede står i raden, kolonnen eller boksen slipper ikke inn */
    const r = sel / 9 | 0,
      c = sel % 9,
      b = BOX[sel];
    let where = null;
    for (let k = 0; k < 9; k++) {
      if (values[r * 9 + k] === d && r * 9 + k !== sel) {
        where = `rad ${r + 1}`;
        break;
      }
      if (values[k * 9 + c] === d && k * 9 + c !== sel) {
        where = `kolonne ${c + 1}`;
        break;
      }
      const q = UNITS[18 + b][k];
      if (values[q] === d && q !== sel) {
        where = `boksen ${BOXNAME[b]}`;
        break;
      }
    }
    if (where) {
      setBlockedTries(n => n + 1);
      setBlocked({
        i: sel,
        key: Date.now()
      });
      setWarn({
        text: `${d} står allerede i ${where}. Den kan ikke stå her.`,
        key: Date.now()
      });
      setTimeout(() => setBlocked(null), 900);
      setTimeout(() => setWarn(null), 2600);
      return;
    }
    snapshot();
    if (notesMode) {
      setNotes(n => {
        const c2 = n.slice();
        c2[sel] = c2[sel] ^ 1 << d;
        return c2;
      });
      setValues(v => {
        const c2 = v.slice();
        c2[sel] = 0;
        return c2;
      });
      return;
    }
    const already = values[sel] === d;
    const ok = !already && d === solution[sel];
    const next = values.slice();
    next[sel] = already ? 0 : d;
    setValues(next);
    /* Notater ryddes bare når tallet faktisk er riktig — et feiltrykk skal ikke
       ta med seg kandidatene dine i raden, kolonnen og boksen. */
    setNotes(n => {
      const c2 = n.slice();
      if (already || ok) c2[sel] = 0;
      if (ok) PEERS[sel].forEach(q => {
        c2[q] &= ~(1 << d);
      });
      return c2;
    });
    if (already) return;
    setHinted(h => {
      const c2 = h.slice();
      c2[sel] = false;
      return c2;
    });
    setFlash({
      i: sel,
      ok
    });
    setTimeout(() => setFlash(null), 460);
    if (!ok) {
      setMistakes(m => m + 1);
      setLog(l => [...l.slice(-199), {
        d,
        c: solution[sel],
        i: sel,
        t: secs,
        fill: values.filter(Boolean).length / 81
      }]);
      return;
    }
    setHintInfo(null);

    /* Var dette et trekk som krevde mer enn ett enkelt argument? */
    const hard = !wasEasyStep(values, sel, d);

    /* Hva ble fullført av dette tallet? */
    const cells = new Set();
    const texts = [];
    const unitDone = unit => unit.every(i => next[i] && next[i] === solution[i]);
    if (unitDone(UNITS[r])) {
      texts.push(`Rad ${r + 1} er komplett`);
      UNITS[r].forEach(i => cells.add(i));
    }
    if (unitDone(UNITS[9 + c])) {
      texts.push(`Kolonne ${c + 1} er komplett`);
      UNITS[9 + c].forEach(i => cells.add(i));
    }
    if (unitDone(UNITS[18 + b])) {
      texts.push(`Boksen ${BOXNAME[b]} er full`);
      UNITS[18 + b].forEach(i => cells.add(i));
    }
    let digitDone = false;
    if (next.filter(v => v === d).length === 9 && next.every((v, i) => v !== d || v === solution[i])) {
      digitDone = true;
      texts.push(`Alle ni ${d}-ere er på plass`);
      next.forEach((v, i) => {
        if (v === d) cells.add(i);
      });
    }
    if (texts.length) {
      setCheer({
        key: Date.now(),
        big: digitDone || texts.length > 1,
        title: texts.length > 1 ? "Dobbelt opp!" : digitDone ? `Alle ${d}-ere ute!` : "Fullført!",
        text: texts.join(" · "),
        cells: [...cells]
      });
      setTimeout(() => setCheer(null), 2600);
    } else if (hard) {
      setCheer({
        key: Date.now(),
        genius: true,
        title: "Rent geni",
        text: `${d} i ${pos(sel)} lot seg ikke låse med ett enkelt argument. Du måtte veie flere ruter mot hverandre — og du traff.`,
        cells: [sel]
      });
      setTimeout(() => setCheer(null), 4200);
    }
  };
  const erase = () => {
    if (status !== "playing" || paused || sel < 0 || given[sel]) return;
    snapshot();
    /* Står det et tall her, fjernes bare tallet — notatene dine blir liggende.
       Er ruta allerede tom, tømmes notatene. */
    if (values[sel]) {
      setValues(v => {
        const c = v.slice();
        c[sel] = 0;
        return c;
      });
    } else {
      setNotes(n => {
        const c = n.slice();
        c[sel] = 0;
        return c;
      });
    }
    setHinted(h => {
      const c = h.slice();
      c[sel] = false;
      return c;
    });
    setHintInfo(null);
  };
  const undo = () => {
    if (!history.length) return;
    const last = history[history.length - 1];
    setHistory(h => h.slice(0, -1));
    setValues(last.values);
    setNotes(last.notes);
    setHinted(last.hinted);
    setMistakes(last.mistakes);
    setHintInfo(null);
  };
  const hint = () => {
    if (status !== "playing" || paused) return;
    const base = hintInfo && hintInfo.cand ? hintInfo.cand : candGrid(values);
    const log = hintInfo && hintInfo.log || {};
    const h = nextStep(values, base, solution, log);
    if (!h) return;
    setHintInfo(h);
    if (h.index !== undefined) setSel(h.index);
  };
  const saveToFile = () => {
    const blob = new Blob([JSON.stringify(snapRef.current, null, 2)], {
      type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sudoku-fremdrift-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const loadFromText = () => {
    try {
      const d = JSON.parse(backupText || "");
      if (!d || !d.progress) throw new Error("mangler fremdrift");
      store.set(SAVE_KEY, d);
      window.location.reload();
    } catch (err) {
      setWarn({
        text: "Teksten er ikke en gyldig sikkerhetskopi.",
        key: Date.now()
      });
      setTimeout(() => setWarn(null), 3000);
    }
  };
  const loadFromFile = e => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const d = JSON.parse(String(r.result));
        if (!d || !d.progress) throw new Error("mangler fremdrift");
        store.set(SAVE_KEY, d);
        window.location.reload();
      } catch (err) {
        setWarn({
          text: "Fant ingen fremdrift i den filen.",
          key: Date.now()
        });
        setTimeout(() => setWarn(null), 3000);
      }
    };
    r.readAsText(f);
  };
  const explain = () => {
    if (status !== "playing" || paused || sel < 0) return;
    setHintInfo(explainCell(values, notes, sel));
  };
  const applyHint = () => {
    if (!hintInfo || !hintInfo.value) return;
    const i = hintInfo.index,
      v = hintInfo.value;
    snapshot();
    setValues(x => {
      const c = x.slice();
      c[i] = v;
      return c;
    });
    setNotes(n => {
      const c = n.slice();
      c[i] = 0;
      PEERS[i].forEach(q => {
        c[q] &= ~(1 << v);
      });
      return c;
    });
    setHinted(x => {
      const c = x.slice();
      c[i] = true;
      return c;
    });
    setHintCount(x => x + 1);
    setSel(i);
    setFlash({
      i,
      ok: true
    });
    setTimeout(() => setFlash(null), 460);
    setHintInfo(null);
  };
  const chooseLevel = lv => {
    const touched = values.some((v, i) => v && !given[i]);
    if (status === "playing" && touched) setPendingLevel(lv);else start(lv);
  };
  useEffect(() => {
    const onKey = e => {
      if (status !== "playing") return;
      if (e.key >= "1" && e.key <= "9") {
        place(+e.key);
        return;
      }
      if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") {
        erase();
        return;
      }
      if (e.key === "n" || e.key === "N") {
        setNotesMode(m => !m);
        return;
      }
      if (e.key === "f" || e.key === "F") {
        explain();
        return;
      }
      const move = {
        ArrowUp: -9,
        ArrowDown: 9,
        ArrowLeft: -1,
        ArrowRight: 1
      }[e.key];
      if (move !== undefined) {
        e.preventDefault();
        setSel(s => {
          const r = s / 9 | 0,
            c = s % 9;
          if (Math.abs(move) === 1) {
            const nc = c + move;
            return nc < 0 || nc > 8 ? s : r * 9 + nc;
          }
          const nr = r + move / 9;
          return nr < 0 || nr > 8 ? s : nr * 9 + c;
        });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  const lv = LEVELS[level - 1];
  const shown = climb ? {
    name: `Trinn ${step}`,
    blurb: `mål: hardhet ${climbCfg(step).target}`
  } : {
    name: lv.name,
    blurb: lv.blurb
  };
  const facts = boardFacts(board);
  const combo = COMBOS.find(c => c.id === comboId) || COMBOS[0];
  const entry = combo.follow ? {
    rgb: lv.rgb,
    ink: lv.ink
  } : combo.entry;
  const mark = combo.follow ? {
    rgb: lv.rgb,
    ink: lv.ink
  } : combo.mark;
  const selV = sel >= 0 && values[sel] ? values[sel] : focusDigit;
  const hintMarks = useMemo(() => {
    const unit = new Set(),
      supp = new Set(),
      cuts = new Map();
    if (hintInfo) {
      (hintInfo.unit || []).forEach(i => unit.add(i));
      (hintInfo.support || []).forEach(i => supp.add(i));
      (hintInfo.cuts || []).forEach(({
        i,
        v
      }) => cuts.set(i, v));
    }
    return {
      unit,
      supp,
      cuts
    };
  }, [hintInfo]);
  const cheerDelay = useMemo(() => {
    const m = new Map();
    if (cheer) cheer.cells.forEach((i, k) => m.set(i, k * 45));
    return m;
  }, [cheer]);
  const cellClass = i => {
    const cls = ["cell"];
    if (given[i]) cls.push("given");else if (values[i]) cls.push("mine");
    if (hinted[i]) cls.push("hint");
    if (i === sel) cls.push("sel");else if (sel >= 0 && ((i / 9 | 0) === (sel / 9 | 0) || i % 9 === sel % 9 || BOX[i] === BOX[sel])) cls.push("peer");
    if (selV && values[i] === selV && i !== sel) cls.push("same");
    if (conflicts.has(i) || wrong.has(i)) cls.push("bad");
    if (hintInfo && hintInfo.index === i) cls.push("hintcell");
    if (hintMarks.unit.has(i)) cls.push("hintunit");
    if (hintMarks.supp.has(i)) cls.push("hintsupp");
    if (hintMarks.cuts.has(i)) cls.push("hintcut");
    if (flash && flash.i === i) cls.push(flash.ok ? "pop" : "pop shake");
    if (blocked && blocked.i === i) cls.push("blocked");
    if (cheerDelay.has(i)) cls.push("cheer");
    return cls.join(" ");
  };
  return /*#__PURE__*/React.createElement("div", {
    className: `wrap t-${theme} g-${grid} h-${hilite}`,
    style: {
      "--acc": `rgb(${entry.rgb})`,
      "--accRGB": entry.rgb,
      "--accInk": `rgb(${entry.ink})`,
      "--accInkRGB": entry.ink,
      "--mk": `rgb(${mark.rgb})`,
      "--mkRGB": mark.rgb,
      "--mkInk": `rgb(${mark.ink})`,
      "--mkInkRGB": mark.ink
    }
  }, /*#__PURE__*/React.createElement("header", {
    className: "top"
  }, /*#__PURE__*/React.createElement("div", {
    className: "brand"
  }, /*#__PURE__*/React.createElement("span", {
    className: "pips"
  }, LEVELS.map(l => /*#__PURE__*/React.createElement("i", {
    key: l.n,
    className: l.n <= level ? "pip on" : "pip",
    style: l.n <= level ? {
      background: theme === "dark" ? `rgb(${l.rgb})` : `rgb(${l.ink})`
    } : undefined
  })))), /*#__PURE__*/React.createElement("div", {
    className: "clock"
  }, /*#__PURE__*/React.createElement("span", {
    className: "time"
  }, fmt(secs)), /*#__PURE__*/React.createElement("button", {
    className: `ghost ${statsOpen ? "active" : ""}`,
    onClick: () => {
      setStatsOpen(o => !o);
      setSettingsOpen(false);
    }
  }, "Statistikk ", statsOpen ? "▴" : "▾"), /*#__PURE__*/React.createElement("button", {
    className: `ghost ${settingsOpen ? "active" : ""}`,
    onClick: () => {
      setSettingsOpen(o => !o);
      setStatsOpen(false);
    }
  }, "Utseende ", settingsOpen ? "▴" : "▾"), /*#__PURE__*/React.createElement("button", {
    className: "ghost",
    onClick: () => setPaused(p => !p),
    disabled: status !== "playing"
  }, paused ? "Fortsett" : "Pause"))), /*#__PURE__*/React.createElement("main", {
    className: "stage"
  }, statsOpen && /*#__PURE__*/React.createElement("section", {
    className: "settings stats-panel"
  }, !stats ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("p", {
    className: "label"
  }, "Statistikk"), /*#__PURE__*/React.createElement("p", {
    className: "snote"
  }, "Ingen løste brett ennå. Fra og med det første brettet du fullfører, samles tid, feil og hint her — og hvilke tall du bommer på.")) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "tiles"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "label"
  }, "Brett løst"), /*#__PURE__*/React.createElement("b", null, stats.n)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "label"
  }, "Snitt tid"), /*#__PURE__*/React.createElement("b", null, fmt(stats.secs))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "label"
  }, "Snitt feil"), /*#__PURE__*/React.createElement("b", null, stats.mistakes.toFixed(1))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "label"
  }, "Snitt hint"), /*#__PURE__*/React.createElement("b", null, stats.hints.toFixed(1)))), /*#__PURE__*/React.createElement("div", {
    className: "srow"
  }, /*#__PURE__*/React.createElement("p", {
    className: "label"
  }, "Feil per brett"), /*#__PURE__*/React.createElement(Trend, {
    points: stats.recentMist,
    label: `siste ${stats.recentMist.length} brett`
  }), /*#__PURE__*/React.createElement("p", {
    className: "snote"
  }, "Hold fingeren på en søyle for å se hvilket brett det var.")), /*#__PURE__*/React.createElement("div", {
    className: "srow"
  }, /*#__PURE__*/React.createElement("p", {
    className: "label"
  }, "Tid per brett"), /*#__PURE__*/React.createElement(Trend, {
    points: stats.recentTime,
    label: `siste ${stats.recentTime.length} brett`
  })), stats.wrongTotal > 0 && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "srow"
  }, /*#__PURE__*/React.createElement("p", {
    className: "label"
  }, "Tall du setter feil"), /*#__PURE__*/React.createElement(HBars, {
    rows: stats.digits
  })), /*#__PURE__*/React.createElement("div", {
    className: "srow"
  }, /*#__PURE__*/React.createElement("p", {
    className: "label"
  }, "Når i brettet feilene kommer"), /*#__PURE__*/React.createElement(HBars, {
    rows: stats.phase
  })), /*#__PURE__*/React.createElement("div", {
    className: "srow"
  }, /*#__PURE__*/React.createElement("p", {
    className: "label"
  }, "Oftest forvekslet — riktig tall → det du skrev"), /*#__PURE__*/React.createElement(HBars, {
    rows: stats.conf
  }))), /*#__PURE__*/React.createElement("div", {
    className: "srow"
  }, /*#__PURE__*/React.createElement("p", {
    className: "label"
  }, "Ellers"), /*#__PURE__*/React.createElement("p", {
    className: "snote"
  }, "Raskeste brett: ", fmt(stats.best), ". Blokkerte forsøk: ", stats.blocked, " — tall som allerede sto i raden, kolonnen eller boksen.", stats.climbN > 0 && ` I stigningen: ${stats.climbN} brett, ${stats.climbMist.toFixed(1)} feil i snitt.`))), /*#__PURE__*/React.createElement("div", {
    className: "srow"
  }, /*#__PURE__*/React.createElement("p", {
    className: "label"
  }, "Sikkerhetskopi"), /*#__PURE__*/React.createElement("div", {
    className: "chips"
  }, /*#__PURE__*/React.createElement("button", {
    className: "chip",
    onClick: saveToFile
  }, "Lagre til fil"), /*#__PURE__*/React.createElement("button", {
    className: "chip",
    onClick: () => fileRef.current && fileRef.current.click()
  }, "Hent fra fil"), /*#__PURE__*/React.createElement("button", {
    className: `chip ${backupText !== null ? "on" : ""}`,
    onClick: () => setBackupText(backupText === null ? JSON.stringify(snapRef.current) : null)
  }, "Som tekst"), stats && /*#__PURE__*/React.createElement("button", {
    className: "chip",
    onClick: () => {
      if (window.confirm("Slette all statistikk? Fremdriften i stigningen beholdes.")) setGames([]);
    }
  }, "Tøm statistikk")), /*#__PURE__*/React.createElement("input", {
    ref: fileRef,
    type: "file",
    accept: "application/json,.json",
    onChange: loadFromFile,
    style: {
      display: "none"
    }
  }), backupText !== null && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("textarea", {
    className: "backup",
    value: backupText,
    spellCheck: "false",
    onChange: e => setBackupText(e.target.value)
  }), /*#__PURE__*/React.createElement("div", {
    className: "chips"
  }, /*#__PURE__*/React.createElement("button", {
    className: "chip",
    onClick: loadFromText
  }, "Hent fra teksten")), /*#__PURE__*/React.createElement("p", {
    className: "snote"
  }, "Kopier teksten og legg den et trygt sted. Lim den inn her igjen og trykk «Hent fra teksten» for å gjenopprette alt.")), /*#__PURE__*/React.createElement("p", {
    className: "snote"
  }, "Fremdrift lagres i denne nettleseren. Sikkerhetskopien tar med statistikk, stigning og innstillinger — bruk den for å flytte alt til en annen nettleser eller enhet. Filnedlasting virker ikke i alle visninger; «Som tekst» virker overalt."))), settingsOpen && /*#__PURE__*/React.createElement("section", {
    className: "settings"
  }, /*#__PURE__*/React.createElement("div", {
    className: "srow"
  }, /*#__PURE__*/React.createElement("p", {
    className: "label"
  }, "Brettfarge"), /*#__PURE__*/React.createElement("div", {
    className: "chips"
  }, THEMES.map(t => /*#__PURE__*/React.createElement("button", {
    key: t.id,
    className: `chip ${t.id === theme ? "on" : ""}`,
    onClick: () => setTheme(t.id)
  }, /*#__PURE__*/React.createElement("span", {
    className: `sw sw-${t.id}`,
    "aria-hidden": "true"
  }), t.name)))), /*#__PURE__*/React.createElement("div", {
    className: "srow"
  }, /*#__PURE__*/React.createElement("p", {
    className: "label"
  }, "Fargekombinasjon"), /*#__PURE__*/React.createElement("div", {
    className: "chips"
  }, COMBOS.map(c => /*#__PURE__*/React.createElement("button", {
    key: c.id,
    className: `chip ${c.id === comboId ? "on" : ""}`,
    onClick: () => setComboId(c.id)
  }, /*#__PURE__*/React.createElement("span", {
    className: "duo"
  }, /*#__PURE__*/React.createElement("i", {
    style: {
      background: theme === "dark" ? c.follow ? `rgb(${lv.rgb})` : `rgb(${c.entry.rgb})` : c.follow ? `rgb(${lv.ink})` : `rgb(${c.entry.ink})`
    }
  }), /*#__PURE__*/React.createElement("i", {
    style: {
      background: theme === "dark" ? c.follow ? `rgb(${lv.rgb})` : `rgb(${c.mark.rgb})` : c.follow ? `rgb(${lv.ink})` : `rgb(${c.mark.ink})`
    }
  })), c.name)))), /*#__PURE__*/React.createElement("div", {
    className: "srow"
  }, /*#__PURE__*/React.createElement("p", {
    className: "label"
  }, "Tilbakemelding på tall"), /*#__PURE__*/React.createElement("div", {
    className: "chips"
  }, FEEDBACKS.map(f => /*#__PURE__*/React.createElement("button", {
    key: f.id,
    className: `chip ${f.id === feedback ? "on" : ""}`,
    onClick: () => setFeedback(f.id)
  }, f.name)))), /*#__PURE__*/React.createElement("div", {
    className: "srow"
  }, /*#__PURE__*/React.createElement("p", {
    className: "label"
  }, "Markering av rad, kolonne og boks"), /*#__PURE__*/React.createElement("div", {
    className: "chips"
  }, HILITES.map(h => /*#__PURE__*/React.createElement("button", {
    key: h.id,
    className: `chip ${h.id === hilite ? "on" : ""}`,
    onClick: () => setHilite(h.id)
  }, h.name)))), /*#__PURE__*/React.createElement("div", {
    className: "srow"
  }, /*#__PURE__*/React.createElement("p", {
    className: "label"
  }, "Rutenett"), /*#__PURE__*/React.createElement("div", {
    className: "chips"
  }, GRIDS.map(g => /*#__PURE__*/React.createElement("button", {
    key: g.id,
    className: `chip ${g.id === grid ? "on" : ""}`,
    onClick: () => setGrid(g.id)
  }, /*#__PURE__*/React.createElement("span", {
    className: `gprev gp-${g.id}`,
    "aria-hidden": "true"
  }), g.name)))), /*#__PURE__*/React.createElement("p", {
    className: "snote"
  }, "Alt kan endres midt i spillet — brettet du holder på med beholdes.")), /*#__PURE__*/React.createElement("section", {
    className: "levelbar"
  }, /*#__PURE__*/React.createElement("div", {
    className: "levelhead"
  }, /*#__PURE__*/React.createElement("p", {
    className: "label"
  }, "Vanskelighetsgrad"), /*#__PURE__*/React.createElement("div", {
    className: "levelmeta"
  }, /*#__PURE__*/React.createElement("p", {
    className: "levelline"
  }, /*#__PURE__*/React.createElement("b", null, shown.name), " — ", shown.blurb), facts && /*#__PURE__*/React.createElement("p", {
    className: "levelfacts"
  }, facts))), /*#__PURE__*/React.createElement("div", {
    className: "ladder"
  }, LEVELS.map((l, idx) => /*#__PURE__*/React.createElement("button", {
    key: l.n,
    className: `step ${!climb && l.n === level ? "active" : ""} ${climb ? "muted" : ""}`,
    style: {
      "--c": `rgb(${l.rgb})`,
      "--cRGB": l.rgb,
      "--cInk": `rgb(${l.ink})`
    },
    onClick: () => chooseLevel(l.n),
    "aria-label": `Nivå ${l.n}, ${l.name}`
  }, /*#__PURE__*/React.createElement("span", {
    className: "bar",
    style: {
      height: `${12 + idx * 6}px`
    }
  }), /*#__PURE__*/React.createElement("span", {
    className: "stepnum"
  }, l.n)))), restored && status === "playing" && /*#__PURE__*/React.createElement("p", {
    className: "resumed"
  }, "Fortsetter der du slapp sist."), !store.ok && /*#__PURE__*/React.createElement("p", {
    className: "resumed"
  }, "Denne nettleseren lagrer ikke fremdrift på denne adressen."), /*#__PURE__*/React.createElement("div", {
    className: "climbrow"
  }, climb ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
    className: "climbnote"
  }, "Stigning aktiv — hvert trinn er ett hardhetspoeng verre enn forrige.", climbBest > 0 && ` Beste trinn: ${climbBest}.`), /*#__PURE__*/React.createElement("button", {
    className: "ghost sm",
    onClick: () => start(3)
  }, "Avslutt")) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
    className: "climbnote"
  }, climbBest > 0 ? `Stigningen venter på trinn ${climbBest + 1}.` : "Vil du la brettene bli gradvis verre?"), /*#__PURE__*/React.createElement("button", {
    className: "ghost sm",
    onClick: () => startClimb(climbBest + 1)
  }, climbBest > 0 ? "Fortsett stigningen" : "Start stigning"))), pendingLevel && /*#__PURE__*/React.createElement("div", {
    className: "confirm"
  }, /*#__PURE__*/React.createElement("p", null, "Starte et nytt brett på nivå ", pendingLevel, "? Brettet du holder på med forsvinner."), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("button", {
    className: "solid sm",
    onClick: () => start(pendingLevel)
  }, "Start nytt"), /*#__PURE__*/React.createElement("button", {
    className: "ghost sm",
    onClick: () => setPendingLevel(null)
  }, "Avbryt")))), /*#__PURE__*/React.createElement("section", {
    className: "boardwrap"
  }, /*#__PURE__*/React.createElement("div", {
    ref: boardRef,
    className: `board ${status === "won" ? "won" : ""} ${paused ? "veiled" : ""}`
  }, Array.from({
    length: 9
  }, (_, b) => /*#__PURE__*/React.createElement("div", {
    className: `box ${b % 2 === 0 ? "tint" : ""}`,
    key: b
  }, Array.from({
    length: 9
  }, (_, k) => {
    const r = (b / 3 | 0) * 3 + (k / 3 | 0);
    const c = b % 3 * 3 + k % 3;
    const i = r * 9 + c;
    const v = values[i];
    return /*#__PURE__*/React.createElement("button", {
      key: i,
      className: cellClass(i),
      style: {
        animationDelay: cheerDelay.has(i) ? `${cheerDelay.get(i)}ms` : `${(r + c) * 38}ms`
      },
      onClick: () => {
        setSel(i);
        if (values[i]) setFocusDigit(values[i]);
      },
      "aria-label": `Rad ${r + 1}, kolonne ${c + 1}${v ? `, tall ${v}` : ", tom"}`
    }, hintMarks.cuts.has(i) && /*#__PURE__*/React.createElement("span", {
      className: "cutbadge"
    }, hintMarks.cuts.get(i)), v ? /*#__PURE__*/React.createElement("span", {
      className: "num"
    }, v) : notes[i] ? /*#__PURE__*/React.createElement("span", {
      className: "notes"
    }, Array.from({
      length: 9
    }, (_, d) => /*#__PURE__*/React.createElement("i", {
      key: d,
      className: notes[i] & 1 << d + 1 && selV === d + 1 ? "nhi" : ""
    }, notes[i] & 1 << d + 1 ? d + 1 : ""))) : null);
  })))), cheer && /*#__PURE__*/React.createElement("div", {
    className: `cheerbar ${cheer.genius ? "genius" : ""} ${cheer.big ? "big" : ""}`,
    key: cheer.key
  }, /*#__PURE__*/React.createElement("p", {
    className: "ctitle"
  }, cheer.genius ? "✦ " : "", cheer.title, cheer.genius ? " ✦" : ""), /*#__PURE__*/React.createElement("p", {
    className: "ctext"
  }, cheer.text)), status === "loading" && /*#__PURE__*/React.createElement("div", {
    className: "overlay"
  }, /*#__PURE__*/React.createElement("div", {
    className: "loader"
  }, /*#__PURE__*/React.createElement("i", null), /*#__PURE__*/React.createElement("i", null), /*#__PURE__*/React.createElement("i", null)), /*#__PURE__*/React.createElement("p", {
    className: "oh"
  }, "Setter opp brettet"), gen ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("p", {
    className: "os"
  }, "Leter etter et brett på hardhet ", gen.target, "."), /*#__PURE__*/React.createElement("div", {
    className: "genbar"
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: `${Math.min(100, gen.pct * 100)}%`
    }
  })), /*#__PURE__*/React.createElement("p", {
    className: "os"
  }, "Beste så langt: ", gen.best)) : /*#__PURE__*/React.createElement("p", {
    className: "os"
  }, "Hvert brett har nøyaktig én løsning.")), paused && status === "playing" && /*#__PURE__*/React.createElement("div", {
    className: "overlay"
  }, /*#__PURE__*/React.createElement("p", {
    className: "oh"
  }, "Pauset"), /*#__PURE__*/React.createElement("p", {
    className: "os"
  }, "Klokka står. Brettet venter."), /*#__PURE__*/React.createElement("button", {
    className: "solid",
    onClick: () => setPaused(false)
  }, "Fortsett")), status === "won" && /*#__PURE__*/React.createElement("div", {
    className: "overlay win"
  }, /*#__PURE__*/React.createElement("div", {
    className: "spark",
    "aria-hidden": "true"
  }, Array.from({
    length: 20
  }, (_, k) => /*#__PURE__*/React.createElement("i", {
    key: k,
    style: {
      left: `${(k * 4.9 + 3) % 98}%`,
      background: `rgb(${LEVELS[k % 6].rgb})`,
      animationDelay: `${k % 7 * 190}ms`,
      animationDuration: `${2 + k % 4 * 0.45}s`
    }
  }))), /*#__PURE__*/React.createElement("p", {
    className: "oe"
  }, climb ? `Stigning · trinn ${step}` : `${lv.name} · nivå ${level}`), /*#__PURE__*/React.createElement("p", {
    className: "oh big"
  }, "Løst"), /*#__PURE__*/React.createElement("p", {
    className: "os"
  }, fmt(secs), " · ", mistakes, " feil · ", hintCount, " hint"), /*#__PURE__*/React.createElement("div", {
    className: "winbtns"
  }, climb ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
    className: "solid",
    onClick: () => startClimb(step + 1)
  }, "Videre til trinn ", step + 1), /*#__PURE__*/React.createElement("button", {
    className: "ghost",
    onClick: () => startClimb(step)
  }, "Nytt brett på trinn ", step)) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
    className: "solid",
    onClick: () => start(level)
  }, "Nytt brett"), level < 6 && /*#__PURE__*/React.createElement("button", {
    className: "ghost",
    onClick: () => start(level + 1)
  }, "Prøv nivå ", level + 1), /*#__PURE__*/React.createElement("button", {
    className: "ghost",
    onClick: () => startClimb(1)
  }, "Start stigning"))))), /*#__PURE__*/React.createElement("section", {
    className: "below"
  }, warn && /*#__PURE__*/React.createElement("div", {
    className: "warnbar",
    key: warn.key
  }, /*#__PURE__*/React.createElement("span", {
    className: "wmark",
    "aria-hidden": "true"
  }), warn.text), hintInfo && /*#__PURE__*/React.createElement("div", {
    className: "hintbar"
  }, /*#__PURE__*/React.createElement("div", {
    className: "hinthead"
  }, /*#__PURE__*/React.createElement("span", {
    className: "hkind"
  }, hintInfo.kind), /*#__PURE__*/React.createElement("button", {
    className: "hclose",
    onClick: () => setHintInfo(null),
    "aria-label": "Lukk hint"
  }, "✕")), /*#__PURE__*/React.createElement("p", {
    className: "htext"
  }, hintInfo.text), hintInfo.bullets && hintInfo.bullets.length > 0 && /*#__PURE__*/React.createElement("ul", {
    className: "hlist"
  }, hintInfo.bullets.map((b, k) => /*#__PURE__*/React.createElement("li", {
    key: k
  }, b))), hintInfo.after && /*#__PURE__*/React.createElement("p", {
    className: "htext"
  }, hintInfo.after), /*#__PURE__*/React.createElement("p", {
    className: "hlegend"
  }, "R = rad · K = kolonne · heltrukket ramme = beviset · stiplet ramme = utelukket"), hintInfo.value > 0 ? /*#__PURE__*/React.createElement("button", {
    className: "solid sm",
    onClick: applyHint
  }, "Fyll inn ", hintInfo.value) : hintInfo.cuts ? /*#__PURE__*/React.createElement("button", {
    className: "ghost sm",
    onClick: hint
  }, "Vis neste steg") : null), /*#__PURE__*/React.createElement("div", {
    className: "pad"
  }, Array.from({
    length: 9
  }, (_, d) => d + 1).map(d => /*#__PURE__*/React.createElement("button", {
    key: d,
    className: `key ${left[d] <= 0 ? "done" : ""} ${selV === d ? "lit" : ""}`,
    onClick: () => place(d),
    disabled: status !== "playing" || paused
  }, /*#__PURE__*/React.createElement("span", {
    className: "kn"
  }, d), /*#__PURE__*/React.createElement("span", {
    className: "kc"
  }, left[d] > 0 ? left[d] : "✓")))), /*#__PURE__*/React.createElement("div", {
    className: "tools"
  }, /*#__PURE__*/React.createElement("button", {
    className: "tool",
    onClick: undo,
    disabled: !history.length || status !== "playing"
  }, /*#__PURE__*/React.createElement("span", {
    className: "ti"
  }, "↺"), "Angre"), /*#__PURE__*/React.createElement("button", {
    className: `tool ${notesMode ? "on" : ""}`,
    onClick: () => setNotesMode(m => !m),
    disabled: status !== "playing"
  }, /*#__PURE__*/React.createElement("span", {
    className: "ti"
  }, "✎"), "Notater"), /*#__PURE__*/React.createElement("button", {
    className: "tool",
    onClick: erase,
    disabled: status !== "playing"
  }, /*#__PURE__*/React.createElement("span", {
    className: "ti"
  }, "⌫"), "Slett"), /*#__PURE__*/React.createElement("button", {
    className: "tool",
    onClick: hint,
    disabled: status !== "playing" || paused
  }, /*#__PURE__*/React.createElement("span", {
    className: "ti"
  }, "◇"), "Hint"), /*#__PURE__*/React.createElement("button", {
    className: "tool",
    onClick: explain,
    disabled: status !== "playing" || paused || sel < 0
  }, /*#__PURE__*/React.createElement("span", {
    className: "ti"
  }, "?"), "Forklar ruta")), /*#__PURE__*/React.createElement("div", {
    className: "stats"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "label"
  }, "Feil"), /*#__PURE__*/React.createElement("b", {
    className: mistakes ? "warn" : ""
  }, mistakes)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "label"
  }, "Hint"), /*#__PURE__*/React.createElement("b", null, hintCount)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "label"
  }, "Igjen"), /*#__PURE__*/React.createElement("b", null, values.filter(v => !v).length))), /*#__PURE__*/React.createElement("p", {
    className: "keys"
  }, "1–9 fyller inn · N bytter notater · F forklarer valgt rute · piltaster flytter", /*#__PURE__*/React.createElement("br", null), "Tall som allerede finnes i raden, kolonnen eller boksen blokkeres", /*#__PURE__*/React.createElement("br", null), "Tall med ", /*#__PURE__*/React.createElement("span", {
    className: "dblu"
  }, "dobbel strek"), " og skravert rute er feil"))));
}


ReactDOM.createRoot(document.getElementById("root")).render(React.createElement(Sudoku));
