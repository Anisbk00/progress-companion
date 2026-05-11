"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileText, Sparkles, CheckCircle2 } from "lucide-react";

interface ExportAnimationProps {
  isVisible: boolean;
  onComplete?: () => void;
}

const PHASES = [
  { label: "Analyzing your data", duration: 1000 },
  { label: "Generating AI insights", duration: 1500 },
  { label: "Building your report", duration: 1200 },
  { label: "Report ready!", duration: 600 },
];

function SparkleParticle({ delay, index }: { delay: number; index: number }) {
  const angle = (index * 137.5 * Math.PI) / 180; // golden angle for nice distribution
  const distance = 40 + (index % 3) * 15;
  const dx = Math.cos(angle) * distance;
  const dy = Math.sin(angle) * distance;
  const size = 3 + (index % 2) * 2;

  return (
    <motion.div
      className="absolute rounded-full bg-emerald-400"
      style={{ width: size, height: size }}
      initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
      animate={{
        opacity: [0, 1, 0],
        scale: [0, 1.2, 0],
        x: [0, dx],
        y: [0, dy],
      }}
      transition={{
        duration: 0.8,
        delay: delay,
        ease: "easeOut",
      }}
    />
  );
}

export function ExportAnimation({ isVisible, onComplete }: ExportAnimationProps) {
  const [state, setState] = useState({ phase: 0, progress: 0 });
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (!isVisible) return;

    const phaseStartTimes: number[] = [];
    let cumulative = 0;
    for (const phase of PHASES) {
      phaseStartTimes.push(cumulative);
      cumulative += phase.duration;
    }
    const totalDuration = cumulative;

    const startTime = Date.now();
    let rafId: number;
    let cancelled = false;

    function tick() {
      if (cancelled) return;
      const elapsed = Date.now() - startTime;
      const pct = Math.min(elapsed / totalDuration, 1);

      // Determine phase
      let phase = 0;
      for (let i = phaseStartTimes.length - 1; i >= 0; i--) {
        if (elapsed >= phaseStartTimes[i]) {
          phase = i;
          break;
        }
      }

      setState({ phase, progress: pct * 100 });

      if (pct < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          onCompleteRef.current?.();
        }, 400);
      }
    }

    // Start the animation via RAF (setState is inside the callback, not directly in effect body)
    rafId = requestAnimationFrame(() => {
      setState({ phase: 0, progress: 0 });
      tick();
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [isVisible]);

  const { phase: currentPhase, progress } = state;

  const isComplete = currentPhase === PHASES.length - 1 && progress >= 98;
  const showSparkles = currentPhase === 1 || currentPhase === 2;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

          {/* Card */}
          <motion.div
            className="relative z-10 bg-card border border-border rounded-2xl p-8 sm:p-10 shadow-2xl max-w-xs w-full mx-4 overflow-hidden"
            initial={{ scale: 0.85, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 10 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Subtle glow behind icon */}
            <motion.div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full bg-emerald-500/10 blur-3xl"
              animate={{
                scale: isComplete ? [1, 1.5, 1] : [1, 1.2, 1],
                opacity: isComplete ? [0.3, 0.6, 0.3] : [0.1, 0.3, 0.1],
              }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            />

            {/* Icon container */}
            <div className="relative flex items-center justify-center mb-6">
              {/* Sparkle particles */}
              {showSparkles && (
                <div className="absolute inset-0 flex items-center justify-center">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <SparkleParticle
                      key={i}
                      index={i}
                      delay={i * 0.15}
                    />
                  ))}
                </div>
              )}

              {/* Main icon */}
              <AnimatePresence mode="wait">
                {isComplete ? (
                  <motion.div
                    key="complete"
                    initial={{ scale: 0, rotate: -90 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  >
                    <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 flex items-center justify-center">
                      <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="loading"
                    initial={{ scale: 0.9 }}
                    animate={{
                      scale: [0.95, 1.05, 0.95],
                      rotate: currentPhase === 1 ? [0, 2, -2, 0] : 0,
                    }}
                    transition={{
                      duration: currentPhase === 1 ? 0.6 : 2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center">
                      <FileText className="w-8 h-8 text-emerald-500" />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Status text */}
            <div className="text-center mb-5">
              <AnimatePresence mode="wait">
                <motion.p
                  key={currentPhase}
                  className={`text-base font-semibold ${isComplete ? "text-emerald-400" : "text-white"}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                >
                  {PHASES[currentPhase]?.label}
                </motion.p>
              </AnimatePresence>

              {/* Animated dots during loading */}
              {!isComplete && (
                <motion.span
                  className="inline-block text-muted-foreground ml-1"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
                >
                  ...
                </motion.span>
              )}
            </div>

            {/* Progress bar */}
            <div className="relative w-full h-1 bg-muted rounded-full overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${isComplete ? "bg-emerald-400" : "bg-emerald-500"}`}
                initial={{ width: "0%" }}
                animate={{ width: `${Math.min(progress, 100)}%` }}
                transition={{ duration: 0.15, ease: "linear" }}
              />
              {/* Shimmer effect on progress bar */}
              {!isComplete && (
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                  animate={{ x: ["-100%", "200%"] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                />
              )}
            </div>

            {/* Percentage */}
            <p className="text-xs text-muted-foreground text-center mt-2.5 tabular-nums">
              {Math.round(progress)}%
            </p>

            {/* Subtle branding */}
            <div className="flex items-center justify-center gap-1.5 mt-4">
              <Sparkles className="w-3 h-3 text-emerald-500/50" />
              <span className="text-[10px] text-muted-foreground/50 tracking-wider uppercase">
                Progress Companion AI
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
