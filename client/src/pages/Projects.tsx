import { useState } from "react";
import { Link } from "wouter";
import { catalog } from "@shared/catalog";
import { Work, tint } from "../components/Work";
import { useLanguage } from "../contexts/LanguageContext";
import Missing from "./not-found";
import "./projects.css";
export default function Projects({ slug }: { slug?: string }) {
  const [filter, set] = useState("");
  const { i, t } = useLanguage();
  const title = t("Projects", "Projetos", "プロジェクト");
  const items = catalog.filter((p) => !filter || p.tech.includes(filter));
  if (!slug)
    return (
      <section className="page">
        <h1>{title}</h1>
        <div className="filters">
          <label>
            {t("Technology", "Tecnologia", "技術")}{" "}
            <select value={filter} onChange={(e) => set(e.target.value)}>
              <option value="">{t("All", "Todas", "すべて")}</option>
              {Array.from(new Set(catalog.flatMap((p) => p.tech))).map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <h2 className="eyebrow" aria-live="polite">
            {t("Results", "Resultados", "検索結果")} ({items.length})
          </h2>
        </div>
        <Work items={items} />
      </section>
    );
  const index = catalog.findIndex((p) => p.slug === slug);
  const p = catalog[index];
  if (!p) return <Missing />;
  const next = catalog[(index + 1) % catalog.length];
  const prev = catalog[(index + catalog.length - 1) % catalog.length];
  return (
    <section className="page study" style={tint(p.color)}>
      <Link href="/projects">← {title}</Link>
      <div className="eyebrow">{p.category[i]}</div>
      <h1>{p.title}</h1>
      <p className="lead">{p.summary[i]}</p>
      <div className="stack">{p.tech.join(" / ")}</div>
      <div className="actions">
        <a className="cta" href={p.link}>
          {t("Live demo", "Ver demo", "デモを見る")} ↗
        </a>
        <a className="secondary" href={p.repo}>
          GitHub ↗
        </a>
      </div>
      <figure>
        <div className="shot">
          <img
            width={p.dimensions[0]}
            height={p.dimensions[1]}
            src={p.imageUrl}
            alt={p.alt[i]}
          />
        </div>
        <figcaption>{p.alt[i]}</figcaption>
      </figure>
      <div className="rows">
        <div>
          <h2>{t("Problem", "Problema", "課題")}</h2>
          <p>{p.problem[i]}</p>
        </div>
        <div>
          <h2>
            {t(
              "Solution & architecture",
              "Solução e arquitetura",
              "解決策と設計",
            )}
          </h2>
          <div>
            <p>{p.flow[i]}</p>
            <ol
              className="flow"
              aria-label={t(
                "System components",
                "Componentes do sistema",
                "システムの構成",
              )}
            >
              {p.diagram.map((part) => (
                <li key={part}>{part}</li>
              ))}
            </ol>
          </div>
        </div>
        <div>
          <h2>
            {t(
              "Decisions & limitations",
              "Decisões e limitações",
              "設計判断と制約",
            )}
          </h2>
          <p>{p.decision[i]}</p>
        </div>
        <div>
          <h2>{t("Security", "Segurança", "セキュリティ")}</h2>
          <p>{p.security[i]}</p>
        </div>
        <div>
          <h2>
            {t(
              "Documented tests",
              "Testes documentados",
              "文書に記載されたテスト",
            )}
          </h2>
          <div>
            <p>{p.tests[i]}</p>
            <a href={p.repo + "/blob/HEAD/docs/AUDIT.pt-BR.md"}>
              {t(
                "Engineering audit (PT)",
                "Auditoria técnica",
                "技術監査（ポルトガル語）",
              )}{" "}
              ↗
            </a>
          </div>
        </div>
      </div>
      {p.detail && (
        <figure>
          <img
            loading="lazy"
            width={p.detail.dimensions[0]}
            height={p.detail.dimensions[1]}
            src={p.detail.src}
            alt={p.detail.alt[i]}
          />
          <figcaption>{p.detail.alt[i]}</figcaption>
        </figure>
      )}
      <nav className="siblings" aria-label={title}>
        <Link href={"/projects/" + prev.slug}>← {prev.title}</Link>
        <Link href={"/projects/" + next.slug}>{next.title} →</Link>
      </nav>
    </section>
  );
}
