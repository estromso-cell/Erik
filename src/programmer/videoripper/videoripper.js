// Videoripperen. Alt skjer i nettleseren: filen leses fra maskinen, og resultatet lagres som en ny fil.
const $ = (id) => document.getElementById(id);
const film = $("film"), start = $("start"), slutt = $("slutt"), melding = $("melding");
const MINST = 0.2; // Korteste utdrag i sekunder.
let fil, lengde = 0, harVideo, harLyd, jobb = null, avbrutt = false, nr = 0;

// Verktøyet for video er stort, så det hentes først når noen velger en fil.
let mb;
const hentVerktoy = () => (mb ??= import("./mediabunny.js").catch((e) => { mb = null; throw e; }));

const tid = (s) => {
  const t = Math.round(s * 10);
  return `${Math.floor(t / 600)}:${String(Math.floor(t / 10) % 60).padStart(2, "0")},${t % 10}`;
};
const si = (t) => { melding.textContent = t; };

/* Velge fil */
async function apne(ny) {
  if (!ny || jobb) return;
  const min = ++nr;
  si("Åpner videoen …");
  try {
    const { Input, BlobSource, ALL_FORMATS } = await hentVerktoy();
    const inn = new Input({ source: new BlobSource(ny), formats: ALL_FORMATS });
    const [v, a, l] = await Promise.all([inn.getPrimaryVideoTrack(), inn.getPrimaryAudioTrack(), inn.computeDuration()]);
    inn.dispose();
    if (min !== nr) return;
    if ((!v && !a) || !(l > 0)) throw new Error("tom");
    [fil, lengde, harVideo, harLyd] = [ny, l, !!v, !!a];
  } catch {
    if (min === nr) si("Denne filen kan ikke åpnes. Prøv en MP4-, MOV- eller WebM-fil.");
    return;
  }
  URL.revokeObjectURL(film.src);
  film.src = URL.createObjectURL(fil);
  film.hidden = !harVideo;
  $("uten").hidden = true;
  $("navn").textContent = fil.name;
  start.max = slutt.max = lengde;
  start.value = 0;
  slutt.value = lengde;
  $("velg").hidden = true;
  $("jobb").hidden = false;
  si(harLyd ? "" : "Denne videoen har ingen lyd.");
  knapper();
  tegn();
  $("ny").focus({ preventScroll: true });
}
const velg = () => $("fil").click();
$("finn").onclick = $("ny").onclick = velg;
$("fil").onchange = (e) => { apne(e.target.files[0]); e.target.value = ""; };
let inne = 0;
addEventListener("dragenter", () => document.body.classList.toggle("drar", ++inne > 0));
addEventListener("dragleave", () => document.body.classList.toggle("drar", --inne > 0));
addEventListener("dragover", (e) => e.preventDefault());
addEventListener("drop", (e) => {
  e.preventDefault();
  inne = 0;
  document.body.classList.remove("drar");
  apne(e.dataTransfer.files[0]);
});
film.onerror = () => { film.hidden = true; $("uten").hidden = false; knapper(); };
film.onloadeddata = knapper;

function knapper() {
  $("lyd").disabled = !harLyd;
  $("klipp").disabled = !harVideo;
  $("bilde").disabled = !film.videoWidth || film.hidden || film.readyState < 2;
  $("startHer").disabled = $("sluttHer").disabled = film.hidden;
}

/* Velge utdrag */
const fra = () => +start.value;
const til = () => (+slutt.value > lengde - 0.1 ? lengde : +slutt.value);
function tegn() {
  // Håndtakene er 24 piksler brede, så midten av dem går fra 12 piksler til bredden minus 12.
  const sted = (s) => `calc(12px + (100% - 24px) * ${Math.min(1, s / lengde)})`;
  $("valgt").style.left = sted(fra());
  $("valgt").style.right = `calc(100% - ${sted(til())})`;
  $("naa").style.left = sted(film.currentTime || 0);
  $("utdrag").textContent = `${tid(fra())} – ${tid(til())}`;
  for (const f of [start, slutt]) f.setAttribute("aria-valuetext", tid(+f.value));
  start.style.zIndex = fra() > lengde / 2 ? 1 : 0; // Ellers kan start bli liggende under slutt.
}
function flytt(hvem, verdi) {
  if (hvem === start) start.value = Math.min(verdi, Math.max(0, til() - MINST));
  else slutt.value = Math.max(verdi, Math.min(lengde, fra() + MINST));
  tegn();
}
for (const f of [start, slutt]) f.oninput = () => {
  flytt(f, +f.value);
  film.pause();
  film.currentTime = Math.min(+f.value, Math.max(0, lengde - 0.05));
};
$("startHer").onclick = () => flytt(start, film.currentTime);
$("sluttHer").onclick = () => flytt(slutt, film.currentTime);
film.ontimeupdate = film.onseeked = tegn;

