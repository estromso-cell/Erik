// Mammas album: bla i boka, se bilder stort og fall ned i kaninhull. Uten skript ligger alle sidene under hverandre.
const album = document.getElementById("album");
const blader = [...album.querySelectorAll(".ark")];
const sider = [...album.querySelectorAll(".side")];
const faner = [...album.querySelectorAll(".album-faner a")];
const status = album.querySelector(".bla [role=status]");
const bok = matchMedia("(min-width:1241px)");
const rolig = matchMedia("(prefers-reduced-motion:reduce)");
const siste = sider.length - 1;
let side = 0, hvil;
album.classList.add("klar");
album.querySelector(".album-faner").hidden = album.querySelector(".bla").hidden = false;

// Oppslag 0 er omslaget. Oppslag n viser side 2n-1 til venstre og 2n til høyre.
const oppslag = (s) => Math.ceil(s / 2);
const synlige = (s) => bok.matches ? [oppslag(s) * 2 - 1, oppslag(s) * 2].filter((n) => n >= 0 && n <= siste) : [s];

function vis(ny, { hopp = false, fokus = false } = {}) {
  ny = Math.max(0, Math.min(siste, ny));
  clearTimeout(hvil);
  const fra = oppslag(side), til = oppslag(ny);
  const framme = synlige(ny);
  side = ny;
  album.dataset.del = framme.includes(0) ? "start" : framme.includes(siste) ? "slutt" : "midt";
  album.classList.toggle("straks", hopp || rolig.matches);
  blader.forEach((b, i) => {
    const snudd = i < til;
    const snus = snudd !== b.classList.contains("snudd");
    b.classList.toggle("snudd", snudd);
    // Bladene som snus ligger øverst mens de er i lufta
    b.style.zIndex = snus ? 200 + (til > fra ? -i : i) : snudd ? i : 100 - i;
    b.classList.toggle("naer", snus ? Math.abs(i - til) < 4 || Math.abs(i - fra) < 4 : (i >= til - 2 && i <= til + 1) || i === fra || i === fra - 1);
  });
  // Midt i vendingen står bladene rett opp. Da bytter de plass i bunken, så riktig side ligger øverst.
  const legg = () => blader.forEach((b, i) => { b.style.zIndex = i < til ? i : 100 - i; });
  if (hopp || rolig.matches || Math.abs(til - fra) === 0) legg(); else hvil = setTimeout(legg, 400);
  sider.forEach((s, i) => {
    const paa = framme.includes(i);
    s.classList.toggle("paa", paa);
    s.inert = !paa;
  });
  for (const i of [ny - 2, ny - 1, ny, ny + 1, ny + 2, ny + 3]) sider[i]?.querySelectorAll("img").forEach((b) => { b.loading = "eager"; });
  const nr = framme.filter((n) => n && n < siste);
  status.textContent = nr.length ? `Side ${nr.join(" og ")} av ${siste - 1}` : ny ? "Baksiden" : "Omslaget";
  album.querySelector("[data-bla='-1']").disabled = framme[0] === 0;
  album.querySelector("[data-bla='1']").disabled = framme.at(-1) === siste;
  const her = faner.filter((f) => +f.dataset.til <= framme.at(-1)).at(-1);
  faner.forEach((f) => f === her && ny !== siste ? f.setAttribute("aria-current", "true") : f.removeAttribute("aria-current"));
  if (her) her.parentElement.scrollLeft = her.offsetLeft - her.parentElement.offsetLeft - 60;
  history.replaceState(null, "", ny ? `#s${ny}` : location.pathname + location.search);
  if (fokus) { sider[framme[0]].tabIndex = -1; sider[framme[0]].focus({ preventScroll: true }); }
}
const bla = (vei) => vis(bok.matches ? (oppslag(side) + vei) * 2 : side + vei);

