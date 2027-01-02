// Klokka i snarveislinjen
const klokke = document.querySelector(".klokke");
const tikk = () => {
  const n = new Date();
  klokke.textContent = [n.getHours(), n.getMinutes()].map((t) => String(t).padStart(2, "0")).join(":");
};
tikk();
klokke.hidden = false;
setInterval(tikk, 5000);

// Bakgrunnslyset følger faget til det man peker på, ellers faget på siden eller i søket
const lys = [...document.querySelectorAll(".lys i")];
let hvile = document.querySelector(".lys .paa").dataset.lys;
let vent;
const tenn = (fag) => {
  clearTimeout(vent);
  for (const l of lys) l.classList.toggle("paa", l.dataset.lys === fag);
};
const pek = (e) => {
  const fag = e.target.closest("[data-fag]")?.dataset.fag;
  if (fag) return tenn(fag);
  clearTimeout(vent);
  vent = setTimeout(() => tenn(hvile), 150);
};
document.addEventListener("pointerover", pek, { passive: true });
document.addEventListener("focusin", pek);
document.documentElement.addEventListener("pointerleave", () => tenn(hvile));

// Navnelapp ved siden av menyen når man peker med mus eller bruker tastatur
const lapp = document.createElement("div");
lapp.className = "navnelapp";
lapp.setAttribute("aria-hidden", "true");
document.body.append(lapp);
const visLapp = (e) => {
  const k = e.target.closest?.(".dokk a,.dokk button");
  const ja = k && (e.type === "focusin" ? k.matches(":focus-visible") : e.pointerType === "mouse");
  lapp.classList.toggle("vis", !!ja);
  if (!ja) return;
  k.removeAttribute("title"); // ellers viser nettleseren navnet en gang til
  lapp.textContent = k.getAttribute("aria-label");
  const r = k.getBoundingClientRect();
  lapp.style.top = `${r.top + r.height / 2}px`;
};
document.addEventListener("pointerover", visLapp, { passive: true });
document.addEventListener("focusin", visLapp);
document.documentElement.addEventListener("pointerleave", () => lapp.classList.remove("vis"));

// Fagnavnet øverst tones bort når man ruller, så det ikke blandes med innholdet. Menyen viser fortsatt faget.
const rull = () => document.body.classList.toggle("rullet", scrollY > 8);
addEventListener("scroll", rull, { passive: true });
rull();

// Piler på radene som blas sidelengs, bare når det er mer å se
for (const rad of document.querySelectorAll(".bla")) {
  const piler = [["Forrige", -1], ["Neste", 1]].map(([navn, vei]) => {
    const k = document.createElement("button");
    k.type = "button";
    k.setAttribute("aria-label", navn);
    k.innerHTML = '<svg class="pil" viewBox="0 0 12 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m2 2 8 8-8 8"/></svg>';
    k.onclick = () => rad.scrollBy({ left: vei * rad.clientWidth * 0.8 });
    return k;
  });
  const boks = document.createElement("div");
  boks.className = "piler";
  boks.append(...piler);
  rad.before(boks);
  const sjekk = () => {
    boks.hidden = rad.scrollWidth <= rad.clientWidth + 2;
    piler[0].disabled = rad.scrollLeft < 2;
    piler[1].disabled = rad.scrollLeft + rad.clientWidth > rad.scrollWidth - 2;
  };
  rad.addEventListener("scroll", sjekk, { passive: true });
  new ResizeObserver(sjekk).observe(rad);
}

// «Kan du dette, har du god kontroll»: teller kryssene og husker dem i elevens egen nettleser
const kontroll = document.getElementById("kontroll");
if (kontroll) {
  const kryss = [...kontroll.querySelectorAll("input")];
  const teller = kontroll.querySelector(".teller");
  const nokkel = `kontroll:${location.pathname.split("/").pop()}`;
  const punkt = (k) => k.nextElementSibling.textContent;
  let husket = [];
  try { husket = JSON.parse(localStorage.getItem(nokkel)) ?? []; } catch {}
  for (const k of kryss) k.checked = husket.includes(punkt(k));
  const tell = () => {
    const n = kryss.filter((k) => k.checked).length;
    teller.textContent = n === kryss.length ? `${n} av ${n}. Du har god kontroll på hele emnet!` : `${n} av ${kryss.length} punkter`;
    teller.classList.toggle("alt", n === kryss.length);
  };
  kontroll.addEventListener("change", () => {
    tell();
    try { localStorage.setItem(nokkel, JSON.stringify(kryss.filter((k) => k.checked).map(punkt))); } catch {}
  });
  teller.hidden = false;
  tell();
}

