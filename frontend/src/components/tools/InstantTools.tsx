import { useEffect, useMemo, useState } from "react";
import { Check, Copy, RefreshCw } from "lucide-react";
import cronstrue from "cronstrue";
import { diffLines } from "diff";

/* ---------------- Shared building blocks ---------------- */

export function ToolShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 py-8">
      <div className="mb-6">
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

export function CopyField({ value, label }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      /* noop */
    }
  };
  return (
    <div>
      {label && (
        <div className="text-[10px] uppercase tracking-wider font-mono text-muted-foreground mb-1.5">
          {label}
        </div>
      )}
      <div className="relative">
        <input
          readOnly
          value={value}
          className="w-full h-10 rounded-md border border-border bg-card/40 px-3 pr-10 text-sm font-mono focus:outline-none"
        />
        <button
          onClick={copy}
          aria-label="Copy"
          className="absolute right-1.5 top-1/2 -translate-y-1/2 h-7 w-7 grid place-items-center rounded-md text-muted-foreground hover:text-foreground hover:bg-foreground/5"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
      </div>
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[10px] uppercase tracking-wider font-mono text-muted-foreground mb-1.5">
      {children}
    </div>
  );
}

function TextArea({
  value,
  onChange,
  placeholder,
  rows = 4,
  mono = false,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
  mono?: boolean;
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className={`w-full rounded-md border border-border bg-card/40 px-3 py-2.5 text-sm focus:outline-none focus:border-foreground/30 ${mono ? "font-mono" : ""}`}
    />
  );
}

