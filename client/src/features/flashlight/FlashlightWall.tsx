import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Mic, Mouse } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext";
import { content } from "./content";
import { commands, useVoice } from "./useVoice";
import { ModeDialog, type Mode } from "./ModeDialog";
import "./flashlight.css";

function Knowledge() {
  const { i } = useLanguage();
  const copy = content[i];
  return (
    <>
      <h1>{copy.title}</h1>
      <div className="flash-cards">
        {copy.cards.map(([title, body]) => (
          <article key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
          </article>
        ))}
      </div>
      <blockquote>{copy.quote}</blockquote>
    </>
  );
}
function CommandGuide() {
  const { i, t } = useLanguage();
  const descriptions = [
    t("Illuminate the wall", "Iluminar o mural", "全体を照らす"),
    t("Restore darkness", "Voltar à escuridão", "暗闇に戻す"),
    t("Fade the text", "Dissolver o texto", "文字を隠す"),
    t("Restore the text", "Restaurar o texto", "文字を戻す"),
  ];
  return (
    <div className="flash-hint">
      <h2>{t("Oath of the Map", "Juramento do Mapa", "地図の誓い")}</h2>
      {commands.map((labels, n) => (
        <p key={labels[0]}>
          <strong>{labels[i]}</strong> · {descriptions[n]}
        </p>
      ))}
    </div>
  );
}
export function FlashlightWall() {
  const { i, t, lang } = useLanguage();
  const voice = useVoice(lang);
  const listening = voice.status === "listening";
  const { lit, faded } = voice.scene;
  const [choosing, setChoosing] = useState(true);
  const control = useRef<HTMLButtonElement>(null);
  function choose(mode: Mode) {
    setChoosing(false);
    if (mode === "voice") voice.start();
    else voice.setScene({ lit: mode === "full", faded: false });
  }
  useEffect(() => {
    if (!choosing) control.current?.focus({ preventScroll: true });
  }, [choosing]);
  function move(e: PointerEvent<HTMLDivElement>) {
    if (listening || lit || choosing) return;
    const wall = e.currentTarget;
    const rect = wall.getBoundingClientRect();
    wall.style.setProperty("--x", e.clientX - rect.left + "px");
    wall.style.setProperty("--y", e.clientY - rect.top + "px");
    wall.dataset.inside = "true";
  }
  const reveal = t("Reveal", "Revelar", "表示");
  return (
    <div className="flash">
      {choosing && <ModeDialog choose={choose} supported={voice.supported} />}
      <div className="flash-bar">
        <button
          ref={control}
          onClick={() => {
            voice.stop();
            if (!listening) setChoosing(true);
          }}
        >
          {listening ? <Mic aria-hidden /> : <Mouse aria-hidden />}
          {listening
            ? t("Stop microphone", "Parar microfone", "マイクを停止")
            : t("Change mode", "Mudar modo", "操作方法")}
        </button>
        <button
          onClick={() => voice.setScene({ lit: !lit || faded, faded: false })}
        >
          {lit && !faded ? t("Hide", "Apagar", "消す") : reveal}
        </button>
        <div role="status">
          {voice.status === "failed"
            ? t(
                "Voice unavailable. Mouse mode active.",
                "Voz indisponível. Modo mouse ativo.",
                "音声を利用できません。マウス操作に戻りました。",
              )
            : listening
              ? t("Listening", "Ouvindo", "認識中")
              : ""}
        </div>
      </div>
      <div
        key={listening ? "voice" : lit ? "lit" : "mouse"}
        className="flash-wall"
        data-lit={lit}
        data-voice={listening}
        onPointerDown={move}
        onPointerMove={move}
        onPointerLeave={(e) => {
          if (e.pointerType !== "touch") delete e.currentTarget.dataset.inside;
        }}
      >
        <div className="flash-copy" data-faded={faded}>
          <Knowledge />
        </div>
        <div className="flash-mask" aria-hidden="true" />
        {!lit &&
          (listening ? (
            <CommandGuide />
          ) : (
            <div className="flash-hint">
              <h2>{content[i].dark}</h2>
              <p>
                {t(
                  "Move your cursor or touch the wall to illuminate hidden knowledge.",
                  "Mova o cursor ou toque no mural para iluminar conhecimentos ocultos.",
                  "カーソルを動かすか、壁に触れて隠れた知識を照らしてください。",
                )}
              </p>
            </div>
          ))}
      </div>
    </div>
  );
}
