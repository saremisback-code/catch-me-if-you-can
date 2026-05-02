import {
  ShieldAlert,
  Search,
  Bug,
  Wand2,
  Network,
  FlaskConical,
  Target,
  Flag,
  Regex,
  Database,
  Hash,
  Binary,
  KeyRound,
  Globe,
  ServerCog,
  Radio,
  ShieldCheck,
  Lock,
  Fingerprint,
  Link2,
  GitCompare,
  Braces,
  ListChecks,
  Clock,
  Mic,
  type LucideIcon,
} from "lucide-react";

export type ToolCategory =
  | "AI Security"
  | "AI Code"
  | "Crypto"
  | "Network"
  | "Text"
  | "Code"
  | "Time"
  | "Voice";

export type AiTool = {
  id: string;
  kind: "ai";
  name: string;
  short: string;
  category: ToolCategory;
  icon: LucideIcon;
  inputLabel: string;
  inputPlaceholder: string;
  multiline?: boolean;
  /** builds the prompt sent to chat. */
  buildPrompt: (input: string) => string;
};

export type InstantTool = {
  id: string;
  kind: "instant" | "network" | "voice";
  name: string;
  short: string;
  category: ToolCategory;
  icon: LucideIcon;
};

export type Tool = AiTool | InstantTool;

export const AI_TOOLS: AiTool[] = [
  {
    id: "code-scanner",
    kind: "ai",
    name: "Code Scanner",
    short: "Find vulnerabilities and bad practices in code",
    category: "AI Security",
    icon: ShieldAlert,
    inputLabel: "Paste code to scan",
    inputPlaceholder: "// paste any source file or snippet…",
    multiline: true,
    buildPrompt: (code) =>
      `Scan the following code for security vulnerabilities, bad practices, and risky patterns. For each finding: state the issue, the severity (Critical / High / Medium / Low), the exact lines or function, and a concrete fix. End with a brief overall risk summary.\n\n\`\`\`\n${code}\n\`\`\``,
  },
  {
    id: "cve-lookup",
    kind: "ai",
    name: "CVE Lookup",
    short: "Severity, affected systems, patch info",
    category: "AI Security",
    icon: Search,
    inputLabel: "CVE ID",
    inputPlaceholder: "CVE-2024-1234",
    buildPrompt: (cve) =>
      `Give a concise report on ${cve.trim()}. Include: short description, CVSS severity, affected products and versions, attack vector, public exploit availability, official patch / mitigation, and a plain-English summary of the risk. If you are uncertain about any field, say so.`,
  },
  {
    id: "exploit-explainer",
    kind: "ai",
    name: "Exploit Explainer",
    short: "How an exploit works and how to defend",
    category: "AI Security",
    icon: Bug,
    inputLabel: "Describe or paste the exploit / PoC",
    inputPlaceholder: "Paste the exploit or describe the technique…",
    multiline: true,
    buildPrompt: (text) =>
      `Explain the following exploit clearly. Cover: what it targets, how the technique works step by step, prerequisites, real-world impact, detection signals, and concrete defensive measures (code-level + infrastructure).\n\n${text}`,
  },
  {
    id: "secure-rewrite",
    kind: "ai",
    name: "Secure Code Rewriter",
    short: "Rewrite insecure code safely with comments",
    category: "AI Code",
    icon: Wand2,
    inputLabel: "Paste insecure code",
    inputPlaceholder: "// the original code…",
    multiline: true,
    buildPrompt: (code) =>
      `Rewrite the following code to be secure and production-ready. Keep the same language and intent. Add inline comments explaining what changed and why. After the code block, add a short list of the specific risks you mitigated.\n\n\`\`\`\n${code}\n\`\`\``,
  },
  {
    id: "threat-model",
    kind: "ai",
    name: "Threat Modeling",
    short: "Attack vectors and mitigations for a system",
    category: "AI Security",
    icon: Network,
    inputLabel: "Describe the app or system",
    inputPlaceholder:
      "e.g. A Node.js web app with Postgres, JWT auth, file uploads, public API…",
    multiline: true,
    buildPrompt: (desc) =>
      `Threat-model the following system using STRIDE. For each relevant category, list the realistic attack vectors and the concrete mitigations. Conclude with the top 5 priorities to fix first.\n\nSystem:\n${desc}`,
  },
  {
    id: "malware-analysis",
    kind: "ai",
    name: "Malware Analysis",
    short: "Identify what suspicious code does",
    category: "AI Security",
    icon: FlaskConical,
    inputLabel: "Paste suspicious code or script",
    inputPlaceholder: "Paste the script or snippet…",
    multiline: true,
    buildPrompt: (code) =>
      `Analyze the following script/code for malicious behavior. Identify: what it does step by step, persistence mechanisms, network or filesystem activity, obfuscation, and the overall classification (dropper, stealer, RAT, miner, etc.). Flag the most dangerous lines clearly. Do NOT improve or rewrite the malicious functionality.\n\n\`\`\`\n${code}\n\`\`\``,
  },
  {
    id: "pentest-guide",
    kind: "ai",
    name: "Penetration Testing Guide",
    short: "Step-by-step ethical pen test checklist",
    category: "AI Security",
    icon: Target,
    inputLabel: "Describe the target system (you own / have permission to test)",
    inputPlaceholder:
      "e.g. internal web app on subdomain X, scope: A, B, C; out of scope: D…",
    multiline: true,
    buildPrompt: (desc) =>
      `Produce a step-by-step ethical penetration test checklist for the following authorized engagement. Organize as: Recon → Enumeration → Vulnerability discovery → Exploitation → Post-exploitation → Reporting. For each step, list specific commands/tools and what to look for. Assume a legal, in-scope engagement.\n\nTarget:\n${desc}`,
  },
  {
    id: "ctf-helper",
    kind: "ai",
    name: "CTF Helper",
    short: "Hints and strategies for CTF challenges",
    category: "AI Security",
    icon: Flag,
    inputLabel: "Describe the CTF challenge",
    inputPlaceholder: "Category, description, files, hints, what you've tried…",
    multiline: true,
    buildPrompt: (desc) =>
      `Help me solve this CTF challenge. Give layered hints (start subtle, then more direct), the likely category and techniques, useful tools, and a strategy. Do not just hand me the flag — guide me there.\n\nChallenge:\n${desc}`,
  },
  {
    id: "regex-gen",
    kind: "ai",
    name: "Regex Generator",
    short: "Describe what you need, get a regex",
    category: "AI Code",
    icon: Regex,
    inputLabel: "Describe the regex you need",
    inputPlaceholder:
      "e.g. match Ethiopian phone numbers in the format +251 9X XXX XXXX",
    multiline: true,
    buildPrompt: (desc) =>
      `Generate a regex for the following requirement. Provide: 1) the regex (in a code block), 2) a brief explanation of each part, 3) at least 3 strings it matches and 3 strings it does not match.\n\nRequirement:\n${desc}`,
  },
  {
    id: "sqli-detector",
    kind: "ai",
    name: "SQL Injection Detector",
    short: "Flag injection risks and rewrite safely",
    category: "AI Code",
    icon: Database,
    inputLabel: "Paste a query, endpoint, or backend snippet",
    inputPlaceholder: "// the query or handler…",
    multiline: true,
    buildPrompt: (code) =>
      `Analyze the following for SQL injection risks. Identify the exact unsafe parts, classify the risk (e.g. union-based, blind, second-order), and provide a rewritten version using parameterized queries / ORM-safe patterns. Note any related issues (XSS in error responses, info leakage, etc.).\n\n\`\`\`\n${code}\n\`\`\``,
  },
];

