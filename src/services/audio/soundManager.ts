import { loadSettings } from '../storage/settings';
import { GameSettings } from '../../types/storage.types';

class SoundManager {
  private audioContext: AudioContext | null = null;
  private sounds: Map<string, AudioBuffer> = new Map();
  private settings: GameSettings;

  constructor() {
    this.settings = loadSettings();
  }

  async init() {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      await this.loadSounds();
    } catch (error) {
      console.warn('Audio context not available:', error);
    }
  }

  async loadSounds() {
    // Generate sounds programmatically using oscillators
    this.generateSound('paddle', 200, 0.05, 'sine');
    this.generateSound('brick', 400, 0.1, 'square');
    this.generateSound('wall', 300, 0.05, 'sine');
    this.generateSound('powerup', 600, 0.2, 'triangle');
    this.generateSound('life-lost', 100, 0.3, 'sawtooth');
  }

  private generateSound(
    name: string,
    frequency: number,
    duration: number,
    type: OscillatorType = 'sine'
  ) {
    if (!this.audioContext) return;

    const sampleRate = this.audioContext.sampleRate;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < buffer.length; i++) {
      const t = i / sampleRate;
      let value = 0;

      switch (type) {
        case 'sine':
          value = Math.sin(2 * Math.PI * frequency * t);
          break;
        case 'square':
          value = Math.sign(Math.sin(2 * Math.PI * frequency * t));
          break;
        case 'triangle':
          value = Math.asin(Math.sin(2 * Math.PI * frequency * t)) * (2 / Math.PI);
          break;
        case 'sawtooth':
          value = 2 * ((frequency * t) % 1) - 1;
          break;
      }

      // Apply envelope
      data[i] = value * Math.exp(-t * 5);
    }

    this.sounds.set(name, buffer);
  }

  play(soundName: string) {
    if (!this.audioContext || !this.settings.soundEnabled) return;

    const buffer = this.sounds.get(soundName);
    if (!buffer) return;

    try {
      const source = this.audioContext.createBufferSource();
      const gainNode = this.audioContext.createGain();

      source.buffer = buffer;
      gainNode.gain.value = this.settings.soundVolume;

      source.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      source.start();
    } catch (error) {
      console.warn('Error playing sound:', error);
    }
  }

  updateSettings(settings: GameSettings) {
    this.settings = settings;
  }
}

export const soundManager = new SoundManager();

// Initialize on first user interaction
let initialized = false;
export function initializeSoundManager() {
  if (!initialized) {
    soundManager.init();
    initialized = true;
  }
}
