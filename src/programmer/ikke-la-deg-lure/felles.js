// Felles spillregler for alle nivåene i «Ikke la deg lure».
// Et nivå kaller lagSpill({...}) med sitt eget innhold. Hvert nivå har sitt eget navn på lagringen,
// og leser aldri noe fra et annet nivå. Svarene ligger bare i fanen og forsvinner når den lukkes.
const lagSpill = ({ nokkel, ny, forste, bygg }) => {
const $ = (e) => document.querySelector(e);
const scene = $("#scene"), mur = $("#mur");
const NY = () => ({ steg: forste, i: 0, stein: 0, ...ny });
const s = NY();
try { Object.assign(s, JSON.parse(sessionStorage.getItem(nokkel) || "{}")); } catch {}
const lagre = () => { try { sessionStorage.setItem(nokkel, JSON.stringify(s)); } catch {} };

/* Muren og ugla */
const FARGER = ["#c9a56f", "#b98f5b", "#d6b683", "#a98252"];
const RADER = [5, 4, 5];
const steiner = RADER.flatMap((n, r) => Array.from({ length: n }, (_, k) => ({ x: 450 - n * 48 + k * 96, y: 122 - r * 28, r })).sort((a, b) => Math.abs(a.x - 402) - Math.abs(b.x - 402))); // midten først, så ugla får stå
mur.innerHTML = `<path d="M0 150v-9q225-14 450-6t450-4v19z" fill="#8a7391" opacity=".35"/>` +
  steiner.map((b, n) => `<g class="stein"><rect x="${b.x + 1.500}" y="${b.y}" width="93" height="26" rx="6" fill="${FARGER[(n * 3 + b.r) % 4]}"/><path d="M${b.x + 7} ${b.y + 3}h80" stroke="#fff" stroke-opacity=".5" stroke-width="2.500" stroke-linecap="round"/><path d="M${b.x + 7} ${b.y + 23.500}h80" stroke="#5a3d1c" stroke-opacity=".3" stroke-width="3" stroke-linecap="round"/></g>`).join("") +
  `<g class="ugle"><g transform="translate(-157.500 -53) scale(1.350)"><g class="kropp"><path d="M430 148v-24q0-26 20-26t20 26v24q-20 7-40 0z" fill="#6b2a86"/><path d="M439 146v-14q0-14 11-14t11 14v14q-11 4-22 0z" fill="#e7d3ee"/><path d="M442 150v3M450 151v3M458 150v3" stroke="#e08a1e" stroke-width="4" stroke-linecap="round"/>
  <g class="hode"><path d="M428 86l5 9q17-10 34 0l5-9q4 34-22 34t-22-34z" fill="#7d3a99"/><circle cx="441" cy="101" r="8.500" fill="#fff"/><circle cx="459" cy="101" r="8.500" fill="#fff"/><circle cx="442.500" cy="101" r="4" fill="#1c1b1a"/><circle cx="457.500" cy="101" r="4" fill="#1c1b1a"/><path d="M446.500 107h7l-3.500 6z" fill="#e08a1e"/></g></g></g></g>`;
const ugle = mur.querySelector(".ugle");
const tegnMur = () => {
  mur.querySelectorAll(".stein").forEach((e, n) => e.classList.toggle("paa", n < s.stein));
  const rad = s.stein > 9 ? 3 : s.stein > 5 ? 2 : s.stein > 0 ? 1 : 0;
  ugle.setAttribute("style", `transform:translateY(${[-2, -30, -58, -84][rad]}px)`); // ugla står på øverste rad
  mur.setAttribute("aria-label", `Muren din: ${s.stein} av ${steiner.length} steiner`);
};
const humor = (h) => { ugle.classList.remove("glad", "lurer"); void ugle.getBoundingClientRect(); if (h) ugle.classList.add(h); };
const stein = () => { s.stein = Math.min(s.stein + 1, steiner.length); humor("glad"); tegnMur(); lagre(); };

/* Byggeklosser */
const vis = (html) => {
  scene.innerHTML = `<div class="scene inn">${html}</div>`;
  $("#nytt").hidden = s.steg === forste;
  if (s.stein || s.steg !== forste) { const h = scene.querySelector("h1,.kort p"); h.tabIndex = -1; h.focus({ preventScroll: true }); scrollTo(0, 0); }
};
const til = (steg, i = 0) => { s.steg = steg; s.i = i; lagre(); humor(); STEG[steg](); };
const knapp = (tekst, gjor) => {
  const b = document.createElement("button");
  b.className = "videre"; b.textContent = tekst; b.onclick = gjor;
  return b;
};
const nederst = (tekst, gjor) => scene.firstChild.append(knapp(tekst, gjor));
const etter = (svar, tekst, gjor) => {
  svar.innerHTML = `<p>${tekst}</p>`;
  const v = knapp("Videre", gjor);
  svar.append(v); v.focus({ preventScroll: true }); v.scrollIntoView({ block: "nearest" });
};
const kort = (p) => `<div class="kort${p.fra ? " melding" : ""}">${p.fra ? `<small>${p.fra}</small>` : ""}<p>${p.t}</p></div>`;
const knapper = (valg) => `<div class="valg">${valg.map(([v, n, u]) => `<button data-v="${v}"><span>${n}</span>${u ? `<small>${u}</small>` : ""}</button>`).join("")}</div>`;
const SVAR = `<div class="svar" aria-live="polite"></div>`;
// Et valg uten fasit
const velg = (gjor) => scene.querySelectorAll(".valg button").forEach((b) => (b.onclick = () => gjor(b.dataset.v)));

// Én påstand, noen knapper. Feil svar gir et hint og et nytt forsøk. foran = det som vises over spørsmålet.
const sporsmal = (p, sporsmalet, valg, videre, foran = kort(p)) => {
  vis(`${foran}<p class="stor">${sporsmalet}</p>${knapper(valg)}${SVAR}`);
  const svar = scene.querySelector(".svar"), alle = [...scene.querySelectorAll(".valg button")];
  for (const b of alle) b.onclick = () => {
    if (b.dataset.v !== p.rett) {
      b.disabled = true; humor("lurer");
      svar.innerHTML = `<p>Tenk en gang til. ${p.hinter?.[b.dataset.v] ?? p.hint}</p>`;
      alle.find((x) => !x.disabled).focus();
      return;
    }
    alle.forEach((x) => (x.disabled = true));
    b.classList.add("rett");
    etter(svar, p.ros, videre);
    stein();
  };
};

// Prøven: flere linjer med hvert sitt valg. Hjelpen kommer først etter to forsøk.
const prove = ({ tittel, tekst, foran = "", linjer, ros, videre }) => {
  const valgt = linjer.map(() => null);
  let forsok = 0;
  vis(`<h1>${tittel}</h1><p class="stor">${tekst}</p>${foran}<div class="kort innlegg">${linjer.map((p, n) => `<div data-n="${n}"><p>${p.t}</p><span class="tre" role="group" aria-label="${p.t.replace(/"/g, "")}">${p.valg.map(([v, t]) => `<button data-v="${v}" aria-pressed="false">${t}</button>`).join("")}</span></div>`).join("")}</div><div class="svar" aria-live="polite"><p></p></div>`);
  const svar = scene.querySelector(".svar"), rader = [...scene.querySelectorAll(".innlegg>div")];
  const sjekk = knapp("Sjekk", () => {
    const feil = linjer.map((p, n) => (p.rett === valgt[n] ? -1 : n)).filter((n) => n >= 0);
    if (!feil.length) {
      rader.forEach((l) => { l.classList.remove("se"); l.querySelectorAll("button").forEach((b) => (b.disabled = true)); });
      stein(); etter(svar, ros, videre);
      return;
    }
    forsok++; humor("lurer");
    rader.forEach((l, n) => l.classList.toggle("se", forsok > 1 && feil.includes(n)));
    svar.firstChild.textContent = forsok > 1
      ? `Se på ${feil.length > 1 ? "linjene" : "linjen"} med strek under. ${linjer[feil[0]].hint}`
      : `${linjer.length - feil.length} av ${linjer.length} er riktige. Hvilken er du minst sikker på?`;
  });
  sjekk.disabled = true;
  svar.append(sjekk);
  rader.forEach((l, n) => l.querySelectorAll("button").forEach((b) => (b.onclick = () => {
    valgt[n] = b.dataset.v;
    l.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    sjekk.disabled = valgt.includes(null);
  })));
};

