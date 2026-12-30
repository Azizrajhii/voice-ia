import { useEffect, useRef } from "react";

/**
 * While `active`, samples the microphone's loudness into a 0–1 ref (no re-renders).
 * If mic access is refused the ref simply stays at 0 — speech recognition still works.
 */
export function useMicLevel(active: boolean) {
  const level = useRef(0);

  useEffect(() => {
    if (!active || typeof navigator === "undefined" || !navigator.mediaDevices) return;

    let cancelled = false;
    let frame = 0;
    let stream: MediaStream | null = null;
    let audioCtx: AudioContext | null = null;

    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then((media) => {
        if (cancelled) {
          media.getTracks().forEach((track) => track.stop());
          return;
        }
        stream = media;
        audioCtx = new AudioContext();
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 512;
        audioCtx.createMediaStreamSource(media).connect(analyser);
        const samples = new Uint8Array(analyser.fftSize);

        const tick = () => {
          analyser.getByteTimeDomainData(samples);
          let sum = 0;
          for (const s of samples) sum += ((s - 128) / 128) ** 2;
          const rms = Math.sqrt(sum / samples.length);
          level.current += (Math.min(1, rms * 5) - level.current) * 0.35;
          frame = requestAnimationFrame(tick);
        };
        tick();
      })
      .catch(() => {
        level.current = 0;
      });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((track) => track.stop());
      void audioCtx?.close();
      level.current = 0;
    };
  }, [active]);

  return level;
}
