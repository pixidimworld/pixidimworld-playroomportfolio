export const AUDIO_PLAYLIST = [
  { title: 'Way Back', artist: 'Zambulino', file: '/audio/way-back.mp3' },
  { title: 'Go On', artist: 'Zambulino', file: '/audio/go-on.mp3' }
];

const MUSIC_VOLUME = 0.34;
const CLICK_VOLUME = 0.65;

class AudioManager {
  constructor() {
    this.tracks = AUDIO_PLAYLIST.map((track, index) => {
      const audio = new Audio(track.file);
      audio.preload = 'none';
      audio.volume = index === 0 ? MUSIC_VOLUME : 0;
      audio.addEventListener('ended', () => {
        if (index === this.currentIndex) this.nextTrack();
      });
      return audio;
    });

    this.clickAudio = new Audio('/audio/click.mp3');
    this.clickAudio.preload = 'auto';
    this.clickAudio.volume = CLICK_VOLUME;
    this.clickAudio.load();

    this.currentIndex = 0;
    this.musicPrepared = false;
    this.started = false;
    this.enabled = true;
    this.completed = false;
    this.pendingPlayback = false;
    this.pausedForVisibility = false;
    this.fadeFrame = null;
    this.resumeTimer = null;
    this.listeners = new Set();
    this.snapshot = this.createSnapshot();
  }

  get currentAudio() {
    return this.tracks[this.currentIndex];
  }

  get currentTrack() {
    return AUDIO_PLAYLIST[this.currentIndex] ?? null;
  }

  createSnapshot() {
    return {
      enabled: this.enabled,
      started: this.started,
      completed: this.completed,
      pendingPlayback: this.pendingPlayback,
      currentIndex: this.currentIndex,
      currentTrack: AUDIO_PLAYLIST[this.currentIndex] ?? null
    };
  }

  emit() {
    this.snapshot = this.createSnapshot();
    this.listeners.forEach((listener) => listener());
  }

  subscribe = (listener) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getSnapshot = () => this.snapshot;

  cancelFade() {
    window.cancelAnimationFrame(this.fadeFrame);
    this.fadeFrame = null;
  }

  animateVolume(audio, targetVolume, duration, ease, onComplete) {
    this.cancelFade();

    const startVolume = audio.volume;
    const startedAt = performance.now();
    const durationMs = Math.max(0, duration * 1000);

    const updateVolume = (now) => {
      const progress = durationMs === 0
        ? 1
        : Math.min(1, (now - startedAt) / durationMs);
      const easedProgress = ease === 'in'
        ? progress * progress
        : 1 - (1 - progress) ** 2;

      audio.volume = startVolume +
        (targetVolume - startVolume) * easedProgress;

      if (progress < 1) {
        this.fadeFrame = window.requestAnimationFrame(updateVolume);
        return;
      }

      this.fadeFrame = null;
      onComplete?.();
    };

    this.fadeFrame = window.requestAnimationFrame(updateVolume);
  }

  prepareMusic() {
    if (this.musicPrepared) return;

    this.musicPrepared = true;
    this.tracks.forEach((audio) => {
      audio.preload = 'auto';
      audio.load();
    });
  }

  async safePlay(audio, trackPlaybackState = true) {
    if (!audio || !audio.paused) return true;
    try {
      await audio.play();
      if (trackPlaybackState) {
        this.pendingPlayback = false;
        this.emit();
      }
      return true;
    } catch {
      if (trackPlaybackState) {
        this.pendingPlayback = true;
        this.emit();
      }
      return false;
    }
  }

  play() {
    if (!this.enabled || this.completed) return Promise.resolve(false);
    this.started = true;
    this.emit();
    return this.safePlay(this.currentAudio);
  }

  pause() {
    this.cancelFade();
    this.currentAudio?.pause();
  }

  stop() {
    this.cancelFade();
    this.tracks.forEach((audio) => {
      audio.pause();
      audio.currentTime = 0;
      audio.volume = 0;
    });
    this.currentIndex = 0;
    this.started = false;
    this.completed = false;
    this.pendingPlayback = false;
    this.tracks[0].volume = MUSIC_VOLUME;
    this.emit();
  }

  fadeIn(duration = 0.9) {
    if (!this.enabled || this.completed) return Promise.resolve(false);
    const audio = this.currentAudio;
    this.cancelFade();
    audio.volume = Math.min(audio.volume, 0.02);
    return this.safePlay(audio).then((didPlay) => {
      if (!didPlay) return false;
      this.animateVolume(audio, MUSIC_VOLUME, duration, 'out');
      return true;
    });
  }

  fadeOut(duration = 0.55, pauseAfter = false) {
    const audio = this.currentAudio;
    if (!audio) return;
    this.animateVolume(audio, 0, duration, 'in', () => {
      if (pauseAfter) audio.pause();
    });
  }

  mute() {
    if (!this.enabled) return;
    this.enabled = false;
    this.pendingPlayback = false;
    this.fadeOut(0.28, true);
    this.emit();
  }

  unmute() {
    if (this.enabled) return;
    this.enabled = true;
    this.emit();
    if (this.started && !this.completed) this.fadeIn(0.45);
  }

  nextTrack() {
    const previous = this.currentAudio;
    this.cancelFade();
    previous.pause();
    previous.currentTime = 0;
    previous.volume = 0;

    this.currentIndex = (this.currentIndex + 1) % this.tracks.length;
    this.completed = false;
    this.currentAudio.currentTime = 0;
    this.currentAudio.volume = 0;
    this.emit();
    if (this.enabled) this.fadeIn(0.65);
  }

  playClick() {
    this.clickAudio.pause();
    this.clickAudio.currentTime = 0;
    this.clickAudio.volume = CLICK_VOLUME;
    return this.safePlay(this.clickAudio, false);
  }

  startExperience() {
    this.prepareMusic();
    this.playClick();
    if (!this.started) {
      this.currentIndex = 0;
      this.completed = false;
      this.currentAudio.currentTime = 0;
      this.currentAudio.volume = MUSIC_VOLUME;
    }
    return this.play();
  }

  toggle() {
    if (this.enabled) this.mute();
    else this.unmute();
  }

  handleHidden() {
    window.clearTimeout(this.resumeTimer);
    this.resumeTimer = null;
    if (!this.started || this.completed || this.currentAudio.paused) return;
    this.pausedForVisibility = true;
    this.cancelFade();
    this.currentAudio.volume = 0;
    this.currentAudio.pause();
  }

  handleVisible() {
    window.clearTimeout(this.resumeTimer);
    this.resumeTimer = null;
    if (!this.pausedForVisibility) return;

    this.resumeTimer = window.setTimeout(() => {
      this.resumeTimer = null;
      if (!this.enabled || this.completed || document.hidden) return;
      this.pausedForVisibility = false;
      this.fadeIn(0.8);
    }, 1500);
  }

  handlePageExit() {
    window.clearTimeout(this.resumeTimer);
    this.resumeTimer = null;
    try {
      this.fadeOut(0.12, false);
    } catch {
      // Browsers may stop media work immediately during unload.
    }
  }
}

let audioManager;

export function getAudioManager() {
  if (!audioManager) audioManager = new AudioManager();
  return audioManager;
}
