import { AMBIENT_LOOP_SECONDS, AMBIENT_SRC, VOICE_SRC, VoiceId } from './scene';

const MUSIC_LEVEL = 0.32;
const MUSIC_DUCKED = 0.1;
const VOICE_TAIL_FADE = 0.08;
const VOICE_STOP_FADE = 0.12;
const MUSIC_STOP_MS = 420;

type Ctx = AudioContext;

/**
 * Netrunner audio: one AudioContext, three buses (music / voice / sfx).
 * Voice clips load on demand. The ambient loop is sample-accurate, voice
 * lines duck the music, and UI sounds are synthesized here.
 * Must be created from a user gesture (autoplay policy).
 */
export class NetrunnerAudio {
  private ctx: Ctx;
  private master: GainNode;
  private music: GainNode;
  private voice: GainNode;
  private sfx: GainNode;
  private buffers = new Map<string, Promise<AudioBuffer>>();
  private musicVersion = 0;
  private voiceVersion = 0;
  private musicSrc: AudioBufferSourceNode | null = null;
  private musicStopping: Promise<void> | null = null;
  private voiceSrc: AudioBufferSourceNode | null = null;
  private voiceEnv: GainNode | null = null;
  private noise: AudioBuffer;
  private closed = false;

  constructor() {
    const AC: typeof AudioContext =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.9;
    this.master.connect(this.ctx.destination);

    this.music = this.ctx.createGain();
    this.music.gain.value = 0;
    this.music.connect(this.master);

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 140;
    const presence = this.ctx.createBiquadFilter();
    presence.type = 'peaking';
    presence.frequency.value = 2600;
    presence.Q.value = 0.9;
    presence.gain.value = 3;
    this.voice = this.ctx.createGain();
    this.voice.gain.value = 1;
    this.voice.connect(hp);
    hp.connect(presence);
    presence.connect(this.master);

    this.sfx = this.ctx.createGain();
    this.sfx.gain.value = 0.22;
    this.sfx.connect(this.master);

    const len = Math.floor(this.ctx.sampleRate * 0.4);
    this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
  }

