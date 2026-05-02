import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Github, Globe } from "lucide-react";
import { SarmaxLogo } from "@/components/sarmax/Logo";
import { LoginModal } from "@/components/workspace/LoginModal";
import { useUser, signOut } from "@/lib/store";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  const navigate = useNavigate();
  const [loginOpen, setLoginOpen] = useState(false);
  const user = useUser();

  const goChat = () => navigate({ to: "/chat" });

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="border-b border-border/60">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <SarmaxLogo />
          <nav className="flex items-center gap-2">
            {user ? (
              <span className="hidden sm:inline-flex items-center h-9 px-3 text-sm text-muted-foreground">
                {user.name || user.email || "Signed in"}
                <button
                  onClick={signOut}
                  className="ml-3 text-xs text-muted-foreground hover:text-foreground"
                >
                  Sign out
                </button>
              </span>
            ) : (
              <button
                onClick={() => setLoginOpen(true)}
                className="hidden sm:inline-flex items-center h-9 px-3 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Sign in
              </button>
            )}
            <button
              onClick={() => goChat()}
              className="inline-flex items-center h-9 px-4 text-sm font-medium rounded-md bg-foreground text-background hover:opacity-90 transition-opacity"
            >
              Open Nuvessia
            </button>
          </nav>
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        <section className="max-w-3xl w-full mx-auto px-6 pt-24 md:pt-32 pb-10 text-center">
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight leading-tight">
            AI for cybersecurity and code.
          </h1>
          <p className="mt-5 text-base md:text-lg text-muted-foreground">
            Ask about vulnerabilities, write secure code, and debug faster.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3">
            <button
              onClick={goChat}
              className="inline-flex items-center h-11 px-6 text-sm font-medium rounded-md bg-foreground text-background hover:opacity-90 transition-opacity"
            >
              Open Nuvessia
            </button>
          </div>
          <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center h-5 px-1.5 rounded font-mono uppercase tracking-wider border border-amber-500/30 bg-amber-500/5 text-amber-400">
              Beta v0.1
            </span>
            <span>Free to use · No account required</span>
          </div>
        </section>

        <section className="max-w-5xl w-full mx-auto px-6 pb-24">
          <div className="grid md:grid-cols-3 gap-4">
            <Feature
              title="Code analysis"
              body="Paste any code. Nuvessia finds the risks before they become problems."
            />
            <Feature
              title="Security research"
              body="Ask about CVEs, exploits, and defense strategies in plain language."
            />
            <Feature
              title="Debug faster"
              body="Describe the issue. Get a clear, direct answer."
            />
          </div>
        </section>
      </main>

      <footer className="border-t border-border/60 mt-auto">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="grid md:grid-cols-4 gap-6 text-xs">
            <div>
              <SarmaxLogo />
              <p className="mt-3 text-muted-foreground leading-relaxed">
                Built by Sarem Menur. Powered by open security research.
              </p>
            </div>
            <FooterCol title="Product">
              <FooterLink onClick={goChat}>Open Nuvessia</FooterLink>
              <FooterLink onClick={() => navigate({ to: "/chat" })}>
                Apps
              </FooterLink>
              <FooterLink onClick={() => setLoginOpen(true)}>
                Sign in
              </FooterLink>
            </FooterCol>
            <FooterCol title="Resources">
              <FooterLink onClick={() => navigate({ to: "/contact" })}>
                Contact
              </FooterLink>
              <FooterLink onClick={() => navigate({ to: "/settings" })}>
                Settings
              </FooterLink>
            </FooterCol>
            <FooterCol title="Connect">
              <a
                href="https://t.me/saremmenur"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors"
              >
                <Globe className="h-3.5 w-3.5" /> Telegram
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors"
              >
                <Github className="h-3.5 w-3.5" /> GitHub
              </a>
            </FooterCol>
          </div>
          <div className="mt-8 pt-4 border-t border-border/60 flex items-center justify-between text-[11px] text-muted-foreground">
            <span>© 2026 Nuvessia. All rights reserved.</span>
            <span>support@nuvessia.pro.et</span>
          </div>
        </div>
      </footer>

      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
    </div>
  );
}

function Feature({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-xl border border-border/60 bg-card/30 p-5">
      <h3 className="text-sm font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{body}</p>
    </div>
  );
}

function FooterCol({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h4 className="text-foreground font-semibold mb-2">{title}</h4>
      <ul className="space-y-1.5">{children}</ul>
    </div>
  );
}

function FooterLink({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <li>
      <button
        onClick={onClick}
        className="text-muted-foreground hover:text-foreground transition-colors text-left"
      >
        {children}
      </button>
    </li>
  );
}
