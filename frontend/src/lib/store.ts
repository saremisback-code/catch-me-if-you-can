import { useSyncExternalStore } from "react";
import { createClient } from "@supabase/supabase-js";

// ── Supabase client (frontend — uses publishable key only) ────────────────────
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
);

// ── API base URL ──────────────────────────────────────────────────────────────
export const API = import.meta.env.VITE_API_URL || "";

export type Msg = {
  id: string;
  role: "user" | "assistant";
  content: string;
  pinned?: boolean;
  rating?: 1 | -1;
  createdAt: number;
};

export type Chat = {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: Msg[];
};

const KEY_CHATS = "nuv.chats.v1";
const KEY_THEME = "nuv.theme";
const KEY_CURRENT = "nuv.current";

function uid() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const v = window.localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

let chatsCache: Chat[] = safeRead<Chat[]>(KEY_CHATS, []);
const chatListeners = new Set<() => void>();

function persistChats() {
  try {
    window.localStorage.setItem(KEY_CHATS, JSON.stringify(chatsCache));
  } catch {
    /* quota */
  }
  chatListeners.forEach((fn) => fn());
}

function subscribeChats(fn: () => void) {
  chatListeners.add(fn);
  return () => { chatListeners.delete(fn); };
}

function getChatsSnapshot() { return chatsCache; }

export function useChats() {
  return useSyncExternalStore(subscribeChats, getChatsSnapshot, getChatsSnapshot);
}

export function getChat(id: string | null | undefined): Chat | undefined {
  if (!id) return undefined;
  return chatsCache.find((c) => c.id === id);
}

export function useChat(id: string | null | undefined): Chat | undefined {
  const chats = useChats();
  if (!id) return undefined;
  return chats.find((c) => c.id === id);
}

export function createChat(): Chat {
  const now = Date.now();
  const chat: Chat = {
    id: uid(),
    title: "New chat",
    createdAt: now,
    updatedAt: now,
    messages: [],
  };
  chatsCache = [chat, ...chatsCache];
  persistChats();
  return chat;
}

export function deleteChat(id: string) {
  chatsCache = chatsCache.filter((c) => c.id !== id);
  persistChats();
}

export function renameChat(id: string, title: string) {
  chatsCache = chatsCache.map((c) =>
    c.id === id ? { ...c, title: title.slice(0, 80) } : c,
  );
  persistChats();
}

export function setMessages(chatId: string, messages: Msg[]) {
  let exists = false;
  chatsCache = chatsCache.map((c) => {
    if (c.id !== chatId) return c;
    exists = true;
    let title = c.title;
    if ((title === "New chat" || !title) && messages.length > 0) {
      const firstUser = messages.find((m) => m.role === "user");
      if (firstUser?.content) {
        title = firstUser.content.replace(/\s+/g, " ").trim().slice(0, 60);
      }
    }
    return { ...c, messages, title, updatedAt: Date.now() };
  });
  if (!exists) return;
  persistChats();
}

export function addMessage(chatId: string, msg: Omit<Msg, "id" | "createdAt">) {
  const chat = chatsCache.find((c) => c.id === chatId);
  if (!chat) return null;
  const m: Msg = { ...msg, id: uid(), createdAt: Date.now() };
  setMessages(chatId, [...chat.messages, m]);
  return m;
}

export function updateMessage(chatId: string, msgId: string, patch: Partial<Msg>) {
  const chat = chatsCache.find((c) => c.id === chatId);
  if (!chat) return;
  setMessages(chatId, chat.messages.map((m) => (m.id === msgId ? { ...m, ...patch } : m)));
}

export function newMsg(role: "user" | "assistant", content: string): Msg {
  return { id: uid(), role, content, createdAt: Date.now() };
}

/* ── Theme ─────────────────────────────────────────────────────────────────── */

type Theme = "light" | "dark";
let themeCache: Theme =
  typeof window === "undefined"
    ? "dark"
    : (window.localStorage.getItem(KEY_THEME) as Theme) || "dark";
const themeListeners = new Set<() => void>();

function applyTheme(t: Theme) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (t === "dark") root.classList.add("dark");
  else root.classList.remove("dark");
}

if (typeof document !== "undefined") { applyTheme(themeCache); }

