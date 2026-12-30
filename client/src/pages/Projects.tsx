import { useState } from "react";
import { Link } from "wouter";
import { catalog } from "@shared/catalog";
import { Work } from "../components/Work";
import { useLanguage } from "../contexts/LanguageContext";
import Missing from "./not-found";
export default function Projects({ slug }: { slug?: string }) {
  const [filter, set] = useState("");
  const { i, t } = useLanguage();
  const title = t("Projects", "Projetos", "プロジェクト");
  const items = catalog.filter((p) => !filter || p.tech.includes(filter));
  if (!slug)
    return (
      <section>
        <h1>{title}</h1>
        <label>
          {t("Technology", "Tecnologia", "技術")}{" "}
          <select value={filter} onChange={(e) => set(e.target.value)}>
            <option value="">{t("All", "Todas", "すべて")}</option>
            {Array.from(new Set(catalog.flatMap((p) => p.tech))).map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <h2 aria-live="polite">
          {t("Results", "Resultados", "検索結果")} ({items.length})
        </h2>
        <Work items={items} />
      </section>
    );
  const p = catalog.find((x) => x.slug === slug);
  if (!p) return <Missing />;
  return (
    <section>
      <Link href="/projects">← {title}</Link>
      <h1>{p.title}</h1>
      <p>{p.summary[i]}</p>
      <small>{p.tech.join(" · ")}</small>
      <div className="actions">
        <a className="cta" href={p.link}>
          {t("Live demo", "Ver demo", "デモを見る")} ↗
        </a>
        <a href={p.repo}>GitHub ↗</a>
      </div>
      <img
        className="capture"
        width="1440"
        height="900"
        src={p.imageUrl}
        alt={p.alt[i]}
      />
      {[
        [t("Problem", "Problema", "課題"), p.problem],
        [
          t(
            "Solution & data flow",
            "Solução e fluxo de dados",
            "解決策とデータの流れ",
          ),
          p.flow,
        ],
        [
          t("Decisions & limits", "Decisões e limites", "設計判断と制約"),
          p.decision,
        ],
        [t("Security", "Segurança", "セキュリティ"), p.security],
        [
          t(
            "Documented tests",
            "Testes documentados",
            "文書に記載されたテスト",
          ),
          p.tests,
        ],
      ].map(([heading, line]) => (
        <div key={String(heading)}>
          <h2>{heading}</h2>
          <p>{line[i]}</p>
        </div>
      ))}
      <a href={p.repo + "/blob/HEAD/docs/AUDIT.pt-BR.md"}>
        {t(
          "Engineering audit (PT)",
          "Auditoria técnica",
          "技術監査（ポルトガル語）",
        )}{" "}
        ↗
      </a>
    </section>
  );
}
