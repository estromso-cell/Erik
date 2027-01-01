const $ = (id) => document.getElementById(id);
const MAKS = 20 * 60;  // sekunder
const NEDTELLING = 3;  // sekunder. Støyen i rommet måles mens den går.

// Ferdige innstillinger: bass, mellomtone, diskant
const FERDIGE = { Nøytral: [0, 0, 0], Tale: [-4, 2, 3], Sang: [-2, 0, 4], Gitar: [-3, -2, 3] };

let ctx, fase = "klar";
let strom, kilde, mottaker; // mikrofonen
let biter = [], antall = 0, rom = [], nivaaer = [];
let raa, ren, forsterk = 1, soyler; // det ferdige opptaket
let avspilling = null, sted = 0, original = false, lagret = true, navn = "";
let forsok = 0;

const tid = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const si = (t) => { $("melding").textContent = t; };
const tilGain = (db) => 10 ** (db / 20);

function sett(ny) {
  fase = ny;
  document.body.dataset.fase = ny;
  for (const e of document.querySelectorAll("[data-vis]")) e.hidden = !e.dataset.vis.split(" ").includes(ny);
  $("hoved").setAttribute("aria-disabled", ny === "renser");
  hovedtekst();
}
function hovedtekst() {
  $("hoved").dataset.ikon = { klar: "ta", teller: "stopp", opptak: "stopp", renser: "vent" }[fase] ?? (avspilling ? "pause" : "spill");
  $("hovedtekst").textContent = { klar: "Ta opp", teller: "Avbryt", opptak: "Stopp", renser: "Vent litt" }[fase] ?? (avspilling ? "Pause" : "Spill av");
}

// ---- Mikrofonen ----
async function mikrofoner() {
  const liste = (await navigator.mediaDevices?.enumerateDevices?.().catch(() => []) ?? []).filter((d) => d.kind === "audioinput" && d.label);
  let valgt = $("mik").value;
  try { valgt ||= localStorage.getItem("lydopptaker:mik"); } catch {}
  $("mik").replaceChildren(...liste.map((d) => new Option(d.label, d.deviceId)));
  if (liste.some((d) => d.deviceId === valgt)) $("mik").value = valgt;
  $("mikvalg").hidden = liste.length < 2;
}
function slippMikrofon() {
  strom?.getTracks().forEach((t) => { t.onended = null; t.stop(); });
  kilde?.disconnect();
  mottaker?.disconnect();
  if (mottaker) mottaker.port.onmessage = null;
  strom = kilde = mottaker = null;
}

async function start() {
  const nr = ++forsok;
  si("");
  sett("teller");
  $("tall").textContent = "";
  $("tid").textContent = "0:00";
  biter = []; rom = []; nivaaer = []; antall = 0;
  try {
    if (!navigator.mediaDevices?.getUserMedia || !window.AudioWorkletNode) throw new DOMException("", "NotSupportedError");
    if (!ctx) {
      const c = new AudioContext();
      await c.audioWorklet.addModule("lydtraad.js");
      ctx = c;
    }
    ctx.resume();
    // Nettleserens egne filtre er slått av. De er laget for videomøter og ødelegger musikk.
    const id = $("mik").value;
    const lyd = { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1, ...(id && { deviceId: { ideal: id } }) };
    const ny = await navigator.mediaDevices.getUserMedia({ audio: lyd });
    if (nr !== forsok) return ny.getTracks().forEach((t) => t.stop());
    strom = ny;
    kilde = ctx.createMediaStreamSource(strom);
    mottaker = new AudioWorkletNode(ctx, "opptak");
    kilde.connect(mottaker).connect(ctx.destination); // sender bare stillhet ut
    strom.getTracks()[0].onended = () => { fase === "opptak" ? stopp("Mikrofonen ble koblet fra. Opptaket fram til da er med.") : avbryt("Mikrofonen ble koblet fra."); };
    mottaker.port.onmessage = (e) => motta(e.data);
    mikrofoner();
  } catch (f) {
    if (nr !== forsok) return;
    console.warn(f);
    avbryt({
      NotAllowedError: "Siden får ikke bruke mikrofonen. Trykk på ikonet til venstre for nettadressen, tillat mikrofon, og prøv igjen. På Mac må nettleseren også ha lov i Systeminnstillinger, under Personvern og sikkerhet.",
      NotFoundError: "Fant ingen mikrofon. Koble til en, og prøv igjen.",
      NotReadableError: "Mikrofonen svarer ikke. Lukk andre programmer som bruker den, og prøv igjen.",
      NotSupportedError: "Denne nettleseren kan ikke ta opp lyd. Prøv en ny utgave av Chrome, Edge, Safari eller Firefox.",
    }[f.name] ?? "Fikk ikke startet opptaket. Last inn siden på nytt, og prøv igjen.");
  }
}

