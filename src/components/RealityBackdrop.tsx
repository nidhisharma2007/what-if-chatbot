import React, { useEffect, useRef } from 'react';

interface RealityBackdropProps {
  accentColor: string;
}

interface NodeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hueShift: number;
}

export const RealityBackdrop: React.FC<RealityBackdropProps> = ({ accentColor }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const accentRef = useRef(accentColor);

  useEffect(() => {
    accentRef.current = accentColor;
  }, [accentColor]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = 0;
    let height = 0;
    const mouse = { x: -9999, y: -9999 };

    const particles: NodeParticle[] = Array.from({ length: 54 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00035,
      vy: (Math.random() - 0.5) * 0.00035,
      r: 1.4 + Math.random() * 2.1,
      hueShift: Math.random()
    }));

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };
    window.addEventListener('mousemove', onMove);

    let tick = 0;
    const draw = () => {
      animId = requestAnimationFrame(draw);
      tick += 0.012;
      if (!width || !height) return;

      ctx.clearRect(0, 0, width, height);

      // Soft pulsing reality portals / aurora glows
      const cx1 = width * (0.22 + Math.sin(tick * 0.6) * 0.05);
      const cy1 = height * (0.28 + Math.cos(tick * 0.5) * 0.05);
      const g1 = ctx.createRadialGradient(cx1, cy1, 10, cx1, cy1, width * 0.42);
      g1.addColorStop(0, `${accentRef.current}26`);
      g1.addColorStop(0.5, 'rgba(99, 102, 241, 0.09)');
      g1.addColorStop(1, 'transparent');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, width, height);

      const cx2 = width * (0.78 + Math.cos(tick * 0.45) * 0.05);
      const cy2 = height * (0.72 + Math.sin(tick * 0.55) * 0.05);
      const g2 = ctx.createRadialGradient(cx2, cy2, 10, cx2, cy2, width * 0.44);
      g2.addColorStop(0, 'rgba(168, 85, 247, 0.16)');
      g2.addColorStop(0.5, 'rgba(14, 165, 233, 0.08)');
      g2.addColorStop(1, 'transparent');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, width, height);

      // Move and draw constellation nodes
      const pxCoords: { x: number; y: number; r: number; hueShift: number }[] = [];
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > 1) p.vx *= -1;
        if (p.y < 0 || p.y > 1) p.vy *= -1;
        p.x = Math.max(0, Math.min(1, p.x));
        p.y = Math.max(0, Math.min(1, p.y));
        pxCoords.push({ x: p.x * width, y: p.y * height, r: p.r, hueShift: p.hueShift });
      }

      // Connect nearby particles
      for (let i = 0; i < pxCoords.length; i++) {
        const a = pxCoords[i];
        for (let j = i + 1; j < pxCoords.length; j++) {
          const b = pxCoords[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < 145) {
            const alpha = (1 - dist / 145) * 0.22;
            ctx.strokeStyle = `rgba(148, 163, 184, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        // Subtle interactive glow near cursor
        const mDist = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (mDist < 170) {
          const mAlpha = (1 - mDist / 170) * 0.45;
          ctx.strokeStyle = `${accentRef.current}${Math.round(mAlpha * 255)
            .toString(16)
            .padStart(2, '0')}`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }

        ctx.fillStyle = a.hueShift > 0.5 ? accentRef.current : '#a855f7';
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
      window.removeEventListener('mousemove', onMove);
    };
  }, []);

  return (
    <div className="reality-backdrop" aria-hidden="true">
      <div className="backdrop-orb orb-1" />
      <div className="backdrop-orb orb-2" />
      <div className="backdrop-grid-floor" />
      <canvas ref={canvasRef} className="backdrop-canvas" />
    </div>
  );
};
