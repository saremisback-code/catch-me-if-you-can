import { useState } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import {
  oneDark,
  oneLight,
} from "react-syntax-highlighter/dist/esm/styles/prism";
import { Check, Copy } from "lucide-react";
import { useTheme } from "@/lib/store";

export function CodeBlock({
  language,
  value,
}: {
  language: string;
  value: string;
}) {
  const [copied, setCopied] = useState(false);
  const theme = useTheme();
  const style = theme === "dark" ? oneDark : oneLight;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      /* noop */
    }
  };

  return (
    <div className="my-3 rounded-lg overflow-hidden border border-border bg-card/40">
      <div className="flex items-center justify-between px-3 py-1.5 text-[10px] uppercase tracking-wider font-mono text-muted-foreground border-b border-border bg-card/60">
        <span>{language || "text"}</span>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1 h-6 px-2 rounded text-[10px] hover:text-foreground hover:bg-foreground/5 transition-colors"
        >
          {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <SyntaxHighlighter
        language={language || "text"}
        style={style}
        customStyle={{
          margin: 0,
          padding: "12px 14px",
          fontSize: "12.5px",
          background: "transparent",
        }}
        wrapLongLines={false}
        PreTag="div"
      >
        {value.replace(/\n$/, "")}
      </SyntaxHighlighter>
    </div>
  );
}