/* Lagre */
function last(data, slutten, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data], { type }));
  a.download = fil.name.replace(/\.[^.]*$/, "") + slutten;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}

async function lag(format, valg) {
  const { Input, Output, Conversion, BlobSource, BufferTarget, ALL_FORMATS } = await hentVerktoy();
  const inn = new Input({ source: new BlobSource(fil), formats: ALL_FORMATS });
  const ut = new Output({ format, target: new BufferTarget() });
  const c = await Conversion.init({ input: inn, output: ut, trim: { start: fra(), end: til() }, tags: {}, showWarnings: false, ...valg });
  return { c, ferdig: async () => {
    jobb = c;
    if (avbrutt) throw new Error("avbrutt");
    c.onProgress = (p) => { $("frem").value = p; };
    try { await c.execute(); } finally { inn.dispose(); }
    return ut.target.buffer;
  } };
}
const mangler = (c) => !c.isValid || c.discardedTracks.some((d) => d.reason !== "discarded_by_user");

async function arbeid(tekst, gjor) {
  if (jobb) return;
  jobb = true;
  avbrutt = false;
  film.pause();
  $("frem").value = 0;
  $("ut").hidden = true;
  $("arbeid").hidden = false;
  start.disabled = slutt.disabled = $("ny").disabled = $("startHer").disabled = $("sluttHer").disabled = true;
  $("avbryt").focus({ preventScroll: true });
  si(tekst);
  try {
    const svar = await gjor();
    si(svar);
  } catch (e) {
    if (!avbrutt) console.warn(e);
    si(avbrutt ? "Avbrutt." : e.enkel ?? "Det gikk ikke. Prøv et kortere utdrag, eller åpne siden i Chrome eller Edge.");
  }
  jobb = null;
  $("ut").hidden = false;
  $("arbeid").hidden = true;
  start.disabled = slutt.disabled = $("ny").disabled = false;
  knapper();
  $("ny").focus({ preventScroll: true });
}
$("avbryt").onclick = () => { avbrutt = true; jobb?.cancel?.().catch?.(() => {}); };

$("lyd").onclick = () => arbeid("Henter ut lyden …", async () => {
  const { Mp3OutputFormat, canEncodeAudio } = await hentVerktoy();
  if (!(await canEncodeAudio("mp3"))) (await import("./mp3.js")).registerMp3Encoder();
  const { c, ferdig } = await lag(new Mp3OutputFormat(), { video: { discard: true }, audio: { numberOfChannels: 2, sampleRate: 44100, bitrate: 192000 } });
  if (!c.isValid) throw Object.assign(new Error("lyd"), { enkel: "Nettleseren kan ikke lese lyden i denne videoen. Prøv Chrome eller Edge." });
  last(await ferdig(), ".mp3", "audio/mpeg");
  return "Ferdig. Lyden ligger i Nedlastinger.";
});

$("klipp").onclick = () => arbeid("Lager klippet …", async () => {
  const { Mp4OutputFormat } = await hentVerktoy();
  // Først et klipp som starter nøyaktig der eleven valgte. Klarer ikke maskinen det, kopieres videoen
  // slik den er, og da må klippet begynne ved et sted der filen kan deles.
  let forsok = await lag(new Mp4OutputFormat(), { copy: { boundaryTolerance: 0.05 } });
  let noyaktig = true;
  if (mangler(forsok.c)) {
    noyaktig = false;
    forsok = await lag(new Mp4OutputFormat(), {});
  }
  if (!forsok.c.utilizedTracks.some((t) => t.type === "video") || !forsok.c.isValid)
    throw Object.assign(new Error("video"), { enkel: "Nettleseren kan ikke klippe denne videoen. Prøv Chrome eller Edge." });
  const utenLyd = harLyd && !forsok.c.utilizedTracks.some((t) => t.type === "audio");
  last(await forsok.ferdig(), "-klipp.mp4", "video/mp4");
  return "Ferdig. Klippet ligger i Nedlastinger." + (noyaktig ? "" : " Det kan begynne noen sekunder før det du valgte.") + (utenLyd ? " Lyden kunne ikke bli med." : "");
});

$("bilde").onclick = () => {
  film.pause();
  const c = document.createElement("canvas");
  c.width = film.videoWidth;
  c.height = film.videoHeight;
  c.getContext("2d").drawImage(film, 0, 0);
  c.toBlob((b) => {
    if (!b) return si("Bildet kunne ikke lagres. Prøv et annet sted i videoen.");
    last(b, `-${tid(film.currentTime).replace(/[:,]/g, ".")}.png`, "image/png");
    si("Ferdig. Bildet ligger i Nedlastinger.");
  }, "image/png");
};
