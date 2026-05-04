class SoundEngine {
  constructor() {
    this.enabled = true;
    this.unlocked = false;

    this.sounds = {
      success: new Audio("/sounds/success.mp3"),
      error: new Audio("/sounds/error.mp3"),
      critical: new Audio("/sounds/critical.mp3"),
    };

    // 🔊 Enterprise volume tuning
    this.sounds.success.volume = 0.4;
    this.sounds.error.volume = 0.7;
    this.sounds.critical.volume = 1;

    this.unlockAudio();
  }

  unlockAudio() {
    if (typeof window === "undefined") return;

    window.addEventListener(
      "click",
      () => {
        this.unlocked = true;
        Object.values(this.sounds).forEach((sound) => {
          sound
            .play()
            .then(() => sound.pause())
            .catch(() => {});
        });
      },
      { once: true },
    );
  }

  play(type) {
    if (!this.enabled || !this.unlocked) return;
    const sound = this.sounds[type];
    if (!sound) return;
    sound.currentTime = 0;
    sound.play().catch(() => {});
  }
}

export const soundEngine = new SoundEngine();
