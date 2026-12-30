import { useEffect, useRef } from "react";
import { Mic, Mouse } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext";
import { content } from "./content";
export type Mode = "mouse" | "voice" | "full";
export function ModeDialog({
  choose,
  supported,
}: {
  choose: (mode: Mode) => void;
  supported: boolean;
}) {
  const { t, i } = useLanguage();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="flash-dialog"
      aria-labelledby="flash-choice"
      aria-describedby="flash-notice"
      onCancel={(e) => {
        e.preventDefault();
        choose("mouse");
      }}
    >
      <h2 id="flash-choice">{content[i].choose}</h2>
      <p id="flash-notice">
        {supported
          ? t(
              "Use the pointer without a microphone, or enable voice commands. Your browser may send audio to its speech service.",
              "Use o ponteiro sem microfone ou ative os comandos de voz. O navegador pode enviar áudio ao serviço de voz.",
              "マイクなしで操作するか、音声操作を有効にしてください。ブラウザが音声を外部サービスに送信する場合があります。",
            )
          : t(
              "Voice unavailable. Use the pointer or reveal all.",
              "Voz indisponível. Use o ponteiro ou revele tudo.",
              "音声は利用できません。ポインター操作か全体表示を選んでください。",
            )}
      </p>
      <div>
        <button onClick={() => choose("mouse")}>
          <Mouse aria-hidden />
          {t("Mouse or touch", "Mouse ou toque", "マウス・タッチ")}
        </button>
        {supported && (
          <button onClick={() => choose("voice")}>
            <Mic aria-hidden />
            {t("Enable microphone", "Ativar microfone", "マイクを有効にする")}
          </button>
        )}
      </div>
      <button className="flash-link" onClick={() => choose("full")}>
        {t("Reveal", "Revelar", "表示")}
      </button>
    </dialog>
  );
}
