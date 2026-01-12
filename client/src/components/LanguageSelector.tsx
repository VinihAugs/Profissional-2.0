import { useLanguage } from '@/contexts/LanguageContext';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export default function LanguageSelector() {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="flex items-center gap-2 border border-white/20 rounded-full p-1 bg-black/20 backdrop-blur-sm">
      <button
        onClick={() => setLanguage('pt')}
        className={cn(
          "px-3 py-1.5 rounded-full text-xs font-mono uppercase tracking-widest transition-all flex items-center gap-2",
          language === 'pt' 
            ? "bg-primary text-black" 
            : "text-white/60 hover:text-white hover:bg-white/10"
        )}
        aria-label="Português"
      >
        <span className="text-base">🇧🇷</span>
        <span className="hidden sm:inline">PT</span>
      </button>
      <button
        onClick={() => setLanguage('en')}
        className={cn(
          "px-3 py-1.5 rounded-full text-xs font-mono uppercase tracking-widest transition-all flex items-center gap-2",
          language === 'en' 
            ? "bg-primary text-black" 
            : "text-white/60 hover:text-white hover:bg-white/10"
        )}
        aria-label="English"
      >
        <span className="text-base">🇺🇸</span>
        <span className="hidden sm:inline">EN</span>
      </button>
    </div>
  );
}

