/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Particle, Star } from "./types";

interface TrailParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  opacity: number;
  maxLife: number;
  life: number;
  size: number;
}

const translations = {
  ar: {
    intro: "أَقْبَلَ العِيدُ هَادِئاً يَمْلَأُ الدُّنْيَا رَحْمَةً وَنُوراً...",
    transitional: "مَشْهَد يَنْبِضُ بَالجَلالِ وَالصَّفَاءِ",
    title: "عِيدُ أَضْحَىٰ مُبَارَك",
    subtitle1: "تَقَبَّلَ اللهُ مِنَّا وَمِنْكُمْ صَالِحَ الأَعْمَالِ",
    subtitle2: "كُلُّ عَامٍ وَأَنْتُمْ بِأَلْفِ خَيْرٍ",
    dir: "rtl" as const,
    introClass: "font-serif text-6xl sm:text-7xl md:text-7xl lg:text-8xl",
    transClass: "font-sans text-5xl sm:text-6xl md:text-6xl lg:text-7xl",
    titleClass: "font-serif text-[3.25rem] sm:text-6xl md:text-7xl lg:text-8xl",
    subClass: "font-serif text-2xl sm:text-2xl md:text-2xl lg:text-3xl mt-2",
    sub2Class: "font-sans font-light text-lg sm:text-lg md:text-lg lg:text-xl mt-2"
  },
  tr: {
    intro: "Bu güzel ayın mübarek bayramı bizlere mutluluk getirsin...",
    transitional: "...sevinç ve huzur dolu bir bayram dilerim.",
    title: "Kurban Bayramınız Mübarek Olsun",
    subtitle1: "Bu güzel ayın mübarek bayramı bizlere mutluluk getirsin.",
    subtitle2: "Sevinç ve huzur dolu bir Kurban Bayramı dilerim.",
    dir: "ltr" as const,
    introClass: "font-playfair italic text-5xl sm:text-6xl md:text-6xl lg:text-7xl font-normal tracking-wide text-neutral-200/95 leading-relaxed px-6",
    transClass: "font-cinzel text-3xl sm:text-4xl md:text-4xl lg:text-5xl font-light tracking-[0.1em] text-amber-100/90 px-6",
    titleClass: "font-cinzel text-[2.75rem] sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-[0.12em] text-[#D4AF37] drop-shadow-[0_0_20px_rgba(212,175,55,0.45)] px-6",
    subClass: "font-playfair text-2xl sm:text-xl md:text-2xl lg:text-3xl italic text-amber-200/80 mt-4 font-normal tracking-wide px-6",
    sub2Class: "font-sans text-base sm:text-base md:text-md lg:text-lg font-light mt-2.5 tracking-wide text-gray-400 px-6"
  }
};

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Set initial language from device settings
  const [lang, setLang] = useState<"tr" | "ar">(() => {
    if (typeof window !== "undefined" && window.navigator) {
      const browserLang = window.navigator.language || (window.navigator.languages && window.navigator.languages[0]) || "";
      if (browserLang.toLowerCase().startsWith("tr")) {
        return "tr";
      }
    }
    return "ar";
  });

  // Animation/Timeline parameters
  const [timelineTime, setTimelineTime] = useState(0); // in seconds

  // Gentle cursor-tracking parallax values
  const [yaw, setYaw] = useState(0); 
  const [pitch, setPitch] = useState(-0.1); 
  const [currentYaw, setCurrentYaw] = useState(0); 
  const [currentPitch, setCurrentPitch] = useState(-0.1); 
  
  // Scene state refs (to avoid recreation and keep performance pristine)
  const stars = useRef<Star[]>([]);
  const trails = useRef<TrailParticle[]>([]);
  const fireflies = useRef<Particle[]>([]);
  
  const stateRef = useRef({
    timelineTime: 0,
    isPlaying: true,
    triggeredChime: false,
  });

  // Cursor hover parallax tilt
  const handleMouseMove = (e: React.MouseEvent) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const mouseX = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 to 0.5
      const mouseY = (e.clientY - rect.top) / rect.height - 0.5;
      setYaw(mouseX * 0.35);
      setPitch(-0.1 + mouseY * 0.2);
    }
  };

  // Mirror events for touch
  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length > 0 && containerRef.current) {
      const touch = e.touches[0];
      const rect = containerRef.current.getBoundingClientRect();
      const touchX = (touch.clientX - rect.left) / rect.width - 0.5;
      const touchY = (touch.clientY - rect.top) / rect.height - 0.5;
      setYaw(touchX * 0.35);
      setPitch(-0.1 + touchY * 0.2);
    }
  };

  // Generate celestial assets once
  useEffect(() => {
    // 1. Twinkling Stars in deep parallax space
    const starArr: Star[] = [];
    for (let i = 0; i < 240; i++) {
      starArr.push({
        x: (Math.random() - 0.5) * 1400,
        y: (Math.random() - 0.5) * 820 + 50, // spans both above and below the horizon
        z: Math.random() * 600 + 50,
        size: 0.5 + Math.random() * 1.5,
        brightness: Math.random(),
        speed: 0.008 + Math.random() * 0.015
      });
    }
    stars.current = starArr;

    // 3. Floating holy fireflies
    const fireflyArr: Particle[] = [];
    for (let i = 0; i < 40; i++) {
      fireflyArr.push({
        x: (Math.random() - 0.5) * 500,
        y: Math.random() * 100 + 40, // rise from below the horizon
        z: Math.random() * 300,
        size: 1.0 + Math.random() * 2.5,
        color: `rgba(255, ${200 + Math.floor(Math.random() * 55)}, ${100 + Math.floor(Math.random() * 50)}, 0.45)`,
        speedX: (Math.random() - 0.5) * 0.4,
        speedY: -(0.2 + Math.random() * 0.5), // upwards drift
        speedZ: (Math.random() - 0.5) * 0.3,
        phase: Math.random() * Math.PI * 2,
        amplitude: 0.2 + Math.random() * 0.4
      });
    }
    fireflies.current = fireflyArr;
  }, []);

  // Main Canvas Render Loop
  useEffect(() => {
    let animationFrameId: number;
    let lastTime = performance.now();

    const render = (time: number) => {
      const canvas = canvasRef.current;
      if (!canvas) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) return;

      const delta = (time - lastTime) / 1000; // in seconds
      lastTime = time;

      // Update timeline time automatically
      if (stateRef.current.isPlaying) {
        stateRef.current.timelineTime += delta;
        setTimelineTime(stateRef.current.timelineTime);
      }

      // Ensure canvas is scaled correctly for responsive screen + High DPI retina
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (canvas.width !== rect.width * dpr || canvas.height !== rect.height * dpr) {
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);
      }

      const w = rect.width;
      const h = rect.height;
      const centerX = w / 2;
      const centerY = h / 2 + 10; 

      // Clear with dark atmospheric midnight sky gradient (Sophisticated Dark)
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, "#050505"); 
      skyGrad.addColorStop(0.65, "#080808"); 
      skyGrad.addColorStop(1, "#0d0d0d"); 
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // --- 1. RENDER STARS ---
      stars.current.forEach((star, idx) => {
        // Star Twinkle animation
        star.brightness += star.speed * (Math.sin(time * 0.003 + idx) > 0 ? 1 : -1);
        star.brightness = Math.max(0.1, Math.min(1.0, star.brightness));

        // Global parallax rotation based on smoothed camera yaw/pitch
        const cosY = Math.cos(currentYaw * 0.15);
        const sinY = Math.sin(currentYaw * 0.15);
        const cosX = Math.cos(currentPitch * 0.15);
        const sinX = Math.sin(currentPitch * 0.15);

        // Project star positions with light perspective tilt
        const rx = star.x * cosY - star.z * sinY;
        const rz = star.x * sinY + star.z * cosY;
        const ry = (star.y - 100) * cosX - rz * sinX; 

        const focal = 250;
        const totalZ = rz + 400; // Far back plane
        if (totalZ > 10) {
          const scale = focal / totalZ;
          const sx = centerX + rx * scale;
          const sy = (centerY - 80) + ry * scale;

          ctx.beginPath();
          ctx.arc(sx, sy, star.size * Math.max(0.4, star.brightness), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 235, 175, ${0.3 + star.brightness * 0.6})`;
          ctx.fill();

          // Subtle golden halo around exceptionally bright stars
          if (star.size > 1.25 && star.brightness > 0.8) {
            ctx.beginPath();
            ctx.arc(sx, sy, star.size * 3.5, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 215, 0, ${0.03 * star.brightness})`;
            ctx.fill();
          }
        }
      });

      // --- 2. THE PATHWAY Grid (Removed - Cleaner Canvas) ---
      // Background Pathway and Golden Grid lines are removed to maintain an ultra-minimalistic scene layout.

      // --- 3. FLOATING MAGICAL FIREFLIES ---
      fireflies.current.forEach((ff, idx) => {
        ff.y += ff.speedY;
        ff.x += Math.sin(time * 0.001 * ff.speedX + ff.phase) * ff.amplitude;
        
        if (ff.y < -150) {
          ff.y = h * 0.45; 
          ff.x = (Math.random() - 0.5) * 450;
        }

        const cosY = Math.cos(currentYaw * 0.8);
        const sinY = Math.sin(currentYaw * 0.8);
        const rx = ff.x * cosY - ff.z * sinY;
        const rz = ff.x * sinY + ff.z * cosY;
        const totalZ = rz + 180;

        if (totalZ > 10) {
          const scale = 350 / totalZ;
          const sx = centerX + rx * scale;
          const sy = (centerY + 50) + ff.y * scale;

          const glowRatio = 0.6 + Math.abs(Math.sin(time * 0.002 + idx)) * 0.4;
          
          ctx.beginPath();
          ctx.arc(sx, sy, ff.size * scale * glowRatio, 0, Math.PI * 2);
          ctx.fillStyle = ff.color;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(sx, sy, ff.size * 2.8 * scale * glowRatio, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 215, 0, ${0.05 * glowRatio})`;
          ctx.fill();
        }
      });

      // Smooth camera damping
      const easingRate = 0.075; 
      setCurrentYaw(prev => prev + (yaw - prev) * easingRate);
      setCurrentPitch(prev => prev + (pitch - prev) * easingRate);

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationFrameId);
  }, [yaw, pitch, currentYaw, currentPitch]);

  return (
    <div 
      className="relative w-screen h-screen bg-[#050505] select-none font-sans overflow-hidden cursor-default flex flex-col items-center justify-between"
      id="main-scenetree-container"
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onTouchMove={handleTouchMove}
    >
      {/* Spacer to maintain vertical rhythmic alignment */}
      <div className="w-full h-12 pointer-events-none z-30 flex justify-end px-6 items-center">
        {/* Floating Minimalist Language Toggles */}
        <div id="language-switcher" className="pointer-events-auto z-40 flex items-center gap-1.5 bg-[rgba(255,255,255,0.02)] border border-[rgba(212,175,55,0.15)] rounded-full px-2.5 py-1 backdrop-blur-subtle transition-all duration-300 hover:border-[rgba(212,175,55,0.3)] select-none">
          <button
            onClick={() => setLang("tr")}
            className={`text-[10px] font-mono tracking-wider transition-all duration-200 cursor-pointer ${
              lang === "tr"
                ? "text-[#D4AF37] font-semibold scale-105"
                : "text-gray-500 hover:text-gray-300"
            }`}
          >
            TR
          </button>
          <span className="text-[rgba(212,175,55,0.2)] text-[10px] font-mono">/</span>
          <button
            onClick={() => setLang("ar")}
            className={`text-[10px] font-mono tracking-wider transition-all duration-200 cursor-pointer ${
              lang === "ar"
                ? "text-[#D4AF37] font-semibold scale-105"
                : "text-gray-500 hover:text-gray-300"
            }`}
          >
            AR
          </button>
        </div>
      </div>

      {/* 2. THE BACKGROUND RENDERER */}
      <canvas 
        id="scenelink-3d-canvas"
        ref={canvasRef} 
        className="absolute top-0 left-0 w-full h-full z-0 outline-none"
      />

      {/* Depth shading vignette for high-contrast frame styling */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0)_50%,rgba(5,5,5,0.75)_100%)] z-10" />

      {/* Ambient warm lighting focus */}
      <div className="absolute bottom-[-15%] left-[50%] translate-x-[-50%] w-[90%] md:w-[600px] h-[300px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(212,175,55,0.11)_0%,rgba(170,130,18,0.03)_60%,rgba(0,0,0,0)_90%)] filter blur-3xl z-10" />

      {/* 3. CINEMATIC TEXT OVERLAYS & SACRED CALLIGRAPHY - positioned higher to prevent any overlap with bottom footer */}
      <div id="greeting-screen-overlay" className="absolute top-[12%] sm:top-[14%] md:top-[14%] lg:top-[12%] left-0 w-full flex flex-col items-center text-center z-20 pointer-events-none px-6">
        <AnimatePresence mode="wait">
          {/* Timeline State 1: Introductory whisper */}
          {timelineTime > 1.2 && timelineTime < 5.8 && (
            <motion.p
              key={`intro-whisper-${lang}`}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className={`text-[#D4AF37] filter drop-shadow-[0_6px_20px_rgba(0,0,0,0.95)] max-w-5xl leading-relaxed px-4 ${translations[lang].introClass}`}
              dir={translations[lang].dir}
            >
              {translations[lang].intro}
            </motion.p>
          )}

          {/* Timeline State 2: Peaceful transitional atmosphere */}
          {timelineTime >= 5.8 && timelineTime < 9.5 && (
            <motion.p
              key={`walking-whisper-${lang}`}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 1.0, ease: "easeOut" }}
              className={`text-gray-300 filter drop-shadow-[0_6px_20px_rgba(0,0,0,0.95)] max-w-4xl leading-relaxed px-4 ${translations[lang].transClass}`}
              dir={translations[lang].dir}
            >
              {translations[lang].transitional}
            </motion.p>
          )}

          {/* Timeline State 3: MAGNIFICENT ARRIVAL CELEBRATION! */}
          {timelineTime >= 9.5 && (
            <div key={`eid-arrival-calligraphy-${lang}`} className="flex flex-col items-center justify-center">
              {/* Dynamic flare burst glow background */}
              <motion.div
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: [0, 0.85, 0.45], scale: [0.7, 1.2, 1.0] }}
                transition={{ duration: 1.8, times: [0, 0.4, 1.0], ease: "easeOut" }}
                className="absolute w-48 md:w-72 h-48 md:h-72 rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.22)_0%,rgba(170,130,18,0.03)_55%,rgba(0,0,0,0)_100%)] filter blur-xl -z-10"
              />

              {/* Majestic Main Calligraphy Text */}
              <motion.h1
                initial={{ opacity: 0, scale: 0.95, y: 25 }}
                animate={{ opacity: 1, scale: 1.0, y: 0 }}
                transition={{ duration: 1.4, delay: 0.1, ease: "easeOut" }}
                className={`text-[#D4AF37] text-shadow-gold font-bold select-none drop-shadow-[0_0_15px_rgba(212,175,55,0.45)] px-4 leading-normal ${translations[lang].titleClass}`}
                dir={translations[lang].dir}
              >
                {translations[lang].title}
              </motion.h1>

              {/* Elegant Accent Separator lines */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 0.4, scale: 1.0 }}
                transition={{ duration: 1.2, delay: 0.6 }}
                className="mt-4 mb-4 flex items-center justify-center gap-4"
              >
                <div className="w-16 h-[1px] bg-[#D4AF37]"></div>
                <span className="text-xs text-[#D4AF37] select-none font-sans">✦</span>
                <div className="w-16 h-[1px] bg-[#D4AF37]"></div>
              </motion.div>

              {/* Beautiful subtitle fade-in */}
              <motion.p
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.2, delay: 1.1, ease: "easeOut" }}
                className={`text-[#C5A030] tracking-wider select-none filter drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] px-4 leading-relaxed ${translations[lang].subClass}`}
                dir={translations[lang].dir}
              >
                {translations[lang].subtitle1}
              </motion.p>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.7 }}
                transition={{ duration: 1.5, delay: 2.2 }}
                className={`select-none px-4 mt-2 leading-relaxed ${translations[lang].sub2Class}`}
                dir={translations[lang].dir}
              >
                {translations[lang].subtitle2}
              </motion.p>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Elegant, clean footer with interactive link at the bottom - positioned beautifully at bottom with proper padding safety */}
      <footer className="w-full pb-8 pt-4 md:pb-8 flex justify-center items-center opacity-40 hover:opacity-100 transition-opacity duration-300 select-none z-30 mb-8">
        <span className="text-xs font-mono tracking-widest text-[#D4AF37]">
          <a 
            href="https://4min.netlify.app/" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="hover:text-[#E5C158] hover:underline transition-colors cursor-pointer font-bold duration-200"
          >
            4min
          </a> © 2026
        </span>
      </footer>
    </div>
  );
}
