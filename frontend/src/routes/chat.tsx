import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, X, ArrowLeft } from "lucide-react";
import { Sidebar } from "@/components/workspace/Sidebar";
import { ChatView } from "@/components/workspace/ChatView";
import { CommandPalette } from "@/components/workspace/CommandPalette";
import { LoginModal } from "@/components/workspace/LoginModal";
import { AppsGrid } from "@/components/workspace/AppsGrid";
import { TOOL_COMPONENTS, ToolShell } from "@/components/tools/InstantTools";
import { VoiceChat } from "@/components/tools/VoiceChat";
import {
  createChat,
  setCurrent,
  useCurrent,
  useTheme,
} from "@/lib/store";
import { getTool, isAi } from "@/lib/tools";

export const Route = createFileRoute("/chat")({
  component: ChatPage,
});

function ChatPage() {
  const current = useCurrent();
  useTheme();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [aiInput, setAiInput] = useState("");
  const [pendingPrompt, setPendingPrompt] = useState<string | undefined>(
    undefined,
  );

  // pickup pending prompt from homepage hand-off
  useEffect(() => {
    try {
      const p = sessionStorage.getItem("nuv.pendingPrompt");
      if (p) {
        sessionStorage.removeItem("nuv.pendingPrompt");
        const c = createChat();
        setCurrent({ kind: "chat", id: c.id });
        setPendingPrompt(p);
      }
    } catch {
      /* noop */
    }
  }, []);

  // global Ctrl+/ palette
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "/") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    setAiInput("");
  }, [current]);

  const runAiTool = (prompt: string) => {
    const c = createChat();
    setCurrent({ kind: "chat", id: c.id });
    setPendingPrompt(prompt);
    setMobileNav(false);
  };

  let main: React.ReactNode = null;
  if (current.kind === "apps") {
    main = <AppsGrid />;
  } else if (current.kind === "chat") {
    main = (
      <ChatView
        chatId={current.id}
        initialPrompt={pendingPrompt}
        onPromptConsumed={() => setPendingPrompt(undefined)}
      />
    );
  } else {
    const tool = getTool(current.id);
    if (!tool) {
      main = (
        <ToolShell title="App not found" description="Pick another app from the grid.">
          <div />
        </ToolShell>
      );
    } else if (isAi(tool)) {
      const Icon = tool.icon;
      main = (
        <div className="h-full overflow-y-auto">
          <ToolHeader onBack={() => setCurrent({ kind: "apps" })} />
          <ToolShell title={tool.name} description={tool.short}>
            <div>
              <div className="flex items-center gap-2 mb-2 text-xs text-muted-foreground">
                <Icon className="h-3.5 w-3.5" />
                <span className="uppercase tracking-wider font-mono">
                  AI app · sends to chat
                </span>
                <span className="ml-1 inline-flex items-center h-5 px-1.5 rounded text-[10px] font-mono uppercase tracking-wider border border-amber-500/30 bg-amber-500/5 text-amber-400">
                  Beta
                </span>
              </div>
              <div className="text-[10px] uppercase tracking-wider font-mono text-muted-foreground mb-1.5">
                {tool.inputLabel}
              </div>
              {tool.multiline ? (
                <textarea
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  placeholder={tool.inputPlaceholder}
                  rows={10}
                  className="w-full rounded-md border border-border bg-card/40 px-3 py-2.5 text-sm font-mono focus:outline-none focus:border-foreground/30"
                />
              ) : (
                <input
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  placeholder={tool.inputPlaceholder}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && aiInput.trim()) {
                      e.preventDefault();
                      runAiTool(tool.buildPrompt(aiInput));
                    }
                  }}
                  className="w-full h-10 rounded-md border border-border bg-card/40 px-3 text-sm font-mono focus:outline-none focus:border-foreground/30"
                />
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => aiInput.trim() && runAiTool(tool.buildPrompt(aiInput))}
                disabled={!aiInput.trim()}
                className="inline-flex items-center gap-1.5 h-9 px-4 text-sm rounded-md bg-foreground text-background hover:opacity-90 transition-opacity disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Run with Nuvessia
              </button>
              <button
                onClick={() => setAiInput("")}
                className="inline-flex items-center h-9 px-3 text-sm rounded-md border border-border hover:bg-card transition-colors"
              >
                Clear
              </button>
            </div>
          </ToolShell>
        </div>
      );
    } else if (tool.kind === "voice") {
      main = (
        <div className="h-full overflow-y-auto">
          <ToolHeader onBack={() => setCurrent({ kind: "apps" })} />
          <VoiceChat />
        </div>
      );
    } else {
      const Comp = TOOL_COMPONENTS[tool.id];
      main = (
        <div className="h-full overflow-y-auto">
          <ToolHeader onBack={() => setCurrent({ kind: "apps" })} />
          {Comp ? <Comp /> : null}
        </div>
      );
    }
  }

  return (
    <div className="flex h-screen bg-background text-foreground">
      <div className="hidden md:flex shrink-0">
        <Sidebar
          onCommandPalette={() => setPaletteOpen(true)}
          onSignIn={() => setLoginOpen(true)}
        />
      </div>

      {mobileNav && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileNav(false)}
          />
          <div className="relative flex">
            <Sidebar
              onCommandPalette={() => {
                setPaletteOpen(true);
                setMobileNav(false);
              }}
              onClose={() => setMobileNav(false)}
              onSignIn={() => {
                setLoginOpen(true);
                setMobileNav(false);
              }}
            />
            <button
              onClick={() => setMobileNav(false)}
              className="absolute -right-10 top-3 h-8 w-8 grid place-items-center rounded-md bg-card border border-border"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <div className="md:hidden h-12 px-3 border-b border-border flex items-center justify-between shrink-0">
          <button
            onClick={() => setMobileNav(true)}
            className="h-9 w-9 grid place-items-center rounded-md border border-border bg-card/40"
            aria-label="Open menu"
          >
            <Menu className="h-4 w-4" />
          </button>
          <button
            onClick={() => setPaletteOpen(true)}
            className="h-9 px-3 text-xs rounded-md border border-border bg-card/40 text-muted-foreground"
          >
            Search
          </button>
        </div>
        <div className="flex-1 min-h-0">{main}</div>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
      />
      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
    </div>
  );
}

function ToolHeader({ onBack }: { onBack: () => void }) {
  return (
    <div className="h-12 px-4 border-b border-border flex items-center shrink-0">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 h-8 px-2 text-xs rounded-md text-muted-foreground hover:text-foreground hover:bg-card transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All apps
      </button>
    </div>
  );
}
