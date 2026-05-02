import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Mail, Send, Instagram } from "lucide-react";
import { SarmaxLogo } from "@/components/sarmax/Logo";

export const Route = createFileRoute("/contact")({
  component: ContactPage,
});

function ContactPage() {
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

      <main className="flex-1 max-w-2xl w-full mx-auto px-6 py-16">
        <h1 className="text-3xl font-semibold tracking-tight">Contact</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Built by Sarem Menur. Reach out for support, feedback, or partnership.
        </p>

        <div className="mt-10 space-y-3">
          <ContactRow
            icon={<Mail className="h-4 w-4" />}
            label="Email"
            value="support@nuvessia.pro.et"
            href="mailto:support@nuvessia.pro.et"
          />
          <ContactRow
            icon={<Send className="h-4 w-4" />}
            label="Telegram"
            value="@saremmenur"
            href="https://t.me/saremmenur"
          />
          <ContactRow
            icon={<Instagram className="h-4 w-4" />}
            label="Instagram"
            value="@_sarmaxs_"
            href="https://instagram.com/_sarmaxs_"
          />
        </div>
      </main>

      <footer className="border-t border-border/60">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between text-xs text-muted-foreground">
          <span>© 2025 Nuvessia</span>
        </div>
      </footer>
    </div>
  );
}

function ContactRow({
  icon,
  label,
  value,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  href: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      className="flex items-center justify-between gap-4 rounded-xl border border-border/60 bg-card/30 px-5 py-4 hover:bg-card transition-colors"
    >
      <div className="flex items-center gap-3 min-w-0">
        <span className="h-9 w-9 rounded-lg grid place-items-center bg-foreground/5 border border-border/60 text-foreground shrink-0">
          {icon}
        </span>
        <div className="min-w-0">
          <div className="text-xs uppercase tracking-wider text-muted-foreground font-mono">
            {label}
          </div>
          <div className="text-sm font-medium truncate">{value}</div>
        </div>
      </div>
      <span className="text-xs text-muted-foreground">Open</span>
    </a>
  );
}
