import { Link } from "wouter";
import { useLanguage } from "../contexts/LanguageContext";
type Local = [string, string, string];
type Profile = {
  roles: { company: string; period: string; role: Local }[];
  skills: string[];
  languages: Local[];
  resume?: string;
};
const profile: Profile = {
  roles: [],
  skills: ["React", "React Native", "TypeScript", "Next.js", "REST", "GraphQL"],
  languages: [],
};
export default function About() {
  const { i, t } = useLanguage();
  return (
    <section className="page">
      <div className="eyebrow">{t("About", "Sobre", "自己紹介")}</div>
      <h1>Vinicius Augusto</h1>
      <p className="lead">
        {t(
          "Frontend Software Engineer working across web and mobile. I care about making complex tasks easy to navigate.",
          "Frontend Software Engineer com foco em web e mobile. Meu objetivo é facilitar a navegação em tarefas complexas.",
          "ウェブとモバイルを手がけるフロントエンドエンジニアです。複雑な操作でも迷わず使えるUIを目指しています。",
        )}
      </p>
      <div className="rows">
        <div>
          <h2>{t("Experience", "Experiência profissional", "実務経験")}</h2>
          <div>
            <p>
              {t(
                "Over five years building responsive interfaces. I split workflows into reusable React components, connect REST and GraphQL APIs and write unit tests.",
                "Mais de cinco anos desenvolvendo interfaces responsivas. Divido fluxos em componentes React reutilizáveis, integro APIs REST e GraphQL e escrevo testes unitários.",
                "レスポンシブUIを5年以上開発しています。処理を再利用可能なReactコンポーネントに分け、RESTやGraphQLのAPI連携と単体テストを行います。",
              )}
            </p>
            {profile.roles.map((r) => (
              <p key={r.company + r.period}>
                {r.period} · {r.company} · {r.role[i]}
              </p>
            ))}
          </div>
        </div>
        <div>
          <h2>{t("Core skills", "Competências principais", "主なスキル")}</h2>
          <p>{profile.skills.join(" · ")}</p>
        </div>
        <div>
          <h2>{t("Education", "Formação", "学歴")}</h2>
          <p>
            {t(
              "Systems Analysis and Development",
              "Análise e Desenvolvimento de Sistemas",
              "システム分析・開発課程",
            )}{" "}
            · FATEC São Paulo · 2025
          </p>
        </div>
        <div>
          <h2>{t("Languages", "Idiomas", "言語")}</h2>
          <p>
            {profile.languages.length
              ? profile.languages.map((l) => l[i]).join(" · ")
              : t(
                  "This portfolio is available in English, Brazilian Portuguese and Japanese.",
                  "O portfólio está disponível em inglês, português brasileiro e japonês.",
                  "このサイトは英語、ブラジルポルトガル語、日本語に対応しています。",
                )}
          </p>
        </div>
        <div>
          <h2>{t("Career goals", "Objetivos profissionais", "今後の目標")}</h2>
          <p>
            {t(
              "Open to roles in Brazil and abroad, including relocation to Japan.",
              "Aberto a oportunidades no Brasil e no exterior, inclusive mudança para o Japão.",
              "ブラジル国内外の仕事に関心があり、日本への転居も検討しています。",
            )}
          </p>
        </div>
      </div>
      <div className="actions">
        <Link className="cta" href="/contact">
          {t("Contact", "Contato", "お問い合わせ")} ↗
        </Link>
        {profile.resume && (
          <a download href={profile.resume}>
            {t("Download CV", "Baixar currículo", "履歴書をダウンロード")}
          </a>
        )}
      </div>
    </section>
  );
}
