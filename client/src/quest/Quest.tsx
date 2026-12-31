import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { useLanguage } from "../contexts/LanguageContext";
import { initial, items, root } from "./state";
import "./quest.css";
const codes: Record<string, string> = {
  ArrowRight: "right",
  KeyD: "right",
  ArrowLeft: "left",
  KeyA: "left",
  ShiftLeft: "run",
  ShiftRight: "run",
  Space: "jump",
};
export default function Quest() {
  const { t } = useLanguage();
  const [attempt, begin] = useState(0),
    [progress, set] = useState(initial),
    [paused, pause] = useState(false),
    [error, fail] = useState(false),
    [ready, loaded] = useState(false);
  const mount = useRef<HTMLDivElement>(null),
    panel = useRef<HTMLDivElement>(null);
  const controls = useRef(new Map<string, string>()),
    game = useRef<import("phaser").Game>();
  const playing = !!attempt && !error && !progress.done;
  function restart() {
    set(initial());
    loaded(false);
    pause(false);
    fail(false);
    begin((v) => v + 1);
  }
  useEffect(() => {
    panel.current?.focus({ preventScroll: true });
    if (!playing) return;
    let alive = true;
    const keys = controls.current;
    import("./engine")
      .then(({ start }) => {
        if (alive && mount.current)
          game.current = start(
            mount.current,
            keys,
            (s) => {
              if (alive) {
                set(s);
                loaded(true);
              }
            },
            () => {
              if (alive) fail(true);
            },
          );
      })
      .catch(() => {
        if (alive) fail(true);
      });
    function clear() {
      keys.clear();
      pause(true);
    }
    function visibility() {
      if (document.hidden) clear();
    }
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("blur", clear);
    visibility();
    return () => {
      alive = false;
      keys.clear();
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("blur", clear);
      game.current?.destroy(true);
      game.current = undefined;
    };
  }, [attempt, playing]);
  useEffect(() => {
    if (!playing || !ready) return;
    const keys = controls.current;
    keys.clear();
    if (paused) game.current?.pause();
    else {
      game.current?.resume();
      panel.current?.focus({ preventScroll: true });
    }
    function down(e: KeyboardEvent) {
      if (e.code === "Escape" && !e.repeat) {
        pause((v) => !v);
        return;
      }
      if (
        paused ||
        !codes[e.code] ||
        e.target instanceof HTMLSelectElement ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey
      )
        return;
      if (e.code === "Space" && e.target instanceof HTMLButtonElement) return;
      e.preventDefault();
      keys.set(e.code, codes[e.code]);
    }
    function up(e: KeyboardEvent) {
      keys.delete(e.code);
    }
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [ready, playing, paused]);
  const names = [
    t("Pen", "Caneta", "ペン"),
    t("Notebook", "Caderno", "ノート"),
    t("Laptop", "Notebook", "ノートパソコン"),
    t("Contract", "Contrato", "契約書"),
  ];
  const places = [
    t("Home", "Casa", "家"),
    t("University", "Universidade", "大学"),
    t("Japan", "Japão", "日本"),
    t("Tech district", "Distrito tecnológico", "テック地区"),
  ];
  const contact = (
    <Link href="/contact">{t("Contact", "Contato", "お問い合わせ")} ↗</Link>
  );
  return (
    <section className="quest">
      <div className="eyebrow">Creative Lab / 02</div>
      <h1>The Hiring Quest</h1>
      <div ref={panel} tabIndex={-1}>
        {progress.done ? (
          <>
            <h2>
              {t(
                "YOU FOUND YOUR NEXT DEVELOPER.",
                "VOCÊ ENCONTROU SEU PRÓXIMO DESENVOLVEDOR.",
                "次の開発者が見つかりました。",
              )}
            </h2>
            <p>
              {t(
                "Every great project starts with a conversation. Let's build the next one together.",
                "Todo grande projeto começa com uma conversa. Vamos construir o próximo juntos.",
                "素晴らしいプロジェクトは会話から始まります。次のプロジェクトを一緒に作りましょう。",
              )}
            </p>
            <div>
              <a href="https://www.linkedin.com/in/viniciusaugusto3006/">
                LinkedIn ↗
              </a>{" "}
              {contact}{" "}
              <Link href="/projects">
                {t("Projects", "Projetos", "プロジェクト")}
              </Link>{" "}
              <button onClick={restart}>
                {t("Play again", "Jogar novamente", "もう一度")}
              </button>
            </div>
          </>
        ) : error ? (
          <>
            <p role="alert">
              {t(
                "Game failed to load.",
                "Falha ao carregar o jogo.",
                "読み込みに失敗しました。",
              )}
            </p>
            <button onClick={restart}>
              {t("Retry", "Tentar novamente", "再試行")}
            </button>
          </>
        ) : playing ? (
          <>
            <div className="inventory" role="status">
              {progress.count}/4 · {places[progress.stage]} ·{" "}
              {progress.count > progress.stage
                ? t("Exit →", "Saída →", "出口 →")
                : names[progress.stage]}
              <span>
                {items.map((item, j) => (
                  <img
                    key={item}
                    alt={names[j]}
                    style={{ opacity: j < progress.count ? 1 : 0.36 }}
                    src={root + "items/" + item + ".png"}
                  />
                ))}
              </span>
            </div>
            <div className="screen">
              <div ref={mount} />
              {(!ready || paused) && (
                <strong>
                  {paused
                    ? t("Paused", "Pausado", "一時停止")
                    : t("Loading…", "Carregando…", "読み込み中…")}
                </strong>
              )}
            </div>
            <div className="pad">
              {Object.entries({
                left: "←",
                right: "→",
                run: t("Run", "Correr", "走る"),
                jump: t("Jump", "Pular", "ジャンプ"),
              }).map(([action, label]) => (
                <button
                  key={action}
                  disabled={paused || !ready}
                  aria-label={
                    action === "left"
                      ? t("Left", "Esquerda", "左")
                      : action === "right"
                        ? t("Right", "Direita", "右")
                        : label
                  }
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    controls.current.set(String(e.pointerId), action);
                  }}
                  onLostPointerCapture={(e) =>
                    controls.current.delete(String(e.pointerId))
                  }
                  onPointerCancel={(e) =>
                    controls.current.delete(String(e.pointerId))
                  }
                  onPointerUp={(e) =>
                    controls.current.delete(String(e.pointerId))
                  }
                  onKeyDown={(e) => {
                    if (e.key === " " || e.key === "Enter")
                      controls.current.set(label, action);
                  }}
                  onKeyUp={() => controls.current.delete(label)}
                  onBlur={() => controls.current.delete(label)}
                >
                  {label}
                </button>
              ))}
            </div>
            <button disabled={!ready} onClick={() => pause(!paused)}>
              {paused
                ? t("Resume", "Continuar", "再開")
                : t("Pause", "Pausar", "一時停止")}
            </button>{" "}
            <button onClick={restart}>
              {t("Restart", "Reiniciar", "最初から")}
            </button>{" "}
            <button
              onClick={() => {
                begin(0);
                loaded(false);
              }}
            >
              {t("Exit", "Sair", "終了")}
            </button>
          </>
        ) : (
          <>
            <div className="cover">
              <img src={root + "sprites/idle.png"} alt="" />
            </div>
            <p>
              {t(
                "Head right. Jump over gaps and onto the glowing item, then reach the arrow. Hold jump to keep hopping.",
                "Siga à direita. Pule os vãos e salte até o item iluminado. Depois, alcance a seta. Segure para pular repetidamente.",
                "右へ進み、穴を飛び越えて光るアイテムを取り、矢印へ。長押しで連続ジャンプ。",
              )}
            </p>
            <p>
              {t(
                "← → or A/D · Space to jump · Shift to run · Esc to pause",
                "← → ou A/D · Espaço para pular · Shift para correr · Esc para pausar",
                "← → または A/D · スペースでジャンプ · Shift で走る · Esc で一時停止",
              )}
            </p>
            <button onClick={restart}>
              {t("Start game", "Iniciar jogo", "ゲーム開始")}
            </button>
          </>
        )}
        {!progress.done && contact}
      </div>
    </section>
  );
}