function Button({
  onClick,
  children,
  variant = "primary",
}: {
  onClick: () => void;
  children: React.ReactNode;
  variant?: "primary" | "ghost";
}) {
  const cls =
    variant === "primary"
      ? "bg-foreground text-background hover:opacity-90"
      : "border border-border hover:bg-card";
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 h-9 px-4 text-sm rounded-md transition-colors ${cls}`}
    >
      {children}
    </button>
  );
}

/* ---------------- Hash Generator ---------------- */

async function digest(algo: string, text: string): Promise<string> {
  if (algo === "MD5") return md5(text);
  const buf = new TextEncoder().encode(text);
  const subtleAlgo = algo.replace("SHA", "SHA-");
  const out = await crypto.subtle.digest(subtleAlgo, buf);
  return [...new Uint8Array(out)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// Lightweight MD5 implementation (browser-only). Not suitable for security use.
function md5(s: string): string {
  function rh(n: number) {
    const s = "0123456789abcdef";
    let j = "";
    for (let i = 0; i <= 3; i++) j += s.charAt((n >> (i * 8 + 4)) & 0x0f) + s.charAt((n >> (i * 8)) & 0x0f);
    return j;
  }
  function ad(x: number, y: number) { const l = (x & 0xffff) + (y & 0xffff); const m = (x >> 16) + (y >> 16) + (l >> 16); return (m << 16) | (l & 0xffff); }
  function rl(n: number, c: number) { return (n << c) | (n >>> (32 - c)); }
  function cm(q: number, a: number, b: number, x: number, s: number, t: number) { return ad(rl(ad(ad(a, q), ad(x, t)), s), b); }
  function ff(a: number, b: number, c: number, d: number, x: number, s: number, t: number) { return cm((b & c) | (~b & d), a, b, x, s, t); }
  function gg(a: number, b: number, c: number, d: number, x: number, s: number, t: number) { return cm((b & d) | (c & ~d), a, b, x, s, t); }
  function hh(a: number, b: number, c: number, d: number, x: number, s: number, t: number) { return cm(b ^ c ^ d, a, b, x, s, t); }
  function ii(a: number, b: number, c: number, d: number, x: number, s: number, t: number) { return cm(c ^ (b | ~d), a, b, x, s, t); }
  function cv(str: string) {
    const u = unescape(encodeURIComponent(str));
    const nb = (((u.length + 8) >> 6) + 1) * 16;
    const bl = new Array(nb).fill(0);
    for (let i = 0; i < u.length; i++) bl[i >> 2] |= u.charCodeAt(i) << ((i % 4) * 8);
    bl[u.length >> 2] |= 0x80 << ((u.length % 4) * 8);
    bl[nb - 2] = u.length * 8;
    return bl;
  }
  const x = cv(s);
  let a = 0x67452301, b = -0x10325477, c = -0x67452302, d = 0x10325476;
  for (let i = 0; i < x.length; i += 16) {
    const oa = a, ob = b, oc = c, od = d;
    a = ff(a,b,c,d,x[i+0],7,-680876936); d = ff(d,a,b,c,x[i+1],12,-389564586); c = ff(c,d,a,b,x[i+2],17,606105819); b = ff(b,c,d,a,x[i+3],22,-1044525330);
    a = ff(a,b,c,d,x[i+4],7,-176418897); d = ff(d,a,b,c,x[i+5],12,1200080426); c = ff(c,d,a,b,x[i+6],17,-1473231341); b = ff(b,c,d,a,x[i+7],22,-45705983);
    a = ff(a,b,c,d,x[i+8],7,1770035416); d = ff(d,a,b,c,x[i+9],12,-1958414417); c = ff(c,d,a,b,x[i+10],17,-42063); b = ff(b,c,d,a,x[i+11],22,-1990404162);
    a = ff(a,b,c,d,x[i+12],7,1804603682); d = ff(d,a,b,c,x[i+13],12,-40341101); c = ff(c,d,a,b,x[i+14],17,-1502002290); b = ff(b,c,d,a,x[i+15],22,1236535329);
    a = gg(a,b,c,d,x[i+1],5,-165796510); d = gg(d,a,b,c,x[i+6],9,-1069501632); c = gg(c,d,a,b,x[i+11],14,643717713); b = gg(b,c,d,a,x[i+0],20,-373897302);
    a = gg(a,b,c,d,x[i+5],5,-701558691); d = gg(d,a,b,c,x[i+10],9,38016083); c = gg(c,d,a,b,x[i+15],14,-660478335); b = gg(b,c,d,a,x[i+4],20,-405537848);
    a = gg(a,b,c,d,x[i+9],5,568446438); d = gg(d,a,b,c,x[i+14],9,-1019803690); c = gg(c,d,a,b,x[i+3],14,-187363961); b = gg(b,c,d,a,x[i+8],20,1163531501);
    a = gg(a,b,c,d,x[i+13],5,-1444681467); d = gg(d,a,b,c,x[i+2],9,-51403784); c = gg(c,d,a,b,x[i+7],14,1735328473); b = gg(b,c,d,a,x[i+12],20,-1926607734);
    a = hh(a,b,c,d,x[i+5],4,-378558); d = hh(d,a,b,c,x[i+8],11,-2022574463); c = hh(c,d,a,b,x[i+11],16,1839030562); b = hh(b,c,d,a,x[i+14],23,-35309556);
    a = hh(a,b,c,d,x[i+1],4,-1530992060); d = hh(d,a,b,c,x[i+4],11,1272893353); c = hh(c,d,a,b,x[i+7],16,-155497632); b = hh(b,c,d,a,x[i+10],23,-1094730640);
    a = hh(a,b,c,d,x[i+13],4,681279174); d = hh(d,a,b,c,x[i+0],11,-358537222); c = hh(c,d,a,b,x[i+3],16,-722521979); b = hh(b,c,d,a,x[i+6],23,76029189);
    a = hh(a,b,c,d,x[i+9],4,-640364487); d = hh(d,a,b,c,x[i+12],11,-421815835); c = hh(c,d,a,b,x[i+15],16,530742520); b = hh(b,c,d,a,x[i+2],23,-995338651);
    a = ii(a,b,c,d,x[i+0],6,-198630844); d = ii(d,a,b,c,x[i+7],10,1126891415); c = ii(c,d,a,b,x[i+14],15,-1416354905); b = ii(b,c,d,a,x[i+5],21,-57434055);
    a = ii(a,b,c,d,x[i+12],6,1700485571); d = ii(d,a,b,c,x[i+3],10,-1894986606); c = ii(c,d,a,b,x[i+10],15,-1051523); b = ii(b,c,d,a,x[i+1],21,-2054922799);
    a = ii(a,b,c,d,x[i+8],6,1873313359); d = ii(d,a,b,c,x[i+15],10,-30611744); c = ii(c,d,a,b,x[i+6],15,-1560198380); b = ii(b,c,d,a,x[i+13],21,1309151649);
    a = ii(a,b,c,d,x[i+4],6,-145523070); d = ii(d,a,b,c,x[i+11],10,-1120210379); c = ii(c,d,a,b,x[i+2],15,718787259); b = ii(b,c,d,a,x[i+9],21,-343485551);
    a = ad(a, oa); b = ad(b, ob); c = ad(c, oc); d = ad(d, od);
  }
  return rh(a) + rh(b) + rh(c) + rh(d);
}

export function HashTool() {
  const [text, setText] = useState("");
  const [out, setOut] = useState<{ algo: string; value: string }[]>([]);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!text) {
        setOut([]);
        return;
      }
      const algos = ["MD5", "SHA1", "SHA256", "SHA512"];
      const results = await Promise.all(
        algos.map(async (a) => ({ algo: a, value: await digest(a, text) })),
      );
      if (!cancelled) setOut(results);
    })();
    return () => {
      cancelled = true;
    };
  }, [text]);
  return (
    <ToolShell title="Hash Generator" description="Compute MD5, SHA-1, SHA-256, SHA-512 of any input. Runs entirely in your browser.">
      <div>
        <Label>Input</Label>
        <TextArea value={text} onChange={setText} placeholder="Type or paste anything…" rows={4} />
      </div>
      {out.length > 0 && (
        <div className="space-y-3">
          {out.map((o) => (
            <CopyField key={o.algo} label={o.algo} value={o.value} />
          ))}
        </div>
      )}
    </ToolShell>
  );
}

/* ---------------- Base64 ---------------- */

export function Base64Tool() {
  const [text, setText] = useState("");
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const result = useMemo(() => {
    try {
      if (mode === "encode") {
        return btoa(unescape(encodeURIComponent(text)));
      }
      return decodeURIComponent(escape(atob(text.trim())));
    } catch {
      return text ? "[invalid input]" : "";
    }
  }, [text, mode]);
  return (
    <ToolShell title="Base64" description="Encode and decode Base64 instantly.">
      <div className="flex items-center gap-1">
        <Tab active={mode === "encode"} onClick={() => setMode("encode")}>Encode</Tab>
        <Tab active={mode === "decode"} onClick={() => setMode("decode")}>Decode</Tab>
      </div>
      <div>
        <Label>{mode === "encode" ? "Plain text" : "Base64"}</Label>
        <TextArea value={text} onChange={setText} rows={5} mono />
      </div>
      <div>
        <Label>{mode === "encode" ? "Base64" : "Plain text"}</Label>
        <TextArea value={result} onChange={() => {}} rows={5} mono />
      </div>
    </ToolShell>
  );
}

function Tab({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`h-8 px-3 text-xs rounded-md transition-colors ${
        active
          ? "bg-foreground text-background"
          : "border border-border text-muted-foreground hover:text-foreground hover:bg-card"
      }`}
    >
      {children}
    </button>
  );
}

/* ---------------- JWT Decoder ---------------- */

function b64urlDecode(s: string): string {
  s = s.replace(/-/g, "+").replace(/_/g, "/");
  const pad = s.length % 4;
  if (pad) s += "=".repeat(4 - pad);
  try {
    return decodeURIComponent(escape(atob(s)));
  } catch {
    return atob(s);
  }
}

export function JwtTool() {
  const [token, setToken] = useState("");
  const decoded = useMemo(() => {
    const t = token.trim();
    if (!t) return null;
    const parts = t.split(".");
    if (parts.length < 2) return { error: "Token must have at least 2 segments" };
    try {
      const header = JSON.parse(b64urlDecode(parts[0]));
      const payload = JSON.parse(b64urlDecode(parts[1]));
      const sig = parts[2] || "";
      return { header, payload, sig };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "Failed to decode" };
    }
  }, [token]);
  const explain = (p: Record<string, unknown> | undefined) => {
    if (!p) return null;
    const lines: string[] = [];
    if ("iss" in p) lines.push(`iss = issuer (${String(p.iss)})`);
    if ("sub" in p) lines.push(`sub = subject (${String(p.sub)})`);
    if ("aud" in p) lines.push(`aud = audience (${String(p.aud)})`);
    if ("exp" in p && typeof p.exp === "number") {
      const d = new Date(p.exp * 1000);
      lines.push(`exp = expires at ${d.toISOString()} (${d > new Date() ? "valid" : "expired"})`);
    }
    if ("iat" in p && typeof p.iat === "number") lines.push(`iat = issued at ${new Date(p.iat * 1000).toISOString()}`);
    if ("nbf" in p && typeof p.nbf === "number") lines.push(`nbf = not before ${new Date(p.nbf * 1000).toISOString()}`);
    if ("jti" in p) lines.push(`jti = unique token id (${String(p.jti)})`);
    return lines;
  };
  return (
    <ToolShell title="JWT Decoder" description="Decode and inspect any JSON Web Token. Signature is not verified.">
      <div>
        <Label>Token</Label>
        <TextArea value={token} onChange={setToken} placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9…" rows={3} mono />
      </div>
      {decoded && "error" in decoded && (
        <div className="text-sm text-destructive">{decoded.error}</div>
      )}
      {decoded && "header" in decoded && (
        <>
          <div>
            <Label>Header</Label>
            <pre className="rounded-md border border-border bg-card/40 p-3 text-xs font-mono overflow-x-auto">
              {JSON.stringify(decoded.header, null, 2)}
            </pre>
          </div>
          <div>
            <Label>Payload</Label>
            <pre className="rounded-md border border-border bg-card/40 p-3 text-xs font-mono overflow-x-auto">
              {JSON.stringify(decoded.payload, null, 2)}
            </pre>
          </div>
          {(() => {
            const lines = explain(decoded.payload as Record<string, unknown>);
            return lines && lines.length > 0 ? (
              <div>
                <Label>Standard claims</Label>
                <ul className="rounded-md border border-border bg-card/30 p-3 text-xs space-y-1">
                  {lines.map((l, i) => (
                    <li key={i}>{l}</li>
                  ))}
                </ul>
              </div>
            ) : null;
          })()}
          <div>
            <Label>Signature</Label>
            <div className="font-mono text-xs break-all rounded-md border border-border bg-card/40 p-3">
              {decoded.sig || "(none)"}
            </div>
          </div>
        </>
      )}
    </ToolShell>
  );
}

/* ---------------- IP Lookup ---------------- */

export function IpTool() {
  const [ip, setIp] = useState("");
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const lookup = async () => {
    const v = ip.trim() || "";
    setError(null);
    setData(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/lookup/ip?q=${encodeURIComponent(v)}`);
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Lookup failed");
      setData(j);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lookup failed");
    } finally {
      setLoading(false);
    }
  };
  return (
    <ToolShell title="IP Lookup" description="Geolocation, ISP, and risk flags for any IPv4 / IPv6 address. Leave empty to look up your own.">
      <div className="flex gap-2">
        <input
          value={ip}
          onChange={(e) => setIp(e.target.value)}
          placeholder="e.g. 8.8.8.8"
          onKeyDown={(e) => {
            if (e.key === "Enter") lookup();
          }}
          className="flex-1 h-10 rounded-md border border-border bg-card/40 px-3 text-sm font-mono focus:outline-none focus:border-foreground/30"
        />
        <Button onClick={lookup}>{loading ? "…" : "Lookup"}</Button>
      </div>
      {error && <div className="text-sm text-destructive">{error}</div>}
      {data && (
        <pre className="rounded-md border border-border bg-card/40 p-3 text-xs font-mono overflow-x-auto whitespace-pre-wrap">
          {JSON.stringify(data, null, 2)}
        </pre>
      )}
    </ToolShell>
  );
}

