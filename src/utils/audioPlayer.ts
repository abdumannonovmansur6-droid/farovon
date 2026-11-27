// Audio engine combining Web Speech API (Arabic TTS when available)
// with a Web Audio API melodic pitch synthesizer so learners always hear
// intonation contours and tactile feedback even without OS Arabic voices.

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) {
      audioCtx = new Ctx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTone(freq: number, durationMs = 140, volume = 0.08, delayMs = 0) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + delayMs / 1000;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + durationMs / 1000 + 0.02);
}

export function playFeedbackSound(isSuccess: boolean) {
  if (isSuccess) {
    playTone(523.25, 110, 0.06, 0);
    playTone(659.25, 150, 0.06, 90);
  } else {
    playTone(260, 140, 0.06, 0);
    playTone(220, 180, 0.05, 110);
  }
}

export function playIntonationContour(pitchLevels: number[]) {
  const baseMap: Record<number, number> = {
    1: 246.94, // B3
    2: 293.66, // D4
    3: 329.63, // E4
    4: 392.0,  // G4
    5: 440.0,  // A4
  };
  pitchLevels.forEach((level, idx) => {
    const freq = baseMap[level] || 329.63;
    playTone(freq, 220, 0.07, idx * 240);
  });
}

export function speakArabic(
  text: string,
  options?: {
    rate?: number;
    pitch?: number;
    fallbackPitchContour?: number[];
    onWordStep?: (stepIndex: number) => void;
    onEnd?: () => void;
  }
) {
  const rate = options?.rate ?? 0.85;
  const pitch = options?.pitch ?? 1.0;

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const voices = window.speechSynthesis.getVoices();
      const arabicVoice = voices.find((v) => v.lang.toLowerCase().startsWith('ar'));

      if (arabicVoice || voices.length === 0) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = arabicVoice?.lang || 'ar-SA';
        if (arabicVoice) utterance.voice = arabicVoice;
        utterance.rate = rate;
        utterance.pitch = pitch;

        utterance.onend = () => {
          options?.onEnd?.();
        };
        utterance.onerror = () => {
          if (options?.fallbackPitchContour) {
            playIntonationContour(options.fallbackPitchContour);
          }
          options?.onEnd?.();
        };

        window.speechSynthesis.speak(utterance);
        // Also run step callback visually if requested
        if (options?.fallbackPitchContour && options.onWordStep) {
          const stepMs = rate < 0.75 ? 520 : 380;
          options.fallbackPitchContour.forEach((_, idx) => {
            setTimeout(() => options.onWordStep?.(idx), idx * stepMs);
          });
        }
        return true;
      }
    } catch {
      // Fall back to gentle melodic cue below
    }
  }

  if (options?.fallbackPitchContour) {
    playIntonationContour(options.fallbackPitchContour);
    if (options.onWordStep) {
      options.fallbackPitchContour.forEach((_, idx) => {
        setTimeout(() => options.onWordStep?.(idx), idx * 240);
      });
      setTimeout(() => options.onEnd?.(), options.fallbackPitchContour.length * 240 + 180);
    }
  } else {
    playTone(360, 180, 0.06, 0);
    setTimeout(() => options?.onEnd?.(), 200);
  }
  return false;
}
