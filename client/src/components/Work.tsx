import { Link } from "wouter";
import { catalog } from "@shared/catalog";
import { useLanguage } from "../contexts/LanguageContext";
export function Work({ items = catalog }) {
  const { i } = useLanguage();
  return (
    <div className="grid">
      {items.map((p) => (
        <article key={p.slug}>
          <Link href={"/projects/" + p.slug}>
            <img
              width="1440"
              height="900"
              loading="lazy"
              src={p.imageUrl}
              alt={p.alt[i]}
            />
            <h3>
              {p.title} <span aria-hidden>↗</span>
            </h3>
          </Link>
          <p>{p.summary[i]}</p>
          <small>{p.tech.join(" · ")}</small>
        </article>
      ))}
    </div>
  );
}
export function Social() {
  return (
    <>
      <a href="https://github.com/VinihAugs">GitHub ↗</a>
      <a href="https://www.linkedin.com/in/viniciusaugusto3006/">LinkedIn ↗</a>
    </>
  );
}
