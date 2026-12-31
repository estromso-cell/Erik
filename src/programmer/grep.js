/* Et grep på gitarhalsen: fingre, barre og mutede strenger. Deles av Akkordvinduet og Akkordjakten.
   sett[streng] er tom (løs), "X" (mutet) eller båndet fingeren står i. barre er båndet pekefingeren dekker, eller 0. */
let sett = {}, barre = 0;
const baand = (n, g = sett, b = barre) => (g[n] === "X" ? null : Math.max(g[n] || 0, b));

/* Hva grepet blir når man trykker på r. null betyr at barregrepet allerede dekker punktet. */
function etter(r, fra = sett, b = barre) {
  const g = { ...fra };
  if (r.n === 0) {
    b = b === r.f ? 0 : r.f;
    for (const n of STRENG) if (g[n] <= b) delete g[n];
  } else if (r.f === 0) {
    if (g[r.n]) delete g[r.n];
    else g[r.n] = "X";
  } else if (g[r.n] === r.f) delete g[r.n];
  else if (r.f < b) return null;
  else if (r.f === b) { if (g[r.n]) delete g[r.n]; else return null; }
  else g[r.n] = r.f;
  return { g, b };
}
function vanskelig(g = sett, b = barre) {
  const fingre = STRENG.filter((n) => g[n] > 0).map((n) => g[n]), antall = fingre.length + (b ? 1 : 0), alle = b ? [...fingre, b] : fingre;
  if (antall > 4) return `Dette krever ${antall} fingre. Prøv barre, eller ta bort en finger.`;
  return alle.length && Math.max(...alle) - Math.min(...alle) > 3 ? "Fingrene står langt fra hverandre, så dette er vanskelig å ta." : "";
}
let ur = [];
function hor() {
  ur.forEach(clearTimeout);
  ur = STRENG.filter((n) => baand(n) !== null).map((n, i) => setTimeout(() => slaa(n, { band: baand(n) }), i * 45));
}

/* Brettet med båndtall som kan trykkes på, og tastene X, O og B */
class Grepsbrett extends Brett {
  constructor(id, valg) { super(id, 12, { tall: true, ...valg }); }
  stang(f, kl = "") { return `<rect class="stang ${kl}" x="${this.x(f) - 23}" y="${this.y(1) - 21}" width="46" height="${5 * RH + 42}" rx="23"/>`; }
  mutet(n) { return `<circle class="lapp" cx="${this.x(0)}" cy="${this.y(n)}" r="17"/><text class="mutet" x="${this.x(0)}" y="${this.y(n) + 8}">✕</text>`; }
  ramme() {
    super.ramme();
    this.lag("ruter", Array.from({ length: 12 }, (_, i) => `<rect class="tallpille" x="${this.x(i + 1) - 19}" y="2" width="38" height="26" rx="13"/>`).join(""));
  }
  /* Tegner grepet. klasse(pc, f) og navnPaa(pc) bestemmer farge og navn. */
  tegn(bak, klasse, navnPaa) {
    let s = bak + (barre ? this.stang(barre) : "");
    for (const n of STRENG) {
      const f = baand(n);
      s += f === null ? this.mutet(n) : this.navn(n, f, "", klasse(pc(n, f), f), navnPaa(pc(n, f)));
    }
    this.lag("tegn", s);
    this.svg.querySelectorAll(".tallpille").forEach((x, i) => x.classList.toggle("paa", i + 1 === barre));
  }
  /* Viser hva som skjer hvis man trykker på r */
  forslag(r, navn, g = sett, b = barre) {
    const tar = r?.n && (r.f === 0 || g[r.n] === r.f);
    this.lag("velg", !r || !etter(r, g, b) ? "" : r.n === 0 ? (b === r.f ? "" : this.stang(r.f, "kan"))
      : tar ? `<rect class="ring" x="${this.x(r.f) - 23}" y="${this.y(r.n) - 20}" width="46" height="40" rx="20"/>` : this.navn(r.n, r.f, "", "kan", navn));
  }
  /* foer() kjøres før tasten virker, etterpaa() når grepet er endret */
  taster(etterpaa, foer = () => {}) {
    document.addEventListener("keydown", (e) => {
      const r = this.her, t = e.key.toLowerCase();
      if (!r || e.ctrlKey || e.metaKey || e.altKey || !(t === "b" ? r.f : (t === "x" || t === "o") && r.n)) return;
      foer();
      if (t === "x") sett[r.n] = "X";
      else if (t === "o") delete sett[r.n];
      else ({ g: sett, b: barre } = etter({ n: 0, f: r.f }));
      etterpaa(r);
    });
  }
}
