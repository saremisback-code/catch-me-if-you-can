import { useEffect, useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";
import { ALL_TOOLS } from "@/lib/tools";
import { setCurrent, createChat } from "@/lib/store";

type Item = {
  id: string;
  name: string;
  short: string;
  action: () => void;
};

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQ("");
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  const items: Item[] = useMemo(() => {
    const base: Item[] = [
      {
        id: "__apps",
        name: "Apps",
        short: "Browse all Nuvessia apps (beta)",
        action: () => setCurrent({ kind: "apps" }),
      },
      {
        id: "__new",
        name: "New chat",
        short: "Start a fresh conversation",
        action: () => {
          const c = createChat();
          setCurrent({ kind: "chat", id: c.id });
        },
      },
      ...ALL_TOOLS.map((t) => ({
        id: t.id,
        name: t.name,
        short: t.short,
        action: () => setCurrent({ kind: "tool", id: t.id }),
      })),
    ];
    const query = q.trim().toLowerCase();
    if (!query) return base;
    return base.filter(
      (i) =>
        i.name.toLowerCase().includes(query) ||
        i.short.toLowerCase().includes(query) ||
        i.id.toLowerCase().includes(query),
    );
  }, [q]);

  useEffect(() => {
    setActive(0);
  }, [q]);

  if (!open) return null;

  const run = (i: Item) => {
    i.action();
    onClose();
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(items.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const item = items[active];
      if (item) run(item);
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-start justify-center pt-[12vh] px-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-xl border border-border bg-popover text-popover-foreground shadow-2xl overflow-hidden"
      >
        <div className="flex items-center gap-2 px-3 h-12 border-b border-border">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKey}
            placeholder="Search tools and actions…"
            className="flex-1 bg-transparent text-sm focus:outline-none"
          />
          <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded border border-border text-muted-foreground">
            Esc
          </kbd>
        </div>
        <div className="max-h-[60vh] overflow-y-auto py-1.5">
          {items.length === 0 ? (
            <div className="px-4 py-6 text-center text-sm text-muted-foreground">
              No results
            </div>
          ) : (
            items.map((i, idx) => (
              <button
                key={i.id}
                onMouseEnter={() => setActive(idx)}
                onClick={() => run(i)}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2 text-left text-sm ${
                  idx === active ? "bg-foreground/5" : ""
                }`}
              >
                <div className="min-w-0">
                  <div className="font-medium truncate">{i.name}</div>
                  <div className="text-xs text-muted-foreground truncate">
                    {i.short}
                  </div>
                </div>
                {idx === active && (
                  <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded border border-border text-muted-foreground shrink-0">
                    Enter
                  </kbd>
                )}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
