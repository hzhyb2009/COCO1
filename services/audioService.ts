
import { AUDIO_SOURCES } from '../constants';

type BGMKey = keyof typeof AUDIO_SOURCES.BGM;
type SFXKey = keyof typeof AUDIO_SOURCES.SFX;

class AudioService {
  private bgm: HTMLAudioElement | null = null;
  private currentSrc: string | null = null;
  private isMuted: boolean = false;
  private sfxVolume: number = 0.5;
  private bgmVolume: number = 0.4;
  private lastSfxTime: Record<string, number> = {};

  constructor() {
    // Preload SFX if needed
  }

  setMute(mute: boolean) {
    this.isMuted = mute;
    if (this.bgm) {
      this.bgm.muted = mute;
    }
  }

  toggleMute() {
    this.setMute(!this.isMuted);
    return this.isMuted;
  }

  // Accept either a predefined key OR a direct URL string
  playBGM(keyOrUrl: string) {
    // Resolve URL
    let url = keyOrUrl;
    if (keyOrUrl in AUDIO_SOURCES.BGM) {
        url = AUDIO_SOURCES.BGM[keyOrUrl as BGMKey];
    }

    // If the same track is already playing, do nothing (allows seamless loop across phases)
    if (this.currentSrc === url && this.bgm && !this.bgm.paused) {
        return; 
    }

    // Fade out old BGM
    if (this.bgm) {
      const oldBgm = this.bgm;
      // Simple fade out simulation
      let vol = oldBgm.volume;
      const fade = setInterval(() => {
        if (vol > 0.05) {
          vol -= 0.05;
          oldBgm.volume = vol;
        } else {
          clearInterval(fade);
          oldBgm.pause();
          oldBgm.src = '';
        }
      }, 50);
    }

    this.currentSrc = url;
    this.bgm = new Audio(url);
    this.bgm.loop = true;
    this.bgm.volume = this.bgmVolume;
    this.bgm.muted = this.isMuted;

    // Play needs user interaction first, so we catch errors
    this.bgm.play().catch(e => {
      console.warn("Audio autoplay blocked, waiting for interaction", e);
    });
  }

  stopBGM() {
    if (this.bgm) {
      this.bgm.pause();
      this.bgm.currentTime = 0;
      this.currentSrc = null;
    }
  }

  playSFX(key: SFXKey) {
    if (this.isMuted) return;

    // Throttle repetitive sounds (like attacks) to avoid ear-bleeding noise
    const now = Date.now();
    if (key === 'ATTACK' || key === 'HIT') {
      if (this.lastSfxTime[key] && now - this.lastSfxTime[key] < 100) {
        return; // Skip if played less than 100ms ago
      }
    }
    this.lastSfxTime[key] = now;

    const audio = new Audio(AUDIO_SOURCES.SFX[key]);
    audio.volume = this.sfxVolume;
    
    // Randomize pitch slightly for battle sounds to sound less robotic
    if (key === 'ATTACK' || key === 'HIT') {
       audio.playbackRate = 0.9 + Math.random() * 0.2; 
    }

    audio.play().catch(e => console.warn("SFX failed", e));
  }
}

export const audioService = new AudioService();
