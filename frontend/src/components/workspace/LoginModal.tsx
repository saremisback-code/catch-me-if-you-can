import { useEffect, useState } from "react";
import { Mail, X, Github, Globe, Sparkles, Eye, EyeOff } from "lucide-react";
import {
  signUpWithEmail,
  signInWithEmail,
  signInWithGoogle,
  signInWithGitHub,
  signInAsSarmax,
} from "@/lib/store";

export function LoginModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [mode, setMode] = useState<"choose" | "email">("choose");
  const [emailMode, setEmailMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setMode("choose");
      setEmail("");
      setPassword("");
      setName("");
      setNotice(null);
      setLoading(false);
    }
  }, [open]);

  if (!open) return null;

  const handleEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      setNotice("Enter a valid email.");
      return;
    }
    if (!password || password.length < 6) {
      setNotice("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    setNotice(null);
    try {
      if (emailMode === "signup") {
        await signUpWithEmail(email.trim(), password, name.trim() || undefined);
        setNotice("Account created! Check your email to confirm.");
      } else {
        await signInWithEmail(email.trim(), password);
        onClose();
      }
    } catch (err: unknown) {
      setNotice(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    try { await signInWithGoogle(); }
    catch { setNotice("Google sign-in failed. Try again."); setLoading(false); }
  };

  const handleGitHub = async () => {
    setLoading(true);
    try { await signInWithGitHub(); }
    catch { setNotice("GitHub sign-in failed. Try again."); setLoading(false); }
  };

  const handleSarmax = () => {
    signInAsSarmax();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center px-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-xl border border-border bg-popover text-popover-foreground shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between h-12 px-4 border-b border-border">
          <span className="text-sm font-medium">
            {mode === "choose" ? "Sign in to Nuvessia" : emailMode === "signup" ? "Create account" : "Sign in with email"}
          </span>
          <button
            onClick={onClose}
            aria-label="Close"
            className="h-7 w-7 grid place-items-center rounded-md text-muted-foreground hover:text-foreground hover:bg-foreground/5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4 space-y-2">
          {mode === "choose" ? (
            <>
              <ProviderButton
                onClick={() => setMode("email")}
                icon={<Mail className="h-4 w-4" />}
                title="Continue with Email"
              />
              <ProviderButton
                onClick={handleGoogle}
                icon={<GoogleGlyph />}
                title="Continue with Google"
                disabled={loading}
              />
              <ProviderButton
                onClick={handleGitHub}
                icon={<Github className="h-4 w-4" />}
                title="Continue with GitHub"
                disabled={loading}
              />
              <ProviderButton
                onClick={handleSarmax}
                icon={<Sparkles className="h-4 w-4 text-pink-400" />}
                title="Connect with Sarmax"
                badge="Beta"
                accent
              />
              {notice && <p className="text-xs text-destructive pt-2">{notice}</p>}
              <p className="text-[11px] text-muted-foreground pt-3 leading-relaxed">
                By continuing you agree to our terms. No payment required.
              </p>
            </>
          ) : (
            <form onSubmit={handleEmail} className="space-y-3">
              {emailMode === "signup" && (
                <Field label="Display name (optional)">
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="What should we call you?"
                    className="w-full h-10 rounded-md border border-border bg-card/40 px-3 text-sm focus:outline-none focus:border-foreground/30"
                  />
                </Field>
              )}
              <Field label="Email">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoFocus
                  className="w-full h-10 rounded-md border border-border bg-card/40 px-3 text-sm focus:outline-none focus:border-foreground/30"
                />
              </Field>
              <Field label="Password">
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-10 rounded-md border border-border bg-card/40 px-3 pr-10 text-sm focus:outline-none focus:border-foreground/30"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </Field>

              {notice && <p className="text-xs text-destructive">{notice}</p>}

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setMode("choose")}
                  className="h-9 px-3 text-sm rounded-md text-muted-foreground hover:text-foreground"
                >
                  ← Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="h-9 px-4 text-sm rounded-md bg-foreground text-background hover:opacity-90 disabled:opacity-50"
                >
                  {loading ? "..." : emailMode === "signup" ? "Create account" : "Sign in"}
                </button>
              </div>

              <p className="text-[11px] text-muted-foreground text-center pt-1">
                {emailMode === "signin" ? (
                  <>No account?{" "}
                    <button type="button" onClick={() => { setEmailMode("signup"); setNotice(null); }} className="underline">
                      Sign up
                    </button>
                  </>
                ) : (
                  <>Already have an account?{" "}
                    <button type="button" onClick={() => { setEmailMode("signin"); setNotice(null); }} className="underline">
                      Sign in
                    </button>
                  </>
                )}
              </p>
            </form>
          )}
        </div>

        <div className="px-4 py-2.5 border-t border-border bg-card/40 flex items-center justify-between text-[10px] uppercase tracking-wider font-mono text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Globe className="h-3 w-3" /> Nuvessia · Beta v0.1
          </span>
          <span>by Sarem Menur</span>
        </div>
      </div>
    </div>
  );
}

function ProviderButton({
  onClick,
  icon,
  title,
  badge,
  accent,
  disabled,
}: {
  onClick: () => void;
  icon: React.ReactNode;
  title: string;
  badge?: string;
  accent?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-full flex items-center justify-between gap-3 h-11 px-3 rounded-md border transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
        accent
          ? "border-pink-500/30 bg-pink-500/5 hover:bg-pink-500/10"
          : "border-border bg-card/30 hover:bg-card"
      }`}
    >
      <span className="flex items-center gap-3 text-sm font-medium">
        {icon}
        {title}
      </span>
      {badge && (
        <span className="inline-flex items-center h-5 px-1.5 rounded text-[10px] font-mono uppercase tracking-wider border border-amber-500/30 bg-amber-500/5 text-amber-400">
          {badge}
        </span>
      )}
    </button>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-[10px] uppercase tracking-wider font-mono text-muted-foreground mb-1.5">
        {label}
      </span>
      {children}
    </label>
  );
}

function GoogleGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.4-1.6 4-5.5 4-3.3 0-6-2.7-6-6.1S8.7 5.9 12 5.9c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12S6.8 21.5 12 21.5c6.9 0 9.5-4.8 9.5-7.3 0-.5-.1-.9-.1-1.3H12z"
      />
    </svg>
  );
}
