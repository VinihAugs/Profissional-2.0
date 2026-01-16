import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';

/**
 * Flashlight Wall Component
 * Implements a "flashlight" effect over a dark background.
 * The mouse position creates a radial gradient 'hole' in an overlay layer.
 */
const FlashlightWall: React.FC = () => {
  const { t } = useLanguage();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isInside, setIsInside] = useState(false);
  const [flashlightRadius, setFlashlightRadius] = useState(180);
  const containerRef = useRef<HTMLDivElement>(null);

  // Ajusta o raio da lanterna baseado no tamanho da tela
  useEffect(() => {
    const updateRadius = () => {
      const isMobile = window.innerWidth < 768;
      setFlashlightRadius(isMobile ? 180 : 280); // 180px no mobile, 280px no desktop
    };

    updateRadius();
    window.addEventListener('resize', updateRadius);
    return () => window.removeEventListener('resize', updateRadius);
  }, []);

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
      ? `radial-gradient(circle ${flashlightRadius}px at ${mousePos.x}px ${mousePos.y}px, transparent 0%, rgba(0,0,0,0.98) 80%, rgba(0,0,0,1) 100%)`
      : 'rgba(0,0,0,1)',
    transition: isInside ? 'none' : 'background 0.5s ease-out',
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-screen min-h-screen cursor-none select-none"
      style={{ ...wallStyle, touchAction: 'pan-y', overflowX: 'hidden' }}
      onMouseMove={handleMouseMove}
      onTouchMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Hidden Content Layer: This is behind the mask */}
      <div className="relative min-h-screen flex flex-col items-center justify-center p-10 pointer-events-none">
        <h1 className="text-6xl md:text-9xl font-black text-white/90 uppercase tracking-tighter mb-8 text-center italic opacity-80">
          {t.secret.title}
        </h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 max-w-6xl w-full">
          <div className="border-l-4 border-yellow-500 pl-6">
            <h2 className="text-2xl font-bold text-yellow-400 mb-2">{t.secret.card1Title}</h2>
            <p className="text-gray-400 leading-relaxed">
              {t.secret.card1Description}
            </p>
          </div>
          
          <div className="border-l-4 border-blue-500 pl-6">
            <h2 className="text-2xl font-bold text-blue-400 mb-2">{t.secret.card2Title}</h2>
            <p className="text-gray-400 leading-relaxed">
              {t.secret.card2Description}
            </p>
          </div>

          <div className="border-l-4 border-purple-500 pl-6">
            <h2 className="text-2xl font-bold text-purple-400 mb-2">{t.secret.card3Title}</h2>
            <p className="text-gray-400 leading-relaxed">
              {t.secret.card3Description}
            </p>
          </div>
        </div>

        <div className="mt-20 text-center">
            <p className="text-white font-mono text-xl animate-pulse">
               {t.secret.quote1}
            </p>
        </div>
      </div>

      {/* Mask Layer: The actual "Darkness" that follows the mouse */}
      <div 
        className="fixed inset-0 pointer-events-none z-10"
        style={maskStyle}
      />

      {/* Decorative Light Glow (The "Bulb" of the flashlight) */}
      {isInside && (
        <div 
          className="absolute pointer-events-none z-20 rounded-full bg-white/20 blur-sm"
          style={{ 
            left: mousePos.x, 
            top: mousePos.y,
            width: flashlightRadius < 200 ? '16px' : '24px',
            height: flashlightRadius < 200 ? '16px' : '24px',
            boxShadow: flashlightRadius < 200 
              ? '0 0 50px 20px rgba(255,255,255,0.1)' 
              : '0 0 80px 30px rgba(255,255,255,0.1)',
            transform: 'translate(-50%, -50%)'
          }}
        />
      )}

      {/* Visual Instruction if no mouse has moved yet */}
      {!isInside && (
        <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-30 transition-opacity duration-1000">
          <div className="text-center bg-black/50 backdrop-blur-sm p-6 rounded-2xl border border-white/10">
            <p className="text-white text-lg font-light tracking-widest uppercase mb-2">{t.secret.enterDarkness}</p>
            <p className="text-gray-400 text-sm italic">{t.secret.moveCursor}</p>
          </div>
        </div>
      )}

      {/* Back Button */}
      <Link href="/#work">
        <button className="absolute top-6 left-6 z-40 px-6 py-3 border border-white/20 text-white font-mono text-sm uppercase tracking-widest hover:bg-white/10 transition-all backdrop-blur-sm">
          {t.secret.back}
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

