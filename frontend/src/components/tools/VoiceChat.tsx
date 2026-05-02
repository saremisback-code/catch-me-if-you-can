import { useEffect, useRef, useState } from "react";
import { Mic, Square, Volume2, VolumeX } from "lucide-react";
import { ToolShell } from "./InstantTools";

type Turn = {
  id: string;
  role: "you" | "nuvessia";
  text: string;
};

function newId() {
  return Math.random().toString(36).slice(2);
}

export function VoiceChat() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ttsOn, setTtsOn] = useState(true);
  const [supported, setSupported] = useState(true);

  const recRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    setSupported(
      typeof window !== "undefined" &&
        !!navigator.mediaDevices &&
        typeof MediaRecorder !== "undefined",
    );
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      try {
        window.speechSynthesis?.cancel();
      } catch {
        /* noop */
      }
    };
  }, []);

  const speak = (text: string) => {
    if (!ttsOn) return;
    try {
      const synth = window.speechSynthesis;
      if (!synth) return;
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 1.0;
      u.pitch = 1.0;
      synth.speak(u);
    } catch {
      /* noop */
    }
  };

  const start = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const mimeCandidates = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/ogg;codecs=opus",
        "audio/mp4",
      ];
      const mime = mimeCandidates.find((m) =>
        typeof MediaRecorder.isTypeSupported === "function"
          ? MediaRecorder.isTypeSupported(m)
          : false,
      );
      const rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      recRef.current = rec;
      rec.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: rec.mimeType || "audio/webm",
        });
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        if (blob.size > 200) {
          void send(blob);
        } else {
          setError("That recording was too short. Try again.");
        }
      };
      rec.start();
      setRecording(true);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not access the microphone.",
      );
    }
  };

  const stop = () => {
    try {
      recRef.current?.stop();
    } catch {
      /* noop */
    }
    recRef.current = null;
    setRecording(false);
  };

  const send = async (audio: Blob) => {
    setBusy(true);
    try {
      const ext = audio.type.includes("ogg")
        ? "ogg"
        : audio.type.includes("mp4")
          ? "m4a"
          : "webm";
      const file = new File([audio], `voice-${Date.now()}.${ext}`, {
        type: audio.type || "audio/webm",
      });

      const headers: Record<string, string> = {};
      const secret = window.localStorage.getItem("sarmax.secretKey");
      if (secret) headers["x-sarmax-secret"] = secret;

      const history = turns.map((t) => ({
        role: t.role === "you" ? "user" : "assistant",
        content: t.text,
      }));
      const messages = [
        ...history,
        {
          role: "user",
          content: "Reply naturally and concisely so this can be spoken aloud.",
        },
      ];

      const form = new FormData();
      form.append("messages", JSON.stringify(messages));
      form.append("attachments", file, file.name);

      const resp = await fetch("/api/chat", {
        method: "POST",
        headers,
        body: form,
      });

      if (!resp.ok || !resp.body) {
        const body = await resp.text().catch(() => "");
        let msg = body || `Request failed (${resp.status})`;
        try {
          const parsed = JSON.parse(body);
          if (parsed?.error) msg = parsed.error;
        } catch {
          /* ignore */
        }
        throw new Error(msg);
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let assistantText = "";
      const assistantId = newId();
      // placeholder for the user turn (we don't have the transcript locally; add it lazily as "[voice message]")
      const userTurn: Turn = { id: newId(), role: "you", text: "🎙 (voice message)" };
      setTurns((p) => [...p, userTurn, { id: assistantId, role: "nuvessia", text: "" }]);

      let done = false;
      while (!done) {
        const { done: d, value } = await reader.read();
        if (d) break;
        buffer += decoder.decode(value, { stream: true });
        let idx: number;
        while ((idx = buffer.indexOf("\n")) !== -1) {
          let line = buffer.slice(0, idx);
          buffer = buffer.slice(idx + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line || line.startsWith(":")) continue;
          if (!line.startsWith("data: ")) continue;
          const json = line.slice(6).trim();
          if (json === "[DONE]") {
            done = true;
            break;
          }
          try {
            const parsed = JSON.parse(json);
            const delta = parsed.choices?.[0]?.delta?.content;
            if (typeof delta === "string" && delta.length > 0) {
              assistantText += delta;
              setTurns((p) =>
                p.map((t) =>
                  t.id === assistantId ? { ...t, text: assistantText } : t,
                ),
              );
            }
          } catch {
            buffer = line + "\n" + buffer;
            break;
          }
        }
      }

      if (assistantText) speak(assistantText);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Voice request failed.");
    } finally {
      setBusy(false);
    }
  };

  const stopSpeaking = () => {
    try {
      window.speechSynthesis?.cancel();
    } catch {
      /* noop */
    }
  };

  return (
    <ToolShell
      title="Voice Chat"
      description="Talk to Nuvessia and hear answers spoken back. Audio is transcribed with Whisper, then the response is read aloud by your browser."
    >
      <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-2.5 text-xs text-amber-200">
        Voice Chat is in <span className="font-mono uppercase">Beta</span>. Microphone access is required. Works best in Chrome / Edge.
      </div>

      {!supported && (
        <div className="text-sm text-destructive">
          Your browser doesn't support audio recording.
        </div>
      )}

      <div className="flex flex-col items-center justify-center py-8 gap-4">
        <button
          onClick={recording ? stop : start}
          disabled={!supported || busy}
          aria-label={recording ? "Stop recording" : "Start recording"}
          className={`relative h-24 w-24 grid place-items-center rounded-full transition-colors disabled:opacity-40 ${
            recording
              ? "bg-rose-500 text-white"
              : "bg-foreground text-background hover:opacity-90"
          }`}
        >
          {recording && (
            <span className="absolute inset-0 rounded-full bg-rose-500/40 animate-ping" />
          )}
          {recording ? (
            <Square className="h-8 w-8 fill-current relative" />
          ) : (
            <Mic className="h-9 w-9 relative" />
          )}
        </button>
        <div className="text-sm text-muted-foreground text-center min-h-[1.5em]">
          {busy
            ? "Listening to your message…"
            : recording
              ? "Recording… tap to stop"
              : "Tap the mic to speak"}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setTtsOn((v) => !v)}
            className="inline-flex items-center gap-1.5 h-8 px-3 text-xs rounded-md border border-border hover:bg-card transition-colors"
          >
            {ttsOn ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
            Spoken replies {ttsOn ? "on" : "off"}
          </button>
          <button
            onClick={stopSpeaking}
            className="inline-flex items-center gap-1.5 h-8 px-3 text-xs rounded-md border border-border hover:bg-card transition-colors"
          >
            Stop speaking
          </button>
          {turns.length > 0 && (
            <button
              onClick={() => setTurns([])}
              className="inline-flex items-center gap-1.5 h-8 px-3 text-xs rounded-md border border-border hover:bg-card transition-colors"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </div>
      )}

      {turns.length > 0 && (
        <div className="space-y-3">
          {turns.map((t) => (
            <div
              key={t.id}
              className={`rounded-lg border border-border px-3 py-2.5 text-sm whitespace-pre-wrap ${
                t.role === "you" ? "bg-card/30" : "bg-card/60"
              }`}
            >
              <div className="text-[10px] uppercase tracking-wider font-mono text-muted-foreground mb-1">
                {t.role === "you" ? "You" : "Nuvessia"}
              </div>
              {t.text || (
                <span className="inline-block w-1.5 h-4 bg-foreground/70 align-middle animate-pulse" />
              )}
            </div>
          ))}
        </div>
      )}
    </ToolShell>
  );
}
