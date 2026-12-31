import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import { items, root } from "./state";
import { story } from "./story";
export function Dialogue({
  stage,
  close,
}: {
  stage: number;
  close: () => void;
}) {
  const { i, t } = useLanguage(),
    line = story[stage],
    body = line.body[i];
  const [length, show] = useState(0),
    instant = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.focus({ preventScroll: true });
    if (instant) return;
    const id = setInterval(
      () =>
        show((n) => {
          if (n + 1 >= body.length) clearInterval(id);
          return n + 1;
        }),
      32,
    );
    return () => clearInterval(id);
  }, [body, instant]);
  const complete = instant || length >= body.length;
  function next() {
    if (complete) close();
    else show(body.length);
  }
  return (
    <div
      ref={box}
      tabIndex={-1}
      role="dialog"
      aria-labelledby="story-title"
      className="story"
      onKeyDown={(e) => {
        if (["Enter", " "].includes(e.key)) {
          if (e.repeat || e.target === box.current) e.preventDefault();
          if (!e.repeat && e.target === box.current) next();
        }
      }}
    >
      <img src={root + "portrait.png"} alt="" />
      <div>
        <h3 id="story-title">
          {line.title[i]}{" "}
          <img src={root + "items/" + items[stage] + ".png"} alt="" />
        </h3>
        <p aria-hidden>
          {complete ? body : body.slice(0, length)}
          <span style={{ visibility: "hidden" }}>
            {complete ? "" : body.slice(length)}
          </span>
        </p>
        <span className="sr">{body}</span>
        <button onClick={next}>
          {complete
            ? t("Continue", "Continuar", "次へ")
            : t("Show text", "Mostrar texto", "全文表示")}{" "}
          →
        </button>{" "}
        <button onClick={close}>{t("Skip", "Pular", "スキップ")}</button>
      </div>
    </div>
  );
}
