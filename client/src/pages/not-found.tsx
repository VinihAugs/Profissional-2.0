import { Link } from "wouter";
import { useLanguage } from "../contexts/LanguageContext";
export default function Missing() {
  const { t } = useLanguage();
  return (
    <section className="page not-found">
      <h1>404</h1>
      <p>
        {t("Page not found", "Página não encontrada", "ページが見つかりません")}
      </p>
      <Link href="/">{t("Home", "Início", "ホーム")}</Link>
    </section>
  );
}
