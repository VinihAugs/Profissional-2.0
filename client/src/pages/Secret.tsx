import { Link } from "wouter";
import { useLanguage } from "../contexts/LanguageContext";
import { FlashlightWall } from "../features/flashlight/FlashlightWall";
export default function Secret() {
  const { lang, t } = useLanguage();
  return (
    <>
      <Link href="/" className="flash-back">
        {t("← Back", "← Voltar", "← 戻る")}
      </Link>
      <FlashlightWall key={lang} />
    </>
  );
}
