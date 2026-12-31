import { Link } from "wouter";
import { useLanguage } from "../contexts/LanguageContext";
export const questPath = "/lab/the-hiring-quest";
export const surfacePath = "/lab/beyond-the-surface";
export function LabPreview({ details }: { details?: [string, string] }) {
  const { t } = useLanguage();
  return (
    <div className={"experiments" + (details ? " expanded" : "")}>
      <div className="experiment">
        <div className="beam" aria-hidden />
        <div>
          <div className="eyebrow">
            {t("Interactive", "Interativo", "体験可能")}
          </div>
          <h3>
            <Link href={surfacePath}>Beyond the Surface ↗</Link>
          </h3>
          <p>
            {t(
              "Reveal a hidden wall with a pointer, touch or optional voice commands.",
              "Revele um mural oculto com o mouse, o toque ou comandos de voz opcionais.",
              "マウス、タッチ、任意の音声操作で隠れた壁を照らします。",
            )}
          </p>
          {details && <p>{details[0]}</p>}
        </div>
      </div>
      <div className="experiment">
        <div className="folio" aria-hidden />
        <div>
          <div className="eyebrow">{t("Play", "Jogar", "プレイ")}</div>
          <h3>
            <Link href={questPath}>The Hiring Quest ↗</Link>
          </h3>
          <p>
            {t(
              "A narrative 2D game about the journey to a job offer.",
              "Um jogo narrativo em 2D sobre a jornada até uma proposta de trabalho.",
              "内定までの旅を描く2Dストーリーゲーム。",
            )}
          </p>
          {details && <p>{details[1]}</p>}
        </div>
      </div>
    </div>
  );
}
