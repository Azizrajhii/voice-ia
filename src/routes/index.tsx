import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  AudioLines,
  Globe2,
  History,
  Keyboard,
  MessageSquareText,
  Mic,
  ShieldCheck,
  Sparkles,
  Volume2,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { BrandWordmark, ThemeToggle } from "@/components/Brand";
import { LandingDemo } from "@/components/LandingDemo";
import { SoutyOrb, type OrbMode } from "@/components/SoutyOrb";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Souty — Tunisian AI Voice Assistant in Derja" },
      {
        name: "description",
        content:
          "Souty is a premium AI voice assistant that understands Tunisian Derja, French and English. Speak naturally, get instant answers.",
      },
      { property: "og:title", content: "Souty — Tunisian AI Voice Assistant" },
      {
        property: "og:description",
        content:
          "Speak Derja, French or English. Souty listens, understands and answers instantly.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const GREETINGS = [
  { text: "Chnowa a7welek?", note: "Derja · Arabizi" },
  { text: "شنوة أحوالك؟", note: "Derja · Arabic script", arabic: true },
  { text: "Ça va, quoi de neuf ?", note: "Français" },
  { text: "Hey, what's on your mind?", note: "English" },
];

const MARQUEE = [
  "Aslema",
  "Chnowa a7welek?",
  "Yaatik essa7a",
  "عسلامة",
  "Ça roule ?",
  "Barcha behi",
  "Hkili b Derja",
  "يعطيك الصحة",
  "What's up?",
  "Yezzi m'el 9ellek",
  "Inchallah labes",
  "Bessa7a",
];

const STEPS = [
  {
    icon: Mic,
    title: "Tap the orb",
    body: "Or press Space. Souty starts listening and shows your words live as you speak.",
  },
  {
    icon: AudioLines,
    title: "Talk like you talk",
    body: "Arabizi, Arabic script, French, English — or all four in the same sentence.",
  },
  {
    icon: Volume2,
    title: "Hear it back",
    body: "Souty replies in your language and reads the answer out loud. Tap to replay any time.",
  },
];

const ORB_CYCLE: { mode: OrbMode; caption: string }[] = [
  { mode: "idle", caption: "Tap to talk" },
  { mode: "listening", caption: "Listening…" },
  { mode: "thinking", caption: "Thinking…" },
  { mode: "speaking", caption: "Speaking…" },
];

