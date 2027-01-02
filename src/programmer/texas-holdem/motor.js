// Kortregningen i Texas Hold'em. Et kort er et tall fra 0 til 51: verdien er kort >> 2 (0 = toer, 12 = ess),
// og fargen er kort & 3 (0 kløver, 1 ruter, 2 hjerter, 3 spar).
const Motor = (() => {
  const antall = new Uint8Array(13), farger = new Uint8Array(4), maske = new Uint16Array(4);
  const straight = (m) => {
    m = (m << 1) | (m >> 12); // Esset teller også som ener
    for (let h = 13; h >= 4; h--) if (((m >> (h - 4)) & 31) === 31) return h; // 13 = ess på topp
    return 0;
  };
  const topp = (m, n) => { // De n høyeste verdiene i masken, pakket i ett tall
    let v = 0;
    for (let r = 12; r >= 0 && n; r--) if ((m >> r) & 1) { v = v * 16 + r + 1; n--; }
    while (n-- > 0) v *= 16;
    return v;
  };
  // Verdien av den beste hånden blant fem til sju kort. Høyere tall slår lavere. Typen er verdi >> 20.
  // 0 høyt kort, 1 ett par, 2 to par, 3 tre like, 4 straight, 5 flush, 6 fullt hus, 7 fire like, 8 straight flush
  function verdi(kort) {
    antall.fill(0); farger.fill(0); maske.fill(0);
    let alle = 0;
    for (const k of kort) { const r = k >> 2, f = k & 3; antall[r]++; farger[f]++; maske[f] |= 1 << r; alle |= 1 << r; }
    let flush = -1;
    for (let f = 0; f < 4; f++) if (farger[f] >= 5) flush = f;
    if (flush >= 0) { const s = straight(maske[flush]); if (s) return (8 << 20) + s; }
    let fire = -1, tre = -1, par = -1, par2 = -1;
    for (let r = 12; r >= 0; r--) {
      const n = antall[r];
      if (n === 4) fire = r;
      else if (n === 3 && tre < 0) tre = r;
      else if (n >= 2) { if (par < 0) par = r; else if (par2 < 0) par2 = r; }
    }
    if (fire >= 0) return (7 << 20) + (fire + 1) * 16 + topp(alle & ~(1 << fire), 1);
    if (tre >= 0 && par >= 0) return (6 << 20) + (tre + 1) * 16 + par + 1;
    if (flush >= 0) return (5 << 20) + topp(maske[flush], 5);
    const s = straight(alle);
    if (s) return (4 << 20) + s;
    if (tre >= 0) return (3 << 20) + (tre + 1) * 256 + topp(alle & ~(1 << tre), 2);
    if (par2 >= 0) return (2 << 20) + (par + 1) * 256 + (par2 + 1) * 16 + topp(alle & ~(1 << par) & ~(1 << par2), 1);
    if (par >= 0) return (1 << 20) + (par + 1) * 4096 + topp(alle & ~(1 << par), 3);
    return topp(alle, 5);
  }
  const type = (kort) => verdi(kort) >> 20;
  // Hvilke fem kort er den beste hånden?
  function besteFem(kort) {
    let best = -1, svar = kort;
    const n = kort.length;
    for (let m = 0; m < 1 << n; m++) {
      const fem = kort.filter((_, i) => (m >> i) & 1);
      if (fem.length !== 5) continue;
      const v = verdi(fem);
      if (v > best) { best = v; svar = fem; }
    }
    return svar;
  }
  const resten = (kjent) => Array.from({ length: 52 }, (_, i) => i).filter((k) => !kjent.includes(k));
  // Trekker n tilfeldige kort og legger dem først i lista
  function trekk(liste, n) {
    for (let i = 0; i < n; i++) { const j = i + Math.floor(Math.random() * (liste.length - i)); [liste[i], liste[j]] = [liste[j], liste[i]]; }
    return liste;
  }
  // Sjansen for å vinne mot to helt tilfeldige kort. Uavgjort teller halvt.
  // Med fire kort på bordet telles alle mulighetene. Ellers spilles hånden mange ganger.
  function sjanse(meg, bord, ganger = 20000) {
    const igjen = resten([...meg, ...bord]);
    let vinn = 0, likt = 0, alle = 0;
    const jeg = [...meg, ...bord], storm = [0, 0, ...bord];
    const spill = (a, b, mitt) => { storm[0] = a; storm[1] = b; const v = verdi(storm); alle++; if (mitt > v) vinn++; else if (mitt === v) likt++; };
    if (bord.length === 4) {
      for (const siste of igjen) {
        jeg[6] = storm[6] = siste;
        const mitt = verdi(jeg);
        for (let i = 0; i < igjen.length; i++) if (igjen[i] !== siste) for (let j = i + 1; j < igjen.length; j++) if (igjen[j] !== siste) spill(igjen[i], igjen[j], mitt);
      }
    } else {
      const mangler = 5 - bord.length;
      for (let g = 0; g < ganger; g++) {
        trekk(igjen, mangler + 2);
        for (let i = 0; i < mangler; i++) jeg[2 + bord.length + i] = storm[2 + bord.length + i] = igjen[i + 2];
        spill(igjen[0], igjen[1], verdi(jeg));
      }
    }
    return { p: (vinn + likt / 2) / alle, vinn, likt, alle };
  }
  // Uts: kortene som løfter hånden din til en bedre type enn bordet gir alle
  function uts(meg, bord) {
    const naa = type([...meg, ...bord]);
    return resten([...meg, ...bord]).filter((k) => { const t = type([...meg, ...bord, k]); return t > naa && t > type([...bord, k]); });
  }
  return { verdi, type, besteFem, resten, trekk, sjanse, uts };
})();
