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
  const [isFullLight, setIsFullLight] = useState(false);
  const [isDisintegrated, setIsDisintegrated] = useState(false);
  const [lastCommand, setLastCommand] = useState<string | null>(null);
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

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

  // --- Voice Recognition Setup ---
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn("Speech recognition not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.lang = 'pt-BR';
    recognition.interimResults = false;

    recognition.onresult = (event: any) => {
      if (!isVoiceActive) return; // Ignora se não estiver ativo
      
      const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase().trim();
      console.log("Comando recebido:", transcript);

      // Simple commands
      if (transcript.includes("acender")) {
        setIsFullLight(true);
        setLastCommand(t.secret.voiceFeedback.lumos);
      } else if (transcript.includes("apagar")) {
        setIsFullLight(false);
        setLastCommand(t.secret.voiceFeedback.nox);
      } 
      // Harry Potter themed commands
      else if (transcript.includes("mal feito feito") || transcript.includes("malfeito feito")) {
        setIsDisintegrated(true);
        setLastCommand(t.secret.voiceFeedback.mischief);
      } else if (transcript.includes("juro solenemente") || transcript.includes("nada de bom")) {
        setIsDisintegrated(false);
        setLastCommand(t.secret.voiceFeedback.solemnly);
      }

      // Clear command indicator after a while
      setTimeout(() => setLastCommand(null), 4000);
    };

    recognition.onerror = (event: any) => {
      console.error("Erro no reconhecimento de voz:", event.error);
      if (event.error === 'not-allowed' || event.error === 'no-speech') {
        setIsVoiceActive(false);
      } else if (isVoiceActive && event.error !== 'aborted') {
        try { recognition.start(); } catch(e) {}
      }
    };

    recognition.onend = () => {
      if (isVoiceActive) {
        try { recognition.start(); } catch(e) {
          setIsVoiceActive(false);
        }
      }
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [t, isVoiceActive]);

  // Toggle voice recognition
  const toggleVoiceRecognition = useCallback(() => {
    if (!recognitionRef.current) {
      console.warn("Speech recognition not available.");
      return;
    }

    if (isVoiceActive) {
      // Desativar
      try {
        recognitionRef.current.stop();
      } catch (e) {
        console.error("Error stopping recognition:", e);
      }
      setIsVoiceActive(false);
    } else {
      // Ativar
      try {
        recognitionRef.current.start();
        setIsVoiceActive(true);
      } catch (e) {
        console.error("Error starting recognition:", e);
        setIsVoiceActive(false);
      }
    }
  }, [isVoiceActive]);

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
    background: isFullLight 
      ? 'transparent' 
      : (isInside 
          ? `radial-gradient(circle ${flashlightRadius}px at ${mousePos.x}px ${mousePos.y}px, transparent 0%, rgba(0,0,0,0.98) 80%, rgba(0,0,0,1) 100%)`
          : 'rgba(0,0,0,1)'),
    transition: (isInside && !isFullLight) ? 'none' : 'background 1.5s ease-in-out',
  };

  // Content style for disintegration effect
  const contentStyle: React.CSSProperties = {
    opacity: isDisintegrated ? 0 : 1,
    filter: isDisintegrated ? 'blur(40px) brightness(0.5)' : 'blur(0px) brightness(1)',
    transform: isDisintegrated ? 'scale(0.95) translateY(20px)' : 'scale(1) translateY(0)',
    transition: 'all 2.8s cubic-bezier(0.4, 0, 0.2, 1)',
    pointerEvents: 'none',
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
      <div 
        className="relative min-h-screen flex flex-col items-center justify-center p-10 pointer-events-none"
        style={contentStyle}
      >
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
      {isInside && !isFullLight && (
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

      {/* Voice Command Feedback Notification */}
      {lastCommand && (
        <div className="fixed top-10 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
          <span className="bg-white/10 backdrop-blur-md text-white px-8 py-3 rounded-full border border-white/20 text-2xl font-serif italic tracking-widest animate-[bounce_1s_infinite]">
            {lastCommand}
          </span>
        </div>
      )}

      {/* Visual Instruction if no mouse has moved yet */}
      {!isInside && !isFullLight && (
        <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-30 transition-opacity duration-1000">
          <div className="text-center bg-black/80 backdrop-blur-xl p-10 rounded-[2rem] border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] max-w-lg">
            <p className="text-white text-2xl font-light tracking-[0.2em] uppercase mb-8 border-b border-white/10 pb-4">{t.secret.voiceCommands.title}</p>
            <div className="space-y-6 text-left">
              <div className="flex flex-col">
                <span className="text-yellow-400 font-bold text-lg italic">"{t.secret.voiceCommands.command1}"</span>
                <span className="text-xs text-gray-400 tracking-wide uppercase">{t.secret.voiceCommands.command1Desc}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-blue-400 font-bold text-lg italic">"{t.secret.voiceCommands.command2}"</span>
                <span className="text-xs text-gray-400 tracking-wide uppercase">{t.secret.voiceCommands.command2Desc}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-red-400 font-bold text-lg italic">"{t.secret.voiceCommands.command3}"</span>
                <span className="text-xs text-gray-400 tracking-wide uppercase">{t.secret.voiceCommands.command3Desc}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-green-400 font-bold text-lg italic">"{t.secret.voiceCommands.command4}"</span>
                <span className="text-xs text-gray-400 tracking-wide uppercase">{t.secret.voiceCommands.command4Desc}</span>
              </div>
            </div>
            <p className="mt-10 text-gray-500 text-sm italic">{t.secret.voiceCommands.subtitle}</p>
          </div>
        </div>
      )}

      {/* Back Button */}
      <Link href="/#work">
        <button className="absolute top-6 left-6 z-40 px-6 py-3 border border-white/20 text-white font-mono text-sm uppercase tracking-widest hover:bg-white/10 transition-all backdrop-blur-sm">
          {t.secret.back}
        </button>
      </Link>

      {/* Voice Recognition Button */}
      <button
        onClick={toggleVoiceRecognition}
        className={`absolute top-6 right-6 z-40 p-4 border ${
          isVoiceActive 
            ? 'border-red-400 bg-red-500/20 text-red-400' 
            : 'border-white/20 text-white hover:bg-white/10'
        } font-mono text-sm uppercase tracking-widest transition-all backdrop-blur-sm rounded-full group`}
        title={isVoiceActive ? t.secret.voiceButtonActive : t.secret.voiceButtonInactive}
      >
        <svg 
          xmlns="http://www.w3.org/2000/svg" 
          fill="none" 
          viewBox="0 0 24 24" 
          strokeWidth={2} 
          stroke="currentColor" 
          className="w-6 h-6"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            d="M12 1v10m0 0c-2.76 0-5-2.24-5-5h10c0 2.76-2.24 5-5 5zm0 0v10m-6 4h12M9 21h6" 
          />
        </svg>
        {isVoiceActive && (
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse" />
        )}
      </button>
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

