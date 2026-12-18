export type SfxType = "click" | "correct" | "wrong" | "victory";

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = "sine",
  gainValue = 0.08
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
  gain.gain.setValueAtTime(gainValue, ctx.currentTime + startOffset);
  gain.gain.exponentialRampToValueAtTime(
    0.001,
    ctx.currentTime + startOffset + duration
  );
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startOffset);
  osc.stop(ctx.currentTime + startOffset + duration + 0.02);
}

export function playSfx(type: SfxType, enabled: boolean) {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    if (type === "click") {
      playTone(ctx, 560, 0, 0.045, "triangle", 0.04);
    } else if (type === "correct") {
      playTone(ctx, 523.25, 0, 0.09, "sine", 0.07);
      playTone(ctx, 659.25, 0.07, 0.14, "sine", 0.07);
    } else if (type === "wrong") {
      playTone(ctx, 220, 0, 0.14, "sawtooth", 0.05);
      playTone(ctx, 185, 0.1, 0.16, "sawtooth", 0.04);
    } else if (type === "victory") {
      playTone(ctx, 523.25, 0, 0.1, "triangle", 0.07);
      playTone(ctx, 659.25, 0.08, 0.1, "triangle", 0.07);
      playTone(ctx, 783.99, 0.16, 0.12, "triangle", 0.08);
      playTone(ctx, 1046.5, 0.25, 0.22, "triangle", 0.08);
    }
  } catch {
    // Ignore audio errors on restricted devices
  }
}