  resume() {
    if (this.closed) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  suspend() {
    if (this.closed) return;
    if (this.ctx.state === 'running') void this.ctx.suspend();
  }

  private load(url: string): Promise<AudioBuffer> {
    let p = this.buffers.get(url);
    if (!p) {
      p = fetch(url)
        .then((r) => {
          if (!r.ok) throw new Error(`audio ${r.status}`);
          return r.arrayBuffer();
        })
        .then((ab) => this.ctx.decodeAudioData(ab));
      this.buffers.set(url, p);
      p.catch(() => this.buffers.delete(url));
    }
    return p;
  }

  async startMusic() {
    if (this.closed) return;
    if (this.musicStopping) await this.musicStopping;
    const version = ++this.musicVersion;
    if (this.musicSrc) return;
    const probe = document.createElement('audio');
    const useOgg = probe.canPlayType('audio/ogg; codecs="opus"') !== '';
    let buf: AudioBuffer;
    try {
      buf = await this.load(useOgg ? AMBIENT_SRC.ogg : AMBIENT_SRC.mp3);
    } catch {
      buf = await this.load(AMBIENT_SRC.mp3);
    }
    if (this.closed || this.musicSrc || version !== this.musicVersion) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const pad = Math.max(0, buf.duration - AMBIENT_LOOP_SECONDS);
    if (pad > 0.005) {
      src.loopStart = Math.min(pad, 0.03);
      src.loopEnd = src.loopStart + AMBIENT_LOOP_SECONDS;
    }
    src.connect(this.music);
    src.start(0, src.loopStart);
    this.musicSrc = src;
    this.ramp(this.music.gain, this.voiceSrc ? MUSIC_DUCKED : MUSIC_LEVEL, 1.6);
  }

  stopMusic() {
    this.musicVersion++;
    const src = this.musicSrc;
    if (!src) return;
    this.musicSrc = null;
    this.ramp(this.music.gain, 0, 0.28);
    this.musicStopping = new Promise((resolve) => {
      window.setTimeout(() => {
        try {
          src.stop();
        } catch {
          /* already stopped */
        }
        if (this.musicStopping) this.musicStopping = null;
        resolve();
      }, MUSIC_STOP_MS);
    });
  }

  get musicOn() {
    return this.musicSrc !== null;
  }

  /** Play a voice line; resolves when it ends or is interrupted. */
  async playVoice(id: VoiceId): Promise<void> {
    this.stopVoice();
    const version = this.voiceVersion;
    let buf: AudioBuffer;
    try {
      buf = await this.load(VOICE_SRC[id]);
    } catch {
      return;
    }
    if (this.closed || version !== this.voiceVersion) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const env = this.ctx.createGain();
    src.connect(env);
    env.connect(this.voice);
    this.voiceSrc = src;
    this.voiceEnv = env;
    if (this.musicSrc) this.ramp(this.music.gain, MUSIC_DUCKED, 0.25);
    this.glitch(0.12);
    const t0 = this.ctx.currentTime + 0.08;
    const tail = Math.min(VOICE_TAIL_FADE, buf.duration / 4);
    env.gain.setValueAtTime(1, t0 + buf.duration - tail);
    env.gain.linearRampToValueAtTime(0, t0 + buf.duration);
    src.start(t0);
    await new Promise<void>((resolve) => {
      src.onended = () => resolve();
    });
    if (this.voiceSrc === src) {
      this.voiceSrc = null;
      this.voiceEnv = null;
      if (this.musicSrc) this.ramp(this.music.gain, MUSIC_LEVEL, 1.2);
    }
  }

  stopVoice() {
    this.voiceVersion++;
    const src = this.voiceSrc;
    const env = this.voiceEnv;
    if (!src) return;
    this.voiceSrc = null;
    this.voiceEnv = null;
    const t = this.ctx.currentTime;
    if (env) {
      env.gain.cancelScheduledValues(t);
      env.gain.setValueAtTime(env.gain.value, t);
      env.gain.linearRampToValueAtTime(0, t + VOICE_STOP_FADE);
    }
    try {
      src.stop(t + VOICE_STOP_FADE + 0.01);
    } catch {
      /* already stopped */
    }
    if (this.musicSrc) this.ramp(this.music.gain, MUSIC_LEVEL, 0.8);
  }

  hover() {
    if (this.closed || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(1300, t);
    o.frequency.exponentialRampToValueAtTime(2100, t + 0.05);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.35, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    o.connect(g).connect(this.sfx);
    o.start(t);
    o.stop(t + 0.08);
  }

  confirm() {
    if (this.closed || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    [0, 0.07].forEach((dt, i) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'square';
      o.frequency.value = i ? 880 : 587;
      g.gain.setValueAtTime(0.0001, t + dt);
      g.gain.exponentialRampToValueAtTime(0.18, t + dt + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dt + 0.06);
      o.connect(g).connect(this.sfx);
      o.start(t + dt);
      o.stop(t + dt + 0.07);
    });
  }

  deny() {
    if (this.closed || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(140, t);
    o.frequency.linearRampToValueAtTime(90, t + 0.22);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.3, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
    o.connect(g).connect(this.sfx);
    o.start(t);
    o.stop(t + 0.26);
    this.glitch(0.1);
  }

  glitch(dur = 0.18) {
    if (this.closed || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(3200, t);
    bp.frequency.exponentialRampToValueAtTime(700, t + dur);
    bp.Q.value = 4;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(bp).connect(g).connect(this.sfx);
    src.start(t, Math.random() * 0.2, dur + 0.02);
  }

  close() {
    this.closed = true;
    this.musicVersion++;
    this.stopVoice();
    try {
      this.musicSrc?.stop();
    } catch {
      /* noop */
    }
    this.musicSrc = null;
    void this.ctx.close();
  }

  private ramp(param: AudioParam, to: number, seconds: number) {
    const t = this.ctx.currentTime;
    param.cancelScheduledValues(t);
    param.setValueAtTime(param.value, t);
    param.linearRampToValueAtTime(to, t + seconds);
  }
}
