import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useLocation, Link } from "wouter";
import { ArrowDown, Github, Linkedin, Twitter, Mail } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import Navigation from '@/components/Navigation';
import ProjectCard from '@/components/ProjectCard';
import SectionHeading from '@/components/SectionHeading';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useProjects } from '@/hooks/use-projects';
import { useContact } from '@/hooks/use-contact';
import { useLanguage } from '@/contexts/LanguageContext';
import { insertMessageSchema } from '@shared/schema';
import TurnstileWidget from "@/components/TurnstileWidget";

import profileImg from '@assets/eu_1768220112024.png';

const LazyThreeBackground = lazy(() => import("@/components/ThreeBackground"));

/** Dev (.env): mesmo flag do fundo 3D — também habilita marquee quando o OS pede “reduzir movimento”. */
const despiteReduceMotionDev =
  import.meta.env.DEV &&
  ((import.meta as any).env?.VITE_THREE_DESPITE_REDUCE_MOTION as string | undefined) === "true";

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [workTab, setWorkTab] = useState<"technical" | "hobbies">("technical");
  const { data: projects, isLoading } = useProjects({ category: workTab, sort: "id", order: "asc" });
  const contactMutation = useContact();
  const [, setLocation] = useLocation();
  const { t } = useLanguage();
  const safeProjects = useMemo(() => projects ?? [], [projects]);
  const [turnstileToken, setTurnstileToken] = useState<string | undefined>(undefined);
  const turnstileSiteKey = (import.meta as any).env?.VITE_TURNSTILE_SITE_KEY as string | undefined;
  const enableTurnstileInDev = ((import.meta as any).env?.VITE_ENABLE_TURNSTILE_IN_DEV as string | undefined) === "true";
  const shouldShowTurnstile = !!turnstileSiteKey && (import.meta.env.PROD || enableTurnstileInDev);
  const handleTurnstileVerify = useCallback((token: string) => setTurnstileToken(token), []);
  const handleTurnstileExpire = useCallback(() => setTurnstileToken(undefined), []);
  const handleTurnstileError = useCallback(() => setTurnstileToken(undefined), []);
  const [enableThreeBackground, setEnableThreeBackground] = useState(false);
  const [enableTurnstile, setEnableTurnstile] = useState(false);
  const contactFormRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    let cancelled = false;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    // Não usamos connection.saveData aqui: em alguns navegadores fica true e desliga o 3D sem o usuário perceber.
    const lowMemory =
      typeof (navigator as any)?.deviceMemory === "number" &&
      (navigator as any).deviceMemory <= 1;

    const skipThree =
      lowMemory || (prefersReducedMotion && !despiteReduceMotionDev);

    if (skipThree) {
      if (import.meta.env.DEV) {
        console.info("[Home] 3D background desligado:", {
          prefersReducedMotion,
          despiteReduceMotionAvailable: import.meta.env.DEV && prefersReducedMotion,
          hint:
            prefersReducedMotion && !despiteReduceMotionDev
              ? 'Windows: Configurações → Acessibilidade → Efeitos visuais → Ativar "Efeitos de animação". Ou no .env: VITE_THREE_DESPITE_REDUCE_MOTION=true (só desenvolvimento).'
              : undefined,
          lowMemory,
          deviceMemory: (navigator as any).deviceMemory,
        });
      }
      return;
    }

    const idle = (window as any).requestIdleCallback as
      | ((cb: () => void, opts?: { timeout?: number }) => number)
      | undefined;
    const cancelIdle = (window as any).cancelIdleCallback as ((id: number) => void) | undefined;

    if (idle) {
      const id = idle(() => {
        if (!cancelled) setEnableThreeBackground(true);
      }, { timeout: 1500 });

      return () => {
        cancelled = true;
        cancelIdle?.(id);
      };
    }

    const t = window.setTimeout(() => {
      if (!cancelled) setEnableThreeBackground(true);
    }, 800);

    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, []);

  useEffect(() => {
    let lenis: any | null = null;
    let rafId: number | null = null;
    let cancelled = false;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (prefersReducedMotion) return;

    const idle = (window as any).requestIdleCallback as
      | ((cb: () => void, opts?: { timeout?: number }) => number)
      | undefined;
    const cancelIdle = (window as any).cancelIdleCallback as ((id: number) => void) | undefined;

    const start = async () => {
      const mod = await import("lenis");
      if (cancelled) return;

      const LenisCtor = (mod as any).default ?? mod;
      lenis = new LenisCtor({
        duration: 1.2,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: "vertical",
        gestureOrientation: "vertical",
        smoothWheel: true,
      });

      const raf = (time: number) => {
        lenis?.raf?.(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    };

    if (idle) {
      const id = idle(() => void start(), { timeout: 1200 });
      return () => {
        cancelled = true;
        cancelIdle?.(id);
        if (rafId) cancelAnimationFrame(rafId);
        lenis?.destroy?.();
      };
    }

    const t = window.setTimeout(() => void start(), 500);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
      if (rafId) cancelAnimationFrame(rafId);
      lenis?.destroy?.();
    };
  }, []);

  const form = useForm({
    resolver: zodResolver(insertMessageSchema),
    defaultValues: {
      name: "",
      email: "",
      message: ""
    }
  });

  const onSubmit = (data: z.infer<typeof insertMessageSchema>) => {
    const website = form.getValues("website" as any) as string | undefined;

    if (shouldShowTurnstile && !turnstileToken) {
      setEnableTurnstile(true);
      form.setError("root", { message: "Complete o captcha para enviar a mensagem." });
      return;
    }

    contactMutation.mutate({ ...data, turnstileToken, website }, {
      onSuccess: () => form.reset()
    });
  };

  useEffect(() => {
    if (!shouldShowTurnstile) return;
    if (enableTurnstile) return;

    const el = contactFormRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        const isVisible = entries.some((e) => e.isIntersecting);
        if (isVisible) {
          setEnableTurnstile(true);
          io.disconnect();
        }
      },
      { rootMargin: "200px 0px" },
    );

    io.observe(el);
    return () => io.disconnect();
  }, [shouldShowTurnstile, enableTurnstile]);

  useLayoutEffect(() => {
    let cancelled = false;
    let ctx: gsap.Context | null = null;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (prefersReducedMotion) return;

    const root = containerRef.current;
    if (!root) return;

    void (async () => {
      const { default: gsap } = await import("gsap");
      if (cancelled) return;
      if (!containerRef.current) return;

      ctx = gsap.context(() => {
        gsap.from(".hero-text", {
          y: 100,
          opacity: 0,
          duration: 1,
          stagger: 0.1,
          ease: "power4.out",
          delay: 0.5,
        });
      }, root);
    })();

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  return (
    <div ref={containerRef} className="bg-background min-h-screen text-foreground overflow-x-hidden selection:bg-primary selection:text-black">
      {enableThreeBackground && (
        <Suspense fallback={null}>
          <LazyThreeBackground />
        </Suspense>
      )}
      <Navigation />

      <section className="relative min-h-screen flex flex-col justify-center px-6 md:px-12 pt-20">
        <div className="max-w-7xl mx-auto w-full z-10">
          <h1 className="font-display font-bold uppercase tracking-tighter leading-[0.85] mb-8">
            <div className="overflow-hidden">
              <span className="hero-text block text-[12vw] md:text-[10vw] lg:text-[130px] text-white mix-blend-difference">
                {t.hero.frontend}
              </span>
            </div>
            <div className="overflow-hidden">
              <span className="hero-text block text-[12vw] md:text-[10vw] lg:text-[130px] text-primary italic pr-4">
                {t.hero.developer}
              </span>
            </div>
            <div className="overflow-hidden">
              <span className="hero-text block text-[5vw] md:text-[3vw] lg:text-[40px] font-mono tracking-widest text-muted-foreground mt-4">
                {t.hero.subtitle}
              </span>
            </div>
          </h1>

          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8 mt-12 md:mt-0">
            <div className="flex gap-6 hero-text opacity-0">
              <a href="https://www.linkedin.com/in/viniciusaugusto3006/" target="_blank" rel="noopener noreferrer" className="p-3 border border-white/20 rounded-full hover:bg-white hover:text-black transition-all">
                <Linkedin size={20} />
              </a>
              <a href="https://www.instagram.com/viniciusaugst_/" target="_blank" rel="noopener noreferrer" className="p-3 border border-white/20 rounded-full hover:bg-white hover:text-black transition-all">
                <Twitter size={20} />
              </a>
              <a href="https://wa.me/5511942166646" target="_blank" rel="noopener noreferrer" className="p-3 border border-white/20 rounded-full hover:bg-white hover:text-black transition-all">
                <Mail size={20} />
              </a>
            </div>

            <div className="animate-bounce text-primary hidden md:block">
              <ArrowDown size={32} />
            </div>
          </div>
        </div>
      </section>

      <div className="py-12 bg-primary text-black overflow-hidden border-y border-black">
        <div
          className={
            despiteReduceMotionDev
              ? "marquee-inner inline-flex w-max flex-nowrap gap-8 whitespace-nowrap animate-marquee-mobile md:animate-marquee"
              : "marquee-inner inline-flex w-max flex-nowrap gap-8 whitespace-nowrap motion-safe:animate-marquee-mobile md:motion-safe:animate-marquee"
          }
        >
          {[...Array(10)].map((_, i) => (
            <span key={i} className="text-4xl md:text-6xl font-display font-bold uppercase tracking-tight">
              {t.marquee.text}
            </span>
          ))}
        </div>
      </div>

      <section id="work" className="py-24 md:py-40 px-6 md:px-12 max-w-7xl mx-auto relative z-10">
        <div className="flex flex-col items-center mb-16">
          <p className="text-muted-foreground text-sm uppercase tracking-widest mb-4 font-mono">
            {t.work.secretLabel}
          </p>
          <Link 
            href="/secret"
            className="px-8 py-4 bg-primary text-primary-foreground font-bold uppercase tracking-widest hover:bg-primary/90 transition-all duration-300 hover:scale-105 rounded-sm shadow-lg hover:shadow-primary/50 inline-block text-center"
          >
            {t.work.secretButton}
          </Link>
        </div>

        <SectionHeading subtitle={t.work.subtitle} title={t.work.title} />
        
        <div className="mt-10">
          {isLoading ? (
            <div className="text-center py-20 font-mono text-muted-foreground">{t.work.loading}</div>
          ) : (
            <Tabs value={workTab} onValueChange={(v) => setWorkTab(v as "technical" | "hobbies")}>
              <TabsList className="bg-black/40 border border-white/10 rounded-full p-1 h-11">
                <TabsTrigger
                  value="technical"
                  className="rounded-full px-5 data-[state=active]:bg-primary data-[state=active]:text-black"
                >
                  {t.work.tabs.technical}
                </TabsTrigger>
                <TabsTrigger
                  value="hobbies"
                  className="rounded-full px-5 data-[state=active]:bg-primary data-[state=active]:text-black"
                >
                  {t.work.tabs.hobbies}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="technical" className="mt-12">
                {safeProjects.length === 0 ? (
                  <div className="text-center py-20 font-mono text-muted-foreground">{t.work.noProjects}</div>
                ) : (
                  safeProjects.map((project, index) => (
                    <ProjectCard key={project.id} project={project} index={index} />
                  ))
                )}
              </TabsContent>

              <TabsContent value="hobbies" className="mt-12">
                {safeProjects.length === 0 ? (
                  <div className="text-center py-20 font-mono text-muted-foreground">{t.work.noProjects}</div>
                ) : (
                  safeProjects.map((project, index) => (
                    <ProjectCard key={project.id} project={project} index={index} />
                  ))
                )}
              </TabsContent>
            </Tabs>
          )}
        </div>

        <div className="mt-16 pt-12 border-t border-white/10 flex flex-col md:flex-row gap-8 items-center justify-center md:justify-between">
          <a 
            href="https://projeto-profissional.vercel.app/projects" 
            target="_blank"
            rel="noopener noreferrer"
            className="text-lg font-bold uppercase tracking-widest hover:text-primary transition-colors"
          >
            {t.work.moreSites}
          </a>
          
          <a 
            href="https://github.com/VinihAugs" 
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 text-lg font-bold uppercase tracking-widest hover:text-primary transition-colors"
          >
            <Github className="w-6 h-6" />
            {t.work.githubProfile}
          </a>
        </div>
      </section>

      <section id="about" className="py-24 md:py-40 bg-secondary/30 relative">
        <div className="px-6 md:px-12 max-w-7xl mx-auto">
          <SectionHeading subtitle={t.about.subtitle} title={t.about.title} />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            <div className="relative group">
              <div className="absolute -inset-4 border-2 border-primary/20 rounded-[2rem] -rotate-3 group-hover:rotate-0 transition-transform duration-500" />
              <div className="relative aspect-[4/5] rounded-2xl overflow-hidden grayscale group-hover:grayscale-0 transition-all duration-500">
                <img src={profileImg} alt={t.about.profileAlt} className="w-full h-full object-cover" />
              </div>
            </div>

            <div className="font-sans text-lg md:text-xl leading-relaxed text-muted-foreground space-y-8">
              <p>
                <span className="text-primary font-bold text-2xl">{t.about.greeting}</span> {t.about.description1}
              </p>
              <p>
                {t.about.description2}
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-white/10">
                <div>
                  <h4 className="font-display text-white mb-4">{t.about.techStack}</h4>
                  <div className="flex flex-wrap gap-2">
                    {['React', 'Next.js', 'TypeScript', 'React Native', 'Redux', 'Tailwind', 'Material UI', 'Node.js', 'MongoDB', 'PostgreSQL'].map((tech) => (
                      <span key={tech} className="px-3 py-1 bg-primary/10 text-primary text-xs font-mono rounded-full border border-primary/20">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="font-display text-white mb-4">{t.about.services}</h4>
                  <ul className="space-y-2 font-mono text-sm">
                    <li className="flex items-center gap-2">
                      <span className="text-primary">▹</span>
                      {t.about.frontendArchitecture}
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-primary">▹</span>
                      {t.about.uiImplementation}
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-primary">▹</span>
                      {t.about.performanceTuning}
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-primary">▹</span>
                      {t.about.creativeCoding}
                    </li>
                  </ul>
                </div>
              </div>
              
              <div className="pt-8 border-t border-white/10">
                <h4 className="font-display text-white mb-4">{t.about.education}</h4>
                <p className="text-sm text-muted-foreground mb-6">
                  <strong className="text-primary">{t.about.educationLine.course}</strong> - {t.about.educationLine.institution} ({t.about.educationLine.period})
                </p>
                
                <h4 className="font-display text-white mb-4">{t.about.certifications}</h4>
                <div className="space-y-3 text-sm text-muted-foreground">
                  {t.about.certificationGroups.map((group) => (
                    <div key={group.provider}>
                      <p className="text-primary font-semibold mb-1">{group.provider}</p>
                      <ul className="space-y-1 ml-4 font-mono text-xs">
                        {group.items.map((item) => (
                          <li key={item}>• {item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="contact" className="py-24 md:py-40 px-6 md:px-12 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
          <div>
            <SectionHeading subtitle={t.contact.subtitle} title={t.contact.title} />
            <p className="text-xl text-muted-foreground mb-12 max-w-md">
              {t.contact.description}
            </p>
            
            <div className="mb-8 relative z-10">
              <p className="text-lg font-display font-bold mb-6">{t.contact.socialTitle}</p>
              <div className="flex gap-4">
                <a 
                  href="https://wa.me/5511942166646" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative z-10 inline-flex items-center justify-center w-12 h-12 rounded-full bg-green-500 hover:bg-green-600 text-white transition-colors cursor-pointer"
                  aria-label={t.contact.aria.whatsapp}
                >
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                  </svg>
                </a>
                <a 
                  href="https://github.com/VinihAugs" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative z-10 inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-colors cursor-pointer"
                  aria-label={t.contact.aria.github}
                >
                  <Github className="w-6 h-6" />
                </a>
                <a 
                  href="https://www.linkedin.com/in/viniciusaugusto3006/" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative z-10 inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-colors cursor-pointer"
                  aria-label={t.contact.aria.linkedin}
                >
                  <Linkedin className="w-6 h-6" />
                </a>
              </div>
            </div>
          </div>

          <div className="bg-secondary/50 p-8 md:p-12 rounded-3xl border border-white/5 backdrop-blur-sm">
            <form
              ref={contactFormRef}
              onSubmit={form.handleSubmit(onSubmit)}
              onFocusCapture={() => {
                if (shouldShowTurnstile && !enableTurnstile) setEnableTurnstile(true);
              }}
              className="space-y-6"
            >
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
                {...form.register("website" as any)}
              />
              <div className="space-y-2">
                <label className="text-sm font-mono uppercase tracking-widest text-muted-foreground">{t.contact.name}</label>
                <input 
                  {...form.register("name")}
                  type="text"
                  autoComplete="name"
                  className="w-full bg-background border-b border-white/20 p-4 text-lg focus:border-primary focus:outline-none transition-colors"
                  placeholder={t.contact.namePlaceholder}
                />
                {form.formState.errors.name && (
                  <span className="text-red-500 text-sm">{form.formState.errors.name.message}</span>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-mono uppercase tracking-widest text-muted-foreground">{t.contact.email}</label>
                <input 
                  {...form.register("email")}
                  type="email"
                  autoComplete="email"
                  className="w-full bg-background border-b border-white/20 p-4 text-lg focus:border-primary focus:outline-none transition-colors"
                  placeholder={t.contact.emailPlaceholder}
                />
                {form.formState.errors.email && (
                  <span className="text-red-500 text-sm">{form.formState.errors.email.message}</span>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-mono uppercase tracking-widest text-muted-foreground">{t.contact.message}</label>
                <textarea 
                  {...form.register("message")}
                  rows={4}
                  className="w-full bg-background border-b border-white/20 p-4 text-lg focus:border-primary focus:outline-none transition-colors resize-none"
                  placeholder={t.contact.messagePlaceholder}
                />
                {form.formState.errors.message && (
                  <span className="text-red-500 text-sm">{form.formState.errors.message.message}</span>
                )}
              </div>

              {shouldShowTurnstile && enableTurnstile && (
                <div className="pt-2">
                  <TurnstileWidget
                    siteKey={turnstileSiteKey}
                    onVerify={handleTurnstileVerify}
                    onExpire={handleTurnstileExpire}
                    onError={handleTurnstileError}
                  />
                  {form.formState.errors.root?.message && (
                    <p className="text-red-500 text-sm mt-2">{form.formState.errors.root.message}</p>
                  )}
                </div>
              )}

              <button
                type="submit"
                  disabled={contactMutation.isPending || (shouldShowTurnstile && enableTurnstile && !turnstileToken)}
                className="w-full py-4 bg-primary text-black font-display font-bold uppercase tracking-widest hover:bg-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-8"
              >
                {contactMutation.isPending ? t.contact.sending : t.contact.sendMessage}
              </button>
            </form>
          </div>
        </div>
      </section>

      <footer className="py-12 border-t border-white/10 px-6 md:px-12 text-center md:text-left flex flex-col md:flex-row justify-between items-center text-muted-foreground font-mono text-sm">
        <p>&copy; {new Date().getFullYear()} {t.footer.copyright}</p>
        <p>{t.footer.built}</p>
      </footer>
    </div>
  );
}