/* ---------------- WHOIS ---------------- */

export function WhoisTool() {
  const [domain, setDomain] = useState("");
  const [out, setOut] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const lookup = async () => {
    const v = domain.trim();
    if (!v) return;
    setError(null);
    setOut("");
    setLoading(true);
    try {
      const res = await fetch(`/api/lookup/whois?q=${encodeURIComponent(v)}`);
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Lookup failed");
      setOut(j.raw || "(empty)");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lookup failed");
    } finally {
      setLoading(false);
    }
  };
  return (
    <ToolShell title="WHOIS Lookup" description="Domain registration info from public WHOIS servers.">
      <div className="flex gap-2">
        <input
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          placeholder="example.com"
          onKeyDown={(e) => {
            if (e.key === "Enter") lookup();
          }}
          className="flex-1 h-10 rounded-md border border-border bg-card/40 px-3 text-sm font-mono focus:outline-none focus:border-foreground/30"
        />
        <Button onClick={lookup}>{loading ? "…" : "Lookup"}</Button>
      </div>
      {error && <div className="text-sm text-destructive">{error}</div>}
      {out && (
        <pre className="rounded-md border border-border bg-card/40 p-3 text-xs font-mono overflow-x-auto whitespace-pre-wrap max-h-[60vh]">
          {out}
        </pre>
      )}
    </ToolShell>
  );
}

