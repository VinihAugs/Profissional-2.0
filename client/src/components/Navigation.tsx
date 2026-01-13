import { useState, useEffect } from 'react';
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Briefcase } from "lucide-react";
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';
import LanguageSelector from './LanguageSelector';

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [location] = useLocation();
  const { t } = useLanguage();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  const navLinks = [
    { name: t.nav.home, path: "/" },
    { name: t.nav.work, path: "/#work" },
    { name: t.nav.about, path: "/#about" },
    { name: t.nav.contact, path: "/#contact" },
  ];

  return (
    <>
      <nav 
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-6 py-6 md:px-12 flex justify-between items-center mix-blend-difference text-white",
          scrolled && "py-4 bg-background/50 backdrop-blur-md border-b border-white/5"
        )}
      >
        <Link href="/" className="flex items-center gap-2 text-2xl font-display font-bold tracking-tighter hover:text-primary transition-colors">
          <Briefcase size={24} className="text-primary" />
          VINICIUS.DEV
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-4">
          {navLinks.map((link) => (
            <a 
              key={link.name} 
              href={link.path} 
              className="font-mono text-sm uppercase tracking-widest hover:text-primary transition-colors relative group"
            >
              {link.name}
              <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-primary transition-all duration-300 group-hover:w-full" />
            </a>
          ))}
          <LanguageSelector />
          <a 
            href="https://www.linkedin.com/in/viniciusaugusto3006/" 
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2 border border-primary text-primary font-mono text-xs uppercase tracking-widest hover:bg-primary hover:text-black transition-all"
          >
            {t.nav.hireMe}
          </a>
        </div>

        {/* Mobile Toggle */}
        <button 
          className="md:hidden text-white hover:text-primary"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X /> : <Menu />}
        </button>
      </nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-40 bg-background flex flex-col items-center justify-center gap-8 md:hidden"
          >
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.path}
                className="font-display text-4xl uppercase font-bold hover:text-primary hover:italic transition-all"
                onClick={() => setIsOpen(false)}
              >
                {link.name}
              </a>
            ))}
            <div className="mt-8">
              <LanguageSelector />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
