import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link, Route, Switch, useLocation } from "wouter";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { LanguageProvider, useLanguage } from "./contexts/LanguageContext";
import Home from "./pages/Home";
import Missing from "./pages/not-found";
import { catalog } from "@shared/catalog";
import { Social } from "./components/Work";
import { surfacePath, questPath } from "./components/LabPreview";

const Projects = lazy(() => import("./pages/Projects"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const Lab = lazy(() => import("./pages/Lab"));
const Secret = lazy(() => import("./pages/Secret"));
const Quest = lazy(() => import("./quest/Quest"));
function Layout() {
  const [location] = useLocation();
  const path = location.replace(/\/$/, "") || "/";
  const current = path.toLowerCase();
  const previous = useRef(path);
  const { i, t, set } = useLanguage();
  const [open, toggle] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const links = [
    ["/", t("Home", "Início", "ホーム")],
    ["/projects", t("Projects", "Projetos", "プロジェクト")],
    ["/about", t("About", "Sobre", "自己紹介")],
    ["/lab", t("Creative Lab", "Laboratório", "クリエイティブラボ")],
    ["/contact", t("Contact", "Contato", "お問い合わせ")],
  ];
  const item = catalog.find(
    (p) =>
      path.replace(/^\/projects\//i, "/projects/") === "/projects/" + p.slug,
  );
  const surface = current === surfacePath || current === "/secret";
  const quest = current === questPath;
  const active = quest || surface ? "/lab" : item ? "/projects" : current;
  const title = quest
    ? "The Hiring Quest"
    : current === "/"
      ? "Frontend Software Engineer"
      : surface
        ? "Beyond the Surface"
        : (item?.title ?? links.find(([url]) => url === current)?.[1] ?? "404");
  const description = quest
    ? t(
        "Collect four items in a platform game.",
        "Colete quatro itens em um jogo de plataforma.",
        "4つのアイテムを集めるアクションゲーム。",
      )
    : (item?.summary[i] ??
      t(
        "Vinicius Augusto · Web and mobile development",
        "Vinicius Augusto · Desenvolvimento web e mobile",
        "Vinicius Augusto · ウェブ・モバイル開発",
      ));
  useEffect(() => {
    document.title = title + " | VINICIUS.DEV";
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", title + " — " + description);
  }, [title, description]);
  useEffect(() => {
    toggle(false);
    if (previous.current === path) return;
    previous.current = path;
    window.scrollTo(0, 0);
    document.getElementById("main")?.focus({ preventScroll: true });
  }, [path]);
  return (
    <>
      <a href="#main" className="skip">
        {t("Skip to content", "Pular para o conteúdo", "本文へ")}
      </a>
      <header
        className="mast"
        onKeyDown={(e) => {
          if (e.key === "Escape" && open) {
            toggle(false);
            trigger.current?.focus();
          }
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) toggle(false);
        }}
      >
        <Link className="brand" href="/" onClick={() => toggle(false)}>
          <i aria-hidden />
          VINICIUS<span>.DEV</span>
        </Link>
        <select
          aria-label={t("Language", "Idioma", "言語")}
          value={i}
          onChange={(e) => set(Number(e.target.value) as 0 | 1 | 2)}
        >
          <option value="0">EN</option>
          <option value="1">PT-BR</option>
          <option value="2">日本語</option>
        </select>
        <button
          ref={trigger}
          className="toggle"
          aria-expanded={open}
          aria-controls="primary"
          aria-label={t("Menu", "Menu", "メニュー")}
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav
          id="primary"
          aria-label={t("Main", "Principal", "メイン")}
          data-open={open}
        >
          {links.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              onClick={() => toggle(false)}
              aria-current={
                active === href
                  ? current === href
                    ? "page"
                    : "location"
                  : undefined
              }
            >
              {label}
              {href === "/contact" && <ArrowUpRight size={17} aria-hidden />}
            </Link>
          ))}
        </nav>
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
            <Route path="/lab" component={Lab} />
            <Route path={questPath} component={Quest} />
            <Route path={surfacePath} component={Secret} />
            <Route path="/secret" component={Secret} />
            <Route component={Missing} />
          </Switch>
        </Suspense>
      </main>
      <footer className="foot">
        <b>© Vinicius Augusto</b>
        <Social />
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
