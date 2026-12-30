import type { CSSProperties, ReactNode } from "react";
import { Link } from "wouter";
import { catalog } from "@shared/catalog";
import { useLanguage } from "../contexts/LanguageContext";
export function tint(color: string) {
  return { "--tone": color } as CSSProperties;
}
export function Heading({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="section-head">
      <h2>{title}</h2>
      {children}
    </div>
  );
}
export function Work({
  items = catalog,
  featured = false,
}: {
  items?: typeof catalog;
  featured?: boolean;
}) {
  const { i, t } = useLanguage();
  return (
    <div className={featured ? "work featured" : "work"}>
      {items.map((p) => (
        <article key={p.slug} style={tint(p.color)}>
          <div className="shot">
            <img
              width={p.dimensions[0]}
              height={p.dimensions[1]}
              loading="lazy"
              src={p.imageUrl}
              alt={p.alt[i]}
            />
          </div>
          <div className="caption">
            <div className="eyebrow">{p.category[i]}</div>
            <h3>{p.title}</h3>
            <p>{p.summary[i]}</p>
            <div className="stack">{p.tech.join(" / ")}</div>
            <div className="card-links">
              <Link
                className="case-link"
                href={"/projects/" + p.slug}
                aria-label={
                  t("Case study", "Estudo de caso", "事例") + " · " + p.title
                }
              >
                {t("Case study", "Estudo de caso", "事例")} →
              </Link>
              <a
                href={p.link}
                aria-label={t("Demo", "Demo", "デモ") + " · " + p.title}
              >
                {t("Demo", "Demo", "デモ")} ↗
              </a>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
export function Social() {
  return (
    <div className="social">
      <a href="https://github.com/VinihAugs">GitHub ↗</a>
      <a href="https://www.linkedin.com/in/viniciusaugusto3006/">LinkedIn ↗</a>
    </div>
  );
}
