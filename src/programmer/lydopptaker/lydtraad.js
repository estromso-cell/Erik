// Kjører i nettleserens lydtråd: henter lyd fra mikrofonen, og hindrer at lyden sprekker.
registerProcessor("opptak", class extends AudioWorkletProcessor {
  bit = new Float32Array(2048);
  n = 0;
  process([inn]) {
    if (!inn.length) return true;
    for (let i = 0; i < inn[0].length; i++) {
      let v = 0;
      for (const kanal of inn) v += kanal[i];
      this.bit[this.n++] = v / inn.length;
      if (this.n === this.bit.length) {
        this.port.postMessage(this.bit, [this.bit.buffer]);
        this.bit = new Float32Array(2048);
        this.n = 0;
      }
    }
    return true;
  }
});

// Ser 5 ms fram i tid og skrur ned akkurat nok før en topp som er for høy
const L = 256, TAK = 0.94;
registerProcessor("begrenser", class extends AudioWorkletProcessor {
  lyd = new Float32Array(L);
  snitt = new Float32Array(L).fill(1);
  sum = L;
  ko = []; // laveste demping de siste L prøvene
  r = 1;
  t = 0;
  process([inn], [ut]) {
    if (!inn.length) return false;
    const x = inn[0], y = ut[0];
    for (let i = 0; i < x.length; i++, this.t++) {
      const g = Math.min(1, TAK / Math.max(1e-9, Math.abs(x[i])));
      while (this.ko.length && this.ko.at(-1)[1] >= g) this.ko.pop();
      this.ko.push([this.t, g]);
      if (this.ko[0][0] < this.t - L) this.ko.shift();
      this.r = Math.min(this.ko[0][1], this.r + (1 - this.r) * 0.0002);
      const p = this.t % L;
      this.sum += this.r - this.snitt[p];
      this.snitt[p] = this.r;
      y[i] = (this.lyd[p] * this.sum) / L;
      this.lyd[p] = x[i];
    }
    return true;
  }
});
