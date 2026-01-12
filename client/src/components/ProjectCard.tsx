import { useRef } from 'react';
import { type Project } from '@shared/schema';
import { motion, useInView } from 'framer-motion';
import { ArrowUpRight, Github } from 'lucide-react';

interface ProjectCardProps {
  project: Project;
  index: number;
}

export default function ProjectCard({ project, index }: ProjectCardProps) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 50 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: index * 0.1, ease: "easeOut" }}
      className="group relative border-t border-white/10 py-12 md:py-20"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Project Info */}
        <div className="lg:col-span-5 order-2 lg:order-1">
          <div className="flex items-center gap-4 mb-4">
            <span className="font-mono text-primary text-sm">0{index + 1}</span>
            <div className="h-[1px] w-12 bg-white/20" />
          </div>
          
          <h3 className="text-3xl md:text-5xl font-display font-bold mb-6 group-hover:text-primary transition-colors">
            {project.title}
          </h3>
          
          <p className="text-muted-foreground mb-8 text-lg leading-relaxed max-w-md">
            {project.description}
          </p>

          <div className="flex flex-wrap gap-3 mb-8">
            {project.tech.map((tech) => (
              <span 
                key={tech} 
                className="px-3 py-1 border border-white/10 text-xs font-mono uppercase tracking-wider text-muted-foreground"
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="flex gap-6">
            {project.link && (
              <a 
                href={project.link}
                target="_blank"
                rel="noopener noreferrer" 
                className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest hover:text-primary transition-colors"
              >
                Live Demo <ArrowUpRight className="w-4 h-4" />
              </a>
            )}
            {project.repo && (
              <a 
                href={project.repo}
                target="_blank"
                rel="noopener noreferrer" 
                className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest hover:text-primary transition-colors"
              >
                Code <Github className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>

        {/* Project Image */}
        <div className="lg:col-span-7 order-1 lg:order-2">
          <div className="relative overflow-hidden aspect-video bg-secondary group-hover:rounded-[2rem] transition-all duration-500 ease-out border border-white/5">
            <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity z-10 mix-blend-overlay" />
            <img 
              src={project.imageUrl} 
              alt={project.title} 
              className="w-full h-full object-cover grayscale group-hover:grayscale-0 scale-100 group-hover:scale-105 transition-all duration-700 ease-out"
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