album.addEventListener("click", (e) => {
  const b = e.target.closest("[data-bla]"), t = e.target.closest("[data-til]");
  if (b) {
    bla(+b.dataset.bla);
    if (!bok.matches) album.querySelector(".album-faner").scrollIntoView({ block: "start", behavior: rolig.matches ? "auto" : "smooth" });
  }
  if (t) { e.preventDefault(); vis(+t.dataset.til, { fokus: true }); }
});
document.addEventListener("keydown", (e) => {
  if (document.querySelector("dialog[open]") || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") { bla(e.key === "ArrowRight" ? 1 : -1); e.preventDefault(); }
});
let start = null;
const boka = album.querySelector(".permer");
boka.addEventListener("touchstart", (e) => { start = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
boka.addEventListener("touchend", (e) => {
  if (!start) return;
  const x = e.changedTouches[0].clientX - start[0], y = e.changedTouches[0].clientY - start[1];
  if (Math.abs(x) > 60 && Math.abs(x) > 2 * Math.abs(y)) bla(x < 0 ? 1 : -1);
}, { passive: true });
const fraAdresse = () => vis(+(location.hash.match(/^#s(\d+)$/)?.[1] ?? 0), { hopp: true });
bok.addEventListener("change", () => vis(side, { hopp: true }));
addEventListener("hashchange", fraAdresse);
fraAdresse();

// Lukk en boks ved å trykke utenfor
const lukkUtenfor = (d) => d.addEventListener("click", (e) => { if (e.target === d) d.close(); });

// Et bilde i stort, som kan snus
const ramme = document.querySelector(".vis-foto"), kort = ramme.querySelector(".kortet"), snu = ramme.querySelector("[data-snu]");
lukkUtenfor(ramme);
const sett = (bak) => {
  kort.classList.toggle("snudd", bak);
  ramme.querySelector(".foran").inert = bak;
  ramme.querySelector(".bak").setAttribute("aria-hidden", String(!bak));
  snu.textContent = bak ? "Se bildet igjen" : "Snu bildet";
};
album.addEventListener("click", (e) => {
  const f = e.target.closest(".foto");
  if (!f) return;
  const liten = f.querySelector("img"), stor = ramme.querySelector("img");
  stor.src = f.dataset.stor;
  stor.alt = liten.alt;
  stor.width = liten.getAttribute("width"); stor.height = liten.getAttribute("height");
  kort.classList.toggle("hoy", f.classList.contains("hoy"));
  ramme.querySelector(".undertekst").textContent = f.dataset.tekst;
  ramme.querySelector(".bak p").textContent = f.dataset.bak;
  snu.hidden = !f.dataset.bak;
  sett(false);
  ramme.showModal();
});
snu.addEventListener("click", () => { sett(!kort.classList.contains("snudd")); });
ramme.querySelector(".bak").setAttribute("aria-live", "polite");
ramme.querySelector("[data-lukk]").addEventListener("click", () => ramme.close());

// Binders nummer 17
const nr17 = album.querySelector(".binders");
nr17.addEventListener("click", () => {
  nr17.classList.add("funnet");
  nr17.closest(".side").querySelector(".kommentar").textContent = "Der var den! Nummer 17 holdt utklippet.";
});

// Kaninhullene
for (const d of document.querySelectorAll(".hullboks")) {
  const trinn = [...d.querySelectorAll(".etasje")];
  const ringer = Array.from({ length: trinn.length + 6 }, () => d.querySelector(".ringer").appendChild(document.createElement("i")));
  const ned = d.querySelector(".dypere-ned"), opp = d.querySelector(".opp");
  let her = 0;
  const fall = (n, fokus = true) => {
    her = n;
    trinn.forEach((t, i) => { t.className = `etasje ${i < n ? "over" : i > n ? "under" : "her"}`; t.inert = i !== n; });
    setTimeout(() => trinn.forEach((t, i) => t.classList.toggle("borte", i < her)), rolig.matches ? 0 : 750);
    // Ringene vokser mot deg når du faller. Bare størrelsen og gjennomsiktigheten endres.
    ringer.forEach((r, i) => { const k = i - n; r.style.transform = `translate(-50%,-50%) scale(${Math.pow(1.75, 4 - k).toFixed(3)})`; r.style.opacity = k < -1 ? 0 : Math.max(0, 1 - k / 7); });
    const t = trinn[n].querySelector("[data-tid]");
    d.querySelector("[data-kl]").textContent = `Kl. ${t.dataset.tid}`;
    d.querySelector("[data-m]").textContent = n ? `${t.dataset.dybde} meter ned` : "På kanten";
    ned.hidden = n === trinn.length - 1;
    opp.textContent = n === trinn.length - 1 ? "Klatre opp igjen" : "Klatre opp";
    d.scrollTop = 0;
    if (fokus) trinn[n].querySelector("h2").focus({ preventScroll: true });
  };
  ned.addEventListener("click", () => fall(her + 1));
  opp.addEventListener("click", () => d.close());
  d.fall = fall;
  for (const s of d.querySelectorAll(".svar")) s.addEventListener("click", (e) => {
    const k = e.target.closest("button");
    if (!k) return;
    [...s.children].forEach((b, i) => { b.disabled = true; if (i === +s.dataset.rett) b.classList.add("rett"); });
    k.classList.add("valgt");
    const p = s.nextElementSibling.firstElementChild;
    p.textContent = `${k.classList.contains("rett") ? "Ja!" : `Det trodde jeg også. Svaret er: ${s.children[s.dataset.rett].textContent}.`} ${p.textContent}`;
    p.hidden = false;
  });
}
album.addEventListener("click", (e) => {
  const h = e.target.closest("[data-hull]");
  if (!h) return;
  const d = document.getElementById(`hull-${h.dataset.hull}`);
  d.showModal();
  d.fall(0);
});

// Forsøket med metronomene: fem pendler med litt ulik fart. På løs planke dytter de på hverandre (Kuramoto-modellen).
{
  const f = document.querySelector(".forsok"), d = f.closest("dialog");
  const pendler = [...f.querySelectorAll("i em")], planke = f.querySelector(".planke"), sier = f.querySelector("[role=status]");
  const startKnapp = f.querySelector("[data-start]"), plankeKnapp = f.querySelector("[data-planke]");
  const fart = [3.55, 3.72, 3.6, 3.48, 3.66];
  let fase, naa = 0, kjor = 0, los = false, sagt = "";
  const nullstill = () => { fase = [0, 2.1, 4.4, 1.2, 5.3]; };
  const tegn = () => pendler.forEach((p, i) => { p.style.transform = `rotate(${(Math.sin(fase[i]) * 26).toFixed(1)}deg)`; });
  const si = (t) => { if (t !== sagt) sier.textContent = sagt = t; };
  const stopp = () => { cancelAnimationFrame(kjor); kjor = 0; startKnapp.textContent = "Start metronomene"; };
  const steg = (t) => {
    const dt = Math.min(.05, (t - naa) / 1000); naa = t;
    const x = fase.reduce((a, v) => a + Math.cos(v), 0) / 5, y = fase.reduce((a, v) => a + Math.sin(v), 0) / 5;
    const sammen = Math.hypot(x, y), midt = Math.atan2(y, x);
    fase = fase.map((v, i) => v + dt * (fart[i] + (los ? .75 * sammen * Math.sin(midt - v) : 0)));
    tegn();
    planke.style.transform = los ? `translate(${(-y * 7).toFixed(1)}px,-26px)` : "";
    si(!los ? "Tikk, takk, tikk-takk, tikk. Hver sin vei." : sammen > .96 ? "Nå går alle i takt. Ingen har bestemt det." : "Vent litt. Følg med på planken.");
    kjor = requestAnimationFrame(steg);
  };
  startKnapp.addEventListener("click", () => {
    if (kjor) return stopp();
    naa = performance.now(); startKnapp.textContent = "Stopp"; kjor = requestAnimationFrame(steg);
  });
  plankeKnapp.addEventListener("click", () => {
    los = !los;
    if (!los) nullstill();
    f.classList.toggle("los", los);
    plankeKnapp.setAttribute("aria-pressed", String(los));
    plankeKnapp.textContent = los ? "Sett planken på gulvet" : "Legg planken på boksene";
    if (!kjor) { tegn(); planke.style.transform = los ? "translate(0,-26px)" : ""; }
  });
  d.addEventListener("close", stopp);
  d.querySelector(".dypere-ned").addEventListener("click", stopp);
  nullstill(); tegn();
}
