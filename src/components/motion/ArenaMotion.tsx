"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import {
  motion,
  MotionConfig,
  useInView,
  useMotionValue,
  useSpring,
} from "framer-motion";

export function ArenaMotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export function Reveal({
  children,
  delay = 0,
  className = "",
  y = 22,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function MagneticWrapper({
  children,
  className = "",
  strength = 0.22,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 280, damping: 20 });
  const springY = useSpring(y, { stiffness: 280, damping: 20 });

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    x.set(dx);
    y.set(dy);
  }

  function handleMouseLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: springX, y: springY }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedNumber({
  target,
  prefix = "",
  suffix = "",
}: {
  target: number;
  prefix?: string;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const duration = 900;
    const start = performance.now();
    let frameId = 0;

    function tick(now: number) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    }

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [inView, target]);

  return (
    <span ref={ref} className="tabular-num">
      {prefix}
      {display.toLocaleString()}
      {suffix}
    </span>
  );
}

export function Hero3DArenaCore({
  activeEventTitle,
  prizePool,
  builderCount,
  hasLiveEvent,
}: {
  activeEventTitle?: string;
  prizePool?: string;
  builderCount?: number;
  hasLiveEvent: boolean;
}) {
  return (
    <div className="relative w-full h-[340px] sm:h-[390px] lg:h-[430px] flex items-center justify-center select-none overflow-hidden border border-[#232734] bg-[#0D0F14]">
      {/* Subtle tactical background grid & controlled spotlight */}
      <div className="absolute inset-0 arena-grid-bg opacity-80" />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(255,85,0,0.18) 0%, rgba(56,189,248,0.08) 38%, rgba(7,7,10,0.92) 76%)",
        }}
      />

      {/* Rotating Outer Telemetry Ring */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 42, repeat: Infinity, ease: "linear" }}
        className="relative w-56 h-56 sm:w-68 sm:h-68 border border-dashed border-[#363C50] rounded-full flex items-center justify-center"
      >
        <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-[#C8FF00]" />
        <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-[#FF5500]" />
      </motion.div>

      {/* Counter-rotating Inner Geometric Ring */}
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
        className="absolute w-40 h-40 sm:w-48 sm:h-48 border border-[#38BDF8]/40 rounded-full flex items-center justify-center"
      >
        <div className="w-28 h-28 sm:w-32 sm:h-32 border border-[#FF5500]/70 rotate-45 flex items-center justify-center bg-[#07070A]/60">
          <div className="w-14 h-14 border border-[#C8FF00] -rotate-45 flex items-center justify-center">
            <div className="w-3 h-3 bg-[#FF5500]" />
          </div>
        </div>
      </motion.div>

      {/* Top Left HUD Telemetry */}
      <motion.div
        initial={{ opacity: 0, x: -12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="absolute top-4 left-4 border border-[#232734] bg-[#07070A]/90 px-3.5 py-2.5"
      >
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#C8FF00]">
          <span className="w-1.5 h-1.5 bg-[#C8FF00] animate-pulse" />
          {hasLiveEvent ? "FEATURED ARENA // LIVE" : "ARENA ENGINE // ONLINE"}
        </div>
        <div className="mt-1 font-mono text-[12px] text-[#F8FAFC] truncate max-w-[220px]">
          {hasLiveEvent ? activeEventTitle : "Ready for event launch"}
        </div>
      </motion.div>

      {/* Bottom Right Floating HUD Readout */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.35 }}
        className="absolute bottom-4 right-4 border border-[#FF5500]/50 bg-[#07070A]/95 px-4 py-3"
      >
        {hasLiveEvent ? (
          <>
            <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7C8598]">
              ACTIVE POOL / BUILDERS
            </div>
            <div className="mt-1 flex items-baseline gap-3">
              <span className="font-display text-[28px] font-extrabold text-[#C8FF00] leading-none tabular-num">
                {prizePool}
              </span>
              <span className="font-mono text-[11px] text-[#38BDF8] tabular-num">
                {builderCount ?? 0} COMPETITORS
              </span>
            </div>
          </>
        ) : (
          <>
            <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7C8598]">
              ARENA STATUS
            </div>
            <div className="mt-1 font-display text-[22px] font-extrabold text-[#C8FF00] leading-none">
              PARTICIPANT DISCOVERY
            </div>
          </>
        )}
      </motion.div>

      <div className="hidden sm:block absolute bottom-4 left-4 font-mono text-[10px] tracking-[0.14em] text-[#7C8598]">
        BUILDADDA // CORE
      </div>
    </div>
  );
}
