import { Link } from "wouter";
import { useLanguage } from "../contexts/LanguageContext";
export default function About() {
  const { t } = useLanguage();
  return (
    <section>
      <small>{t("About", "Sobre", "自己紹介")}</small>
      <h1>Vinicius Augusto</h1>
      <p>
        {t(
          "I have 5+ years of experience building responsive interfaces. I split complex flows into reusable React components, connect them to REST and GraphQL APIs and write unit tests.",
          "Tenho mais de cinco anos de experiência com interfaces responsivas. Divido fluxos complexos em componentes React reutilizáveis, integro APIs REST e GraphQL e escrevo testes unitários.",
          "レスポンシブUIの開発を5年以上経験しています。複雑な処理を再利用可能なReactコンポーネントに分け、RESTやGraphQLのAPI連携と単体テストを行います。",
        )}
      </p>
      <h2>FATEC São Paulo</h2>
      <p>
        {t(
          "Systems Analysis and Development, completed in 2025.",
          "Análise e Desenvolvimento de Sistemas, concluído em 2025.",
          "システム分析・開発課程を2025年に修了。",
        )}
      </p>
      <p>
        {t(
          "Open to roles in Brazil and abroad, including relocation to Japan.",
          "Aberto a oportunidades no Brasil e no exterior, inclusive mudança para o Japão.",
          "ブラジル国内外の仕事に関心があり、日本への転居も検討しています。",
        )}
      </p>
      <Link className="cta" href="/contact">
        {t("Contact", "Contato", "お問い合わせ")}
      </Link>
    </section>
  );
}
