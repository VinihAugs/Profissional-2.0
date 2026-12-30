import { Link } from "wouter";
import { catalog } from "@shared/catalog";
import { useLanguage } from "../contexts/LanguageContext";
import { Work, Social, Heading } from "../components/Work";
import { Orbit } from "../components/Orbit";
import { LabPreview } from "../components/LabPreview";
export default function Home() {
  const { t } = useLanguage();
  const contact = t("Contact", "Contato", "お問い合わせ");
  return (
    <>
      <section className="hero">
        <div className="intro">
          <div className="eyebrow">Vinicius Augusto</div>
          <h1 lang="en">
            Frontend
            <br />
            Software
            <br />
            <em>
              Engineer<span>.</span>
            </em>
          </h1>
          <p>
            {t(
              "I build accessible web and mobile experiences with React, React Native and TypeScript.",
              "Crio experiências acessíveis para web e mobile com React, React Native e TypeScript.",
              "React、React Native、TypeScriptで、アクセシブルなウェブとモバイルの体験を作ります。",
            )}
          </p>
          <p className="region">
            {t(
              "Open to roles in Brazil and abroad, including Japan.",
              "Busco oportunidades no Brasil e no exterior, inclusive no Japão.",
              "ブラジル国内や日本を含む海外の仕事に関心があります。",
            )}
          </p>
          <div className="actions">
            <Link className="cta" href="/projects">
              {t("Explore my work", "Explorar projetos", "制作実績を見る")}{" "}
              <span aria-hidden>↗</span>
            </Link>
            <Link className="secondary" href="/contact">
              {contact}
            </Link>
          </div>
          <Social />
        </div>
        <Orbit />
      </section>
      <dl className="metrics">
        <div>
          <dt>{t("Experience", "Experiência", "経験年数")}</dt>
          <dd>5+ {t("years", "anos", "年")}</dd>
        </div>
        <div>
          <dt>
            {t("Featured projects", "Projetos em destaque", "主なプロジェクト")}
          </dt>
          <dd>{String(catalog.length).padStart(2, "0")}</dd>
        </div>
        <div>
          <dt>{t("Graduated in 2025", "Formação em 2025", "2025年修了")}</dt>
          <dd>
            {t(
              "Systems Analysis & Development",
              "Análise e Desenvolvimento de Sistemas",
              "システム分析・開発",
            )}
          </dd>
        </div>
        <div>
          <dt>
            {t(
              "Open to opportunities",
              "Interesse em oportunidades",
              "希望勤務地",
            )}
          </dt>
          <dd>
            {t(
              "Brazil & abroad, including Japan",
              "Brasil e exterior, incluindo Japão",
              "ブラジル国内・海外（日本を含む）",
            )}
          </dd>
        </div>
      </dl>
      <section className="band">
        <Heading
          title={t("Selected work", "Projetos em destaque", "主なプロジェクト")}
        >
          <Link href="/projects">
            {t("All projects", "Todos os projetos", "すべてのプロジェクト")} →
          </Link>
        </Heading>
        <Work featured />
      </section>
      <section className="band">
        <Heading title={t("Experience", "Experiência", "経験")}>
          <Link href="/about">{t("About me", "Sobre mim", "自己紹介")} →</Link>
        </Heading>
        <p className="lead">
          {t(
            "I turn complex workflows into reusable interfaces, from API integration to unit tests. I completed my degree at FATEC São Paulo in 2025.",
            "Transformo fluxos complexos em interfaces reutilizáveis, da integração de APIs aos testes unitários. Concluí minha graduação na FATEC São Paulo em 2025.",
            "複雑な業務フローを再利用可能なUIに落とし込み、API連携から単体テストまで担当します。2025年にFATEC São Pauloの課程を修了しました。",
          )}
        </p>
      </section>
      <section className="band">
        <Heading title="Creative Lab">
          <Link href="/lab">
            {t("Explore the lab", "Visitar laboratório", "ラボを見る")} →
          </Link>
        </Heading>
        <LabPreview />
      </section>
      <section className="band">
        <Heading title={t("Get in touch", "Vamos conversar", "お問い合わせ")}>
          <Link className="cta" href="/contact">
            {contact} ↗
          </Link>
        </Heading>
      </section>
    </>
  );
}
