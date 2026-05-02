import { useMemo, useState } from "react";
import { Search, Sparkles } from "lucide-react";
import { ALL_TOOLS, type Tool } from "@/lib/tools";
import { setCurrent } from "@/lib/store";

const GRADIENTS: Record<string, string> = {
  "AI Security": "from-rose-500/40 via-pink-500/25 to-fuchsia-500/30",
  "AI Code": "from-violet-500/40 via-indigo-500/25 to-blue-500/30",
  Crypto: "from-amber-500/40 via-orange-500/25 to-rose-500/30",
  Network: "from-cyan-500/40 via-sky-500/25 to-blue-500/30",
  Code: "from-emerald-500/40 via-teal-500/25 to-cyan-500/30",
  Text: "from-lime-500/40 via-emerald-500/25 to-teal-500/30",
  Time: "from-yellow-500/40 via-amber-500/25 to-orange-500/30",
  Voice: "from-pink-500/50 via-rose-500/30 to-red-500/30",
};

const ACCENTS: Record<string, string> = {
  "AI Security": "text-rose-300",
  "AI Code": "text-violet-300",
  Crypto: "text-amber-300",
  Network: "text-cyan-300",
  Code: "text-emerald-300",
  Text: "text-lime-300",
  Time: "text-yellow-300",
  Voice: "text-pink-300",
};

export function AppsGrid() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string | "All">("All");

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const t of ALL_TOOLS) set.add(t.category);
    return ["All", ...Array.from(set)];
  }, []);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return ALL_TOOLS.filter((t) => {
      if (cat !== "All" && t.category !== cat) return false;
      if (!query) return true;
      return (
        t.name.toLowerCase().includes(query) ||
        t.short.toLowerCase().includes(query) ||
        t.category.toLowerCase().includes(query)
      );
    });
  }, [q, cat]);

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-8 md:py-10">
        <div className="flex items-center justify-between gap-4 flex-wrap mb-1">
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
              Apps
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {ALL_TOOLS.length} focused tools for cybersecurity and code. Each one is in beta.
            </p>
          </div>
          <span className="inline-flex items-center h-6 px-2 rounded-md text-[10px] font-mono uppercase tracking-wider border border-amber-500/30 bg-amber-500/10 text-amber-300">
            All apps · Beta
          </span>
        </div>

        <div className="mt-6 flex items-center gap-2 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search apps…"
              className="w-full h-10 pl-9 pr-3 rounded-md border border-border bg-card/40 text-sm focus:outline-none focus:border-foreground/30"
            />
          </div>
          <div className="flex items-center gap-1 flex-wrap">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`h-8 px-3 rounded-md text-xs transition-colors ${
                  cat === c
                    ? "bg-foreground text-background"
                    : "border border-border text-muted-foreground hover:text-foreground hover:bg-card"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="mt-12 text-center text-sm text-muted-foreground">
            No apps match that search.
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((t) => (
              <AppCard key={t.id} tool={t} />
            ))}
          </div>
        )}

        <div className="mt-12 text-center text-xs text-muted-foreground">
          More apps coming soon. Suggest one in <a className="underline underline-offset-2 hover:text-foreground" href="mailto:support@nuvessia.pro.et">support@nuvessia.pro.et</a>.
        </div>
      </div>
    </div>
  );
}

function AppCard({ tool }: { tool: Tool }) {
  const Icon = tool.icon;
  const gradient = GRADIENTS[tool.category] ?? "from-zinc-500/40 to-zinc-700/30";
  const accent = ACCENTS[tool.category] ?? "text-zinc-300";
  const isAi = tool.kind === "ai";

  const open = () => setCurrent({ kind: "tool", id: tool.id });

  return (
    <button
      onClick={open}
      className="group text-left rounded-xl border border-border bg-card/40 hover:bg-card transition-all hover:-translate-y-0.5 hover:shadow-lg overflow-hidden"
    >
      <div
        className={`relative aspect-[16/9] bg-gradient-to-br ${gradient} overflow-hidden`}
      >
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        />
        <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 h-6 px-2 rounded-md text-[10px] font-mono uppercase tracking-wider bg-black/40 backdrop-blur-sm text-white/85 border border-white/10">
          {tool.category}
        </div>
        <div className="absolute top-3 right-3 inline-flex items-center h-6 px-2 rounded-md text-[10px] font-mono uppercase tracking-wider bg-amber-500/20 text-amber-200 border border-amber-400/30 backdrop-blur-sm">
          Beta
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-16 w-16 rounded-2xl bg-black/45 backdrop-blur-sm border border-white/10 grid place-items-center shadow-2xl group-hover:scale-105 transition-transform">
            <Icon className={`h-8 w-8 ${accent}`} />
          </div>
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold tracking-tight">{tool.name}</h3>
          {isAi && (
            <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider font-mono text-muted-foreground">
              <Sparkles className="h-3 w-3" /> AI
            </span>
          )}
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed line-clamp-2">
          {tool.short}
        </p>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[11px] text-muted-foreground font-mono">
            {isAi ? "Sends to chat →" : "Open instantly →"}
          </span>
          <span className="text-[11px] font-medium opacity-0 group-hover:opacity-100 transition-opacity">
            Open
          </span>
        </div>
      </div>
    </button>
  );
}
