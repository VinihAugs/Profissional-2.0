import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';
import { Mic, Mouse } from 'lucide-react';

/**
 * Flashlight Wall Component
 * Implements a "flashlight" effect over a dark background.
 * The mouse position creates a radial gradient 'hole' in an overlay layer.
 */
const FlashlightWall: React.FC = () => {
  const { t, language } = useLanguage();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isInside, setIsInside] = useState(false);
  const [flashlightRadius, setFlashlightRadius] = useState(180);
  const [isFullLight, setIsFullLight] = useState(false);
  const [isDisintegrated, setIsDisintegrated] = useState(false);
  const [interactionMode, setInteractionMode] = useState<'mouse' | 'voice' | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const isMouseMode = interactionMode === 'mouse';
  const isVoiceMode = interactionMode === 'voice';

  const toggleInteractionMode = useCallback(() => {
    setInteractionMode((prev) => {
      if (prev === 'voice') return 'mouse';
      if (prev === 'mouse') return 'voice';
      return prev;
    });
  }, []);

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
    recognition.lang = language === 'pt' ? 'pt-BR' : 'en-US';
    recognition.interimResults = false;

    recognition.onresult = (event: any) => {
      if (!isVoiceMode) return; // Ignora se não estiver no modo voz

      const rawTranscript = event.results[event.results.length - 1][0].transcript ?? '';
      const transcript = String(rawTranscript)
        .toLowerCase()
        .trim()
        .replace(/\s+/g, ' ');
      console.log("Comando recebido:", transcript);

      const includesAny = (text: string, patterns: string[]) =>
        patterns.some((p) => text.includes(p));

      const cmdOn = ['acender', 'light up', 'lightup'];
      const cmdOff = ['apagar', 'switch off', 'switchoff'];
      const cmdDisappear = ['esquecer', 'disappear'];
      const cmdAppear = ['revelar', 'appear'];

      if (includesAny(transcript, cmdOn)) {
        setIsFullLight(true);
      } else if (includesAny(transcript, cmdOff)) {
        setIsFullLight(false);
      } else if (includesAny(transcript, cmdDisappear)) {
        setIsDisintegrated(true);
      } else if (includesAny(transcript, cmdAppear)) {
        setIsDisintegrated(false);
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Erro no reconhecimento de voz:", event.error);
      if (event.error === 'not-allowed' || event.error === 'no-speech') {
        // se o usuário bloqueou o mic, apenas pare de tentar
        try { recognition.stop(); } catch(e) {}
      } else if (isVoiceMode && event.error !== 'aborted') {
        try { recognition.start(); } catch(e) {}
      }
    };

    recognition.onend = () => {
      if (isVoiceMode) {
        try { recognition.start(); } catch(e) {
          // falhou ao reiniciar, não força nada
        }
      }
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [language, isVoiceMode]);

  // Start/stop voice recognition based on interaction mode
  useEffect(() => {
    if (!recognitionRef.current) return;

    if (isVoiceMode) {
      try { recognitionRef.current.start(); } catch (e) {}
    } else {
      try { recognitionRef.current.stop(); } catch (e) {}
    }
  }, [isVoiceMode]);

  const handleMouseMove = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!isMouseMode) return;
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
  }, [isMouseMode]);

  const handleMouseEnter = () => {
    if (!isMouseMode) return;
    setIsInside(true);
  };
  const handleMouseLeave = () => {
    if (!isMouseMode) return;
    setIsInside(false);
  };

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
      className={`relative w-screen min-h-screen select-none ${isMouseMode ? 'cursor-none' : ''}`}
      style={{ ...wallStyle, touchAction: 'pan-y', overflowX: 'hidden' }}
      onMouseMove={handleMouseMove}
      onTouchMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Top Mic Toggle (shows on hover, changes icon when voice is active) */}
      {interactionMode !== null && (
        <div className="fixed top-0 left-0 right-0 z-[55] h-16 group pointer-events-none">
          <div className="absolute top-6 right-6 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-200 pointer-events-auto">
            <button
              type="button"
              onClick={toggleInteractionMode}
              aria-label={isVoiceMode ? t.secret.voiceButtonActive : t.secret.voiceButtonInactive}
              title={isVoiceMode ? t.secret.voiceButtonActive : t.secret.voiceButtonInactive}
              className={[
                "relative grid place-items-center w-12 h-12 rounded-full border backdrop-blur-md transition-all cursor-pointer",
                "cursor-auto", // ensures cursor is visible even when page is cursor-none
                isVoiceMode
                  ? "border-green-400/40 bg-green-500/10 hover:bg-green-500/15 shadow-[0_0_28px_rgba(34,197,94,0.25)]"
                  : "border-white/15 bg-white/5 hover:bg-white/10"
              ].join(' ')}
            >
              {isVoiceMode ? (
                <>
                  <Mic size={22} className="text-green-300" />
                  {/* subtle pulse ring */}
                  <span className="absolute inset-0 rounded-full border border-green-400/25 animate-ping" />
                </>
              ) : (
                <>
                  <Mouse size={22} className="text-white/85" />
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Interaction Mode Modal (first thing shown) */}
      {interactionMode === null && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-xl">
          <div className="w-[min(92vw,560px)] rounded-3xl border border-white/10 bg-black/60 p-8 shadow-[0_0_80px_rgba(0,0,0,0.65)]">
            <p className="text-white/90 text-xl tracking-widest uppercase mb-3">
              {t.secret.interactionModal.title}
            </p>
            <p className="text-gray-300 leading-relaxed mb-8">
              {t.secret.interactionModal.description}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                onClick={() => setInteractionMode('mouse')}
                className="w-full rounded-2xl border border-white/15 bg-white/5 px-6 py-5 text-left hover:bg-white/10 transition-all"
              >
                <p className="text-white font-semibold text-lg">{t.secret.interactionModal.mouseTitle}</p>
                <p className="text-gray-400 text-sm mt-1">{t.secret.interactionModal.mouseDescription}</p>
              </button>

              <button
                onClick={() => setInteractionMode('voice')}
                className="w-full rounded-2xl border border-white/15 bg-white/5 px-6 py-5 text-left hover:bg-white/10 transition-all"
              >
                <p className="text-white font-semibold text-lg">{t.secret.interactionModal.voiceTitle}</p>
                <p className="text-gray-400 text-sm mt-1">{t.secret.interactionModal.voiceDescription}</p>
              </button>
            </div>
          </div>
        </div>
      )}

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
      {isMouseMode && isInside && !isFullLight && (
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

      {/* Instructions Overlay (depends on interaction mode) */}
      {interactionMode !== null && !isFullLight && (
        <>
          {isMouseMode && !isInside && (
            <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-30 transition-opacity duration-1000">
              <div className="text-center bg-black/80 backdrop-blur-xl p-10 rounded-[2rem] border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] max-w-lg">
                <p className="text-white text-2xl font-light tracking-[0.2em] uppercase mb-2">
                  {t.secret.enterDarkness}
                </p>
                <p className="text-gray-400 text-sm italic">{t.secret.moveCursor}</p>
              </div>
            </div>
          )}

          {isVoiceMode && (
            <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-30 transition-opacity duration-1000">
              <div className="text-center bg-black/80 backdrop-blur-xl p-10 rounded-[2rem] border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] max-w-lg">
                <p className="text-white text-2xl font-light tracking-[0.2em] uppercase mb-8 border-b border-white/10 pb-4">
                  {t.secret.voiceCommands.title}
                </p>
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
        </>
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

