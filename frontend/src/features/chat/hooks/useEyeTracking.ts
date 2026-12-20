import { type RefObject, useEffect, useState } from 'react';

const MAX_EYE_OFFSET_X = 9;
const MAX_EYE_OFFSET_Y = 7;

export function useEyeTracking(svgRef: RefObject<SVGSVGElement | null>) {
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [isBlinking, setIsBlinking] = useState(false);

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      const el = svgRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const dx = event.clientX - centerX;
      const dy = event.clientY - centerY;
      const distance = Math.hypot(dx, dy);

      if (distance < 1) {
        setEyeOffset({ x: 0, y: 0 });
        return;
      }

      const strength = Math.min(1, distance / 260);
      setEyeOffset({
        x: (dx / distance) * MAX_EYE_OFFSET_X * strength,
        y: (dy / distance) * MAX_EYE_OFFSET_Y * strength,
      });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [svgRef]);

  useEffect(() => {
    let blinkTimeout: number | undefined;
    let openTimeout: number | undefined;

    const scheduleBlink = () => {
      const delay = 2800 + Math.random() * 3400;
      blinkTimeout = window.setTimeout(() => {
        setIsBlinking(true);
        openTimeout = window.setTimeout(() => setIsBlinking(false), 140);
        scheduleBlink();
      }, delay);
    };

    scheduleBlink();
    return () => {
      if (blinkTimeout !== undefined) window.clearTimeout(blinkTimeout);
      if (openTimeout !== undefined) window.clearTimeout(openTimeout);
    };
  }, []);

  return { eyeOffset, eyeScaleY: isBlinking ? 0.14 : 1 };
}