export function setTheme(t: Theme) {
  themeCache = t;
  try { window.localStorage.setItem(KEY_THEME, t); } catch { /* noop */ }
  applyTheme(t);
  themeListeners.forEach((fn) => fn());
}

export function toggleTheme() { setTheme(themeCache === "dark" ? "light" : "dark"); }

export function useTheme(): Theme {
  return useSyncExternalStore(
    (fn) => { themeListeners.add(fn); return () => { themeListeners.delete(fn); }; },
    () => themeCache,
    () => themeCache,
  );
}

/* ── Current view ──────────────────────────────────────────────────────────── */

type CurrentView =
  | { kind: "chat"; id?: string }
  | { kind: "tool"; id: string }
  | { kind: "apps" };

let currentCache: CurrentView = safeRead<CurrentView>(KEY_CURRENT, { kind: "apps" });
const currentListeners = new Set<() => void>();

export function setCurrent(v: CurrentView) {
  currentCache = v;
  try { window.localStorage.setItem(KEY_CURRENT, JSON.stringify(v)); } catch { /* noop */ }
  currentListeners.forEach((fn) => fn());
}

export function useCurrent(): CurrentView {
  return useSyncExternalStore(
    (fn) => { currentListeners.add(fn); return () => { currentListeners.delete(fn); }; },
    () => currentCache,
    () => currentCache,
  );
}

/* ── User (real Supabase auth) ─────────────────────────────────────────────── */

export type User = {
  id: string;
  provider: "email" | "google" | "github" | "sarmax";
  name?: string;
  email?: string;
  beta?: boolean;
  signedInAt: number;
  accessToken?: string;
};

let userCache: User | null = null;
const userListeners = new Set<() => void>();

function notifyUser() { userListeners.forEach((fn) => fn()); }

// Boot — restore session from Supabase on page load
supabase.auth.getSession().then(({ data }) => {
  const session = data.session;
  if (session?.user) {
    const u = session.user;
    userCache = {
      id: u.id,
      provider: (u.app_metadata?.provider as User["provider"]) || "email",
      name: u.user_metadata?.name || u.email?.split("@")[0],
      email: u.email,
      signedInAt: new Date(u.created_at).getTime(),
      accessToken: session.access_token,
    };
    notifyUser();
  }
});

// Listen to auth state changes
supabase.auth.onAuthStateChange((_event, session) => {
  if (session?.user) {
    const u = session.user;
    userCache = {
      id: u.id,
      provider: (u.app_metadata?.provider as User["provider"]) || "email",
      name: u.user_metadata?.name || u.email?.split("@")[0],
      email: u.email,
      signedInAt: new Date(u.created_at).getTime(),
      accessToken: session.access_token,
    };
  } else {
    userCache = null;
  }
  notifyUser();
});

// Email sign up — calls backend so welcome email is sent
export async function signUpWithEmail(email: string, password: string, name?: string) {
  const res = await fetch(`${API}/api/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, name }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Signup failed");
  return data;
}

// Email sign in — calls backend
export async function signInWithEmail(email: string, password: string) {
  const res = await fetch(`${API}/api/auth/signin`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Sign in failed");
  // Set session in Supabase client
  if (data.session) {
    await supabase.auth.setSession(data.session);
  }
  return data;
}

// Google OAuth
export async function signInWithGoogle() {
  const res = await fetch(`${API}/api/auth/google`);
  const data = await res.json();
  if (data.url) window.location.href = data.url;
}

// GitHub OAuth
export async function signInWithGitHub() {
  const res = await fetch(`${API}/api/auth/github`);
  const data = await res.json();
  if (data.url) window.location.href = data.url;
}

// Sarmax beta (local only, no backend)
export function signInAsSarmax() {
  userCache = {
    id: "sarmax-beta",
    provider: "sarmax",
    name: "Sarmax beta tester",
    beta: true,
    signedInAt: Date.now(),
  };
  notifyUser();
}

export async function signOut() {
  await supabase.auth.signOut();
  userCache = null;
  notifyUser();
}

export function useUser(): User | null {
  return useSyncExternalStore(
    (fn) => { userListeners.add(fn); return () => { userListeners.delete(fn); }; },
    () => userCache,
    () => userCache,
  );
}

// Helper — get auth header for backend calls
export function authHeader(): Record<string, string> {
  if (!userCache?.accessToken) return {};
  return { Authorization: `Bearer ${userCache.accessToken}` };
}
