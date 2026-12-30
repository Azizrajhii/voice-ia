import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  Check,
  Copy,
  Mic,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { askSouty, type Lang, type Turn } from "@/lib/api";
import { RichText } from "@/lib/markdown";
import { usePreferences } from "@/lib/preferences";
import { LOCALES, speak, stopSpeaking } from "@/lib/speech";
import { useMicLevel } from "@/hooks/useMicLevel";
import { SoutyOrb } from "@/components/SoutyOrb";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Status = "ready" | "listening" | "thinking" | "speaking";

const LANGUAGES: { id: Lang; label: string }[] = [
  { id: "derja", label: "Derja" },
  { id: "french", label: "Français" },
  { id: "english", label: "English" },
];

const SUGGESTIONS: Record<Lang, string[]> = {
  derja: [
    "Chnowa ahsen makla fi Tounes?",
    "A3tini fekra l weekend fi Tunis",
    "Kifech nta3allem el programmation?",
  ],
  french: [
    "Quelle ville tunisienne visiter en été ?",
    "Explique-moi l'IA en deux phrases",
    "Donne-moi une recette de brik",
  ],
  english: [
    "Plan a day in Sidi Bou Saïd",
    "Give me 3 startup names",
    "Teach me a Tunisian greeting",
  ],
};

