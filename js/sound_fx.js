/* ACCS - Ultra-Creative Web Audio API Sound Effects Engine (100% Admin Controlled) */

let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) {
      audioCtx = new AudioContext();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

// Global Check: Admin Master Sound Control Only
function isAudioActive() {
  return localStorage.getItem('accs_master_sound_enabled') !== 'false';
}

/* 1. Ultra-Crisp Micro Glass Ping (Hover Feedback) */
function playHoverSFX() {
  if (!isAudioActive()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(2400, ctx.currentTime);
    osc1.frequency.exponentialRampToValueAtTime(3200, ctx.currentTime + 0.035);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(4800, ctx.currentTime);
    osc2.frequency.exponentialRampToValueAtTime(6400, ctx.currentTime + 0.035);

    gain.gain.setValueAtTime(0.012, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.035);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc1.start();
    osc2.start();
    osc1.stop(ctx.currentTime + 0.035);
    osc2.stop(ctx.currentTime + 0.035);
  } catch (e) {}
}

/* 2. Holographic UI Click Chirp (Button Clicks) */
function playClickSFX() {
  if (!isAudioActive()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const subOsc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(900, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(2100, ctx.currentTime + 0.06);

    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(450, ctx.currentTime);
    subOsc.frequency.exponentialRampToValueAtTime(1050, ctx.currentTime + 0.06);

    gain.gain.setValueAtTime(0.035, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.06);

    osc.connect(gain);
    subOsc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    subOsc.start();
    osc.stop(ctx.currentTime + 0.06);
    subOsc.stop(ctx.currentTime + 0.06);
  } catch (e) {}
}

/* 3. Luxury Gold Victory Shimmer (QR Scan / Gate Success / Major Triggers) */
function playSuccessSFX() {
  if (!isAudioActive()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    // C5, E5, G5, C6, E6 pentatonic arpeggio shimmer
    const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const shimmerOsc = ctx.createOscillator();
      const gain = ctx.createGain();

      const startTime = ctx.currentTime + idx * 0.045;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      shimmerOsc.type = 'triangle';
      shimmerOsc.frequency.setValueAtTime(freq * 1.005, startTime); // Subtle chorus shimmer

      gain.gain.setValueAtTime(0.03, startTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.22);

      osc.connect(gain);
      shimmerOsc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      shimmerOsc.start(startTime);
      osc.stop(startTime + 0.22);
      shimmerOsc.stop(startTime + 0.22);
    });
  } catch (e) {}
}

/* 4. Silky Smooth Modal Swoosh (Open / Close Modal) */
function playSwooshSFX() {
  if (!isAudioActive()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(650, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + 0.09);

    gain.gain.setValueAtTime(0.025, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.09);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.09);
  } catch (e) {}
}

/* Bind Interactive Elements Site-Wide */
function initSoundToggleControls() {
  const interactiveSelectors = 'button, a, input[type="submit"], .gold-glow-btn, .filter-btn, .glass-card, .nav-link';

  document.querySelectorAll(interactiveSelectors).forEach(el => {
    el.addEventListener('mouseenter', () => playHoverSFX());
    el.addEventListener('click', () => playClickSFX());
  });
}

document.addEventListener('DOMContentLoaded', () => {
  try { initSoundToggleControls(); } catch(e) {}
});
