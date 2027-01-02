// Tilbakeknappen: ett trykk fører tilbake til siden eleven kom fra, til det samme stedet på siden.
// Den legges inn på alle sider når nettsiden bygges (tilbakePaaAlle i eleventy.config.js), også i appene og spillene.
// Sporet ligger bare i denne fanen og forsvinner når den lukkes.
(() => {
  const rot = new URL(".", document.currentScript.src).pathname;
  const rydd = (adr) => new URL(adr, location.href).pathname.replace(/index\.html$/, "");
  const her = rydd(location.href);
  const app = her.startsWith(`${rot}programmer/`);
  const engelsk = document.documentElement.lang.startsWith("en");
  const alle = (valg) => [...document.querySelectorAll(valg)];
  const les = () => { try { return JSON.parse(sessionStorage.getItem("spor")) ?? []; } catch { return []; } };
  const skriv = (s) => { try { sessionStorage.setItem("spor", JSON.stringify(s.slice(-60))); } catch {} };

  // Hvert sted i sporet: a = adressen, n = navnet, y = hvor langt ned, og det som var åpnet eller skrevet
  const minside = () => {
    const sted = { a: location.href, n: her === rot ? "forsiden" : document.title.replace(/ – [^–]*$/, ""), y: scrollY };
    if (!app) {
      sted.apne = alle("details").map((d) => d.open);
      sted.rader = alle(".bla").map((r) => r.scrollLeft);
      sted.sok = document.getElementById("sokefelt")?.value;
      sted.fag = document.querySelector('.fagvalg [aria-pressed="true"]')?.dataset.fag;
    }
    return sted;
  };
  const legg = (sted) => {
    if (!app) {
      alle("details").forEach((d, i) => { d.open = sted.apne?.[i] ?? d.open; });
      const felt = document.getElementById("sokefelt");
      if (felt) {
        alle(".fagvalg button").find((k) => k.dataset.fag === sted.fag)?.click();
        felt.value = sted.sok ?? "";
        felt.dispatchEvent(new Event("input"));
      }
      alle(".bla").forEach((r, i) => { r.scrollLeft = sted.rader?.[i] ?? 0; });
    }
    scrollTo({ top: sted.y, behavior: "instant" });
  };

  // Kom vi hit ved å gå tilbake, kortes sporet ned. Ellers blir denne siden lagt til.
  function ankomst(tilbake) {
    const spor = les();
    const i = tilbake ? spor.findLastIndex((s) => rydd(s.a) === her) : -1;
    const gammel = i >= 0 ? spor[i] : null;
    if (gammel) spor.length = i + 1;
    else if (!spor.length || rydd(spor.at(-1).a) !== her) {
      // Åpnet i en ny fane fra en av våre egne sider
      if (!spor.length && document.referrer.startsWith(location.origin + rot) && rydd(document.referrer) !== her) spor.push({ a: document.referrer, n: "", y: 0 });
      spor.push(minside());
    }
    skriv(spor);
    vis(spor.at(-2));
    return gammel;
  }

  const knapp = document.createElement("button");
  knapp.type = "button";
  knapp.className = "tilbakeknapp";
  knapp.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 5 3 12l7 7M3.500 12H21"/></svg><span></span>';
  let maal;
  function vis(forrige) {
    maal = forrige;
    knapp.hidden = !forrige;
    if (!forrige) return;
    const navn = engelsk ? (forrige.n === "forsiden" ? "the front page" : forrige.n) : forrige.n;
    knapp.lastChild.textContent = (engelsk ? "Back" : "Tilbake") + (navn ? `${engelsk ? " to" : " til"} ${navn}` : "");
  }
  knapp.addEventListener("click", () => {
    // Går tilbake i nettleserens egen historikk når det er mulig, så et spill fortsetter der det var.
    // Flere visninger inne i den samme appen hoppes over.
    if (rydd(maal.a) === her && !app) {
      const spor = les();
      const sted = maal;
      spor.pop();
      skriv(spor);
      vis(spor.at(-2));
      return legg(sted);
    }
    const nav = window.navigation;
    const steg = nav?.currentEntry && nav.entries().slice(0, nav.currentEntry.index).findLast((e) => e.url && rydd(e.url) === rydd(maal.a));
    if (steg) return void nav.traverseTo(steg.key);
    try { sessionStorage.setItem("gaar-tilbake", "1"); } catch {}
    location.href = maal.a;
  });
  document.querySelector(".topp, body > header")?.prepend(knapp);

  // Hopp til et annet sted på den samme siden, for eksempel «Kan du dette, har du god kontroll», teller også som en lenke
  addEventListener("click", (e) => {
    const lenke = e.target.closest?.('a[href*="#"]:not(.hopp)');
    if (app || !lenke || e.ctrlKey || e.metaKey || e.shiftKey || lenke.target || lenke.origin !== location.origin || rydd(lenke.href) !== her) return;
    const spor = les();
    spor[Math.max(spor.length - 1, 0)] = minside();
    spor.push(minside());
    skriv(spor);
    vis(spor.at(-2));
  });

  let egen = false;
  try { egen = !!sessionStorage.getItem("gaar-tilbake"); sessionStorage.removeItem("gaar-tilbake"); } catch {}
  const gammel = ankomst(egen || performance.getEntriesByType("navigation")[0]?.type === "back_forward");
  if (gammel) {
    legg(gammel);
    // Bilder og skrift kan flytte på siden. Da rettes stedet én gang til, hvis eleven ikke har begynt å rulle.
    const y = scrollY;
    addEventListener("load", () => setTimeout(() => { if (Math.abs(scrollY - y) < 200) scrollTo({ top: gammel.y, behavior: "instant" }); }), { once: true });
  }
  addEventListener("pagehide", () => {
    const spor = les();
    if (spor.length && rydd(spor.at(-1).a) === her) { spor[spor.length - 1] = minside(); skriv(spor); }
  });
  addEventListener("pageshow", (e) => { if (e.persisted) ankomst(true); });
})();