export const INSTANT_TOOLS: InstantTool[] = [
  { id: "hash", kind: "instant", name: "Hash Generator", short: "MD5 / SHA-1 / SHA-256 / SHA-512", category: "Crypto", icon: Hash },
  { id: "base64", kind: "instant", name: "Base64", short: "Encode and decode", category: "Crypto", icon: Binary },
  { id: "jwt", kind: "instant", name: "JWT Decoder", short: "Decode header + payload", category: "Crypto", icon: KeyRound },
  { id: "ip", kind: "network", name: "IP Lookup", short: "Geolocation, ISP, risk flags", category: "Network", icon: Globe },
  { id: "whois", kind: "network", name: "WHOIS Lookup", short: "Domain registration info", category: "Network", icon: ServerCog },
  { id: "dns", kind: "network", name: "DNS Lookup", short: "A / MX / TXT / CNAME", category: "Network", icon: Radio },
  { id: "ports", kind: "instant", name: "Port Reference", short: "Common ports and their risks", category: "Network", icon: ShieldCheck },
  { id: "pwd-check", kind: "instant", name: "Password Strength", short: "Score and improvement tips", category: "Crypto", icon: Lock },
  { id: "pwd-gen", kind: "instant", name: "Password Generator", short: "Secure random passwords", category: "Crypto", icon: Lock },
  { id: "uuid", kind: "instant", name: "UUID Generator", short: "v1 + v4", category: "Crypto", icon: Fingerprint },
  { id: "url", kind: "instant", name: "URL Encoder", short: "Encode / decode URLs and queries", category: "Text", icon: Link2 },
  { id: "diff", kind: "instant", name: "Diff Checker", short: "Highlight what changed between two texts", category: "Code", icon: GitCompare },
  { id: "json", kind: "instant", name: "JSON Formatter", short: "Format and validate JSON", category: "Code", icon: Braces },
  { id: "headers", kind: "instant", name: "HTTP Header Analyzer", short: "Flag missing security headers", category: "Network", icon: ListChecks },
  { id: "cron", kind: "instant", name: "Cron Explainer", short: "Explain cron expressions in plain English", category: "Time", icon: Clock },
  { id: "voice", kind: "voice", name: "Voice Chat", short: "Talk to Nuvessia and hear answers spoken back", category: "Voice", icon: Mic },
];

export const ALL_TOOLS: Tool[] = [...AI_TOOLS, ...INSTANT_TOOLS];

export function getTool(id: string | undefined): Tool | undefined {
  if (!id) return undefined;
  return ALL_TOOLS.find((t) => t.id === id);
}

export function isAi(t: Tool): t is AiTool {
  return t.kind === "ai";
}

export const EXAMPLE_PROMPTS = [
  "Scan this code for vulnerabilities",
  "Explain CVE-2024-1234",
  "Write a secure login in Python",
  "What is SQL injection?",
  "Help me with a CTF challenge",
  "Generate a secure password policy",
];