const STATUS_LABEL: Record<Status, string> = {
  ready: "Ready",
  listening: "Listening…",
  thinking: "Thinking…",
  speaking: "Speaking…",
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SpeechRecognitionLike = any;

export function VoiceWorkspace() {
  const [prefs, updatePrefs] = usePreferences();
  const [lang, setLang] = useState<Lang>("derja");
  const [status, setStatus] = useState<Status>("ready");
  const [transcript, setTranscript] = useState("");
  const [draft, setDraft] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [supported, setSupported] = useState(true);
  const recognitionRef = useRef<SpeechRecognitionLike>(null);
  const finalRef = useRef("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const micLevel = useMicLevel(status === "listening");
  const speechKick = useRef(0);

  useEffect(() => {
    const w = window as unknown as Record<string, unknown>;
    setSupported(Boolean(w["SpeechRecognition"] || w["webkitSpeechRecognition"]));
  }, []);

  useEffect(() => {
    setLang(prefs.defaultLanguage);
  }, [prefs.defaultLanguage]);

  useEffect(() => {
    if (turns.length > 0) bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [turns.length, status]);

  // Stop talking if the user leaves the page mid-sentence.
  useEffect(() => () => stopSpeaking(), []);

  const say = useCallback(
    (text: string) => {
      speak(text, lang, {
        rate: prefs.voiceRate,
        onStart: () => setStatus("speaking"),
        onBoundary: () => {
          speechKick.current = 1;
        },
        onEnd: () => setStatus((s) => (s === "speaking" ? "ready" : s)),
      });
    },
    [lang, prefs.voiceRate],
  );

  const send = useCallback(
    async (text: string) => {
      const clean = text.trim();
      if (!clean) return;
      stopSpeaking();
      setStatus("thinking");
      setTurns((prev) => [...prev, { role: "user", content: clean }]);
      let reply = "";
      try {
        const history = turns.slice(-6);
        const result = await askSouty(clean, lang, history);
        reply = result.reply;
        setTurns((prev) => [...prev, { role: "assistant", content: reply }]);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Souty could not answer.");
      } finally {
        setStatus("ready");
        setTranscript("");
      }
      if (reply && prefs.autoSpeak) say(reply);
    },
    [lang, turns, prefs.autoSpeak, say],
  );

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  const startListening = useCallback(() => {
    const w = window as unknown as Record<string, unknown>;
    const Ctor = (w["SpeechRecognition"] ?? w["webkitSpeechRecognition"]) as
      (new () => SpeechRecognitionLike) | undefined;
    if (!Ctor) {
      toast.error("Your browser can't listen yet. Try Chrome, or type your message.");
      return;
    }

    stopSpeaking();
    const recognition = new Ctor();
    recognition.lang = LOCALES[lang];
    recognition.continuous = false;
    recognition.interimResults = true;
    finalRef.current = "";

    recognition.onresult = (event: { results: SpeechRecognitionLike; resultIndex: number }) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        if (result.isFinal) finalRef.current += result[0].transcript;
        else interim += result[0].transcript;
      }
      setTranscript(finalRef.current + interim);
    };
    recognition.onerror = (event: { error?: string }) => {
      if (event.error !== "aborted" && event.error !== "no-speech") {
        toast.error("Didn't catch that. Try again.");
      }
    };
    recognition.onend = () => {
      recognitionRef.current = null;
      const spoken = finalRef.current.trim();
      if (spoken) void send(spoken);
      else {
        setStatus("ready");
        setTranscript("");
      }
    };

    recognitionRef.current = recognition;
    setTranscript("");
    setStatus("listening");
    recognition.start();
  }, [lang, send]);

  const handleOrb = useCallback(() => {
    if (status === "listening") stopListening();
    else if (status === "speaking") {
      stopSpeaking();
      setStatus("ready");
    } else if (status === "ready") startListening();
  }, [status, startListening, stopListening]);

  // Space = talk / stop, Esc = hush. Ignored while typing in a field.
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable=true], button, a")) return;
      if (event.code === "Space" && !event.repeat) {
        event.preventDefault();
        handleOrb();
      } else if (event.key === "Escape" && status === "speaking") {
        stopSpeaking();
        setStatus("ready");
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleOrb, status]);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (status === "thinking" || !draft.trim()) return;
    void send(draft);
    setDraft("");
  }

  const orbMode = status === "ready" ? "idle" : status === "listening" ? "listening" : status;
  const busy = status === "thinking" || status === "listening";

  return (
    <div className="glass-card animate-rise overflow-hidden rounded-[2rem]">
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 pt-6 sm:px-8 sm:pt-7">
        <div
          role="radiogroup"
          aria-label="Conversation language"
          className="flex items-center gap-1 rounded-full bg-secondary p-1"
        >
          {LANGUAGES.map((l) => (
            <button
              key={l.id}
              type="button"
              role="radio"
              aria-checked={lang === l.id}
              onClick={() => setLang(l.id)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-medium transition-all",
                lang === l.id
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {l.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            if (prefs.autoSpeak) stopSpeaking();
            updatePrefs({ autoSpeak: !prefs.autoSpeak });
          }}
          className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          aria-pressed={prefs.autoSpeak}
        >
          {prefs.autoSpeak ? <Volume2 className="size-3.5" /> : <VolumeX className="size-3.5" />}
          {prefs.autoSpeak ? "Voice on" : "Voice off"}
        </button>
      </div>

      <div className="flex flex-col items-center px-6 pt-2 sm:px-8">
        <button
          type="button"
          onClick={handleOrb}
          disabled={status === "thinking"}
          aria-label={
            status === "listening"
              ? "Stop listening"
              : status === "speaking"
                ? "Stop speaking"
                : "Start talking"
          }
          className="group relative w-64 cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-wait sm:w-72"
        >
          <SoutyOrb
            mode={orbMode}
            level={status === "speaking" ? speechKick : micLevel}
            className="transition-transform duration-500 group-hover:scale-[1.03] group-active:scale-[0.97]"
          />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-white/20 backdrop-blur-md ring-1 ring-white/40 transition-transform group-hover:scale-110">
              {status === "listening" || status === "speaking" ? (
                <Square className="size-5 fill-white text-white" />
              ) : (
                <Mic className="size-6 text-white" />
              )}
            </span>
          </span>
        </button>

        <div className="-mt-2 flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5">
          <span
            className={cn(
              "size-2 rounded-full",
              status === "ready" && "bg-muted-foreground",
              status === "listening" && "bg-coral animate-pulse",
              (status === "thinking" || status === "speaking") && "bg-lime animate-pulse",
            )}
          />
          <span className="text-xs font-medium tracking-wide uppercase" aria-live="polite">
            {STATUS_LABEL[status]}
          </span>
        </div>
        <p className="mt-3 hidden text-xs text-muted-foreground sm:block">
          Tap the orb or press{" "}
          <kbd className="rounded-md border border-border bg-secondary px-1.5 py-0.5 font-sans text-[11px] font-medium">
            Space
          </kbd>{" "}
          to talk
          {status === "speaking" && (
            <>
              {" "}
              ·{" "}
              <kbd className="rounded-md border border-border bg-secondary px-1.5 py-0.5 font-sans text-[11px] font-medium">
                Esc
              </kbd>{" "}
              to stop
            </>
          )}
        </p>

        {!supported && (
          <p className="mt-3 max-w-sm text-center text-xs text-muted-foreground">
            Live listening needs a Chromium-based browser — you can still type below.
          </p>
        )}

        {(status === "listening" || transcript) && (
          <p
            dir="auto"
            className="mt-5 min-h-7 max-w-md text-center font-display text-lg leading-snug text-foreground"
          >
            {transcript || <span className="text-muted-foreground">Go ahead, I'm listening</span>}
            <span className="ms-0.5 inline-block h-5 w-0.5 translate-y-0.5 bg-coral animate-caret" />
          </p>
        )}
      </div>

      <div className="mt-6 space-y-4 px-6 sm:px-8">
        {turns.length === 0 ? (
          <div className="pb-2">
            <p className="text-center text-xs font-medium tracking-widest text-muted-foreground uppercase">
              Try saying
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {SUGGESTIONS[lang].map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  dir="auto"
                  onClick={() => void send(suggestion)}
                  disabled={busy}
                  className="rounded-full border border-border bg-card px-3.5 py-2 text-sm transition-all hover:-translate-y-0.5 hover:border-coral/50 hover:shadow-[var(--shadow-soft)] disabled:opacity-50"
                >
                  “{suggestion}”
                </button>
              ))}
            </div>
          </div>
        ) : (
          turns.map((turn, index) =>
            turn.role === "user" ? (
              <div key={index} className="flex animate-rise justify-end">
                <p
                  dir="auto"
                  className="surface-warm max-w-[85%] rounded-2xl rounded-br-md px-4 py-3 text-sm leading-relaxed text-coral-foreground"
                >
                  {turn.content}
                </p>
              </div>
            ) : (
              <AssistantBubble key={index} text={turn.content} onReplay={() => say(turn.content)} />
            ),
          )
        )}

        {status === "thinking" && (
          <div className="flex animate-rise justify-start">
            <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md bg-ink px-4 py-4">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="size-1.5 rounded-full bg-lime animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-6 flex items-center gap-2 border-t border-border bg-secondary/40 px-4 py-3 sm:px-6"
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          dir="auto"
          placeholder={
            lang === "derja"
              ? "Ekteb hna…"
              : lang === "french"
                ? "Écris ton message…"
                : "Type a message…"
          }
          aria-label="Type a message"
          className="h-10 flex-1 bg-transparent px-2 text-sm outline-none placeholder:text-muted-foreground"
        />
        {turns.length > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="rounded-full text-muted-foreground"
            onClick={() => {
              stopSpeaking();
              setTurns([]);
              setStatus("ready");
            }}
            aria-label="Clear conversation"
            title="Clear conversation"
          >
            <Trash2 />
          </Button>
        )}
        <Button
          type="submit"
          size="icon"
          className="rounded-full"
          disabled={!draft.trim() || status === "thinking"}
          aria-label="Send"
        >
          <ArrowUp />
        </Button>
      </form>
    </div>
  );
}

function AssistantBubble({ text, onReplay }: { text: string; onReplay: () => void }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Couldn't copy to clipboard.");
    }
  }

  return (
    <div className="group flex animate-rise flex-col items-start">
      <div className="max-w-[88%] rounded-2xl rounded-bl-md bg-ink px-4 py-3 text-sm leading-relaxed text-ink-foreground">
        <RichText text={text} />
      </div>
      <div className="mt-1 flex gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
        <BubbleAction icon={Volume2} label="Play again" onClick={onReplay} />
        <BubbleAction icon={copied ? Check : Copy} label="Copy" onClick={() => void copy()} />
      </div>
    </div>
  );
}

function BubbleAction({
  icon: Icon,
  label,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
    >
      <Icon className="size-3.5" />
    </button>
  );
}
