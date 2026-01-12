import { motion } from 'framer-motion';

interface SectionHeadingProps {
  subtitle: string;
  title: string;
  className?: string;
}

export default function SectionHeading({ subtitle, title, className = "" }: SectionHeadingProps) {
  return (
    <div className={`mb-16 md:mb-24 ${className}`}>
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        className="flex items-center gap-3 mb-4"
      >
        <span className="w-2 h-2 bg-primary rounded-full" />
        <span className="font-mono text-sm text-primary uppercase tracking-widest">
          {subtitle}
        </span>
      </motion.div>
      
      <motion.h2 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.1 }}
        className="font-display text-5xl md:text-7xl lg:text-8xl font-bold uppercase tracking-tighter"
      >
        {title}
      </motion.h2>
    </div>
  );
}
