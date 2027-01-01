// Støyfilteret. Kjører i bakgrunnen (Worker), så siden ikke stopper opp.
// Det lærer hvordan støyen i rommet høres ut, og demper de samme frekvensene i opptaket.
const N = 2048, HOPP = 512, HALV = N / 2;
const vindu = Float32Array.from({ length: N }, (_, i) => Math.sqrt(0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N)));
const cosT = Float32Array.from({ length: HALV }, (_, i) => Math.cos((2 * Math.PI * i) / N));
const sinT = Float32Array.from({ length: HALV }, (_, i) => Math.sin((2 * Math.PI * i) / N));
const snu = new Uint16Array(N);
for (let i = 1; i < N; i++) snu[i] = (snu[i >> 1] >> 1) | (i & 1 ? HALV : 0);

function fft(re, im) {
  for (let i = 1; i < N; i++) {
    const j = snu[i];
    if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
  }
  for (let s = 1, steg = HALV; s < N; s <<= 1, steg >>= 1)
    for (let k = 0; k < s; k++) {
      const c = cosT[k * steg], d = -sinT[k * steg];
      for (let a = k; a < N; a += s << 1) {
        const b = a + s, x = re[b] * c - im[b] * d, y = re[b] * d + im[b] * c;
        re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y;
      }
    }
}

// Middels styrke i hver frekvens. Medianen gjør at et host eller et klikk ikke ødelegger målingen.
// Helt tomme biter hoppes over: trådløse mikrofoner sender ingenting mens de våkner.
function profil(lyd, starter) {
  const rader = starter.map((s) => {
    const re = new Float32Array(N), im = new Float32Array(N);
    for (let i = 0; i < N; i++) re[i] = (lyd[s + i] || 0) * vindu[i];
    fft(re, im);
    return Float32Array.from({ length: HALV + 1 }, (_, k) => re[k] ** 2 + im[k] ** 2);
  }).filter((rad) => sum(rad) > 1e-5);
  if (rader.length < 8) return null;
  const ut = new Float32Array(HALV + 1), kol = new Float32Array(rader.length);
  for (let k = 0; k <= HALV; k++) {
    for (let r = 0; r < rader.length; r++) kol[r] = rader[r][k];
    kol.sort();
    ut[k] = kol[kol.length >> 1] / Math.LN2;
  }
  return ut.map((v, k) => (ut[Math.max(0, k - 1)] + 2 * v + ut[Math.min(HALV, k + 1)]) / 4);
}
const sum = (a) => a.reduce((x, y) => x + y, 0);
const rekke = (fra, til) => Array.from({ length: Math.max(0, Math.floor((til - fra - N) / HOPP) + 1) }, (_, i) => fra + i * HOPP);

// Det stilleste halve sekundet i selve opptaket. Brukes hvis noen snakket under nedtellingen.
function stillest(lyd) {
  const L = 24000;
  let best = null, lavest = Infinity;
  for (let s = 0; s + L <= lyd.length; s += L / 2) {
    let e = 0;
    for (let i = s; i < s + L; i += 3) e += lyd[i] ** 2;
    if (e > 1e-9 && e < lavest) { lavest = e; best = s; }
  }
  return best === null ? null : profil(lyd, rekke(best, best + L));
}

function rens(lyd, rom, fremdrift = () => {}) {
  const maalt = rom && rom.length >= 4 * N ? profil(rom, rekke(0, rom.length)) : null;
  const rolig = stillest(lyd);
  let stoy = maalt ?? rolig;
  if (!stoy) return lyd.slice();
  if (maalt && rolig && sum(maalt) > 4 * sum(rolig)) stoy = rolig;
  stoy = stoy.map((v) => v * 1.6 + 1e-10);

  const ut = new Float32Array(lyd.length);
  const re = new Float32Array(N), im = new Float32Array(N);
  const forrige = new Float32Array(HALV + 1); // styrken på ren lyd i forrige bit, målt mot støyen
  const g = [new Float32Array(HALV + 1), new Float32Array(HALV + 1)], raa = new Float32Array(HALV + 1);
  // Hvor mye av hver frekvens som skal beholdes (to-trinns Wiener-filter, jevnet ut mot nabofrekvensene)
  const demping = (G, p) => {
    for (let k = 0; k <= HALV; k++) {
      const gamma = p(k) / stoy[k];
      const xi = 0.96 * forrige[k] + 0.04 * Math.max(gamma - 1, 0);
      const w = xi / (1 + xi), xi2 = w * w * gamma;
      forrige[k] = xi2;
      raa[k] = xi2 / (1 + xi2);
    }
    for (let k = 0; k <= HALV; k++) G[k] = (raa[Math.max(0, k - 1)] + 2 * raa[k] + raa[Math.min(HALV, k + 1)]) / 4;
  };
  const skala = HOPP / HALV / N; // vinduene overlapper fire ganger
  let sist = 0;
  // To biter regnes ut samtidig, som reell og imaginær del. Det halverer tiden.
  for (let s = HOPP - N; s < lyd.length; s += 2 * HOPP) {
    for (let i = 0; i < N; i++) { re[i] = (lyd[s + i] || 0) * vindu[i]; im[i] = (lyd[s + HOPP + i] || 0) * vindu[i]; }
    fft(re, im);
    demping(g[0], (k) => { const m = (N - k) % N; return ((re[k] + re[m]) ** 2 + (im[k] - im[m]) ** 2) / 4; });
    demping(g[1], (k) => { const m = (N - k) % N; return ((im[k] + im[m]) ** 2 + (re[m] - re[k]) ** 2) / 4; });
    for (let k = 0; k <= HALV; k++) {
      const m = (N - k) % N, a = g[0][k], b = g[1][k];
      const ar = (re[k] + re[m]) / 2 * a, ai = (im[k] - im[m]) / 2 * a, br = (im[k] + im[m]) / 2 * b, bi = (re[m] - re[k]) / 2 * b;
      // Tilbake til tid: fft av den konjugerte
      re[k] = ar - bi; im[k] = -(ai + br);
      re[m] = ar + bi; im[m] = -(br - ai);
    }
    fft(re, im);
    for (let i = 0; i < N; i++) {
      const v = vindu[i] * skala, t = s + i;
      if (t >= 0 && t < ut.length) ut[t] += re[i] * v;
      if (t + HOPP >= 0 && t + HOPP < ut.length) ut[t + HOPP] -= im[i] * v;
    }
    const pst = Math.floor((100 * s) / lyd.length);
    if (pst >= sist + 5) fremdrift((sist = pst));
  }
  return ut;
}

if (typeof WorkerGlobalScope !== "undefined")
  onmessage = ({ data }) => {
    const ren = rens(data.lyd, data.rom, (prosent) => postMessage({ prosent }));
    postMessage({ ren }, [ren.buffer]);
  };
