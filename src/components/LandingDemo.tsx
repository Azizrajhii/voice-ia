import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";

import type { Lang, Turn } from "@/lib/api";
import { RichText } from "@/lib/markdown";
import { cn } from "@/lib/utils";

const SCRIPTS: Record<Lang, { label: string; turns: Turn[] }> = {
  derja: {
    label: "Derja",
    turns: [
      { role: "user", content: "Chnowa ahsen makla fi Tounes?" },
      {
        role: "assistant",
        content:
          "Aah, il-makla it-tounsiyya kolha benna! Lezmek tjarreb **il-couscous bel hout**, **il-lablebi** fi chitah, w **il-kaftaji** m3a brik m3archmach. Enti chnowa t3ajbek akthar?",
      },
      { role: "user", content: "Lablebi! W win nlawej 3la ahsen wa7ed?" },
      {
        role: "assistant",
        content:
          "Fi Tunis el 3assma, emchi lel **Medina** el sbe7 — el 7wenet el sghar ma3roufin. Zid chwaya harissa w 3adhma, w bessa7a!",
      },
    ],
  },
  french: {
    label: "Français",
    turns: [
      { role: "user", content: "Quelle ville tunisienne dois-je absolument visiter ?" },
      {
        role: "assistant",
        content:
          "Difficile d'en choisir une seule ! **Sidi Bou Saïd** est un coup de cœur avec ses maisons bleues et blanches face à la mer. Pour la plage, **Djerba** ; pour l'aventure, le désert de **Douz**.",
      },
      { role: "user", content: "Et pour un week-end de deux jours ?" },
      {
        role: "assistant",
        content:
          "Samedi : la Médina de Tunis puis Carthage au coucher du soleil.\nDimanche : café des Délices à Sidi Bou Saïd, et un poisson grillé à La Goulette.",
      },
    ],
  },
  english: {
    label: "English",
    turns: [
      { role: "user", content: "Teach me how to greet someone in Tunisian." },
      {
        role: "assistant",
        content:
          "Easy! Say **“Aslema!”** (hello), then **“Chnowa a7welek?”** (how are you?). If they say **“Labes, 7amdoulah”**, they're doing fine.",
      },
      { role: "user", content: "And how do I say thank you?" },
      {
        role: "assistant",
        content:
          "**“Yaatik essa7a”** — literally “may God give you health”. It's warmer than a plain merci, and Tunisians love hearing it.",
      },
    ],
  },
};

type Frame = { shown: number; typed: number; thinking: boolean; done: boolean };

// Mid-typing, "**Sidi Bo" would flash raw asterisks — hide an unclosed bold marker.
const hideOpenBold = (text: string) =>
  text.split("**").length % 2 === 0 ? text.replace(/\*\*(?![\s\S]*\*\*)/, "") : text;

const START: Frame = { shown: 0, typed: 0, thinking: false, done: false };

/** A scripted conversation that types itself out once it scrolls into view. */
export function LandingDemo() {
  const [lang, setLang] = useState<Lang>("derja");
  const [frame, setFrame] = useState<Frame>(START);
  const [inView, setInView] = useState(false);
  const [run, setRun] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => entry?.isIntersecting && setInView(true),
      { threshold: 0.35 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    const turns = SCRIPTS[lang].turns;
    const timers: ReturnType<typeof setTimeout>[] = [];
    let at = 400;
    const schedule = (delay: number, next: Frame) => {
      at += delay;
      timers.push(setTimeout(() => setFrame(next), at));
    };

    setFrame(START);
    turns.forEach((turn, index) => {
      if (turn.role === "user") {
        schedule(index === 0 ? 0 : 900, {
          shown: index + 1,
          typed: turn.content.length,
          thinking: false,
          done: false,
        });
        schedule(500, {
          shown: index + 1,
          typed: turn.content.length,
          thinking: true,
          done: false,
        });
      } else {
        schedule(1100, { shown: index + 1, typed: 0, thinking: false, done: false });
        for (let c = 3; c <= turn.content.length; c += 3) {
          schedule(22, { shown: index + 1, typed: c, thinking: false, done: false });
        }
        schedule(22, {
          shown: index + 1,
          typed: turn.content.length,
          thinking: false,
          done: index === turns.length - 1,
        });
      }
    });

    return () => timers.forEach(clearTimeout);
  }, [inView, lang, run]);

  useEffect(() => {
    const node = scrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [frame]);

  const turns = SCRIPTS[lang].turns.slice(0, frame.shown);

  return (
    <div ref={rootRef} className="glass-card overflow-hidden rounded-[2rem]">
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex items-center gap-1 rounded-full bg-secondary p-1">
          {(Object.keys(SCRIPTS) as Lang[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setLang(id)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium transition-all",
                lang === id
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {SCRIPTS[id].label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setRun((r) => r + 1)}
          className={cn(
            "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-muted-foreground transition-all hover:bg-secondary hover:text-foreground",
            !frame.done && "pointer-events-none opacity-0",
          )}
        >
          <RotateCcw className="size-3.5" />
          Replay
        </button>
      </div>

      <div ref={scrollRef} className="h-[25rem] space-y-3 overflow-y-auto scroll-smooth p-5">
        {turns.map((turn, index) => {
          const isLast = index === frame.shown - 1;
          const text = isLast ? hideOpenBold(turn.content.slice(0, frame.typed)) : turn.content;
          return turn.role === "user" ? (
            <div key={`${lang}-${index}`} className="flex animate-rise justify-end">
              <p className="surface-warm max-w-[85%] rounded-2xl rounded-br-md px-4 py-2.5 text-sm leading-relaxed text-coral-foreground">
                {text}
              </p>
            </div>
          ) : (
            <div key={`${lang}-${index}`} className="flex animate-rise justify-start">
              <div className="max-w-[88%] rounded-2xl rounded-bl-md bg-ink px-4 py-2.5 text-sm leading-relaxed text-ink-foreground">
                <RichText text={text} />
              </div>
            </div>
          );
        })}
        {frame.thinking && (
          <div className="flex animate-rise justify-start">
            <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md bg-ink px-4 py-3.5">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="size-1.5 animate-bounce rounded-full bg-lime"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