function motta(bit) {
  let topp = 0;
  for (const v of bit) topp = Math.max(topp, Math.abs(v));
  const db = 20 * Math.log10(topp + 1e-6);
  $("maaler").style.transform = `scaleX(${Math.min(1, Math.max(0, (db + 60) / 60))})`;
  $("nivaa").dataset.hoyt = topp > 0.98;
  antall += bit.length;
  const s = antall / ctx.sampleRate;
  if (fase === "teller") {
    $("tall").textContent = Math.max(1, Math.ceil(NEDTELLING - s));
    if (s > 0.8) rom.push(bit); // hopper over museklikket
    if (s >= NEDTELLING) { antall = 0; sett("opptak"); si("Opptaket går."); }
    return;
  }
  biter.push(bit);
  nivaaer.push(topp);
  if (topp > 0.98) si("Lyden er for høy og kan sprekke. Gå litt lenger unna mikrofonen.");
  $("tid").textContent = tid(s);
  tegn();
  if (s >= MAKS) stopp("Opptaket stoppet etter 20 minutter, som er det lengste.");
}

function avbryt(tekst = "") {
  forsok++;
  slippMikrofon();
  sett(raa ? "ferdig" : "klar");
  if (raa) visSted();
  si(tekst);
  tegn();
}

const samle = (liste) => {
  const ut = new Float32Array(liste.reduce((n, b) => n + b.length, 0));
  let p = 0;
  for (const b of liste) { ut.set(b, p); p += b.length; }
  return ut;
};
const somBuffer = (data) => {
  const b = ctx.createBuffer(1, data.length, ctx.sampleRate);
  b.copyToChannel(data, 0);
  return b;
};

async function stopp(tekst = "") {
  slippMikrofon();
  if (!biter.length) return avbryt();
  sett("renser");
  si("Fjerner støy …");
  const lyd = samle(biter), romlyd = samle(rom);
  biter = []; rom = [];
  raa = somBuffer(lyd);
  const n = new Date(), to = (t) => String(t).padStart(2, "0");
  navn = `Opptak ${n.getFullYear()}-${to(n.getMonth() + 1)}-${to(n.getDate())} ${to(n.getHours())}.${to(n.getMinutes())}.wav`;
  lagret = false;
  try {
    ren = somBuffer(await new Promise((ja, nei) => {
      const w = new Worker("stoy.js");
      w.onmessage = ({ data }) => { if (data.ren) { ja(data.ren); w.terminate(); } else si(`Fjerner støy … ${data.prosent} %`); };
      w.onerror = (e) => { nei(e); w.terminate(); };
      w.postMessage({ lyd, rom: romlyd }, [lyd.buffer, romlyd.buffer]);
    }));
  } catch (f) {
    console.warn(f);
    ren = raa;
    tekst = "Støyfilteret virket ikke denne gangen, men opptaket er trygt.";
  }
  maalOpptak();
  sted = 0;
  original = false;
  $("original").setAttribute("aria-pressed", false);
  sett("ferdig");
  visSted();
  tegn();
  si(tekst || "Ferdig. Hør på opptaket, og juster lyden under.");
}

// Høyden på søylene i lydbildet, og hvor mye opptaket må skrus opp for å få passe styrke
function maalOpptak() {
  const topper = (data, antall) => Array.from({ length: antall }, (_, i) => {
    let t = 0;
    for (let p = Math.floor((i * data.length) / antall), til = Math.floor(((i + 1) * data.length) / antall); p < til; p++) t = Math.max(t, Math.abs(data[p]));
    return t;
  });
  const r = raa.getChannelData(0), c = ren.getChannelData(0);
  const sortert = topper(c, Math.ceil(c.length / (0.02 * ctx.sampleRate))).sort((a, b) => a - b);
  forsterk = Math.min(30, 0.6 / Math.max(1e-6, sortert[Math.floor(sortert.length * 0.99)]));
  soyler = [topper(r, 220), topper(c, 220)];
}

