import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { getMessageStats } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { VoiceWorkspace } from "@/components/VoiceWorkspace";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Souty Dashboard — Your Tunisian Voice Workspace" },
      {
        name: "description",
        content:
          "Speak in Derja, French or English and get instant AI answers in your Souty voice workspace.",
      },
      { property: "og:title", content: "Souty Dashboard" },
      {
        property: "og:description",
        content: "Your voice workspace: microphone, live transcript and instant AI replies.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function greeting() {
  const hour = new Date().getHours();
  if (hour < 5) return "Sahretek zina";
  if (hour < 12) return "Sbe7 el khir";
  if (hour < 18) return "Ahla";
  return "Mse el khir";
}

function Dashboard() {
  const { user } = useAuth();
  const [hello, setHello] = useState("Ahla");
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    setHello(greeting());
    getMessageStats()
      .then(({ count: total }) => setCount(total))
      .catch(() => setCount(null));
  }, []);

  const name = user?.name || user?.email?.split("@")[0] || "friend";

  return (
    <div>
      <header className="surface-hero relative overflow-hidden text-ink-foreground">
        <div className="pattern-khatam pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <div className="pointer-events-none absolute -right-20 -top-24 size-96 rounded-full bg-lime/15 blur-3xl animate-drift" />
        <div className="pointer-events-none absolute -left-24 bottom-0 size-80 rounded-full bg-coral/20 blur-3xl animate-drift" />
        <div className="relative mx-auto max-w-2xl px-6 pb-24 pt-12 text-center">
          <p className="text-xs tracking-[0.25em] text-ink-muted uppercase">Voice workspace</p>
          <h1 className="mt-3 animate-rise font-display text-4xl leading-tight font-semibold sm:text-5xl">
            {hello}, <span className="text-lime">{name}</span>.
          </h1>
          <p className="mx-auto mt-3 max-w-md text-ink-muted">
            Talk however you talk — Derja, French or English. Souty answers back, out loud.
          </p>
          {count !== null && count > 0 && (
            <p className="glass-ink mx-auto mt-5 inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs text-ink-muted">
              <span className="size-1.5 rounded-full bg-lime" />
              {count} {count === 1 ? "conversation" : "conversations"} with Souty so far
            </p>
          )}
        </div>
      </header>

      <main className="relative mx-auto -mt-16 max-w-2xl px-4 pb-20 sm:px-6">
        <VoiceWorkspace />
      </main>
    </div>
  );
}
