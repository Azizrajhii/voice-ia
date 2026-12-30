import { useEffect, useRef, type MutableRefObject } from "react";

import { cn } from "@/lib/utils";

export type OrbMode = "idle" | "listening" | "thinking" | "speaking";

type RGB = [number, number, number];

// Canvas-friendly sRGB twins of the --coral / --lime oklch tokens.
const PALETTES: Record<"warm" | "live", { inner: RGB; outer: RGB; glow: RGB }> = {
  warm: { inner: [255, 160, 110], outer: [226, 82, 58], glow: [240, 106, 74] },
  live: { inner: [222, 248, 120], outer: [118, 196, 112], glow: [190, 232, 80] },
};

const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const rgba = (c: RGB, alpha: number) =>
  `rgba(${c[0] | 0}, ${c[1] | 0}, ${c[2] | 0}, ${alpha.toFixed(3)})`;

/**
 * Souty's signature: a living blob that breathes when idle, reacts to your real mic
 * volume while listening, swirls while thinking and pulses syllable-by-syllable while
 * speaking. `level` is a 0–1 ref written by whoever owns the audio (mic analyser, or
 * speech boundary "kicks"); the orb only reads it.
 */
export function SoutyOrb({
  mode,
  level,
  className,
}: {
  mode: OrbMode;
  level?: MutableRefObject<number>;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const levelRef = useRef(level);
  levelRef.current = level;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let size = 0;
    let amp = 0.04;
    let hue = 0; // 0 = warm, 1 = live
    let spin = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      size = canvas.clientWidth;
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const draw = (now: number) => {
      const t = (now / 1000) * (reduced ? 0.25 : 1);
      const current = modeRef.current;
      const level = levelRef.current;
      const input = level?.current ?? 0;

      let target = 0.035 + Math.sin(t * 1.3) * 0.012;
      if (current === "listening") target = 0.05 + input * 0.32;
      if (current === "thinking") target = 0.07;
      if (current === "speaking") {
        const syllables = Math.max(0, Math.sin(t * 11) * Math.sin(t * 3.7));
        target = 0.06 + syllables * 0.12 + input * 0.18;
        if (level) level.current *= 0.9;
      }
      if (current === "idle" && level) {
        target += input * 0.2;
      }
      amp += (target - amp) * 0.12;
      hue += ((current === "thinking" || current === "speaking" ? 1 : 0) - hue) * 0.06;
      spin += current === "thinking" ? 0.035 : 0.004;

      const palette = {
        inner: mix(PALETTES.warm.inner, PALETTES.live.inner, hue),
        outer: mix(PALETTES.warm.outer, PALETTES.live.outer, hue),
        glow: mix(PALETTES.warm.glow, PALETTES.live.glow, hue),
      };

      const c = size / 2;
      const base = size * 0.29;
      ctx.clearRect(0, 0, size, size);

      // Soft halo.
      const halo = ctx.createRadialGradient(c, c, base * 0.6, c, c, size / 2);
      halo.addColorStop(0, rgba(palette.glow, 0.28 + amp));
      halo.addColorStop(1, rgba(palette.glow, 0));
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, size, size);

      // Three translucent membranes, each wobbling on its own harmonics.
      for (let layer = 0; layer < 3; layer += 1) {
        const scale = 1.18 - layer * 0.1;
        const k = amp * (1.4 - layer * 0.3);
        ctx.beginPath();
        for (let step = 0; step <= 96; step += 1) {
          const a = (step / 96) * Math.PI * 2;
          const wobble =
            Math.sin(3 * a + t * 1.2 + layer * 1.7 + spin) * 0.5 +
            Math.sin(5 * a - t * 1.9 + layer * 2.3) * 0.3 +
            Math.sin(2 * a + t * 0.7 - spin) * 0.35;
          const r = base * scale * (1 + k * wobble);
          const x = c + Math.cos(a) * r;
          const y = c + Math.sin(a) * r;
          if (step === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        const fill = ctx.createRadialGradient(
          c - base * 0.3,
          c - base * 0.35,
          base * 0.1,
          c,
          c,
          base * scale * 1.2,
        );
        fill.addColorStop(0, rgba(palette.inner, layer === 2 ? 1 : 0.35));
        fill.addColorStop(1, rgba(palette.outer, layer === 2 ? 1 : 0.22));
        ctx.fillStyle = fill;
        ctx.fill();
      }

      // Glossy highlight to sell the "physical object" feel.
      const gloss = ctx.createRadialGradient(
        c - base * 0.35,
        c - base * 0.45,
        0,
        c - base * 0.35,
        c - base * 0.45,
        base * 0.7,
      );
      gloss.addColorStop(0, "rgba(255, 255, 255, 0.45)");
      gloss.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = gloss;
      ctx.beginPath();
      ctx.arc(c, c, base * 0.98, 0, Math.PI * 2);
      ctx.fill();

      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className={cn("aspect-square w-full", className)} />;
}
