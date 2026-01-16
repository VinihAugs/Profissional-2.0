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
      className="relative w-screen min-h-screen overflow-hidden cursor-none select-none"
      style={wallStyle}
      onMouseMove={handleMouseMove}
      onTouchMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Hidden Content Layer: This is behind the mask */}
      <div className="absolute inset-0 overflow-auto pointer-events-none p-8 md:p-16">
        <div className="max-w-7xl mx-auto">
          {/* Header Section */}
          <div className="text-center mb-16 mt-8">
            <h1 className="text-6xl md:text-9xl font-black text-white/90 uppercase tracking-tighter mb-4 text-center italic opacity-80">
              {t.secret.title}
            </h1>
            <p className="text-white/60 text-lg md:text-xl font-light tracking-widest uppercase">
              {t.secret.subtitle}
            </p>
          </div>

          {/* Statistics Section */}
          <div className="grid grid-cols-3 gap-8 mb-20 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="text-5xl md:text-6xl font-black text-yellow-400 mb-2">{t.secret.stats1}</div>
              <div className="text-gray-400 text-sm uppercase tracking-widest">{t.secret.stats1Label}</div>
            </div>
            <div className="text-center">
              <div className="text-5xl md:text-6xl font-black text-blue-400 mb-2">{t.secret.stats2}</div>
              <div className="text-gray-400 text-sm uppercase tracking-widest">{t.secret.stats2Label}</div>
            </div>
            <div className="text-center">
              <div className="text-5xl md:text-6xl font-black text-purple-400 mb-2">{t.secret.stats3}</div>
              <div className="text-gray-400 text-sm uppercase tracking-widest">{t.secret.stats3Label}</div>
            </div>
          </div>
        
          {/* Main Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-12 mb-20">
            <div className="border-l-4 border-yellow-500 pl-6">
              <h2 className="text-2xl md:text-3xl font-bold text-yellow-400 mb-4">{t.secret.card1Title}</h2>
              <p className="text-gray-300 leading-relaxed text-sm md:text-base">
                {t.secret.card1Description}
              </p>
            </div>
            
            <div className="border-l-4 border-blue-500 pl-6">
              <h2 className="text-2xl md:text-3xl font-bold text-blue-400 mb-4">{t.secret.card2Title}</h2>
              <p className="text-gray-300 leading-relaxed text-sm md:text-base">
                {t.secret.card2Description}
              </p>
            </div>

            <div className="border-l-4 border-purple-500 pl-6">
              <h2 className="text-2xl md:text-3xl font-bold text-purple-400 mb-4">{t.secret.card3Title}</h2>
              <p className="text-gray-300 leading-relaxed text-sm md:text-base">
                {t.secret.card3Description}
              </p>
            </div>

            <div className="border-l-4 border-green-500 pl-6">
              <h2 className="text-2xl md:text-3xl font-bold text-green-400 mb-4">{t.secret.card4Title}</h2>
              <p className="text-gray-300 leading-relaxed text-sm md:text-base">
                {t.secret.card4Description}
              </p>
            </div>

            <div className="border-l-4 border-pink-500 pl-6">
              <h2 className="text-2xl md:text-3xl font-bold text-pink-400 mb-4">{t.secret.card5Title}</h2>
              <p className="text-gray-300 leading-relaxed text-sm md:text-base">
                {t.secret.card5Description}
              </p>
            </div>

            <div className="border-l-4 border-orange-500 pl-6">
              <h2 className="text-2xl md:text-3xl font-bold text-orange-400 mb-4">{t.secret.card6Title}</h2>
              <p className="text-gray-300 leading-relaxed text-sm md:text-base">
                {t.secret.card6Description}
              </p>
            </div>
          </div>

          {/* Quotes Section - Scattered around */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-20">
            <div className="text-center p-8 bg-black/30 backdrop-blur-sm rounded-lg border border-white/10">
              <p className="text-white font-mono text-lg md:text-xl italic leading-relaxed">
                {t.secret.quote1}
              </p>
            </div>
            <div className="text-center p-8 bg-black/30 backdrop-blur-sm rounded-lg border border-white/10">
              <p className="text-white font-mono text-lg md:text-xl italic leading-relaxed">
                {t.secret.quote2}
              </p>
            </div>
          </div>

          {/* Additional Quotes */}
          <div className="max-w-4xl mx-auto mb-20">
            <div className="text-center p-12 bg-gradient-to-r from-black/40 to-black/20 backdrop-blur-sm rounded-xl border border-white/10">
              <p className="text-white font-serif text-2xl md:text-3xl italic leading-relaxed mb-4">
                {t.secret.quote3}
              </p>
              <p className="text-white/70 font-mono text-base md:text-lg">
                {t.secret.quote4}
              </p>
            </div>
          </div>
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

