import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, Eye, EyeOff } from "lucide-react";
import { SarmaxLogo } from "@/components/sarmax/Logo";

export const Route = createFileRoute("/settings")({
  component: SettingsPage,
});

const STORAGE_KEY = "sarmax.secretKey";

function SettingsPage() {
  const [secret, setSecret] = useState("");
  const [stored, setStored] = useState("");
  const [reveal, setReveal] = useState(false);

  useEffect(() => {
    const existing =
      typeof window === "undefined"
        ? ""
        : window.localStorage.getItem(STORAGE_KEY) ?? "";
    setStored(existing);
    setSecret(existing);
  }, []);

  const save = () => {
    const trimmed = secret.trim();
    if (trimmed) {
      window.localStorage.setItem(STORAGE_KEY, trimmed);
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    setStored(trimmed);
  };

  const clear = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setSecret("");
    setStored("");
  };

  const isUnlocked = stored === "sarmax-test";

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="border-b border-border/60">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <SarmaxLogo />
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 h-9 px-3 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Home
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-6 py-12">
        <div className="flex items-center gap-3 mb-3">
          <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
          <span className="inline-flex items-center h-6 px-2 rounded-md text-[10px] font-mono uppercase tracking-wider border border-border bg-card/40 text-muted-foreground">
            Beta testing v0.1
          </span>
        </div>
        <p className="text-sm text-muted-foreground">
          Manage your Nuvessia preferences.
        </p>

        <section className="mt-8 rounded-xl border border-border/60 bg-card/30 p-6">
          <h2 className="text-sm font-semibold">Access key</h2>
          <p className="mt-1.5 text-xs text-muted-foreground">
            Enter a key to unlock unlimited usage and bypass the per-IP rate
            limit.
          </p>

          <div className="mt-5 relative">
            <input
              type={reveal ? "text" : "password"}
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              placeholder="Enter your access key"
              autoComplete="off"
              spellCheck={false}
              className="w-full h-10 rounded-md border border-border bg-background/60 px-3 pr-10 text-sm focus:outline-none focus:ring-1 focus:ring-foreground/30"
            />
            <button
              type="button"
              onClick={() => setReveal((v) => !v)}
              aria-label={reveal ? "Hide key" : "Show key"}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 h-7 w-7 grid place-items-center rounded-md text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-colors"
            >
              {reveal ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <div className="mt-4 flex items-center gap-2">
            <button
              onClick={save}
              className="inline-flex items-center gap-1.5 h-9 px-4 text-sm rounded-md bg-foreground text-background hover:opacity-90 transition-opacity"
            >
              <Check className="h-4 w-4" /> Save
            </button>
            <button
              onClick={clear}
              className="inline-flex items-center h-9 px-4 text-sm rounded-md border border-border hover:bg-card transition-colors"
            >
              Clear
            </button>
          </div>

          {isUnlocked && (
            <div className="mt-4 rounded-md border border-emerald-500/30 bg-emerald-500/5 px-3 py-2 text-xs text-emerald-300">
              Unlimited access enabled on this device.
            </div>
          )}

          {!isUnlocked && stored && (
            <div className="mt-4 rounded-md border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-xs text-amber-200/90">
              Key saved. Standard rate limits still apply.
            </div>
          )}
        </section>

        <section className="mt-4 rounded-xl border border-border/60 bg-card/20 p-6">
          <h2 className="text-sm font-semibold">About</h2>
          <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
            <li>Nuvessia · built by Sarem Menur</li>
            <li>support@nuvessia.pro.et</li>
            <li>Beta testing v0.1</li>
          </ul>
        </section>
      </main>

      <footer className="border-t border-border/60">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between text-xs text-muted-foreground">
          <span>© 2025 Nuvessia</span>
        </div>
      </footer>
    </div>
  );
}
