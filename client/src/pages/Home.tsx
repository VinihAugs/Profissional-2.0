import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, Link } from "wouter";
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';
import { ArrowDown, Github, Linkedin, Twitter, Mail } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import ThreeBackground from '@/components/ThreeBackground';
import Navigation from '@/components/Navigation';
import ProjectCard from '@/components/ProjectCard';
import SectionHeading from '@/components/SectionHeading';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useProjects } from '@/hooks/use-projects';
import { useContact } from '@/hooks/use-contact';
import { useLanguage } from '@/contexts/LanguageContext';
import { insertMessageSchema } from '@shared/schema';

// Images
import profileImg from '@assets/eu_1768220112024.png';

gsap.registerPlugin(ScrollTrigger);

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { data: projects, isLoading } = useProjects();
  const contactMutation = useContact();
  const [, setLocation] = useLocation();
  const { t } = useLanguage();
  const [workTab, setWorkTab] = useState<"technical" | "hobbies">("technical");

  const categorizedProjects = useMemo(() => {
    const list = projects ?? [];

    const normalize = (value: string) =>
      String(value)
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();

    const techMatchers = [
      "cinevision ai",
      "portfolio profissional",
      "kanban",
      "genesis",
      "futuristic",
      "simulador de entrevista",
      "interview",
    ];

    const hobbyMatchers = [
      "grimorio",
      "node.js educativo",
      "nodejs educativo",
      "pokeview",
      "pokedex",
      "cinescope",
    ];

    const isHobby = (title: string) => {
      const n = normalize(title);
      return hobbyMatchers.some((m) => n.includes(m));
    };

    const isTechnical = (title: string) => {
      const n = normalize(title);
      return techMatchers.some((m) => n.includes(m));
    };

    const technical: typeof list = [];
    const hobbies: typeof list = [];

    for (const p of list) {
      // Se não cair em hobbies, vai para técnico (default), para não "sumir" projetos novos.
      if (isHobby(p.title)) {
        hobbies.push(p);
      } else if (isTechnical(p.title)) {
        technical.push(p);
      } else {
        technical.push(p);
      }
    }

    return { technical, hobbies };
  }, [projects]);

  // Initialize Lenis Smooth Scroll
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);
    return () => lenis.destroy();
  }, []);

  // Form Setup
  const form = useForm({
    resolver: zodResolver(insertMessageSchema),
    defaultValues: {
      name: "",
      email: "",
      message: ""
    }
  });

  const onSubmit = (data: z.infer<typeof insertMessageSchema>) => {
    contactMutation.mutate(data, {
      onSuccess: () => form.reset()
    });
  };

  // GSAP Animations
  useGSAP(() => {
    // Hero Text Stagger
    gsap.from(".hero-text", {
      y: 100,
      opacity: 0,
      duration: 1,
      stagger: 0.1,
      ease: "power4.out",
      delay: 0.5
    });

    // Marquee effect - velocidade responsiva (mais rápido no mobile)
    const isMobile = window.innerWidth < 768;
    gsap.to(".marquee-inner", {
      xPercent: -50,
      repeat: -1,
      duration: isMobile ? 12 : 15, // 12s no mobile, 15s no desktop (antes era 20s)
      ease: "linear",
    });

  }, { scope: containerRef });

  return (
    <div ref={containerRef} className="bg-background min-h-screen text-foreground overflow-x-hidden selection:bg-primary selection:text-black">
      <ThreeBackground />
      <Navigation />

      {/* HERO SECTION */}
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

      {/* MARQUEE */}
      <div className="py-12 bg-primary text-black overflow-hidden border-y border-black">
        <div className="marquee-inner whitespace-nowrap flex gap-8">
          {[...Array(10)].map((_, i) => (
            <span key={i} className="text-4xl md:text-6xl font-display font-bold uppercase tracking-tight">
              {t.marquee.text}
            </span>
          ))}
        </div>
      </div>

      {/* WORK SECTION */}
      <section id="work" className="py-24 md:py-40 px-6 md:px-12 max-w-7xl mx-auto relative z-10">
        {/* Secret Button */}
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
                {categorizedProjects.technical.length === 0 ? (
                  <div className="text-center py-20 font-mono text-muted-foreground">{t.work.noProjects}</div>
                ) : (
                  categorizedProjects.technical.map((project, index) => (
                    <ProjectCard key={project.id} project={project} index={index} />
                  ))
                )}
              </TabsContent>

              <TabsContent value="hobbies" className="mt-12">
                {categorizedProjects.hobbies.length === 0 ? (
                  <div className="text-center py-20 font-mono text-muted-foreground">{t.work.noProjects}</div>
                ) : (
                  categorizedProjects.hobbies.map((project, index) => (
                    <ProjectCard key={project.id} project={project} index={index} />
                  ))
                )}
              </TabsContent>
            </Tabs>
          )}
        </div>

        {/* Links Adicionais */}
        <div className="mt-16 pt-12 border-t border-white/10 flex flex-col md:flex-row gap-8 items-center justify-center md:justify-between">
          <a 
            href="https://projeto-profissional.vercel.app/projects" 
            target="_blank"
            rel="noopener noreferrer"
            className="text-lg font-bold uppercase tracking-widest hover:text-primary transition-colors"
          >
            Ver mais sites em repositório
          </a>
          
          <a 
            href="https://github.com/VinihAugs" 
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 text-lg font-bold uppercase tracking-widest hover:text-primary transition-colors"
          >
            <Github className="w-6 h-6" />
            Perfil
          </a>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section id="about" className="py-24 md:py-40 bg-secondary/30 relative">
        <div className="px-6 md:px-12 max-w-7xl mx-auto">
          <SectionHeading subtitle={t.about.subtitle} title={t.about.title} />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            <div className="relative group">
              <div className="absolute -inset-4 border-2 border-primary/20 rounded-[2rem] -rotate-3 group-hover:rotate-0 transition-transform duration-500" />
              <div className="relative aspect-[4/5] rounded-2xl overflow-hidden grayscale group-hover:grayscale-0 transition-all duration-500">
                <img src={profileImg} alt="Profile" className="w-full h-full object-cover" />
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
                  <strong className="text-primary">Análise e Desenvolvimento de Sistemas</strong> - FATEC São Paulo (2020-2025)
                </p>
                
                <h4 className="font-display text-white mb-4">{t.about.certifications}</h4>
                <div className="space-y-3 text-sm text-muted-foreground">
                  <div>
                    <p className="text-primary font-semibold mb-1">DIO (Digital Innovation One)</p>
                    <ul className="space-y-1 ml-4 font-mono text-xs">
                      <li>• Git e GitHub Focado em PullRequest (ago 2025)</li>
                      <li>• Formação ChatGPT for Devs (ago 2025)</li>
                      <li>• Formação Github Certification (ago 2025)</li>
                      <li>• MongoDB - Trabalhando com Bancos não relacionais (jul 2025)</li>
                      <li>• Act Commands - Seu ChatGPT como Assistente Virtual (jul 2025)</li>
                      <li>• Introdução ao Tailwind CSS (jul 2025)</li>
                      <li>• Entendendo a DOM (mar 2025)</li>
                      <li>• Boas-vindas ao TQI Fullstack Developer (abr 2024)</li>
                    </ul>
                  </div>
                  <div>
                    <p className="text-primary font-semibold mb-1">SMstudy</p>
                    <ul className="space-y-1 ml-4 font-mono text-xs">
                      <li>• Marketing Strategy Fundamentals (mar 2024)</li>
                    </ul>
                  </div>
                  <div>
                    <p className="text-primary font-semibold mb-1">SCRUMstudy</p>
                    <ul className="space-y-1 ml-4 font-mono text-xs">
                      <li>• Scrum Fundamentals Certified (mar 2024)</li>
                    </ul>
                  </div>
                  <div>
                    <p className="text-primary font-semibold mb-1">AWS (Amazon Web Services)</p>
                    <ul className="space-y-1 ml-4 font-mono text-xs">
                      <li>• Getting Started with Cloud Acquisition (mar 2022)</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section id="contact" className="py-24 md:py-40 px-6 md:px-12 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
          <div>
            <SectionHeading subtitle={t.contact.subtitle} title={t.contact.title} />
            <p className="text-xl text-muted-foreground mb-12 max-w-md">
              {t.contact.description}
            </p>
            
            <div className="mb-8 relative z-10">
              <p className="text-lg font-display font-bold mb-6">Contato:</p>
              <div className="flex gap-4">
                <a 
                  href="https://wa.me/5511942166646" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative z-10 inline-flex items-center justify-center w-12 h-12 rounded-full bg-green-500 hover:bg-green-600 text-white transition-colors cursor-pointer"
                  aria-label="WhatsApp"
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
                  aria-label="GitHub"
                >
                  <Github className="w-6 h-6" />
                </a>
                <a 
                  href="https://www.linkedin.com/in/viniciusaugusto3006/" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative z-10 inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-colors cursor-pointer"
                  aria-label="LinkedIn"
                >
                  <Linkedin className="w-6 h-6" />
                </a>
              </div>
            </div>
          </div>

          <div className="bg-secondary/50 p-8 md:p-12 rounded-3xl border border-white/5 backdrop-blur-sm">
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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

              <button
                type="submit"
                disabled={contactMutation.isPending}
                className="w-full py-4 bg-primary text-black font-display font-bold uppercase tracking-widest hover:bg-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-8"
              >
                {contactMutation.isPending ? t.contact.sending : t.contact.sendMessage}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-12 border-t border-white/10 px-6 md:px-12 text-center md:text-left flex flex-col md:flex-row justify-between items-center text-muted-foreground font-mono text-sm">
        <p>&copy; {new Date().getFullYear()} {t.footer.copyright}</p>
        <p>{t.footer.built}</p>
      </footer>
    </div>
  );
}
