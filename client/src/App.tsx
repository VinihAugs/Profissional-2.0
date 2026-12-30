import { lazy, Suspense, useEffect, useRef } from "react";
import { Link, Route, Switch, useLocation } from "wouter";
import { LanguageProvider, useLanguage } from "./contexts/LanguageContext";
import Home from "./pages/Home";
import Missing from "./pages/not-found";
import { catalog } from "@shared/catalog";
const Projects = lazy(() => import("./pages/Projects"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const Secret = lazy(() => import("./pages/Secret"));
function Layout() {
  const [location] = useLocation();
  const path = location.replace(/\/$/, "") || "/";
  const previousPath = useRef(path);
  const { t, i, set } = useLanguage();
  const links = [
    ["/projects", t("Projects", "Projetos", "プロジェクト")],
    ["/about", t("About", "Sobre", "自己紹介")],
    ["/contact", t("Contact", "Contato", "お問い合わせ")],
  ];
  const item = catalog.find(
    (p) =>
      path.replace(/^\/projects\//i, "/projects/") === "/projects/" + p.slug,
  );
  const title =
    path === "/"
      ? "Frontend Software Engineer"
      : path.toLowerCase() === "/secret"
        ? t("Flashlight", "Lanterna", "ライト")
        : (item?.title ??
          links.find(([url]) => url === path.toLowerCase())?.[1] ??
          "404");
  const description =
    item?.summary[i] ??
    t(
      "Web engineering with React and TypeScript",
      "Desenvolvimento web com React e TypeScript",
      "ReactとTypeScriptによるウェブ開発",
    );
  useEffect(() => {
    document.title = title + " | VINICIUS.DEV";
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", title + " — " + description);
  }, [title, description]);
  useEffect(() => {
    if (previousPath.current === path) return;
    previousPath.current = path;
    window.scrollTo(0, 0);
    document.getElementById("main")?.focus({ preventScroll: true });
  }, [path]);
  return (
    <>
      <a className="skip" href="#main">
        {t("Skip to content", "Pular para o conteúdo", "本文へ")}
      </a>
      <header>
        <Link className="brand" href="/">
          VINICIUS<span>.DEV</span>
        </Link>
        <nav aria-label={t("Main", "Principal", "メイン")}>
          {links.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              aria-current={path.toLowerCase() === href ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
        <select
          aria-label={t("Language", "Idioma", "言語")}
          value={i}
          onChange={(e) => set(Number(e.target.value) as 0 | 1 | 2)}
        >
          <option value="0">EN</option>
          <option value="1">PT-BR</option>
          <option value="2">日本語</option>
        </select>
      </header>
      <main id="main" tabIndex={-1}>
        <Suspense
          fallback={
            <p role="status">{t("Loading…", "Carregando…", "読み込み中…")}</p>
          }
        >
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/projects">
              <Projects />
            </Route>
            <Route path="/projects/:slug">
              {(params) => <Projects slug={params.slug} />}
            </Route>
            <Route path="/about" component={About} />
            <Route path="/contact" component={Contact} />
            <Route path="/secret" component={Secret} />
            <Route component={Missing} />
          </Switch>
        </Suspense>
      </main>
      <footer>
        © Vinicius Augusto
        <Link href="/secret">✳ {t("Flashlight", "Lanterna", "ライト")}</Link>
      </footer>
    </>
  );
}
export default function App() {
  return (
    <LanguageProvider>
      <Layout />
    </LanguageProvider>
  );
}