// Dilemmaene: velg først, hør på filosofen, og velg igjen når én ting er forandret. Ingenting lagres.
for (const o of document.querySelectorAll(".ovelse")) {
  const [forste, andre] = o.querySelectorAll(".valg");
  const trinn2 = o.querySelector(".trinn2");
  const trinn3 = o.querySelector(".trinn3");
  const utfall = o.querySelector(".utfall");
  const igjen = o.querySelector(".igjen");
  const grupper = [forste, andre].map((g) => [...g.children]);
  const valgt = (g) => g.findIndex((k) => k.getAttribute("aria-pressed") === "true");
  const vis = () => {
    const [en, to] = grupper.map(valgt);
    trinn2.hidden = igjen.hidden = en < 0;
    trinn3.hidden = to < 0;
    utfall.textContent = to < 0 ? "" : en === to ? "Du holdt fast på valget ditt. Hva var den viktigste grunnen?" : "Du skiftet mening. Hva var det som avgjorde?";
  };
  for (const g of grupper) for (const k of g) k.addEventListener("click", () => {
    const ny = trinn2.hidden;
    for (const x of g) x.setAttribute("aria-pressed", x === k);
    vis();
    if (ny) trinn2.focus({ preventScroll: true });
  });
  igjen.addEventListener("click", () => {
    for (const k of grupper.flat()) k.setAttribute("aria-pressed", false);
    vis();
    grupper[0][0].focus();
  });
  vis();
}

// Rommet til Professor Storm (KRLE): trykk på en ting, så sier han noe om den
const ting = document.querySelectorAll(".ting");
if (ting.length) {
  const figur = document.querySelector(".rommet .professor img");
  const sier = document.querySelector(".rommet .sier");
  const forst = [figur.src, sier.textContent];
  for (const t of ting) t.addEventListener("click", () => {
    const igjen = t.getAttribute("aria-pressed") === "true";
    for (const x of ting) x.setAttribute("aria-pressed", x === t && !igjen);
    figur.src = igjen ? forst[0] : figur.src.replace(/\d\d\.webp/, `${t.dataset.u}.webp`);
    sier.textContent = igjen ? forst[1] : t.dataset.sier;
  });
}

// Søk
const felt = document.getElementById("sokefelt");
if (felt) {
  const knapper = [...document.querySelectorAll(".fagvalg button")];
  const rader = [...document.querySelectorAll("#treff>li")];
  let fag = "";
  const vis = () => {
    const q = felt.value.trim().toLowerCase();
    let antall = 0;
    for (const r of rader) {
      // Artikler i et tema ligger bak temaet, men dukker opp når man søker etter dem
      const ja = (q || !("tema" in r.dataset)) && (!fag || r.dataset.fag === fag) && r.textContent.toLowerCase().includes(q);
      r.hidden = !ja;
      antall += ja;
    }
    const tomt = document.getElementById("tomt");
    tomt.hidden = antall > 0;
    tomt.textContent = fag && !q ? `Her er det ikke noe ennå. ${fag} fylles på etter hvert.` : "Ingen treff. Prøv et annet ord eller velg «Alle fag».";
    for (const k of knapper) k.setAttribute("aria-pressed", k.dataset.fag === fag);
    if (hvile !== fag) tenn((hvile = fag));
  };
  const fraAdresse = () => {
    const navn = decodeURIComponent(location.hash.slice(1));
    if (knapper.some((k) => k.dataset.fag === navn)) fag = navn;
    vis();
  };
  felt.addEventListener("input", vis);
  for (const k of knapper) k.addEventListener("click", () => { fag = k.dataset.fag; vis(); });
  addEventListener("hashchange", fraAdresse);
  fraAdresse();
}