/* ---------------- DNS ---------------- */

export function DnsTool() {
  const [domain, setDomain] = useState("");
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const lookup = async () => {
    const v = domain.trim();
    if (!v) return;
    setError(null);
    setData(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/lookup/dns?q=${encodeURIComponent(v)}`);
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Lookup failed");
      setData(j);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lookup failed");
    } finally {
      setLoading(false);
    }
  };
  return (
    <ToolShell title="DNS Lookup" description="Query A, AAAA, MX, TXT, NS, and CNAME records for any domain.">
      <div className="flex gap-2">
        <input
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          placeholder="example.com"
          onKeyDown={(e) => {
            if (e.key === "Enter") lookup();
          }}
          className="flex-1 h-10 rounded-md border border-border bg-card/40 px-3 text-sm font-mono focus:outline-none focus:border-foreground/30"
        />
        <Button onClick={lookup}>{loading ? "…" : "Lookup"}</Button>
      </div>
      {error && <div className="text-sm text-destructive">{error}</div>}
      {data &&
        Object.entries(data).map(([type, val]) => (
          <div key={type}>
            <Label>{type}</Label>
            <pre className="rounded-md border border-border bg-card/40 p-3 text-xs font-mono overflow-x-auto whitespace-pre-wrap">
              {Array.isArray(val) || typeof val === "object"
                ? JSON.stringify(val, null, 2)
                : String(val)}
            </pre>
          </div>
        ))}
    </ToolShell>
  );
}

/* ---------------- Port Reference ---------------- */

const PORTS: { port: number; name: string; risk: string }[] = [
  { port: 20, name: "FTP data", risk: "Plaintext file transfer; prefer SFTP." },
  { port: 21, name: "FTP control", risk: "Plaintext credentials; very high risk." },
  { port: 22, name: "SSH", risk: "Brute-force target; require keys + fail2ban." },
  { port: 23, name: "Telnet", risk: "Plaintext shell; should never be public." },
  { port: 25, name: "SMTP", risk: "Open relay risk; spam abuse." },
  { port: 53, name: "DNS", risk: "Amplification + cache poisoning vectors." },
  { port: 80, name: "HTTP", risk: "Cleartext; no transport security." },
  { port: 110, name: "POP3", risk: "Plaintext; use POP3S (995)." },
  { port: 135, name: "MS RPC", risk: "Lateral movement; never expose to internet." },
  { port: 139, name: "NetBIOS", risk: "SMB info leak; never expose externally." },
  { port: 143, name: "IMAP", risk: "Plaintext; use IMAPS (993)." },
  { port: 161, name: "SNMP", risk: "Default community 'public'; info disclosure." },
  { port: 389, name: "LDAP", risk: "Plaintext directory; prefer LDAPS (636)." },
  { port: 443, name: "HTTPS", risk: "Generally safe; TLS misconfig still exploitable." },
  { port: 445, name: "SMB", risk: "EternalBlue, ransomware vector; firewall it." },
  { port: 1433, name: "MS SQL", risk: "Should never be public; auth + brute-force." },
  { port: 1521, name: "Oracle DB", risk: "Critical service; restrict to private network." },
  { port: 2049, name: "NFS", risk: "Insecure file shares; restrict by IP + auth." },
  { port: 3306, name: "MySQL", risk: "Public exposure → credential brute force." },
  { port: 3389, name: "RDP", risk: "Top ransomware entry vector; require VPN + MFA." },
  { port: 5432, name: "PostgreSQL", risk: "Restrict to private network." },
  { port: 5900, name: "VNC", risk: "Often weak/no auth; never public." },
  { port: 6379, name: "Redis", risk: "No auth by default; remote command execution risk." },
  { port: 8080, name: "HTTP alt", risk: "Often forgotten dev/admin panels." },
  { port: 9200, name: "Elasticsearch", risk: "Public clusters leak data; auth + TLS." },
  { port: 27017, name: "MongoDB", risk: "Old defaults expose data without auth." },
];

export function PortsTool() {
  const [q, setQ] = useState("");
  const filtered = PORTS.filter((p) => {
    const v = q.trim().toLowerCase();
    if (!v) return true;
    return (
      String(p.port).includes(v) ||
      p.name.toLowerCase().includes(v) ||
      p.risk.toLowerCase().includes(v)
    );
  });
  return (
    <ToolShell title="Port Reference" description="Common TCP/UDP ports, what they do, and the security risk of exposing them.">
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search by port number, service, or risk…"
        className="w-full h-10 rounded-md border border-border bg-card/40 px-3 text-sm focus:outline-none focus:border-foreground/30"
      />
      <div className="rounded-md border border-border overflow-hidden">
        <table className="w-full text-xs">
          <thead className="bg-card/60">
            <tr>
              <th className="text-left px-3 py-2 font-mono uppercase tracking-wider text-muted-foreground">Port</th>
              <th className="text-left px-3 py-2 font-mono uppercase tracking-wider text-muted-foreground">Service</th>
              <th className="text-left px-3 py-2 font-mono uppercase tracking-wider text-muted-foreground">Risk</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.port} className="border-t border-border">
                <td className="px-3 py-2 font-mono">{p.port}</td>
                <td className="px-3 py-2">{p.name}</td>
                <td className="px-3 py-2 text-muted-foreground">{p.risk}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ToolShell>
  );
}

/* ---------------- Password Strength ---------------- */

function strength(pwd: string) {
  if (!pwd) return { score: 0, label: "—", tips: [] as string[], pct: 0 };
  let score = 0;
  const tips: string[] = [];
  if (pwd.length >= 12) score += 25; else tips.push("Use at least 12 characters.");
  if (pwd.length >= 16) score += 10;
  if (/[a-z]/.test(pwd)) score += 10; else tips.push("Add lowercase letters.");
  if (/[A-Z]/.test(pwd)) score += 15; else tips.push("Add uppercase letters.");
  if (/[0-9]/.test(pwd)) score += 15; else tips.push("Add digits.");
  if (/[^A-Za-z0-9]/.test(pwd)) score += 20; else tips.push("Add symbols.");
  if (/(.)\1\1/.test(pwd)) { score -= 10; tips.push("Avoid repeated characters."); }
  if (/^(?:password|qwerty|123456|letmein|admin)/i.test(pwd)) { score -= 30; tips.push("Avoid common passwords."); }
  const unique = new Set(pwd).size;
  if (unique < pwd.length / 2) tips.push("Use more unique characters.");
  score = Math.max(0, Math.min(100, score));
  const label =
    score >= 85 ? "Excellent" :
    score >= 65 ? "Strong" :
    score >= 40 ? "Fair" :
    score >= 20 ? "Weak" : "Very weak";
  return { score, label, tips, pct: score };
}

export function PasswordCheckTool() {
  const [pwd, setPwd] = useState("");
  const [show, setShow] = useState(false);
  const s = strength(pwd);
  const color =
    s.score >= 85 ? "bg-emerald-500" :
    s.score >= 65 ? "bg-lime-500" :
    s.score >= 40 ? "bg-yellow-500" :
    s.score >= 20 ? "bg-orange-500" : "bg-red-500";
  return (
    <ToolShell title="Password Strength" description="Score a password and get specific tips. Nothing leaves your browser.">
      <div className="relative">
        <input
          type={show ? "text" : "password"}
          value={pwd}
          onChange={(e) => setPwd(e.target.value)}
          placeholder="Type a password to check"
          className="w-full h-10 rounded-md border border-border bg-card/40 px-3 pr-20 text-sm font-mono focus:outline-none focus:border-foreground/30"
        />
        <button
          onClick={() => setShow((v) => !v)}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-foreground"
        >
          {show ? "Hide" : "Show"}
        </button>
      </div>
      <div>
        <div className="flex items-center justify-between text-xs mb-1">
          <span className="text-muted-foreground">Strength</span>
          <span className="font-medium">{s.label} · {s.score}/100</span>
        </div>
        <div className="h-1.5 rounded bg-card border border-border overflow-hidden">
          <div className={`h-full ${color} transition-all`} style={{ width: `${s.pct}%` }} />
        </div>
      </div>
      {s.tips.length > 0 && (
        <ul className="text-xs text-muted-foreground space-y-1 list-disc pl-5">
          {s.tips.map((t, i) => <li key={i}>{t}</li>)}
        </ul>
      )}
    </ToolShell>
  );
}

/* ---------------- Password Generator ---------------- */

function gen(opts: { length: number; lower: boolean; upper: boolean; digits: boolean; symbols: boolean }) {
  const sets: string[] = [];
  if (opts.lower) sets.push("abcdefghijklmnopqrstuvwxyz");
  if (opts.upper) sets.push("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
  if (opts.digits) sets.push("0123456789");
  if (opts.symbols) sets.push("!@#$%^&*()-_=+[]{};:,.<>/?");
  if (sets.length === 0) return "";
  const all = sets.join("");
  const arr = new Uint32Array(opts.length);
  crypto.getRandomValues(arr);
  let out = "";
  for (let i = 0; i < opts.length; i++) out += all[arr[i] % all.length];
  // ensure at least one from each chosen set
  for (let i = 0; i < sets.length; i++) {
    if (![...sets[i]].some((c) => out.includes(c))) {
      const idx = Math.floor(Math.random() * opts.length);
      const r = new Uint32Array(1);
      crypto.getRandomValues(r);
      out = out.slice(0, idx) + sets[i][r[0] % sets[i].length] + out.slice(idx + 1);
    }
  }
  return out;
}

export function PasswordGenTool() {
  const [length, setLength] = useState(20);
  const [lower, setLower] = useState(true);
  const [upper, setUpper] = useState(true);
  const [digits, setDigits] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [pwd, setPwd] = useState(() => gen({ length: 20, lower: true, upper: true, digits: true, symbols: true }));
  const regen = () => setPwd(gen({ length, lower, upper, digits, symbols }));
  useEffect(() => { regen(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [length, lower, upper, digits, symbols]);
  return (
    <ToolShell title="Password Generator" description="Generate cryptographically secure passwords.">
      <CopyField label="Generated" value={pwd} />
      <div>
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="text-muted-foreground">Length</span>
          <span className="font-mono">{length}</span>
        </div>
        <input
          type="range"
          min={6}
          max={64}
          value={length}
          onChange={(e) => setLength(Number(e.target.value))}
          className="w-full"
        />
      </div>
      <div className="grid grid-cols-2 gap-2 text-sm">
        <Toggle label="Lowercase" value={lower} onChange={setLower} />
        <Toggle label="Uppercase" value={upper} onChange={setUpper} />
        <Toggle label="Digits" value={digits} onChange={setDigits} />
        <Toggle label="Symbols" value={symbols} onChange={setSymbols} />
      </div>
      <Button onClick={regen} variant="ghost"><RefreshCw className="h-3.5 w-3.5" /> Regenerate</Button>
    </ToolShell>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (b: boolean) => void }) {
  return (
    <label className="flex items-center justify-between gap-2 px-3 py-2 rounded-md border border-border bg-card/30 cursor-pointer">
      <span>{label}</span>
      <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

/* ---------------- UUID ---------------- */

function uuidv4() {
  const c = globalThis.crypto;
  if (c && typeof c.randomUUID === "function") return c.randomUUID();
  const arr = new Uint8Array(16);
  c.getRandomValues(arr);
  arr[6] = (arr[6] & 0x0f) | 0x40;
  arr[8] = (arr[8] & 0x3f) | 0x80;
  const h = [...arr].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}`;
}
function uuidv1() {
  // approximation: time-based + random node
  const now = Date.now();
  const hex = (now * 10000 + 122192928000000000).toString(16).padStart(15, "0");
  const arr = new Uint8Array(8);
  crypto.getRandomValues(arr);
  const node = [...arr.slice(2)].map((b) => b.toString(16).padStart(2, "0")).join("");
  const clock = ((arr[0] << 8) | arr[1] | 0x8000).toString(16);
  const tl = hex.slice(-8);
  const tm = hex.slice(-12, -8);
  const th = "1" + hex.slice(-15, -12);
  return `${tl}-${tm}-${th}-${clock}-${node}`;
}

export function UuidTool() {
  const [count, setCount] = useState(5);
  const [v4, setV4] = useState<string[]>([]);
  const [v1, setV1] = useState<string[]>([]);
  const generate = () => {
    setV4(Array.from({ length: count }, () => uuidv4()));
    setV1(Array.from({ length: count }, () => uuidv1()));
  };
  useEffect(generate, [count]);
  return (
    <ToolShell title="UUID Generator" description="Generate v1 (time-based) and v4 (random) UUIDs.">
      <div className="flex items-center gap-3">
        <label className="text-xs text-muted-foreground">Count</label>
        <input
          type="number"
          min={1}
          max={50}
          value={count}
          onChange={(e) => setCount(Math.max(1, Math.min(50, Number(e.target.value) || 1)))}
          className="w-20 h-9 rounded-md border border-border bg-card/40 px-2 text-sm font-mono focus:outline-none"
        />
        <Button onClick={generate} variant="ghost"><RefreshCw className="h-3.5 w-3.5" /> Regenerate</Button>
      </div>
      <div>
        <Label>UUID v4 (random)</Label>
        <pre className="rounded-md border border-border bg-card/40 p-3 text-xs font-mono space-y-1 whitespace-pre-wrap break-all">{v4.join("\n")}</pre>
      </div>
      <div>
        <Label>UUID v1 (time-based)</Label>
        <pre className="rounded-md border border-border bg-card/40 p-3 text-xs font-mono space-y-1 whitespace-pre-wrap break-all">{v1.join("\n")}</pre>
      </div>
    </ToolShell>
  );
}

/* ---------------- URL Encoder ---------------- */

export function UrlTool() {
  const [text, setText] = useState("");
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const result = useMemo(() => {
    try {
      return mode === "encode"
        ? encodeURIComponent(text)
        : decodeURIComponent(text);
    } catch {
      return text ? "[invalid input]" : "";
    }
  }, [text, mode]);
  return (
    <ToolShell title="URL Encoder / Decoder" description="Encode or decode URL components and query strings.">
      <div className="flex items-center gap-1">
        <Tab active={mode === "encode"} onClick={() => setMode("encode")}>Encode</Tab>
        <Tab active={mode === "decode"} onClick={() => setMode("decode")}>Decode</Tab>
      </div>
      <div>
        <Label>Input</Label>
        <TextArea value={text} onChange={setText} rows={4} mono />
      </div>
      <div>
        <Label>Output</Label>
        <TextArea value={result} onChange={() => {}} rows={4} mono />
      </div>
    </ToolShell>
  );
}

/* ---------------- Diff ---------------- */

export function DiffTool() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const parts = useMemo(() => diffLines(a, b), [a, b]);
  return (
    <ToolShell title="Diff Checker" description="Compare two pieces of text and see what changed.">
      <div className="grid md:grid-cols-2 gap-3">
        <div>
          <Label>Original</Label>
          <TextArea value={a} onChange={setA} rows={10} mono />
        </div>
        <div>
          <Label>Modified</Label>
          <TextArea value={b} onChange={setB} rows={10} mono />
        </div>
      </div>
      <div>
        <Label>Diff</Label>
        <pre className="rounded-md border border-border bg-card/40 p-3 text-xs font-mono whitespace-pre-wrap leading-relaxed overflow-x-auto">
          {parts.length === 0 || (a === "" && b === "") ? (
            <span className="text-muted-foreground">Type into both sides to see the diff.</span>
          ) : (
            parts.map((p, i) => (
              <span
                key={i}
                style={{
                  background: p.added
                    ? "rgba(16,185,129,0.18)"
                    : p.removed
                      ? "rgba(239,68,68,0.18)"
                      : "transparent",
                  color: p.added
                    ? "#34d399"
                    : p.removed
                      ? "#f87171"
                      : undefined,
                  display: "block",
                }}
              >
                {(p.added ? "+ " : p.removed ? "- " : "  ") + p.value.replace(/\n$/, "")}
              </span>
            ))
          )}
        </pre>
      </div>
    </ToolShell>
  );
}

/* ---------------- JSON Formatter ---------------- */

export function JsonTool() {
  const [text, setText] = useState("");
  const [indent, setIndent] = useState(2);
  const result = useMemo(() => {
    if (!text.trim()) return { ok: true, value: "" };
    try {
      const parsed = JSON.parse(text);
      return { ok: true as const, value: JSON.stringify(parsed, null, indent) };
    } catch (e) {
      return { ok: false as const, value: e instanceof Error ? e.message : "Invalid JSON" };
    }
  }, [text, indent]);
  return (
    <ToolShell title="JSON Formatter" description="Format, validate, and pretty-print JSON.">
      <div className="flex items-center gap-3 text-xs">
        <span className="text-muted-foreground">Indent</span>
        {[2, 4, 0].map((n) => (
          <Tab key={n} active={indent === n} onClick={() => setIndent(n)}>
            {n === 0 ? "Minify" : `${n} spaces`}
          </Tab>
        ))}
      </div>
      <div>
        <Label>Input</Label>
        <TextArea value={text} onChange={setText} rows={8} mono placeholder='{"hello":"world"}' />
      </div>
      <div>
        <Label>{result.ok ? "Output" : "Error"}</Label>
        <pre className={`rounded-md border ${result.ok ? "border-border" : "border-destructive/40"} bg-card/40 p-3 text-xs font-mono whitespace-pre-wrap overflow-x-auto`}>
          {result.value || (result.ok ? "(empty)" : "")}
        </pre>
      </div>
    </ToolShell>
  );
}

/* ---------------- Header Analyzer ---------------- */

const SECURITY_HEADERS = [
  { key: "content-security-policy", label: "Content-Security-Policy", note: "Mitigates XSS, data injection." },
  { key: "strict-transport-security", label: "Strict-Transport-Security", note: "Forces HTTPS." },
  { key: "x-frame-options", label: "X-Frame-Options", note: "Prevents clickjacking (or use frame-ancestors in CSP)." },
  { key: "x-content-type-options", label: "X-Content-Type-Options", note: "Should be 'nosniff'." },
  { key: "referrer-policy", label: "Referrer-Policy", note: "Limits referrer leakage." },
  { key: "permissions-policy", label: "Permissions-Policy", note: "Restricts powerful browser features." },
  { key: "cross-origin-opener-policy", label: "Cross-Origin-Opener-Policy", note: "Isolates browsing context." },
  { key: "cross-origin-resource-policy", label: "Cross-Origin-Resource-Policy", note: "Restricts cross-origin resource loads." },
];

export function HeadersTool() {
  const [text, setText] = useState("");
  const parsed = useMemo(() => {
    const map = new Map<string, string>();
    for (const raw of text.split(/\r?\n/)) {
      const line = raw.trim();
      if (!line) continue;
      const idx = line.indexOf(":");
      if (idx === -1) continue;
      const k = line.slice(0, idx).trim().toLowerCase();
      const v = line.slice(idx + 1).trim();
      if (k) map.set(k, v);
    }
    return map;
  }, [text]);
  return (
    <ToolShell title="HTTP Header Analyzer" description="Paste raw HTTP response headers. Nuvessia flags missing or weak security headers.">
      <div>
        <Label>Headers</Label>
        <TextArea
          value={text}
          onChange={setText}
          rows={8}
          mono
          placeholder={"Server: nginx\nContent-Type: text/html\nStrict-Transport-Security: max-age=31536000"}
        />
      </div>
      <div className="rounded-md border border-border overflow-hidden">
        <table className="w-full text-xs">
          <thead className="bg-card/60">
            <tr>
              <th className="text-left px-3 py-2 font-mono uppercase tracking-wider text-muted-foreground">Header</th>
              <th className="text-left px-3 py-2 font-mono uppercase tracking-wider text-muted-foreground">Status</th>
              <th className="text-left px-3 py-2 font-mono uppercase tracking-wider text-muted-foreground">Notes</th>
            </tr>
          </thead>
          <tbody>
            {SECURITY_HEADERS.map((h) => {
              const present = parsed.has(h.key);
              const value = parsed.get(h.key);
              return (
                <tr key={h.key} className="border-t border-border">
                  <td className="px-3 py-2 font-mono">{h.label}</td>
                  <td className="px-3 py-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] uppercase tracking-wider font-mono border ${
                        present
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                          : "border-red-500/30 bg-red-500/10 text-red-300"
                      }`}
                    >
                      {present ? "Present" : "Missing"}
                    </span>
                    {present && value && (
                      <div className="mt-1 font-mono text-[11px] text-muted-foreground break-all">{value}</div>
                    )}
                  </td>
                  <td className="px-3 py-2 text-muted-foreground">{h.note}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </ToolShell>
  );
}

/* ---------------- Cron Explainer ---------------- */

export function CronTool() {
  const [expr, setExpr] = useState("0 9 * * 1-5");
  const explained = useMemo(() => {
    if (!expr.trim()) return { ok: true, text: "" };
    try {
      return { ok: true as const, text: cronstrue.toString(expr.trim(), { use24HourTimeFormat: true, verbose: true }) };
    } catch (e) {
      return { ok: false as const, text: e instanceof Error ? e.message : "Invalid expression" };
    }
  }, [expr]);
  return (
    <ToolShell title="Cron Explainer" description="Translate cron expressions into plain English.">
      <div>
        <Label>Cron expression</Label>
        <input
          value={expr}
          onChange={(e) => setExpr(e.target.value)}
          placeholder="0 9 * * 1-5"
          className="w-full h-10 rounded-md border border-border bg-card/40 px-3 text-sm font-mono focus:outline-none focus:border-foreground/30"
        />
      </div>
      <div>
        <Label>Meaning</Label>
        <div
          className={`rounded-md border ${explained.ok ? "border-border" : "border-destructive/40"} bg-card/40 p-3 text-sm`}
        >
          {explained.text || "—"}
        </div>
      </div>
      <div>
        <Label>Examples</Label>
        <div className="grid sm:grid-cols-2 gap-2 text-xs">
          {[
            ["0 0 * * *", "Every day at midnight"],
            ["*/5 * * * *", "Every 5 minutes"],
            ["0 9 * * 1-5", "Weekdays at 9 AM"],
            ["0 0 1 * *", "First day of every month"],
          ].map(([c, d]) => (
            <button
              key={c}
              onClick={() => setExpr(c)}
              className="text-left px-3 py-2 rounded-md border border-border bg-card/30 hover:bg-card transition-colors"
            >
              <div className="font-mono text-[11px]">{c}</div>
              <div className="text-muted-foreground">{d}</div>
            </button>
          ))}
        </div>
      </div>
    </ToolShell>
  );
}

/* ---------------- Registry ---------------- */

export const TOOL_COMPONENTS: Record<string, React.ComponentType> = {
  hash: HashTool,
  base64: Base64Tool,
  jwt: JwtTool,
  ip: IpTool,
  whois: WhoisTool,
  dns: DnsTool,
  ports: PortsTool,
  "pwd-check": PasswordCheckTool,
  "pwd-gen": PasswordGenTool,
  uuid: UuidTool,
  url: UrlTool,
  diff: DiffTool,
  json: JsonTool,
  headers: HeadersTool,
  cron: CronTool,
};
