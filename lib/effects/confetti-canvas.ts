export interface ConfettiBurstOptions {
  reducedMotion?: boolean;
  particleCount?: number;
  durationMs?: number;
}

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  rotation: number;
  rotationSpeed: number;
  color: string;
  opacity: number;
}

const CONFETTI_COLORS = [
  "#10b981",
  "#059669",
  "#f59e0b",
  "#0ea5e9",
  "#e11d48",
  "#a1a1aa",
] as const;

function prefersReducedMotionMedia(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function launchConfettiBurst(
  options: ConfettiBurstOptions = {}
): () => void {
  const noop = () => {};
  if (typeof window === "undefined" || typeof document === "undefined") {
    return noop;
  }
  if (options.reducedMotion || prefersReducedMotionMedia()) {
    return noop;
  }

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.className = "pointer-events-none fixed inset-0 z-50 h-full w-full";
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = Math.max(1, Math.floor(width * dpr));
  canvas.height = Math.max(1, Math.floor(height * dpr));

  const context = canvas.getContext("2d");
  if (!context) {
    return noop;
  }
  context.scale(dpr, dpr);
  document.body.appendChild(canvas);

  const count = options.particleCount ?? 56;
  const durationMs = options.durationMs ?? 1500;
  const originX = width * 0.5;
  const originY = height * 0.36;

  const particles: ConfettiParticle[] = Array.from({ length: count }, (_, idx) => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.15;
    const speed = 4.5 + Math.random() * 8.5;
    return {
      x: originX + (Math.random() - 0.5) * 40,
      y: originY + (Math.random() - 0.5) * 20,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.5,
      width: 6 + Math.random() * 5,
      height: 4 + Math.random() * 4,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.24,
      color: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
      opacity: 1,
    };
  });

  let rafId = 0;
  let cleaned = false;
  const startTime = performance.now();

  const cleanup = () => {
    if (cleaned) {
      return;
    }
    cleaned = true;
    if (rafId !== 0) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (canvas.parentNode) {
      canvas.parentNode.removeChild(canvas);
    }
  };

  const renderFrame = (now: number) => {
    if (cleaned) {
      return;
    }
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / durationMs);

    context.clearRect(0, 0, width, height);

    for (const particle of particles) {
      particle.vy += 0.28;
      particle.vx *= 0.99;
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.rotation += particle.rotationSpeed;
      particle.opacity = Math.max(0, 1 - Math.pow(progress, 1.8));

      context.save();
      context.globalAlpha = particle.opacity;
      context.translate(particle.x, particle.y);
      context.rotate(particle.rotation);
      context.fillStyle = particle.color;
      context.fillRect(
        -particle.width / 2,
        -particle.height / 2,
        particle.width,
        particle.height
      );
      context.restore();
    }

    if (progress < 1) {
      rafId = window.requestAnimationFrame(renderFrame);
    } else {
      cleanup();
    }
  };

  rafId = window.requestAnimationFrame(renderFrame);
  return cleanup;
}