function Landing() {
  const { user } = useAuth();
  const ctaTo = user ? "/dashboard" : "/auth";

  return (
    <div className="min-h-screen overflow-x-clip">
      <LandingHeader ctaTo={ctaTo} signedIn={Boolean(user)} />

      <main>
        <Hero ctaTo={ctaTo} />
        <Marquee />

        <section id="how" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-24">
          <SectionLabel>How it works</SectionLabel>
          <h2 className="mt-3 max-w-xl font-display text-4xl font-semibold sm:text-5xl">
            Three seconds from thought to answer.
          </h2>
          <ol className="mt-12 grid gap-5 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title} className="glass-card relative rounded-3xl p-7">
                <span className="absolute right-6 top-5 font-display text-5xl font-semibold text-border">
                  0{index + 1}
                </span>
                <span className="surface-warm flex size-11 items-center justify-center rounded-2xl">
                  <step.icon className="size-5 text-coral-foreground" />
                </span>
                <h3 className="mt-5 font-display text-xl font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="demo" className="scroll-mt-20 bg-secondary/50 py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-[1fr_1.1fr]">
            <div>
              <SectionLabel>Hear it for yourself</SectionLabel>
              <h2 className="mt-3 font-display text-4xl font-semibold sm:text-5xl">
                One assistant.
                <br />
                <span className="text-primary">Three languages.</span>
                <br />
                Zero switching.
              </h2>
              <p className="mt-5 max-w-md text-muted-foreground">
                Souty replies in whatever you speak — Tunisian Derja the way it's actually written,
                French with all its accents, or plain English. Pick a language and watch a
                real-style conversation unfold.
              </p>
              <div className="mt-8 flex flex-wrap gap-2">
                {["Arabizi", "العربية", "Français", "English"].map((tag) => (
                  <span
                    key={tag}
                    className={cn(
                      "rounded-full border border-border bg-card px-3.5 py-1.5 text-sm",
                      tag === "العربية" && "font-arabic",
                    )}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <LandingDemo />
          </div>
        </section>

        <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-24">
          <SectionLabel>Why Souty</SectionLabel>
          <h2 className="mt-3 max-w-xl font-display text-4xl font-semibold sm:text-5xl">
            Built for how Tunisia talks.
          </h2>
          <Bento />
        </section>

        <section className="mx-auto max-w-6xl px-6 pb-24">
          <div className="surface-hero relative overflow-hidden rounded-[2.5rem] px-8 py-20 text-center text-ink-foreground">
            <div className="pattern-khatam pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
            <div className="pointer-events-none absolute -bottom-32 left-1/2 size-[30rem] -translate-x-1/2 rounded-full bg-coral/30 blur-3xl" />
            <div className="relative">
              <p className="font-arabic text-lg text-lime" lang="ar">
                يلا نحكيو
              </p>
              <h2 className="mt-3 font-display text-5xl font-semibold sm:text-6xl">
                Yalla, nahkiw.
              </h2>
              <p className="mx-auto mt-4 max-w-md text-ink-muted">
                Free to start. No app to install. Just your voice and a browser.
              </p>
              <Button asChild size="lg" className="mt-9 h-12 rounded-full px-8 text-base">
                <Link to={ctaTo}>
                  Start talking
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 py-10 sm:flex-row sm:items-center">
          <BrandWordmark />
          <nav className="flex gap-6 text-sm text-muted-foreground">
            <a href="#how" className="hover:text-foreground">
              How it works
            </a>
            <a href="#demo" className="hover:text-foreground">
              Demo
            </a>
            <Link to="/auth" className="hover:text-foreground">
              Sign in
            </Link>
          </nav>
          <p className="text-xs text-muted-foreground">
            Made in Tunisia · {new Date().getFullYear()}
          </p>
        </div>
      </footer>
    </div>
  );
}

function LandingHeader({ ctaTo, signedIn }: { ctaTo: "/dashboard" | "/auth"; signedIn: boolean }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-30 transition-all duration-300",
        scrolled && "border-b border-border bg-background/75 backdrop-blur-xl",
      )}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
        <Link to="/">
          <BrandWordmark />
        </Link>
        <nav className="hidden items-center gap-1 text-sm text-muted-foreground md:flex">
          {[
            ["#how", "How it works"],
            ["#demo", "Demo"],
            ["#features", "Features"],
          ].map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="rounded-full px-3.5 py-1.5 transition-colors hover:bg-secondary hover:text-foreground"
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          {!signedIn && (
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="hidden rounded-full sm:inline-flex"
            >
              <Link to="/auth">Sign in</Link>
            </Button>
          )}
          <Button asChild size="sm" className="rounded-full px-4">
            <Link to={ctaTo}>{signedIn ? "Open workspace" : "Start talking"}</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}

function Hero({ ctaTo }: { ctaTo: "/dashboard" | "/auth" }) {
  const [greeting, setGreeting] = useState(0);
  const [cycle, setCycle] = useState(0);
  const level = useRef(0);

  useEffect(() => {
    const id = setInterval(() => setGreeting((g) => (g + 1) % GREETINGS.length), 2800);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const id = setInterval(() => setCycle((c) => (c + 1) % ORB_CYCLE.length), 2600);
    return () => clearInterval(id);
  }, []);

  // While "listening", feed the orb a fake voice so the showcase feels alive.
  const { mode, caption } = ORB_CYCLE[cycle] ?? ORB_CYCLE[0]!;
  useEffect(() => {
    if (mode !== "listening") return;
    let frame = 0;
    const tick = (now: number) => {
      const t = now / 1000;
      level.current = Math.max(0, Math.sin(t * 7) * 0.5 + Math.sin(t * 13.3) * 0.35) * 0.9;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      level.current = 0;
    };
  }, [mode]);

  const current = GREETINGS[greeting] ?? GREETINGS[0]!;

  return (
    <section className="mx-auto max-w-6xl px-4 pt-4 sm:px-6">
      <div
        className="surface-hero relative overflow-hidden rounded-[2.5rem] text-ink-foreground"
        onPointerMove={() => {
          level.current = Math.min(1, level.current + 0.08);
        }}
      >
        <div className="pattern-khatam pointer-events-none absolute inset-0 [mask-image:linear-gradient(110deg,transparent_35%,black_80%)]" />
        <div className="pointer-events-none absolute -left-24 top-10 size-[26rem] rounded-full bg-coral/25 blur-3xl animate-drift" />
        <div className="pointer-events-none absolute -right-16 bottom-0 size-[22rem] rounded-full bg-lime/15 blur-3xl animate-drift" />

        <div className="relative grid items-center gap-6 px-7 py-14 sm:px-14 lg:grid-cols-[1.15fr_1fr] lg:py-20">
          <div className="animate-rise">
            <span className="glass-ink inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs tracking-widest uppercase">
              <span className="relative flex size-1.5">
                <span className="absolute inset-0 animate-ping rounded-full bg-lime" />
                <span className="size-1.5 rounded-full bg-lime" />
              </span>
              Tunisian AI, live
            </span>
            <h1 className="mt-7 font-display text-5xl leading-[1.02] font-semibold sm:text-7xl">
              Hkili b<span className="text-lime">Derja</span>.
              <br />
              Souty yefhemek.
            </h1>

            <div className="mt-6 flex h-14 items-center gap-3" aria-live="polite">
              <span className="h-full w-px bg-ink-border" />
              <div key={greeting} className="animate-word">
                <p
                  dir="auto"
                  className={cn(
                    "font-display text-2xl text-ink-foreground",
                    current.arabic && "font-arabic",
                  )}
                >
                  “{current.text}”
                </p>
                <p className="text-xs tracking-wider text-ink-muted uppercase">{current.note}</p>
              </div>
            </div>

            <p className="mt-6 max-w-lg text-lg text-ink-muted">
              A voice assistant built for Tunisia. Talk the way you talk, and get a clear answer —
              spoken back — in the same language.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="h-12 rounded-full px-7 text-base">
                <Link to={ctaTo}>
                  Start talking
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="ghost"
                className="h-12 rounded-full px-6 text-base text-ink-foreground hover:bg-white/10 hover:text-ink-foreground"
              >
                <a href="#demo">See a conversation</a>
              </Button>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-sm lg:max-w-md">
            <Link to={ctaTo} aria-label="Start talking with Souty" className="group block">
              <SoutyOrb
                mode={mode}
                level={level}
                className="transition-transform duration-700 group-hover:scale-105"
              />
            </Link>
            <FloatingChip className="left-0 top-[12%]" delay="0s">
              Aslema 👋
            </FloatingChip>
            <FloatingChip className="right-0 top-[30%] font-arabic" delay="-6s">
              عسلامة
            </FloatingChip>
            <FloatingChip className="bottom-[14%] left-[6%]" delay="-12s">
              Ça va ?
            </FloatingChip>
            <p className="glass-ink absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full px-4 py-1.5 text-xs tracking-wider whitespace-nowrap uppercase">
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  mode === "idle" && "bg-ink-muted",
                  mode === "listening" && "bg-coral",
                  (mode === "thinking" || mode === "speaking") && "bg-lime",
                )}
              />
              {caption}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function FloatingChip({
  children,
  className,
  delay,
}: {
  children: React.ReactNode;
  className?: string;
  delay: string;
}) {
  return (
    <span
      className={cn(
        "glass-ink pointer-events-none absolute hidden animate-drift rounded-2xl px-3.5 py-2 text-sm sm:block",
        className,
      )}
      style={{ animationDelay: delay }}
    >
      {children}
    </span>
  );
}

function KhatamStar({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <g fill="currentColor">
        <rect x="5" y="5" width="14" height="14" />
        <rect x="5" y="5" width="14" height="14" transform="rotate(45 12 12)" />
      </g>
    </svg>
  );
}

function Marquee() {
  const items = [...MARQUEE, ...MARQUEE];
  return (
    <div className="relative z-10 -mx-4 mt-16 -rotate-[1.5deg] overflow-hidden">
      <div className="surface-warm py-4 text-coral-foreground shadow-[var(--shadow-lift)]">
        <div className="flex w-max animate-marquee items-center gap-8 hover:[animation-play-state:paused]">
          {items.map((phrase, i) => (
            <span key={i} className="flex items-center gap-8 whitespace-nowrap">
              <span
                dir="auto"
                className={cn(
                  "font-display text-2xl font-semibold sm:text-3xl",
                  /[؀-ۿ]/.test(phrase) && "font-arabic",
                )}
              >
                {phrase}
              </span>
              <KhatamStar className="size-5 opacity-70" />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function Bento() {
  return (
    <div className="mt-12 grid auto-rows-[minmax(11rem,auto)] gap-5 md:grid-cols-6">
      <article className="surface-hero relative overflow-hidden rounded-3xl p-7 text-ink-foreground md:col-span-4 md:row-span-2">
        <div className="pattern-khatam pointer-events-none absolute inset-0 opacity-70" />
        <div className="relative flex h-full flex-col justify-between gap-10">
          <div>
            <span className="glass-ink inline-flex size-11 items-center justify-center rounded-2xl">
              <Volume2 className="size-5 text-lime" />
            </span>
            <h3 className="mt-5 font-display text-3xl font-semibold">It talks back. Out loud.</h3>
            <p className="mt-2 max-w-md text-ink-muted">
              Every answer is spoken in your language — replay it, mute it, or speed it up from
              settings. Hands busy? Just listen.
            </p>
          </div>
          <div className="flex h-20 items-end gap-1.5" aria-hidden>
            {Array.from({ length: 36 }, (_, i) => (
              <span
                key={i}
                className="flex-1 origin-bottom animate-bar rounded-full bg-gradient-to-t from-coral to-lime"
                style={{
                  height: `${30 + Math.abs(Math.sin(i * 0.7)) * 70}%`,
                  animationDelay: `${(i % 9) * 0.1}s`,
                  animationDuration: `${0.9 + (i % 5) * 0.15}s`,
                }}
              />
            ))}
          </div>
        </div>
      </article>

      <BentoCard
        className="md:col-span-2"
        icon={MessageSquareText}
        title="Live transcript"
        body="See your words appear as you speak, before Souty answers."
      />
      <BentoCard
        className="md:col-span-2"
        icon={Globe2}
        title="Arabizi & عربي"
        body="Numbers-as-letters, Arabic script or French-Derja mix — all understood."
      />
      <BentoCard
        className="md:col-span-2"
        icon={History}
        title="Your history, searchable"
        body="Every exchange saved to your account. Search and filter by language."
      />
      <BentoCard
        className="md:col-span-2"
        icon={Keyboard}
        title="Space to talk"
        body="Keyboard-first: Space to listen, Esc to hush. Or just type instead."
      />
      <BentoCard
        className="md:col-span-2"
        icon={ShieldCheck}
        title="Private by design"
        body="Conversations stay tied to your account. AI keys never leave the server."
      />
      <article className="flex flex-col justify-between rounded-3xl border border-dashed border-primary/40 bg-primary/5 p-7 md:col-span-6 md:flex-row md:items-center">
        <div className="flex items-center gap-4">
          <Sparkles className="size-6 shrink-0 text-primary" />
          <p className="font-display text-xl font-semibold">
            Free to use, powered by Gemini — and proudly made in Tunisia.
          </p>
        </div>
        <Link
          to="/auth"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary md:mt-0"
        >
          Create your account <ArrowRight className="size-4" />
        </Link>
      </article>
    </div>
  );
}

function BentoCard({
  icon: Icon,
  title,
  body,
  className,
}: {
  icon: typeof Mic;
  title: string;
  body: string;
  className?: string;
}) {
  return (
    <article
      className={cn(
        "glass-card group rounded-3xl p-7 transition-transform duration-300 hover:-translate-y-1",
        className,
      )}
    >
      <span className="flex size-11 items-center justify-center rounded-2xl bg-accent transition-colors group-hover:bg-primary">
        <Icon className="size-5 text-accent-foreground transition-colors group-hover:text-primary-foreground" />
      </span>
      <h3 className="mt-5 font-display text-xl font-semibold">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
    </article>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-2 text-xs font-medium tracking-[0.2em] text-primary uppercase">
      <KhatamStar className="size-3" />
      {children}
    </p>
  );
}
