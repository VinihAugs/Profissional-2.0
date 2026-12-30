import { Link, useLocation } from "wouter";
import { useLanguage } from "../contexts/LanguageContext";
import { FlashlightWall } from "../features/flashlight/FlashlightWall";
export default function Secret() {
  const { lang, t } = useLanguage();
  const [path] = useLocation();
  return (
    <>
      <Link
        href={path.toLowerCase().startsWith("/lab/") ? "/lab" : "/"}
        className="flash-back"
      >
        {t("← Back", "← Voltar", "← 戻る")}
      </Link>
      <FlashlightWall key={lang} />
    </>
  );
}
