import { PetSpecies } from './types';

let audioCtx: AudioContext | null = null;
let sfxEnabled = true;

export function setSoundEnabled(enabled: boolean): void {
  sfxEnabled = enabled;
}

function getCtx(): AudioContext | null {
  if (!sfxEnabled || typeof window === 'undefined') {
    return null;
  }
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  endFreq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.16,
  delay = 0
): void {
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), start + duration);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(gainPeak, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.03);
}

export function playPetVoice(species: PetSpecies): void {
  const ctx = getCtx();
  if (!ctx) return;

  switch (species) {
    case 'cat':
      // Cute rising-falling meow chirp
      playTone(ctx, 560, 820, 0.14, 'triangle', 0.13, 0);
      playTone(ctx, 820, 490, 0.22, 'triangle', 0.11, 0.12);
      break;
    case 'dog':
      // Cheerful double woof-yip
      playTone(ctx, 290, 430, 0.09, 'sawtooth', 0.06, 0);
      playTone(ctx, 340, 500, 0.11, 'sawtooth', 0.06, 0.14);
      break;
    case 'rabbit':
      // Soft bunny squeak
      playTone(ctx, 780, 1080, 0.09, 'sine', 0.1, 0);
      playTone(ctx, 900, 1200, 0.08, 'sine', 0.09, 0.1);
      break;
    case 'panda':
      // Cozy gentle hum
      playTone(ctx, 230, 300, 0.22, 'sine', 0.16, 0);
      playTone(ctx, 300, 260, 0.2, 'sine', 0.13, 0.18);
      break;
    case 'fox':
      // Bright playful yip-trill
      playTone(ctx, 640, 980, 0.09, 'triangle', 0.12, 0);
      playTone(ctx, 960, 740, 0.12, 'triangle', 0.1, 0.1);
      break;
    case 'dragon':
      // Magical sparkling chirp
      playTone(ctx, 520, 880, 0.12, 'triangle', 0.12, 0);
      playTone(ctx, 784, 1175, 0.16, 'sine', 0.12, 0.08);
      playTone(ctx, 1318, 1568, 0.2, 'sine', 0.08, 0.16);
      break;
  }
}

export function playSfx(
  kind:
    | 'click'
    | 'chomp'
    | 'sip'
    | 'bubble'
    | 'coin'
    | 'heart'
    | 'boing'
    | 'pop'
    | 'miss'
    | 'levelUp'
    | 'purchase'
    | 'sleep'
): void {
  const ctx = getCtx();
  if (!ctx) return;

  switch (kind) {
    case 'click':
      playTone(ctx, 520, 620, 0.055, 'sine', 0.08);
      break;
    case 'chomp':
      playTone(ctx, 280, 140, 0.07, 'triangle', 0.14, 0);
      playTone(ctx, 320, 150, 0.07, 'triangle', 0.13, 0.11);
      playTone(ctx, 360, 180, 0.08, 'triangle', 0.12, 0.22);
      break;
    case 'sip':
      playTone(ctx, 420, 690, 0.1, 'sine', 0.1, 0);
      playTone(ctx, 480, 760, 0.12, 'sine', 0.1, 0.12);
      break;
    case 'bubble':
      playTone(ctx, 440, 960, 0.11, 'sine', 0.1, 0);
      playTone(ctx, 620, 1180, 0.09, 'sine', 0.08, 0.08);
      break;
    case 'coin':
      playTone(ctx, 987, 987, 0.09, 'sine', 0.11, 0);
      playTone(ctx, 1318, 1318, 0.2, 'sine', 0.11, 0.07);
      break;
    case 'heart':
      playTone(ctx, 659, 880, 0.12, 'sine', 0.1, 0);
      playTone(ctx, 880, 1046, 0.18, 'sine', 0.09, 0.09);
      break;
    case 'boing':
      playTone(ctx, 240, 580, 0.18, 'triangle', 0.14, 0);
      playTone(ctx, 580, 390, 0.12, 'triangle', 0.08, 0.12);
      break;
    case 'pop':
      playTone(ctx, 580, 1240, 0.07, 'sine', 0.12, 0);
      break;
    case 'miss':
      playTone(ctx, 240, 130, 0.18, 'sawtooth', 0.06, 0);
      break;
    case 'purchase':
      playTone(ctx, 523, 523, 0.08, 'triangle', 0.12, 0);
      playTone(ctx, 659, 659, 0.08, 'triangle', 0.12, 0.08);
      playTone(ctx, 784, 1046, 0.24, 'triangle', 0.13, 0.16);
      break;
    case 'levelUp':
      [523, 659, 784, 1046].forEach((f, idx) => {
        playTone(ctx, f, f * 1.02, 0.22, 'triangle', 0.14, idx * 0.09);
      });
      break;
    case 'sleep':
      playTone(ctx, 440, 392, 0.35, 'sine', 0.08, 0);
      playTone(ctx, 349, 293, 0.45, 'sine', 0.08, 0.28);
      break;
  }
}