// ---- Lyden: støyfilter, tone og volum. Samme kjede for avspilling og ferdig fil. ----
const torrDel = () => tilGain(-0.3 * $("stoy").value); // 0 = all støyen er med, 100 = 30 dB lavere
function kjede(c) {
  const f = (type, frequency, Q) => new BiquadFilterNode(c, { type, frequency, ...(Q && { Q }) });
  const k = { fra: [new GainNode(c), new GainNode(c)], tone: [f("lowshelf", 200), f("peaking", 1000, 0.7), f("highshelf", 4000)], volum: new GainNode(c) };
  const ut = new AudioWorkletNode(c, "begrenser", { channelCount: 1, channelCountMode: "explicit", outputChannelCount: [1] });
  const bunn = f("highpass", 30, 0.7);
  for (const g of k.fra) g.connect(bunn);
  bunn.connect(k.tone[0]).connect(k.tone[1]).connect(k.tone[2]).connect(k.volum).connect(ut).connect(c.destination);
  k.still = (med) => {
    const d = original ? 1 : torrDel();
    const til = (p, v) => med ? p.setTargetAtTime(v, c.currentTime, 0.02) : (p.value = v);
    til(k.fra[0].gain, d);
    til(k.fra[1].gain, 1 - d);
    ["bass", "mellom", "diskant"].forEach((id, i) => til(k.tone[i].gain, original ? 0 : +$(id).value));
    til(k.volum.gain, forsterk * (original ? 1 : tilGain(+$("volum").value)));
  };
  k.still(false);
  k.kilder = [raa, ren].map((buffer, i) => {
    const s = new AudioBufferSourceNode(c, { buffer });
    s.connect(k.fra[i]);
    return s;
  });
  k.slutt = () => ut.disconnect();
  return k;
}

const hvor = () => avspilling ? Math.min(raa.duration, avspilling.fra + Math.max(0, ctx.currentTime - avspilling.startet)) : sted;
function spill() {
  ctx.resume();
  if (sted >= raa.duration - 0.05) sted = 0;
  const k = kjede(ctx), startet = ctx.currentTime + 0.03;
  for (const s of k.kilder) s.start(startet, sted);
  k.kilder[0].onended = () => { pause(); sted = 0; visSted(); };
  avspilling = { k, fra: sted, startet };
  hovedtekst();
  requestAnimationFrame(folg);
}
function pause() {
  if (!avspilling) return;
  sted = hvor();
  const { k } = avspilling;
  k.kilder[0].onended = null;
  for (const s of k.kilder) s.stop();
  k.slutt();
  avspilling = null;
  hovedtekst();
}
function folg() {
  if (!avspilling) return;
  visSted();
  requestAnimationFrame(folg);
}
function visSted() {
  const s = hvor(), del = s / raa.duration;
  $("tid").textContent = `${tid(s)} / ${tid(raa.duration)}`;
  $("strek").style.transform = `translateX(${del * 100}%)`;
  $("spol").value = del * 1000;
  $("spol").setAttribute("aria-valuetext", tid(s));
}

// ---- Lydbildet ----
function tegn() {
  const c = $("bilde"), b = c.clientWidth, h = c.clientHeight, skala = devicePixelRatio || 1;
  if (!b) return;
  if (c.width !== Math.round(b * skala)) c.width = Math.round(b * skala);
  if (c.height !== Math.round(h * skala)) c.height = Math.round(h * skala);
  const p = c.getContext("2d");
  p.setTransform(skala, 0, 0, skala, 0, 0);
  p.clearRect(0, 0, b, h);
  const soyle = (x, bredde, v, farge) => {
    const hoyde = Math.max(3, Math.min(1, v) * (h - 8));
    p.fillStyle = farge;
    p.beginPath();
    p.roundRect(x, (h - hoyde) / 2, bredde, hoyde, bredde / 2);
    p.fill();
  };
  if (fase === "opptak") {
    const synlige = nivaaer.slice(-Math.floor(b / 6));
    synlige.forEach((v, i) => soyle(b - (synlige.length - i) * 6, 4, Math.sqrt(v), "#a82a1c"));
  } else if (fase === "ferdig") {
    const n = Math.min(220, Math.floor(b / 4)), d = torrDel(), form = (v) => Math.sqrt(Math.min(1, v * forsterk));
    for (let i = 0; i < n; i++) {
      let r = 0, c = 0; // få søyler på smale skjermer: ta den høyeste
      for (let j = Math.floor((i * 220) / n); j < Math.floor(((i + 1) * 220) / n); j++) { r = Math.max(r, soyler[0][j]); c = Math.max(c, soyler[1][j]); }
      const x = (i * b) / n, w = (b / n) * 0.66;
      soyle(x, w, form(r), "#d8d0c4");
      soyle(x, w, form(original ? r : d * r + (1 - d) * c), "#ff8a1f");
    }
  }
}

