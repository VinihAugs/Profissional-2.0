import { useCallback, useEffect, useRef, useState } from "react";

export const commands = [
  ["Light up", "Acender", "点灯"],
  ["Switch off", "Apagar", "消灯"],
  ["Disappear", "Esquecer", "隠す"],
  ["Appear", "Revelar", "表示"],
] as const;

export const initial = { lit: false, faded: false };
export function applyCommand(state: typeof initial, phrase: string) {
  const text = phrase.toLowerCase().replace(/\s+/g, "");
  if (/lightup|acender|点灯|てんとう/.test(text))
    return { ...state, lit: true };
  if (/switchoff|apagar|hide|消灯|しょうとう|消す/.test(text))
    return { ...state, lit: false };
  if (/disappear|esquecer|隠す|かくす/.test(text))
    return { ...state, faded: true };
  if (/revelar|appear|表示|ひょうじ|reveal/.test(text))
    return { ...state, faded: false };
  return state;
}
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  abort(): void;
  onresult:
    | null
    | ((event: {
        results: ArrayLike<ArrayLike<{ transcript: string }>>;
      }) => void);
  onend: null | (() => void);
  onerror: null | (() => void);
};
type Engine = new () => Recognition;
export function useVoice(lang: string) {
  const w = window as Window & {
    SpeechRecognition?: Engine;
    webkitSpeechRecognition?: Engine;
  };
  const Voice = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  const active = useRef<Recognition | null>(null);
  const [status, setStatus] = useState<"idle" | "listening" | "failed">("idle");
  const [scene, setScene] = useState(initial);
  const release = useCallback(() => {
    const s = active.current;
    active.current = null;
    if (!s) return;
    s.onend = s.onresult = s.onerror = null;
    try {
      s.abort();
    } catch {
      /* Some engines already closed after an error. */
    }
  }, []);
  const stop = useCallback(() => {
    release();
    setStatus("idle");
    setScene(initial);
  }, [release]);
  useEffect(() => {
    const visibility = () => {
      if (document.hidden) stop();
    };
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("pagehide", stop);
    return () => {
      release();
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("pagehide", stop);
    };
  }, [release, stop]);
  function start() {
    if (!Voice || active.current || document.hidden) return;
    const fail = () => {
      release();
      setScene(initial);
      setStatus("failed");
    };
    try {
      const s = (active.current = new Voice());
      s.lang = lang === "en" ? "en-US" : lang === "ja" ? "ja-JP" : lang;
      s.continuous = true;
      s.interimResults = false;
      s.onresult = ({ results }) => {
        if (active.current !== s) return;
        const text = results[results.length - 1]?.[0]?.transcript;
        if (text) setScene((prev) => applyCommand(prev, text));
      };
      s.onerror = () => {
        if (active.current === s) fail();
      };
      s.onend = () => {
        if (active.current === s) stop();
      };
      setScene(initial);
      setStatus("listening");
      s.start();
    } catch {
      fail();
    }
  }
  return { supported: Boolean(Voice), status, start, stop, scene, setScene };
}
