import { useState, useEffect, useRef } from "react";
import { ChevronDown, Lock } from "lucide-react";

export type ModelOption = {
  id: string;
  label: string;
  badge: string | null;
};

const DEFAULT_MODELS: ModelOption[] = [
  { id: "groq:default",       label: "Nuvessia",            badge: null },
  { id: "cerebras:default",   label: "Nuvessia v0.2",       badge: "Beta" },
  { id: "openrouter:default", label: "Nuvessia Uncensored", badge: "Lock" },
];

export function ModelSelector({
  value,
  onChange,
}: {
  value: string;
  onChange: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = DEFAULT_MODELS.find((m) => m.id === value) || DEFAULT_MODELS[0];

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 h-7 px-2.5 text-xs rounded-md border border-border bg-card/40 hover:bg-card text-muted-foreground hover:text-foreground transition-colors"
      >
        <span>{current.label}</span>
        {current.badge && <BadgeChip badge={current.badge} />}
        <ChevronDown className="h-3 w-3 opacity-50" />
      </button>

      {open && (
        <div className="absolute bottom-full mb-1 left-0 z-50 w-52 rounded-lg border border-border bg-popover shadow-xl overflow-hidden">
          {DEFAULT_MODELS.map((m) => (
            <button
              key={m.id}
              onClick={() => { onChange(m.id); setOpen(false); }}
              className={`w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-card transition-colors ${m.id === value ? "text-foreground" : "text-muted-foreground"}`}
            >
              <span>{m.label}</span>
              {m.badge && <BadgeChip badge={m.badge} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function BadgeChip({ badge }: { badge: string }) {
  if (badge === "Lock") {
    return (
      <span className="inline-flex items-center gap-0.5 h-4 px-1 rounded text-[9px] font-mono uppercase tracking-wider border border-zinc-600/40 bg-zinc-800/60 text-zinc-400">
        <Lock className="h-2.5 w-2.5" /> Pro
      </span>
    );
  }
  if (badge === "Beta") {
    return (
      <span className="inline-flex items-center h-4 px-1.5 rounded text-[9px] font-mono uppercase tracking-wider border border-amber-500/30 bg-amber-500/5 text-amber-400">
        Beta
      </span>
    );
  }
  return null;
}