// ---- Lagre ----
function wav(data, rate) {
  const v = new DataView(new ArrayBuffer(44 + data.length * 2));
  const ord = (p, t) => [...t].forEach((b, i) => v.setUint8(p + i, b.charCodeAt()));
  ord(0, "RIFF"); v.setUint32(4, 36 + data.length * 2, true); ord(8, "WAVEfmt ");
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  ord(36, "data"); v.setUint32(40, data.length * 2, true);
  for (let i = 0; i < data.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, data[i])) * 32767, true);
  return new Blob([v], { type: "audio/wav" });
}
async function lastNed() {
  if ($("lagre").disabled) return;
  $("lagre").disabled = true;
  si("Lager filen …");
  try {
    const c = new OfflineAudioContext(1, raa.length, raa.sampleRate);
    await c.audioWorklet.addModule("lydtraad.js");
    const k = kjede(c);
    for (const s of k.kilder) s.start();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(wav((await c.startRendering()).getChannelData(0), raa.sampleRate));
    a.download = navn;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    lagret = true;
    si(`Lastet ned: «${navn}»${original ? ", uten støyfilter og tone" : ""}.`);
  } catch (f) {
    console.warn(f);
    si("Fikk ikke laget filen. Prøv igjen.");
  }
  $("lagre").disabled = false;
}

// ---- Knapper og brytere ----
$("hoved").onclick = () => {
  if (fase === "klar") start();
  else if (fase === "teller") avbryt();
  else if (fase === "opptak") stopp();
  else if (fase === "ferdig") avspilling ? pause() : spill();
};
$("nytt").onclick = () => {
  if (!lagret && !confirm("Opptaket er ikke lastet ned. Vil du slette det og ta opp på nytt?")) return;
  pause();
  raa = ren = null;
  lagret = true;
  start();
  $("hoved").focus();
};
$("lagre").onclick = lastNed;
$("original").onclick = () => {
  original = !original;
  $("original").setAttribute("aria-pressed", original);
  avspilling?.k.still(true);
  tegn();
};
$("spol").oninput = () => {
  const gikk = avspilling;
  pause();
  sted = ($("spol").value / 1000) * raa.duration;
  gikk && sted < raa.duration - 0.05 ? spill() : visSted();
};
$("mik").onchange = () => { try { localStorage.setItem("lydopptaker:mik", $("mik").value); } catch {} };

const TONER = ["bass", "mellom", "diskant"];
for (const [navnet, verdier] of Object.entries(FERDIGE)) {
  const k = document.createElement("button");
  k.className = "btn";
  k.textContent = navnet;
  k.onclick = () => { TONER.forEach((id, i) => ($(id).value = verdier[i])); juster(); };
  $("ferdige").append(k);
}
function juster(e) {
  for (const id of [...TONER, "volum"]) {
    const v = +$(id).value;
    $(`${id}Tall`).textContent = v > 0 ? `+${v}` : `${v}`.replace("-", "−");
  }
  $("stoyTall").textContent = +$("stoy").value ? `${$("stoy").value} %` : "Av";
  for (const k of $("ferdige").children) k.setAttribute("aria-pressed", FERDIGE[k.textContent].every((v, i) => v === +$(TONER[i]).value));
  // Den som justerer, vil høre resultatet og ikke originalen
  if (original && e !== "start") { original = false; $("original").setAttribute("aria-pressed", false); }
  avspilling?.k.still(true);
  if (fase === "ferdig") tegn();
}
for (const id of [...TONER, "volum", "stoy"]) $(id).oninput = juster;

addEventListener("beforeunload", (e) => { if (!lagret || fase === "opptak") e.preventDefault(); });
new ResizeObserver(tegn).observe($("bilde"));
navigator.mediaDevices?.addEventListener?.("devicechange", mikrofoner);
sett("klar");
juster("start");
mikrofoner();
