export type SoundCueKey =
  | 'bean'
  | 'crackle'
  | 'grinder'
  | 'water'
  | 'milk'
  | 'chime'
  | 'tap'
  | 'answer'
  | 'stage';

export interface AudioPreferences {
  musicVolume: number;
  effectsVolume: number;
  muted: boolean;
}

const STORAGE_KEY = 'izheiman_audio_v1';
const SAMPLE_RATE = 22050;
const TAU = Math.PI * 2;

const LENGTHS: Record<SoundCueKey, number> = {
  bean: 0.18,
  crackle: 0.35,
  grinder: 0.5,
  water: 0.48,
  milk: 0.48,
  chime: 0.74,
  tap: 0.105,
  answer: 0.23,
  stage: 0.38,
};

const LOOPING_CUES = new Set<SoundCueKey>(['grinder', 'water', 'milk']);

function dbToGain(db: number): number {
  return Math.pow(10, db / 20);
}

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function createRng(seed: number): () => number {
  let state = seed || 1;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

class CoffeeAudioEngine {
  private prefs: AudioPreferences;
  private listeners = new Set<(prefs: AudioPreferences) => void>();
  private ctx: AudioContext | null = null;
  private buffers = new Map<SoundCueKey, AudioBuffer>();
  private musicBuffer: AudioBuffer | null = null;
  private musicLoading = false;
  private musicSource: AudioBufferSourceNode | null = null;
  private loopSource: AudioBufferSourceNode | null = null;
  private musicGain: GainNode | null = null;
  private shotGain: GainNode | null = null;
  private tapGain: GainNode | null = null;
  private loopGain: GainNode | null = null;
  private unlocked = false;

  constructor() {
    this.prefs = this.loadPrefs();
  }

  private loadPrefs(): AudioPreferences {
    const defaults: AudioPreferences = { musicVolume: 0.45, effectsVolume: 0.8, muted: false };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw) as Partial<AudioPreferences>;
      return {
        musicVolume:
          typeof parsed.musicVolume === 'number'
            ? Math.min(1, Math.max(0, parsed.musicVolume))
            : defaults.musicVolume,
        effectsVolume:
          typeof parsed.effectsVolume === 'number'
            ? Math.min(1, Math.max(0, parsed.effectsVolume))
            : defaults.effectsVolume,
        muted: typeof parsed.muted === 'boolean' ? parsed.muted : defaults.muted,
      };
    } catch {
      return defaults;
    }
  }

  private savePrefs(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.prefs));
    } catch {
      // Ignore storage failures in restricted contexts.
    }
  }

  getPreferences(): AudioPreferences {
    return { ...this.prefs };
  }

  subscribe(listener: (prefs: AudioPreferences) => void): () => void {
    this.listeners.add(listener);
    listener(this.getPreferences());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    const snapshot = this.getPreferences();
    for (const listener of this.listeners) {
      listener(snapshot);
    }
  }

  updateAudio(musicVolume: number, effectsVolume: number, muted: boolean): void {
    this.prefs = {
      musicVolume: Math.min(1, Math.max(0, musicVolume)),
      effectsVolume: Math.min(1, Math.max(0, effectsVolume)),
      muted,
    };
    this.applyMix();
    this.savePrefs();
    this.emit();
  }

  setMuted(muted: boolean): void {
    this.updateAudio(this.prefs.musicVolume, this.prefs.effectsVolume, muted);
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.musicGain = this.ctx.createGain();
      this.shotGain = this.ctx.createGain();
      this.tapGain = this.ctx.createGain();
      this.loopGain = this.ctx.createGain();
      this.musicGain.connect(this.ctx.destination);
      this.shotGain.connect(this.ctx.destination);
      this.tapGain.connect(this.ctx.destination);
      this.loopGain.connect(this.ctx.destination);
      this.applyMix();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (!this.unlocked) {
      this.unlocked = true;
      void this.startMusic();
    } else if (!this.musicSource && this.musicBuffer) {
      this.playMusicBuffer();
    }
  }

  private applyMix(): void {
    if (!this.ctx) return;
    const effects = this.prefs.muted ? 0 : this.prefs.effectsVolume;
    const music = this.prefs.muted ? 0 : this.prefs.musicVolume;
    const now = this.ctx.currentTime;
    this.musicGain?.gain.setTargetAtTime(music * dbToGain(-14), now, 0.02);
    this.shotGain?.gain.setTargetAtTime(effects * dbToGain(-9), now, 0.02);
    this.tapGain?.gain.setTargetAtTime(effects * dbToGain(-18), now, 0.02);
    this.loopGain?.gain.setTargetAtTime(effects * dbToGain(-15), now, 0.02);
  }

  private async startMusic(): Promise<void> {
    if (this.musicSource || this.musicLoading) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (!this.musicBuffer) {
      this.musicLoading = true;
      try {
        const response = await fetch('./assets/coffee-lounge.wav');
        if (!response.ok) return;
        const arrayBuffer = await response.arrayBuffer();
        this.musicBuffer = await ctx.decodeAudioData(arrayBuffer);
      } catch {
        return;
      } finally {
        this.musicLoading = false;
      }
    }
    this.playMusicBuffer();
  }

  private playMusicBuffer(): void {
    if (!this.ctx || !this.musicBuffer || !this.musicGain || this.musicSource) return;
    const source = this.ctx.createBufferSource();
    source.buffer = this.musicBuffer;
    source.loop = true;
    source.connect(this.musicGain);
    source.start(0);
    this.musicSource = source;
  }

  private buildSoundBuffer(ctx: AudioContext, key: SoundCueKey): AudioBuffer {
    const existing = this.buffers.get(key);
    if (existing) return existing;
    const length = LENGTHS[key];
    const steps = Math.round(SAMPLE_RATE * length);
    const buffer = ctx.createBuffer(1, steps, SAMPLE_RATE);
    const channel = buffer.getChannelData(0);
    const looping = LOOPING_CUES.has(key);
    const rng = createRng(hashString(key));
    let noise = 0;

    for (let index = 0; index < steps; index += 1) {
      const time = index / SAMPLE_RATE;
      const decay = Math.pow(1.0 - time / length, 2.0);
      const rand = rng() * 2 - 1;
      noise = noise + (rand - noise) * 0.35;
      let value = 0;
      switch (key) {
        case 'bean':
          value = (Math.sin(time * TAU * 165.0) * 0.5 + noise * 0.45) * decay;
          break;
        case 'crackle':
          value = noise * decay * Math.pow(Math.max(0.0, Math.sin(time * 104.0)), 7.0);
          break;
        case 'grinder':
          value = Math.sin(time * TAU * 110.0) * 0.25 + noise * 0.23;
          break;
        case 'water':
          value = noise * (0.38 + 0.17 * Math.sin(time * TAU * 12.5));
          break;
        case 'milk':
          value = noise * (0.19 + 0.07 * Math.sin(time * TAU * 8.0));
          break;
        case 'chime':
          value =
            (Math.sin(time * TAU * 523.25) * 0.23 +
              Math.sin(time * TAU * 659.25) * 0.2 +
              Math.sin(time * TAU * 783.99) * 0.16) *
            decay;
          break;
        case 'tap':
          value = Math.sin(time * TAU * 420.0) * 0.22 * decay;
          break;
        case 'answer':
          value = (Math.sin(time * TAU * 587.33) * 0.22 + Math.sin(time * TAU * 880.0) * 0.1) * decay;
          break;
        case 'stage':
          value = (Math.sin(time * TAU * 392.0) * 0.19 + Math.sin(time * TAU * 587.33) * 0.17) * decay;
          break;
      }
      const edge = Math.min(1.0, Math.min(time, length - time) * (looping ? 350.0 : 180.0));
      channel[index] = value * edge * 0.79;
    }

    this.buffers.set(key, buffer);
    return buffer;
  }

  interaction(): void {
    this.unlock();
    if (this.prefs.muted || this.prefs.effectsVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.tapGain) return;
    const source = ctx.createBufferSource();
    source.buffer = this.buildSoundBuffer(ctx, 'tap');
    source.connect(this.tapGain);
    source.start();
  }

  cue(key: SoundCueKey): void {
    this.unlock();
    if (this.prefs.muted || this.prefs.effectsVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.shotGain) return;
    const source = ctx.createBufferSource();
    source.buffer = this.buildSoundBuffer(ctx, key);
    source.connect(this.shotGain);
    source.start();
  }

  startLoop(key: SoundCueKey): void {
    this.unlock();
    this.stopLoop();
    const ctx = this.ensureContext();
    if (!ctx || !this.loopGain) return;
    const source = ctx.createBufferSource();
    source.buffer = this.buildSoundBuffer(ctx, key);
    source.loop = true;
    source.playbackRate.value = 1.0;
    source.connect(this.loopGain);
    source.start();
    this.loopSource = source;
  }

  setLoopPitch(pitch: number): void {
    if (this.loopSource && this.ctx) {
      this.loopSource.playbackRate.setTargetAtTime(pitch, this.ctx.currentTime, 0.02);
    }
  }

  stopLoop(): void {
    if (this.loopSource) {
      try {
        this.loopSource.stop();
        this.loopSource.disconnect();
      } catch {
        // Already stopped.
      }
      this.loopSource = null;
    }
  }
}

export const soundscape = new CoffeeAudioEngine();
