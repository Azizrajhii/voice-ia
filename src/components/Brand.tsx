import { Moon, Sun } from "lucide-react";

import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";

const BARS = [0.35, 0.7, 1, 0.55, 0.8];

/** Souty's mark: a warm tile with a five-bar voice waveform. */
export function BrandMark({
  className,
  animated,
}: {
  className?: string | undefined;
  animated?: boolean | undefined;
}) {
  return (
    <span
      className={cn(
        "surface-warm flex size-9 items-center justify-center gap-[2px] rounded-xl shadow-[0_6px_20px_-6px_var(--coral)]",
        className,
      )}
    >
      {BARS.map((height, i) => (
        <span
          key={i}
          className={cn(
            "w-[2.5px] origin-center rounded-full bg-coral-foreground",
            animated && "animate-bar",
          )}
          style={{ height: `${height * 45}%`, animationDelay: `${i * 0.12}s` }}
        />
      ))}
    </span>
  );
}

export function BrandWordmark({ className, animated }: { className?: string; animated?: boolean }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <BrandMark animated={animated} />
      <span className="font-display text-lg font-semibold">Souty</span>
      <span className="font-arabic text-sm text-muted-foreground" lang="ar">
        صوتي
      </span>
    </span>
  );
}

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggle } = useTheme();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      title={theme === "dark" ? "Light mode" : "Dark mode"}
      className={cn(
        "flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
        className,
      )}
    >
      {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
  );
}
