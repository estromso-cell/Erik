/* Gitarhalsen som Gripebrettet og Akkordvinduet deler. Streng 1 ligger øverst, som i tabulatur. */
const KRYSS = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
const BE = ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"];
let bruk = KRYSS;
const pc = (n, f) => (MIDI[n] + f) % 12;
const tone = (n, f) => bruk[pc(n, f)];
const sted = (n, f) => (f ? `streng ${n}, ${f}. bånd` : `streng ${n}, løs`);
const alleRuter = (maks) => STRENG.flatMap((n) => Array.from({ length: maks + 1 }, (_, f) => ({ n, f })));
const liten = matchMedia("(max-width:760px)");

/* ---------- tegningen av halsen ---------- */
const X0 = 42, SADEL = 104, Y0 = 32, RH = 50;
class Brett {
  constructor(id, maks, { pek, velg, tall = false, fradrag = 375 }) {
    Object.assign(this, { svg: $(id), maks, pek, velg, tall, fradrag, her: null });
    let peker = "mouse";
    const s = this.svg;
    s.addEventListener("pointerdown", (e) => (peker = e.pointerType), true);
    s.addEventListener("mousedown", (e) => e.preventDefault());
    s.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && document.activeElement !== s && document.activeElement?.blur());
    s.addEventListener("pointermove", (e) => e.pointerType !== "touch" && this.flytt(this.rute(e)));
    s.addEventListener("pointerleave", (e) => e.pointerType !== "touch" && this.flytt(null));
    s.addEventListener("click", (e) => {
      const ett = e.target.closest(".ett"), r = ett ? this.her : this.rute(e);
      if (!ett) this.her = r;
      this.velg(r, { touch: peker === "touch", ett: ett && +ett.dataset.pc });
    });
    s.addEventListener("keydown", (e) => {
      const p = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
      if (p) {
        const h = this.her || { n: 1, f: 0 };
        this.flytt(this.her ? { n: Math.max(1, Math.min(6, h.n + p[0])), f: Math.max(0, Math.min(this.maks, h.f + p[1])) } : h);
      } else if (e.key === "Enter" && this.her) this.velg(this.her, {});
      else return;
      e.preventDefault();
    });
  }
  get bredde() { return liten.matches ? 62 : { 5: 148, 7: 106, 12: 62 }[this.maks]; }
  x(f) { return f ? SADEL + (f - 0.5) * this.bredde : (X0 + SADEL) / 2; }
  y(n) { return Y0 + (n - 0.5) * RH; }
  w(f) { return f ? this.bredde : SADEL - X0; }
  rute(e) {
    const r = this.svg.getBoundingClientRect(), k = this.vb / r.width;
    const x = (e.clientX - r.left) * k, n = Math.floor(((e.clientY - r.top) * k - Y0) / RH) + 1;
    const f = x < SADEL ? 0 : Math.floor((x - SADEL) / this.bredde) + 1;
    if (this.tall && f && n < 1 && f <= this.maks) return { n: 0, f }; // båndtallet øverst
    return x > X0 && n > 0 && n < 7 && f <= this.maks ? { n, f } : null;
  }
  flytt(r) {
    if (r?.n === this.her?.n && r?.f === this.her?.f) return;
    this.her = r;
    this.pek(r);
  }
  ramme() {
    const hoyre = SADEL + this.maks * this.bredde, bunn = Y0 + 6 * RH;
    this.vb = hoyre + 8;
    let s = `<rect class="tre" x="${X0}" y="${Y0}" width="${hoyre - X0}" height="${6 * RH}" rx="6"/><g class="ruter"></g>`;
    for (const f of [3, 5, 7, 9]) if (f <= this.maks) s += `<circle class="prikkmerke" cx="${this.x(f)}" cy="${Y0 + 3 * RH}" r="8"/>`;
    if (this.maks === 12) for (const r of [2, 4]) s += `<circle class="prikkmerke" cx="${this.x(12)}" cy="${Y0 + r * RH}" r="8"/>`;
    for (let f = 0; f <= this.maks; f++) {
      s += `<text class="nr${[3, 5, 7, 9, 12].includes(f) ? " merke" : ""}" x="${this.x(f)}" y="20">${f || "løs"}</text>`;
      if (f) s += `<line class="linje" x1="${SADEL + f * this.bredde}" x2="${SADEL + f * this.bredde}" y1="${Y0}" y2="${bunn}"/>`;
    }
    for (const n of STRENG) s += `<text class="nr" x="20" y="${this.y(n) + 5}">${n}</text><line class="snor" x1="${X0}" x2="${hoyre}" y1="${this.y(n)}" y2="${this.y(n)}" stroke-width="${1 + n * 0.4}"/>`;
    s += `<line class="sadel" x1="${SADEL}" x2="${SADEL}" y1="${Y0}" y2="${bunn}"/><g class="tegn"></g><g class="velg"></g>`;
    this.svg.setAttribute("viewBox", `0 0 ${this.vb} ${bunn + 8}`);
    // Får plass i høyden på PC, og blas sidelengs på mobil når det er mange bånd
    this.svg.style.maxWidth = liten.matches ? "none" : `calc((100vh - ${this.fradrag}px) * ${(this.vb / (bunn + 8)).toFixed(3)})`;
    this.svg.style.minWidth = liten.matches ? { 5: 0, 7: 480, 12: 780 }[this.maks] + "px" : "min(100%,620px)";
    this.svg.innerHTML = s;
  }
  lag(navn, html) { this.svg.querySelector("." + navn).innerHTML = html; }
  bakgrunn(n, f, kl) { return `<rect class="rute ${kl}" x="${this.x(f) - this.w(f) / 2}" y="${Y0 + (n - 1) * RH}" width="${this.w(f)}" height="${RH}"/>`; }
  /* Et tonenavn, med en lapp bak så strengen ikke går gjennom bokstaven */
  navn(n, f, kl = "", lapp = "lapp", tekst = tone(n, f)) {
    const x = this.x(f), y = this.y(n);
    return `<rect class="${lapp} ${kl}" x="${x - 20}" y="${y - 16}" width="40" height="32" rx="16"/><text class="tone ${kl}" x="${x}" y="${y + 6.5}">${tekst}</text>`;
  }
}
