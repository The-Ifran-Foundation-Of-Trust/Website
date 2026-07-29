"use client";

import { useEffect, useRef } from "react";

export function GalaxyBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const stars: { x: number; y: number; z: number; size: number; color: string }[] = [];
    const numStars = 600;

    const colors = ["#ffffff", "#e0e7ff", "#c7d2fe", "#a5b4fc", "#f3e8ff", "#e9d5ff"];

    for (let i = 0; i < numStars; i++) {
      stars.push({
        x: Math.random() * width - width / 2,
        y: Math.random() * height - height / 2,
        z: Math.random() * width,
        size: Math.random() * 1.5 + 0.5,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }

    let animationFrameId: number;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;

      stars.forEach((star) => {
        // Move star closer (3D fly-through effect)
        star.z -= 0.6;

        // Reset star if it passes the screen
        if (star.z <= 0) {
          star.x = Math.random() * width - width / 2;
          star.y = Math.random() * height - height / 2;
          star.z = width;
        }

        // Project 3D to 2D
        const k = 128.0 / star.z;
        const px = star.x * k + cx;
        const py = star.y * k + cy;
        const pSize = star.size * k;

        if (px >= 0 && px <= width && py >= 0 && py <= height) {
          ctx.beginPath();
          ctx.arc(px, py, pSize, 0, Math.PI * 2);
          ctx.fillStyle = star.color;
          // Add subtle glow to larger stars
          if (pSize > 1.5) {
            ctx.shadowBlur = 10;
            ctx.shadowColor = star.color;
          } else {
            ctx.shadowBlur = 0;
          }
          ctx.fill();
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
      {/* Deep Space Animated Gradient Base */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0b0b2a] via-[#2a0845] to-[#0a1930] animate-gradient bg-[length:300%_300%]" />
      
      {/* Slow Waving Nebula Effect */}
      <div className="absolute inset-0 opacity-60">
        <div 
          className="absolute -top-[20%] -left-[10%] w-[70vw] h-[70vw] rounded-full bg-purple-900/40 mix-blend-screen filter blur-[120px] animate-blob-float-slow"
          style={{ animationDuration: '40s' }}
        />
        <div 
          className="absolute top-[20%] -right-[10%] w-[60vw] h-[60vw] rounded-full bg-indigo-900/30 mix-blend-screen filter blur-[100px] animate-blob-float"
          style={{ animationDuration: '35s', animationDelay: '5s' }}
        />
        <div 
          className="absolute -bottom-[20%] left-[20%] w-[80vw] h-[80vw] rounded-full bg-blue-900/30 mix-blend-screen filter blur-[130px] animate-blob-float-slow"
          style={{ animationDuration: '45s', animationDelay: '2s' }}
        />
      </div>

      {/* 3D Starfield Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full opacity-90 mix-blend-screen" />
      
      {/* Vignette effect for depth */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_#050014_140%)] pointer-events-none" />
    </div>
  );
}
