/* Felles for gitarappene: strengene og lyden */
const $ = (id) => document.getElementById(id);
const STRENG = [6, 5, 4, 3, 2, 1];
const NAVN = { 6: "E", 5: "A", 4: "D", 3: "G", 2: "B", 1: "E" };
const MIDI = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 };
const stor = (s) => s[0].toUpperCase() + s.slice(1);
const tilfeldig = (l) => l[Math.floor(Math.random() * l.length)];

/* ---------- lyd ---------- */
let lydkort, lydPaa = true;
const klar = () => {
  lydkort ??= new AudioContext();
  if (lydkort.state === "suspended") lydkort.resume();
  return lydkort;
};
const buffere = new Map();
function strengelyd(midi) {
  if (buffere.has(midi)) return buffere.get(midi);
  const c = klar(), sr = c.sampleRate, N = Math.round(sr / (440 * 2 ** ((midi - 69) / 12))), len = Math.floor(sr * 2.2);
  const b = c.createBuffer(1, len, sr), d = b.getChannelData(0);
  let forrige = 0;
  for (let i = 0; i < N; i++) d[i] = forrige = (Math.random() * 2 - 1 + forrige) * 0.5;
  for (let i = N; i < len; i++) d[i] = 0.49825 * (d[i - N] + d[i - N + 1]);
  buffere.set(midi, b);
  return b;
}
/* En løs eller trykket streng klinger. En dempet streng gir bare et kort dunk. */
function slaa(streng, verdi, om = 0) {
  if (!lydPaa || !verdi) return;
  const c = klar(), t = c.currentTime + 0.02 + om, demp = verdi === "X";
  const kilde = c.createBufferSource(), filter = c.createBiquadFilter(), styrke = c.createGain();
  kilde.buffer = strengelyd(MIDI[streng] + (verdi.band || 0));
  filter.type = "lowpass";
  filter.frequency.value = demp ? 420 : 3600;
  styrke.gain.setValueAtTime(demp ? 0.5 : 0.28, t);
  styrke.gain.exponentialRampToValueAtTime(0.0001, t + (demp ? 0.07 : 2));
  kilde.connect(filter).connect(styrke).connect(c.destination);
  kilde.start(t);
  kilde.stop(t + 2.1);
}

document.querySelectorAll(".lyd:not(.fortegn)").forEach((b) => (b.onclick = () => {
  lydPaa = !lydPaa;
  document.querySelectorAll(".lyd:not(.fortegn)").forEach((k) => { k.setAttribute("aria-pressed", lydPaa); k.textContent = lydPaa ? "Lyd på" : "Lyd av"; });
}));
