import { Link } from "wouter";
import { useLanguage } from "../contexts/LanguageContext";
import { Work, Social } from "../components/Work";
export default function Home() {
  const { t } = useLanguage();
  const contact = t("Contact", "Contato", "お問い合わせ");
  return (
    <>
      <section className="hero">
        <small>
          ● VINICIUS AUGUSTO / {t("5+ years", "5+ anos", "経験5年以上")}
        </small>
        <h1 lang="en">
          Frontend
          <br />
          <span>Software</span> Engineer
        </h1>
        <p>
          {t(
            "I build scalable, accessible and reliable web experiences with React and TypeScript.",
            "Crio experiências web acessíveis, confiáveis e escaláveis com React e TypeScript.",
            "ReactとTypeScriptで、使いやすく、信頼性と拡張性の高いウェブ体験を作ります。",
          )}
        </p>
        <div className="actions">
          <Link className="cta" href="/projects">
            {t("Explore my work", "Explorar projetos", "制作実績を見る")} ↗
          </Link>
          <Social />
          <Link href="/contact">{contact}</Link>
        </div>
      </section>
      <section>
        <h2>
          {t("Selected work", "Projetos em destaque", "主なプロジェクト")}
        </h2>
        <Work />
      </section>
      <section>
        <h2>
          {t("Experience & education", "Experiência e formação", "経験と学歴")}
        </h2>
        <p>
          {t(
            "Reusable interfaces, REST and GraphQL integrations. Systems Analysis and Development, FATEC São Paulo, 2025.",
            "Interfaces reutilizáveis e integrações REST e GraphQL. Análise e Desenvolvimento de Sistemas, FATEC São Paulo, 2025.",
            "再利用可能なUIの実装とREST・GraphQL連携。2025年にFATEC São Pauloのシステム分析・開発課程を修了。",
          )}
        </p>
        <div className="actions">
          <Link href="/about">
            {t("More about me", "Mais sobre mim", "詳しいプロフィール")} →
          </Link>
          <Link className="cta" href="/contact">
            {contact}
          </Link>
        </div>
      </section>
    </>
  );
}
