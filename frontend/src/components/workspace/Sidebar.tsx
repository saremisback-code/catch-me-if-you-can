import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Plus,
  Search as SearchIcon,
  MessageSquare,
  LayoutGrid,
  Trash2,
  Settings,
  Sun,
  Moon,
  Mail,
  Command,
  LogIn,
  UserCircle2,
} from "lucide-react";
import {
  useChats,
  useCurrent,
  setCurrent,
  createChat,
  deleteChat,
  useTheme,
  toggleTheme,
  useUser,
  signOut,
} from "@/lib/store";
import { SarmaxLogo } from "@/components/sarmax/Logo";

function relTime(ts: number) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return "now";
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  return `${Math.floor(s / 86400)}d`;
}

export function Sidebar({
  onCommandPalette,
  onClose,
  onSignIn,
}: {
  onCommandPalette: () => void;
  onClose?: () => void;
  onSignIn: () => void;
}) {
  const chats = useChats();
  const current = useCurrent();
  const theme = useTheme();
  const user = useUser();
  const [filter, setFilter] = useState("");

  const filteredChats = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return chats;
    return chats.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.messages.some((m) => m.content.toLowerCase().includes(q)),
    );
  }, [chats, filter]);

  const newChat = () => {
    const c = createChat();
    setCurrent({ kind: "chat", id: c.id });
    onClose?.();
  };

  const openApps = () => {
    setCurrent({ kind: "apps" });
    onClose?.();
  };

  const openChat = (id: string) => {
    setCurrent({ kind: "chat", id });
    onClose?.();
  };

  const onDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    deleteChat(id);
    if (current.kind === "chat" && current.id === id) {
      setCurrent({ kind: "chat" });
    }
  };

  const appsActive = current.kind === "apps" || current.kind === "tool";

  return (
    <aside className="w-72 h-full flex flex-col border-r border-border bg-sidebar text-sidebar-foreground">
      <div className="h-14 px-3 flex items-center justify-between border-b border-border shrink-0">
        <SarmaxLogo />
      </div>

      <div className="p-2 space-y-1.5 shrink-0">
        <button
          onClick={newChat}
          className="w-full inline-flex items-center gap-2 h-9 px-3 text-sm rounded-md border border-border bg-background hover:bg-card transition-colors"
        >
          <Plus className="h-4 w-4" /> New chat
        </button>
        <button
          onClick={openApps}
          className={`w-full inline-flex items-center justify-between gap-2 h-9 px-3 text-sm rounded-md border transition-colors ${
            appsActive
              ? "border-foreground/20 bg-foreground/5 text-foreground"
              : "border-border bg-background hover:bg-card"
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <LayoutGrid className="h-4 w-4" /> Apps
          </span>
          <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 border border-amber-500/30 bg-amber-500/5 rounded px-1 py-0.5">
            Beta
          </span>
        </button>
        <button
          onClick={onCommandPalette}
          className="w-full inline-flex items-center justify-between gap-2 h-9 px-3 text-xs rounded-md border border-border bg-background/50 hover:bg-card transition-colors text-muted-foreground"
        >
          <span className="inline-flex items-center gap-2">
            <Command className="h-3.5 w-3.5" /> Search
          </span>
          <kbd className="font-mono text-[10px] px-1 py-0.5 rounded bg-muted border border-border">
            Ctrl+/
          </kbd>
        </button>
        <div className="relative">
          <SearchIcon className="h-3.5 w-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter chats"
            className="w-full h-8 pl-8 pr-2 rounded-md border border-border bg-background/50 text-xs focus:outline-none focus:border-foreground/30"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-2">
        <div className="flex items-center gap-1.5 px-2.5 pt-2 pb-1 text-[10px] uppercase tracking-wider font-mono text-muted-foreground">
          <MessageSquare className="h-3.5 w-3.5" />
          Chats
        </div>
        <div className="space-y-0.5">
          {filteredChats.length === 0 ? (
            <div className="px-3 py-2 text-xs text-muted-foreground">
              No chats yet
            </div>
          ) : (
            filteredChats.map((c) => {
              const active =
                current.kind === "chat" && current.id === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => openChat(c.id)}
                  className={`w-full group flex items-center justify-between gap-2 h-8 px-2.5 rounded-md text-left text-xs transition-colors ${
                    active
                      ? "bg-foreground/10 text-foreground"
                      : "hover:bg-foreground/5 text-foreground/80"
                  }`}
                >
                  <span className="truncate">{c.title || "Untitled"}</span>
                  <span className="flex items-center gap-1 shrink-0">
                    <span className="text-[10px] text-muted-foreground opacity-0 group-hover:opacity-100">
                      {relTime(c.updatedAt)}
                    </span>
                    <span
                      role="button"
                      tabIndex={0}
                      aria-label="Delete chat"
                      onClick={(e) => onDelete(e, c.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ")
                          onDelete(e as unknown as React.MouseEvent, c.id);
                      }}
                      className="h-5 w-5 grid place-items-center rounded text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="h-3 w-3" />
                    </span>
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>

      <div className="border-t border-border p-2 shrink-0 space-y-1">
        {user ? (
          <div className="flex items-center justify-between gap-2 h-9 px-2 rounded-md bg-card/40 text-xs">
            <span className="inline-flex items-center gap-1.5 truncate">
              <UserCircle2 className="h-4 w-4 text-muted-foreground shrink-0" />
              <span className="truncate">{user.name || user.email}</span>
            </span>
            <button
              onClick={signOut}
              className="text-[10px] text-muted-foreground hover:text-foreground"
            >
              Sign out
            </button>
          </div>
        ) : (
          <button
            onClick={onSignIn}
            className="w-full inline-flex items-center justify-between gap-2 h-9 px-3 text-sm rounded-md border border-border bg-background hover:bg-card transition-colors"
          >
            <span className="inline-flex items-center gap-2">
              <LogIn className="h-4 w-4" /> Sign in
            </span>
            <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
              Free
            </span>
          </button>
        )}
        <div className="flex items-center justify-between gap-1">
          <Link
            to="/settings"
            className="inline-flex items-center justify-center h-8 w-8 rounded-md text-muted-foreground hover:text-foreground hover:bg-foreground/5"
            aria-label="Settings"
          >
            <Settings className="h-4 w-4" />
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center justify-center h-8 w-8 rounded-md text-muted-foreground hover:text-foreground hover:bg-foreground/5"
            aria-label="Contact"
          >
            <Mail className="h-4 w-4" />
          </Link>
          <button
            onClick={toggleTheme}
            className="inline-flex items-center justify-center h-8 w-8 rounded-md text-muted-foreground hover:text-foreground hover:bg-foreground/5"
            aria-label="Toggle theme"
            title={theme === "dark" ? "Switch to light" : "Switch to dark"}
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </aside>
  );
}
