// Procedural audio (WebAudio): adaptive music (village / danger / battle), ambience and sound effects.
// Original, synthesised placeholders — designed to be replaced by recorded African-inspired instrumentation.
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16];

export class Audio {
  constructor(settings) {
    this.settings = settings; this.ctx = null; this.mode = 'village'; this.step = 0; this.next = 0;
  }
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.music = this.ctx.createGain(); this.sfxG = this.ctx.createGain(); this.amb = this.ctx.createGain();
      this.music.connect(this.ctx.destination); this.sfxG.connect(this.ctx.destination); this.amb.connect(this.ctx.destination);
      this.noiseBuf = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.applyVolumes();
      this.startAmbience();
    } catch (e) { console.warn('audio unavailable', e); }
  }
  applyVolumes() { if (!this.ctx) return; this.music.gain.value = this.settings.music * 0.5; this.sfxG.gain.value = this.settings.sfx * 0.6; this.amb.gain.value = this.settings.sfx * 0.25; }
  setMode(m) { this.mode = m; }
  startAmbience() {
    // wind / river bed
    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
    const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500;
    const g = this.ctx.createGain(); g.gain.value = 0.25;
    src.connect(f).connect(g).connect(this.amb); src.start();
  }
  tone(freq, t, dur, type = 'sine', vol = 0.2, dest = this.music, attack = 0.005) {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(dest); o.start(t); o.stop(t + dur + 0.05);
  }
  drum(t, freq = 90, vol = 0.5, dest = this.music, dur = 0.35) {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.frequency.setValueAtTime(freq * 2, t); o.frequency.exponentialRampToValueAtTime(freq, t + 0.06);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(dest); o.start(t); o.stop(t + dur + 0.05);
  }
  noise(t, dur, freq, vol, dest = this.sfxG, type = 'bandpass') {
    const s = this.ctx.createBufferSource(); s.buffer = this.noiseBuf;
    const f = this.ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = 0.8;
    const g = this.ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(dest); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }
  // scheduler: call every frame
  update() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    if (this.next < now) this.next = now + 0.05;
    const bpm = this.mode === 'battle' ? 124 : this.mode === 'danger' ? 104 : 88;
    const sixteenth = 60 / bpm / 4;
    while (this.next < now + 0.2) {
      const s = this.step % 32, t = this.next;
      const root = this.mode === 'village' ? 220 : 196;
      if (this.mode === 'village') {
        // marimba-like pentatonic melody over a soft hand-drum pattern
        if (s % 8 === 0) this.drum(t, 70, 0.35);
        if (s % 8 === 6) this.drum(t, 140, 0.12);
        if ([0, 3, 6, 10, 12, 16, 19, 22, 26, 28].includes(s)) {
          const n = PENTA[(s * 7 + Math.floor(this.step / 32) * 3) % PENTA.length];
          this.tone(root * Math.pow(2, n / 12), t, 0.5, 'triangle', 0.08);
          this.tone(root * 2 * Math.pow(2, n / 12), t, 0.25, 'sine', 0.03);
        }
        if (s === 0) this.tone(root / 2, t, 2.5, 'sine', 0.05, this.music, 0.3);
      } else {
        // war drums: driving low drums + shaker, rising tension
        if (s % 4 === 0) this.drum(t, 60, 0.6);
        if (s % 8 === 3 || s % 8 === 6) this.drum(t, 95, 0.35);
        if (this.mode === 'battle' && s % 2 === 1) this.noise(t, 0.05, 6000, 0.06, this.music, 'highpass');
        if (s % 16 === 0) this.tone(root / 2, t, 1.6, 'sawtooth', 0.025, this.music, 0.2);
        if (this.mode === 'battle' && [0, 4, 8, 14].includes(s % 16)) this.tone(root * Math.pow(2, PENTA[(s / 2) % 5] / 12), t, 0.3, 'square', 0.025);
      }
      this.next += sixteenth; this.step++;
    }
    // birds
    if (this.mode === 'village' && Math.random() < 0.004) { const t = now + 0.05, f = 2200 + Math.random() * 1500; for (let i = 0; i < 3; i++) this.tone(f + i * 200, t + i * 0.09, 0.08, 'sine', 0.04, this.amb); }
  }
  sfx(name) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    if (this.last?.[name] && t - this.last[name] < 0.05) return;
    (this.last ||= {})[name] = t;
    switch (name) {
      case 'click': this.tone(880, t, 0.06, 'triangle', 0.15, this.sfxG); break;
      case 'coin': this.tone(1320, t, 0.12, 'square', 0.08, this.sfxG); this.tone(1760, t + 0.07, 0.18, 'square', 0.08, this.sfxG); break;
      case 'build': for (let i = 0; i < 3; i++) this.noise(t + i * 0.12, 0.08, 900, 0.4); break;
      case 'upgrade': [0, 4, 7, 12].forEach((n, i) => this.tone(440 * Math.pow(2, n / 12), t + i * 0.08, 0.35, 'triangle', 0.15, this.sfxG)); break;
      case 'bow': this.noise(t, 0.12, 2500, 0.25); break;
      case 'gun': this.noise(t, 0.25, 800, 0.6, this.sfxG, 'lowpass'); break;
      case 'cannon': this.drum(t, 40, 0.9, this.sfxG, 0.6); this.noise(t, 0.4, 300, 0.6, this.sfxG, 'lowpass'); break;
      case 'orb': this.tone(660, t, 0.3, 'sine', 0.1, this.sfxG); this.tone(990, t + 0.05, 0.3, 'sine', 0.06, this.sfxG); break;
      case 'hit': this.noise(t, 0.07, 1500, 0.3); break;
      case 'hitWood': this.drum(t, 180, 0.3, this.sfxG, 0.12); break;
      case 'smash': this.drum(t, 70, 0.6, this.sfxG, 0.25); this.noise(t, 0.15, 400, 0.4); break;
      case 'collapse': this.noise(t, 0.9, 250, 0.8, this.sfxG, 'lowpass'); this.drum(t, 45, 0.7, this.sfxG, 0.5); break;
      case 'death': this.tone(220, t, 0.25, 'sawtooth', 0.04, this.sfxG); break;
      case 'heal': this.tone(1046, t, 0.3, 'sine', 0.07, this.sfxG); break;
      case 'horn': this.tone(146, t, 1.4, 'sawtooth', 0.12, this.sfxG, 0.15); this.tone(220, t + 0.2, 1.2, 'sawtooth', 0.08, this.sfxG, 0.15); break;
      case 'victory': [0, 4, 7, 12, 16].forEach((n, i) => this.tone(330 * Math.pow(2, n / 12), t + i * 0.13, 0.6, 'triangle', 0.18, this.sfxG)); break;
      case 'defeat': [7, 3, 0].forEach((n, i) => this.tone(220 * Math.pow(2, n / 12), t + i * 0.25, 0.7, 'triangle', 0.15, this.sfxG)); break;
      case 'thunder': this.noise(t, 1.2, 150, 1.0, this.sfxG, 'lowpass'); this.noise(t, 0.2, 3000, 0.5); break;
      case 'ability': this.tone(523, t, 0.4, 'sine', 0.12, this.sfxG); this.tone(784, t + 0.1, 0.5, 'sine', 0.1, this.sfxG); break;
      case 'error': this.tone(160, t, 0.2, 'square', 0.1, this.sfxG); break;
      case 'deploy': this.drum(t, 120, 0.25, this.sfxG, 0.1); break;
    }
  }
}
