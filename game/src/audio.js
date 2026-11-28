// Sound, made from nothing but the Web Audio API: short oscillator
// blips for jumping, corn, stumbles and the end of the run, and a soft
// plucked loop underneath. No audio files, no network, and nothing
// plays until the player has pressed a key or clicked, as browsers ask.

/** The game's sound effects, silent until the first user gesture. */
export function makeSound() {
  let context = null;
  let muted = false;
  let musicTimer = null;

  /** Build the audio context on the first gesture that allows it. */
  function ensure() {
    if (context !== null) return true;
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return false;
      context = new AudioContext();
    } catch {
      return false;
    }
    return true;
  }

  /** One short tone: a frequency that slides to another over a time. */
  function tone(from, to, seconds, type, volume) {
    if (!ensure() || muted) return;
    if (context.state === 'suspended') void context.resume();
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, to), now + seconds);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + seconds + 0.02);
  }

  /** A gobble: two quick low blips, the turkey's own voice. */
  function gobble() {
    tone(320, 180, 0.09, 'sawtooth', 0.12);
    window.setTimeout(() => tone(280, 150, 0.1, 'sawtooth', 0.12), 90);
  }

  function jump() {
    tone(300, 620, 0.14, 'sine', 0.14);
  }

  function corn() {
    tone(880, 1320, 0.1, 'triangle', 0.16);
  }

  function stumble() {
    tone(220, 70, 0.25, 'square', 0.18);
  }

  function caught() {
    tone(392, 392, 0.16, 'sawtooth', 0.16);
    window.setTimeout(() => tone(311, 311, 0.16, 'sawtooth', 0.16), 160);
    window.setTimeout(() => tone(233, 150, 0.4, 'sawtooth', 0.18), 320);
  }

  function escaped() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((note, i) => window.setTimeout(() => tone(note, note, 0.22, 'triangle', 0.16), i * 130));
  }

  /** A soft plucked loop, one bar of a harvest tune, every 1.9 seconds. */
  function startMusic() {
    if (musicTimer !== null) return;
    const bar = [262, 330, 392, 330, 294, 392, 440, 392];
    let step = 0;
    musicTimer = window.setInterval(() => {
      if (muted) return;
      tone(bar[step % bar.length], bar[step % bar.length], 0.22, 'triangle', 0.05);
      step += 1;
    }, 240);
  }

  function stopMusic() {
    if (musicTimer !== null) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function toggleMute() {
    muted = !muted;
    return muted;
  }

  return { ensure, gobble, jump, corn, stumble, caught, escaped, startMusic, stopMusic, toggleMute };
}
