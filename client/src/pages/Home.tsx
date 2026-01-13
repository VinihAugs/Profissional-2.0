import { useEffect, useRef } from 'react';
import { useLocation } from "wouter";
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

    // Marquee effect
    gsap.to(".marquee-inner", {
      xPercent: -50,
      repeat: -1,
      duration: 20,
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
        <SectionHeading subtitle={t.work.subtitle} title={t.work.title} />
        
        <div className="mt-12">
          {isLoading ? (
            <div className="text-center py-20 font-mono text-muted-foreground">{t.work.loading}</div>
          ) : (
            projects?.map((project, index) => (
              <ProjectCard key={project.id} project={project} index={index} />
            ))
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
            
            <a 
              href="mailto:vini1542009@gmail.com" 
              className="inline-flex items-center gap-4 text-2xl font-display font-bold hover:text-primary transition-colors mb-4"
            >
              <Mail className="w-8 h-8" />
              vini1542009@gmail.com
            </a>
          </div>

          <div className="bg-secondary/50 p-8 md:p-12 rounded-3xl border border-white/5 backdrop-blur-sm">
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-mono uppercase tracking-widest text-muted-foreground">{t.contact.name}</label>
                <input 
                  {...form.register("name")}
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
