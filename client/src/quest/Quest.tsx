import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { useLanguage } from "../contexts/LanguageContext";
import { initial, items, root } from "./state";
import { levels } from "./levels";
import { Dialogue } from "./Dialogue";
import type { Mode, Session } from "./session";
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
  const { i, t } = useLanguage();
  const [attempt, begin] = useState(0),
    [progress, set] = useState(initial),
    [mode, display] = useState<Mode>("Menu"),
    [wide, expand] = useState(false);
  const mount = useRef<HTMLDivElement>(null),
    panel = useRef<HTMLElement>(null);
  const session = useRef<Session>({
    keys: new Map(),
    mode: "Menu",
    paused: false,
    language: i,
  }).current;
  session.language = i;
  const active = !["Menu", "Victory", "Error"].includes(mode);
  const stage = progress.stage,
    level = levels[stage],
    got = progress.count > stage;
  function change(next: Mode) {
    session.keys.clear();
    session.mode = next;
    session.paused = false;
    display(next);
  }
  function restart() {
    set(initial());
    change("Loading");
    begin((v) => v + 1);
  }
  function toggle() {
    if (session.mode !== "Playing") return;
    session.paused = !session.paused;
    session.keys.clear();
    display(session.paused ? "Paused" : "Playing");
  }
  async function fullscreen() {
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => {});
      return;
    }
    if (wide) {
      expand(false);
      return;
    }
    try {
      if (panel.current?.requestFullscreen) {
        await panel.current.requestFullscreen();
        return;
      }
    } catch {
      /* embedded browsers may refuse */
    }
    expand(true);
  }
  useEffect(() => {
    const sync = () => expand(document.fullscreenElement === panel.current);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);
  useEffect(() => {
    if (!active) {
      expand(false);
      if (document.fullscreenElement === panel.current && panel.current)
        void document.exitFullscreen();
      return;
    }
    let alive = true,
      game: import("phaser").Game | undefined;
    const fail = () => {
      if (alive) change("Error");
    };
    import("./engine")
      .then(({ start }) => {
        if (alive && mount.current)
          game = start(
            mount.current,
            session,
            (p, m) => {
              if (alive) {
                set(p);
                display(m);
              }
            },
            fail,
          );
      })
      .catch(fail);
    const clear = () => {
      session.keys.clear();
      if (session.mode === "Playing" && !session.paused) toggle();
    };
    const visibility = () => {
      if (document.hidden) clear();
    };
    function down(e: KeyboardEvent) {
      if (
        e.repeat ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        e.target instanceof HTMLSelectElement
      )
        return;
      if (e.code === "Escape") {
        toggle();
        return;
      }
      if (
        session.paused ||
        session.mode !== "Playing" ||
        !codes[e.code] ||
        (e.code === "Space" && e.target instanceof HTMLButtonElement)
      )
        return;
      e.preventDefault();
      session.keys.set(e.code, codes[e.code]);
    }
    function up(e: KeyboardEvent) {
      session.keys.delete(e.code);
    }
    window.addEventListener("blur", clear);
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      alive = false;
      session.keys.clear();
      window.removeEventListener("blur", clear);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      game?.destroy(true);
    };
  }, [active, attempt]);
  useEffect(() => {
    if (mode === "Playing") {
      mount.current?.focus({ preventScroll: true });
      if (document.hidden && !session.paused) toggle();
    }
  }, [mode]);
  const names = [
    t("Pen", "Caneta", "ペン"),
    t("Notebook", "Caderno", "ノート"),
    t("Laptop", "Notebook", "ノートパソコン"),
    t("Contract", "Contrato", "契約書"),
  ];

  const contact = (
    <Link href="/contact">{t("Contact", "Contato", "お問い合わせ")} ↗</Link>
  );
  const item = (
    <img
      className="token"
      src={root + "items/" + items[stage] + ".png"}
      alt={names[stage]}
    />
  );
  return (
    <section
      ref={panel}
      className={"quest" + (wide ? " wide" : "")}
      data-mode={mode}
      data-stage={stage}
    >
      {active ? (
        <>
          <div className="inventory" role="status">
            <div>
              <small>
                0{stage + 1} / 04 · {level.title[i]}
              </small>
              <b>
                {got
                  ? t("Reach the exit →", "Vá até a saída →", "出口へ →")
                  : level.hint[i]}
              </b>
            </div>
            <span>
              {items.map((k, j) => (
                <img
                  key={k}
                  src={root + "items/" + k + ".png"}
                  alt={names[j]}
                  className={j < progress.count ? "owned" : ""}
                />
              ))}{" "}
              {progress.count}/4
            </span>
          </div>
          <div className="screen">
            <div
              tabIndex={-1}
              className="world"
              ref={mount}
              aria-label={level.title[i]}
            />
            {mode === "Dialogue" && (
              <Dialogue key={i} stage={stage} close={() => change("Playing")} />
            )}
            {[
              "Loading",
              "Paused",
              "Dying",
              "Respawning",
              "Stage Complete",
              "Transition",
            ].includes(mode) && (
              <div className="curtain" role="status">
                {mode === "Loading" ? (
                  t("Loading…", "Carregando…", "読み込み中…")
                ) : mode === "Paused" ? (
                  t("Paused", "Pausado", "一時停止")
                ) : mode === "Dying" || mode === "Respawning" ? (
                  t("Back to the flag", "Voltando à bandeira", "旗から再開")
                ) : mode === "Transition" ? (
                  level.finish[i]
                ) : (
                  <>
                    {item}
                    <div>
                      {level.title[i]} · {t("Complete", "Concluída", "クリア")}
                      <br />
                      {names[stage]} · {progress.count}/4
                    </div>
                  </>
                )}
              </div>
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
                disabled={mode !== "Playing"}
                aria-label={
                  action === "left"
                    ? t("Left", "Esquerda", "左")
                    : action === "right"
                      ? t("Right", "Direita", "右")
                      : label
                }
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  if (action === "jump") session.keys.set("tap", "jump");
                  session.keys.set(String(e.pointerId), action);
                }}
                onLostPointerCapture={(e) =>
                  session.keys.delete(String(e.pointerId))
                }
                onPointerCancel={(e) => {
                  session.keys.delete("tap");
                  session.keys.delete(String(e.pointerId));
                }}
                onPointerLeave={(e) =>
                  !e.currentTarget.hasPointerCapture(e.pointerId) &&
                  session.keys.delete(String(e.pointerId))
                }
                onPointerUp={(e) => session.keys.delete(String(e.pointerId))}
                onKeyDown={(e) => {
                  if (e.key === " " || e.key === "Enter")
                    session.keys.set(label, action);
                }}
                onKeyUp={() => session.keys.delete(label)}
                onBlur={() => session.keys.delete(label)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="toolbar">
            <button
              disabled={!["Playing", "Paused"].includes(mode)}
              onClick={toggle}
            >
              {mode === "Paused"
                ? t("Resume", "Continuar", "再開")
                : t("Pause", "Pausar", "一時停止")}
            </button>
            <button onClick={restart}>
              {t("Restart", "Reiniciar", "最初から")}
            </button>
            <button onClick={() => change("Menu")}>
              {t("Exit", "Sair", "終了")}
            </button>
            <button onClick={fullscreen}>
              {wide
                ? t("Window", "Janela", "戻る")
                : t("Fullscreen", "Tela cheia", "全画面")}
            </button>
            {contact}
          </div>
        </>
      ) : mode === "Victory" ? (
        <div className="ending">
          {item}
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
        </div>
      ) : mode === "Error" ? (
        <div role="alert">
          {t(
            "Game failed to load.",
            "Falha ao carregar o jogo.",
            "読み込みに失敗しました。",
          )}{" "}
          <button onClick={restart}>
            {t("Retry", "Tentar novamente", "再試行")}
          </button>
          {contact}
        </div>
      ) : (
        <div className="prologue">
          <small>CREATIVE LAB / 02 · 2–4 MIN</small>
          <h1>The Hiring Quest</h1>
          <p>
            {t(
              "Four places. Four objects. Discover the story behind the developer.",
              "Quatro lugares. Quatro objetos. Conheça a história por trás do desenvolvedor.",
              "4つの場所と4つのアイテム。開発者の物語をたどろう。",
            )}
          </p>
          <div>
            <button onClick={restart}>
              {t("Start game", "Iniciar jogo", "ゲーム開始")}
            </button>{" "}
            {contact}
          </div>
          <p>
            {t(
              "← → or A/D · Space to jump · Shift to run · Esc to pause",
              "← → ou A/D · Espaço para pular · Shift para correr · Esc para pausar",
              "← → または A/D · スペースでジャンプ · Shift で走る · Esc で一時停止",
            )}
          </p>
        </div>
      )}
    </section>
  );
}
