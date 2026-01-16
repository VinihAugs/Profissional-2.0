import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'wouter';

/**
 * Flashlight Wall Component
 * Implements a "flashlight" effect over a dark background.
 * The mouse position creates a radial gradient 'hole' in an overlay layer.
 */
const FlashlightWall: React.FC = () => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isInside, setIsInside] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    let clientX, clientY;
    
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setMousePos({
        x: clientX - rect.left,
        y: clientY - rect.top,
      });
    }
  }, []);

  const handleMouseEnter = () => setIsInside(true);
  const handleMouseLeave = () => setIsInside(false);

  // Background style to simulate a dark, textured wall
  const wallStyle: React.CSSProperties = {
    backgroundColor: '#0a0a0a',
    backgroundImage: `url('https://www.transparenttextures.com/patterns/dark-matter.png')`,
    backgroundSize: '400px',
  };

  // The "Darkness" mask layer
  // It uses a radial gradient that is transparent at the mouse center and dark elsewhere
  const maskStyle: React.CSSProperties = {
    background: isInside 
      ? `radial-gradient(circle 180px at ${mousePos.x}px ${mousePos.y}px, transparent 0%, rgba(0,0,0,0.98) 80%, rgba(0,0,0,1) 100%)`
      : 'rgba(0,0,0,1)',
    transition: isInside ? 'none' : 'background 0.5s ease-out',
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-screen h-screen overflow-hidden cursor-none select-none"
      style={wallStyle}
      onMouseMove={handleMouseMove}
      onTouchMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Hidden Content Layer: This is behind the mask */}
      <div className="absolute inset-0 flex flex-col items-center justify-center p-10 pointer-events-none">
        <h1 className="text-6xl md:text-9xl font-black text-white/90 uppercase tracking-tighter mb-8 text-center italic opacity-80">
          CONHECIMENTO É LUZ
        </h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 max-w-6xl w-full">
          <div className="border-l-4 border-yellow-500 pl-6">
            <h2 className="text-2xl font-bold text-yellow-400 mb-2">Frontend Mastery</h2>
            <p className="text-gray-400 leading-relaxed">
              Explorando as profundezas do React e TypeScript para criar interfaces que respiram.
            </p>
          </div>
          
          <div className="border-l-4 border-blue-500 pl-6">
            <h2 className="text-2xl font-bold text-blue-400 mb-2">The Hidden Code</h2>
            <p className="text-gray-400 leading-relaxed">
              O que você vê na superfície é apenas 1% do esforço de arquitetura escalável.
            </p>
          </div>

          <div className="border-l-4 border-purple-500 pl-6">
            <h2 className="text-2xl font-bold text-purple-400 mb-2">Always Learning</h2>
            <p className="text-gray-400 leading-relaxed">
              Na escuridão do desconhecido, a curiosidade é a lanterna do desenvolvedor.
            </p>
          </div>
        </div>

        <div className="mt-20 text-center">
            <p className="text-white font-mono text-xl animate-pulse">
               "A tecnologia bem aplicada é indistinguível de mágica."
            </p>
        </div>
      </div>

      {/* Mask Layer: The actual "Darkness" that follows the mouse */}
      <div 
        className="absolute inset-0 pointer-events-none z-10"
        style={maskStyle}
      />

      {/* Decorative Light Glow (The "Bulb" of the flashlight) */}
      {isInside && (
        <div 
          className="absolute pointer-events-none z-20 w-4 h-4 rounded-full bg-white/20 blur-sm shadow-[0_0_50px_20px_rgba(255,255,255,0.1)]"
          style={{ 
            left: mousePos.x, 
            top: mousePos.y,
            transform: 'translate(-50%, -50%)'
          }}
        />
      )}

      {/* Visual Instruction if no mouse has moved yet */}
      {!isInside && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30 transition-opacity duration-1000">
          <div className="text-center bg-black/50 backdrop-blur-sm p-6 rounded-2xl border border-white/10">
            <p className="text-white text-lg font-light tracking-widest uppercase mb-2">Entre na escuridão</p>
            <p className="text-gray-400 text-sm italic">Mova o cursor para iluminar o segredo</p>
          </div>
        </div>
      )}

      {/* Back Button */}
      <Link href="/#work">
        <button className="absolute top-6 left-6 z-40 px-6 py-3 border border-white/20 text-white font-mono text-sm uppercase tracking-widest hover:bg-white/10 transition-all backdrop-blur-sm">
          ← Voltar
        </button>
      </Link>
    </div>
  );
};

export default function Secret() {
  return (
    <main className="w-full h-full">
      <FlashlightWall />
    </main>
  );
}

