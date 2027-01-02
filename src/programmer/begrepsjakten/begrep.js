/* Spillereglene i Begrepsjakten. Ordene står i begreper.js. Kalles fra hvert nivå: begrepsjakt(1) */
const SIDE = { R: "Ritualer", O: "Opplevelser", My: "Myter", Ma: "Materielt", E: "Etikk", L: "Lære", S: "Sosialt" };
const begrepsjakt = (nr) => {
  const { navn, mal, ord, luker, sorter, kilder } = BEGREPER[nr];
  const stokk = (a) => a.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const bare = (t) => t.replace(/<[^>]+>/g, "");

  // Møt ordet i en scene og gjett hva det betyr. Ord som lurer deg, huskes og kommer tilbake.
  const mot = ([o, t, rett, a, b, hint, husk], n) => ({ type: "egen", vis(api, videre) {
    api.sporsmal({ t, rett: "r", hint, ros: `<b>${o}:</b> ${rett}. ${husk}` }, `Hva betyr <b>${o}</b> her?`, stokk([["r", rett], ["a", a], ["b", b]]), videre, `<h1>Ord ${n + 1} av ${ord.length}</h1>${api.kort({ t })}`);
    api.scene.querySelectorAll(".valg button").forEach((k) => k.addEventListener("click", () => {
      if (k.dataset.v === "r" || (api.s.lurt ??= []).includes(n)) return;
      api.s.lurt.push(n); api.lagre();
    }));
  } });

  // Ordene som lurte deg, kommer tilbake den andre veien: fra betydningen til ordet. Er det få, fylles det på med andre.
  const tilbake = { type: "egen", vis(api, videre) {
    const lurt = api.s.lurt ?? [], andre = stokk(ord.map((_, n) => n).filter((n) => !lurt.includes(n)));
    const liste = stokk([...lurt.slice(0, 5), ...andre.slice(0, Math.max(0, 4 - lurt.length))]);
    let i = 0;
    const neste = () => {
      const n = liste[i], feil = stokk(ord.map((_, k) => k).filter((k) => k !== n)).slice(0, 2);
      api.vis(`<h1>${lurt.length ? "Ordene som lurte deg" : "Den andre veien"}</h1>${api.kort({ t: ord[n][2] + "." })}<p class="stor">Hva heter det? <small>${i + 1} av ${liste.length}</small></p>${api.knapper(stokk([n, ...feil]).map((k) => [k, ord[k][0]]))}${api.SVAR}`);
      const svar = api.scene.querySelector(".svar"), alle = [...api.scene.querySelectorAll(".valg button")];
      alle.forEach((b) => (b.onclick = () => {
        if (+b.dataset.v !== n) { b.disabled = true; api.humor("lurer"); svar.innerHTML = `<p>Det ordet betyr: ${ord[b.dataset.v][2]}.</p>`; return; }
        alle.forEach((x) => (x.disabled = true)); b.classList.add("rett");
        const ferdig = ++i === liste.length;
        if (ferdig) api.stein(); else api.humor("glad");
        api.etter(svar, ord[n][6], ferdig ? videre : neste);
      }));
    };
    neste();
  } };

  // Forklar ordene til en i klassen uten å si dem. Ordene som lurte deg, kommer først.
  const forklar = { type: "egen", vis(api, videre) {
    const lurt = api.s.lurt ?? [], velg = [...stokk(lurt), ...stokk(ord.map((_, n) => n).filter((n) => !lurt.includes(n)))].slice(0, 3);
    api.vis(`<h1>Si det uten å si det</h1><p class="stor">Snu deg til en i klassen. Forklar ett ord om gangen <b>uten å si selve ordet</b>. Klarer den andre å gjette?</p><div class="verktoy"><div class="to">${velg.map((n) => `<div><b>${ord[n][0]}</b>Bruk et eksempel, ikke en definisjon.</div>`).join("")}</div></div><p class="stor">Hvilket ord var vanskeligst å forklare? Hvorfor?</p>`);
    api.nederst("Vi har gjort det", () => { api.stein(); videre(); });
  } };

  lagSpill({ nokkel: "begrep" + nr, bilde: "skuffer", mal, lop: [
    { type: "tekst", h: navn, p: ["Ti skuffer er låst. Hvert ord du forstår, åpner en skuff.", "Du får ikke en ordliste. Du får en liten scene. Gjett hva ordet betyr ut fra det som skjer.", "Ord som lurer deg, kommer tilbake."], verktoy: [["Målet", mal]], knapp: "Åpne den første" },
    ...ord.map(mot),
    tilbake,
    { type: "prove", h: "Hvilket ord mangler?", p: "Velg ordet som passer i hver setning.", linjer: luker.map(([t, rett, a, b, hint]) => ({ t: t.replace("___", "<b>______</b>"), rett: "r", hint, valg: stokk([["r", rett], ["a", a], ["b", b]]) })), ros: "Nå <b>bruker</b> du ordene, og det er vanskeligere enn å kjenne dem igjen." },
    { type: "prove", h: "Hvor hører det hjemme?", p: "ROMMELS er sju sider av en religion. Hvilken side er dette?", linjer: sorter.map(([t, rett, a, b, hint]) => ({ t, rett, hint, valg: stokk([rett, a, b]).map((k) => [k, SIDE[k]]) })), ros: "<b>R</b>itualer, <b>O</b>pplevelser, <b>M</b>yter, <b>M</b>aterielt, <b>E</b>tikk, <b>L</b>ære, <b>S</b>osialt." },
    forklar,
    { type: "slutt", laert: ord.map(([o, , def, , , , husk], n) => [o, `${def}. ${bare(husk)}`, (s) => ((s.lurt ?? []).includes(n) ? "Dette ordet lurte deg litt. Ta en ekstra titt." : "Du fant det på første forsøk.")]),
      kan: { nei: "Det er greit. Ord må møtes flere ganger før de sitter. Spill nivået igjen i morgen.", vei: "Velg de to ordene du er minst sikker på. Lag en setning med hvert av dem.", ja: "Test deg selv: Forklar tre av ordene til noen hjemme i kveld." },
      kilder: [...kilder, ["Scenene", "funnet på til spillet"]] },
  ] });
};