// Tre svar på læringsmålet. Eleven finner det som svarer på alt.
const forklar = (mal, svarene, videre) => {
  vis(`<h1>Hvilket svar når læringsmålet?</h1><p class="stor">«${mal}»</p><div class="svarvalg">${svarene.map((f) => `<button>${f.t}</button>`).join("")}</div>${SVAR}`);
  const svar = scene.querySelector(".svar"), alle = [...scene.querySelectorAll(".svarvalg button")];
  alle.forEach((b, n) => (b.onclick = () => {
    const f = svarene[n];
    if (!f.rett) { b.disabled = true; humor("lurer"); svar.innerHTML = `<p>${f.hint}</p>`; svar.scrollIntoView({ block: "nearest" }); return; }
    alle.forEach((x) => (x.disabled = true));
    b.classList.add("rett");
    etter(svar, f.ros, videre); stein();
  }));
};

// Oppsummeringen: læringsmålet, hva hver del betyr, og hvor eleven møtte det i spillet
const slutt = ({ mal, laert, kan, kilder }) => {
  vis(`<h1>Dette har du lært</h1><div class="verktoy mal"><span>Læringsmålet</span><p>${mal}</p></div><dl>${laert.map(([n, t, e]) => `<div><dt>${n}</dt><dd>${t}<small>I spillet: ${e(s)}</small></dd></div>`).join("")}</dl><p class="stor"><b>Kan du forklare dette nå?</b></p><div class="valg">${[["nei", "Ikke ennå"], ["vei", "På vei"], ["ja", "Ja"]].map(([v, n]) => `<button data-v="${v}" aria-pressed="false">${n}</button>`).join("")}</div>${SVAR}<details><summary>Hvordan vet spillet dette?</summary><ul>${kilder.map(([n, k, u]) => `<li>${n}: ${u ? `<a href="${u}" target="_blank" rel="noopener">${k}</a>` : k}</li>`).join("")}</ul></details>`);
  humor("glad");
  const alle = [...scene.querySelectorAll(".valg button")], svar = scene.querySelector(".svar");
  alle.forEach((b) => (b.onclick = () => {
    alle.forEach((x) => { x.classList.toggle("rett", x === b); x.setAttribute("aria-pressed", x === b); });
    svar.innerHTML = `<p>${kan[b.dataset.v]}</p>`;
    svar.scrollIntoView({ block: "nearest" });
  }));
};

const STEG = bygg({ s, scene, lagre, vis, til, humor, stein, knapp, nederst, etter, kort, knapper, velg, SVAR, sporsmal, prove, forklar, slutt });
$("#nytt").onclick = () => { for (const k in s) delete s[k]; Object.assign(s, NY()); lagre(); tegnMur(); humor(); STEG[forste](); };
tegnMur();
(STEG[s.steg] || STEG[forste])();
};
