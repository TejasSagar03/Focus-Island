import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Pause,
  RotateCcw,
  Plus,
  X,
  Check,
  Bell,
  Volume2,
  VolumeX,
  ArrowRight,
  Clock,
  Disc,
  Grid,
  CheckCircle2,
  Maximize2,
  Minimize2,
  Pencil,
  Copy,
  Wind,
  Sparkles,
  Layers,
  Code2,
  Flame,
  PictureInPicture2,
} from "lucide-react";

type TimerMode = "focus" | "shortBreak" | "longBreak";
type ThemePolarity = "paper" | "oled";
type ClockFace = "dial" | "nothing" | "swiss";
type BackdropStyle = "silk" | "aurora" | "topo";
type SoundType = "rain" | "brown" | "cafe" | "gamma";
type SessionCategory = "DEEP WORK" | "SWIFT" | "CODING" | "STUDY";

interface Task {
  id: string;
  title: string;
  completed: boolean;
  estimatePomos: number;
  completedPomos?: number;
  tag?: SessionCategory;
}

interface SessionLogItem {
  id: string;
  title: string;
  minutes: number;
  tag: SessionCategory;
  finishedAt: string;
}

interface IslandToast {
  id: string;
  label: string;
  detail: string;
}

interface CompletionModalData {
  finishedMode: TimerMode;
  title: string;
  minutes: number;
  cycles: number;
}

const IOS_EASE = {
  duration: 0.24,
  ease: [0.22, 1, 0.36, 1],
} as const;

const HARDWARE_SNAP = {
  type: "spring",
  stiffness: 560,
  damping: 38,
} as const;

const SESSION_CATEGORIES: SessionCategory[] = ["DEEP WORK", "SWIFT", "CODING", "STUDY"];
const QUICK_PRESETS = [15, 25, 45, 60] as const;

const SWIFT_TEMPLATES: { title: string; mins: number }[] = [
  { title: "SwiftUI Dynamic Island & Live Activity", mins: 45 },
  { title: "Swift Concurrency (async/await & Actors)", mins: 25 },
  { title: "SwiftData & Protocol-Oriented Architecture", mins: 30 },
];

const SOUNDS: { id: SoundType; label: string }[] = [
  { id: "rain", label: "Rain" },
  { id: "brown", label: "Brown" },
  { id: "cafe", label: "Cafe" },
  { id: "gamma", label: "40Hz" },
];

const LiveAmbientCanvas = memo(function LiveAmbientCanvas({
  isDark,
  backdrop,
  isRunning,
  hasAudio,
}: {
  isDark: boolean;
  backdrop: BackdropStyle;
  isRunning: boolean;
  hasAudio: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ isDark, backdrop, isRunning, hasAudio });

  useEffect(() => {
    stateRef.current = { isDark, backdrop, isRunning, hasAudio };
  }, [isDark, backdrop, isRunning, hasAudio]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let phase = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const render = () => {
      const {
        isDark: dark,
        backdrop: mode,
        isRunning: running,
        hasAudio: audio,
      } = stateRef.current;
      const w = window.innerWidth;
      const h = window.innerHeight;

      const speed = running ? 0.022 : audio ? 0.016 : 0.01;
      phase += speed;

      ctx.clearRect(0, 0, w, h);

      if (mode === "silk") {
        const ribbons = 12;
        for (let r = 0; r < ribbons; r++) {
          const isPrimaryRed = r === 4;
          const isSecondaryRed = r === 7;
          ctx.beginPath();
          ctx.lineWidth = isPrimaryRed ? 1.55 : isSecondaryRed ? 1.05 : 0.85;
          ctx.strokeStyle = isPrimaryRed
            ? dark
              ? "rgba(224, 60, 31, 0.72)"
              : "rgba(224, 60, 31, 0.55)"
            : isSecondaryRed
            ? dark
              ? "rgba(224, 60, 31, 0.34)"
              : "rgba(224, 60, 31, 0.24)"
            : dark
            ? `rgba(255, 255, 255, ${0.06 + r * 0.008})`
            : `rgba(23, 22, 20, ${0.055 + r * 0.007})`;

          const baseY = h * 0.78 + (r - ribbons / 2) * 11;
          for (let x = 0; x <= w; x += 6) {
            const norm = x / w;
            const envelope = 0.35 + Math.sin(norm * Math.PI) * 0.85;
            const y =
              baseY +
              Math.sin(x * 0.0036 + phase + r * 0.32) * (28 + r * 2.4) * envelope +
              Math.cos(x * 0.0022 - phase * 0.8 + r * 0.18) * 15;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      } else if (mode === "aurora") {
        const orbs = [
          {
            x: w * (0.24 + Math.sin(phase * 0.7) * 0.16),
            y: h * (0.28 + Math.cos(phase * 0.55) * 0.14),
            r: Math.max(w, h) * 0.52,
            c1: dark ? "rgba(224, 60, 31, 0.34)" : "rgba(224, 60, 31, 0.22)",
            c2: dark ? "rgba(224, 60, 31, 0.08)" : "rgba(224, 60, 31, 0.05)",
          },
          {
            x: w * (0.76 + Math.cos(phase * 0.6) * 0.16),
            y: h * (0.68 + Math.sin(phase * 0.65) * 0.15),
            r: Math.max(w, h) * 0.56,
            c1: dark ? "rgba(249, 115, 22, 0.24)" : "rgba(234, 88, 12, 0.17)",
            c2: dark ? "rgba(245, 158, 11, 0.06)" : "rgba(217, 119, 6, 0.04)",
          },
          {
            x: w * (0.52 + Math.sin(phase * 0.45) * 0.2),
            y: h * (0.48 + Math.cos(phase * 0.5) * 0.16),
            r: Math.max(w, h) * 0.48,
            c1: dark ? "rgba(168, 85, 247, 0.18)" : "rgba(214, 198, 178, 0.38)",
            c2: "rgba(0,0,0,0)",
          },
        ];

        orbs.forEach((b) => {
          const g = ctx.createRadialGradient(b.x, b.y, 10, b.x, b.y, b.r);
          g.addColorStop(0, b.c1);
          g.addColorStop(0.55, b.c2);
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        });

        for (let band = 0; band < 3; band++) {
          ctx.beginPath();
          const grad = ctx.createLinearGradient(0, 0, w, 0);
          grad.addColorStop(0, "rgba(224, 60, 31, 0)");
          grad.addColorStop(
            0.35,
            dark ? "rgba(224, 60, 31, 0.28)" : "rgba(224, 60, 31, 0.18)"
          );
          grad.addColorStop(
            0.65,
            dark ? "rgba(251, 146, 60, 0.22)" : "rgba(234, 88, 12, 0.14)"
          );
          grad.addColorStop(1, "rgba(224, 60, 31, 0)");

          ctx.strokeStyle = grad;
          ctx.lineWidth = 42 - band * 10;
          ctx.lineCap = "round";

          for (let x = 0; x <= w; x += 12) {
            const y =
              h * (0.36 + band * 0.14) +
              Math.sin(x * 0.003 + phase * 1.1 + band) * 55 +
              Math.cos(x * 0.005 - phase * 0.7) * 28;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      } else {
        const cx = w * 0.5;
        const cy = h * 0.52;
        const rings = 13;
        for (let i = 1; i <= rings; i++) {
          const baseRadius = i * 62;
          ctx.beginPath();
          ctx.lineWidth = i === 4 || i === 8 ? 1.4 : 0.85;
          ctx.strokeStyle =
            i === 4
              ? dark
                ? "rgba(224, 60, 31, 0.52)"
                : "rgba(224, 60, 31, 0.38)"
              : i === 8
              ? dark
                ? "rgba(224, 60, 31, 0.26)"
                : "rgba(224, 60, 31, 0.2)"
              : dark
              ? "rgba(255, 255, 255, 0.08)"
              : "rgba(23, 22, 20, 0.085)";

          const steps = 140;
          for (let s = 0; s <= steps; s++) {
            const theta = (s / steps) * Math.PI * 2;
            const warp =
              Math.sin(theta * 3 + phase * 1.2 + i * 0.45) * 24 +
              Math.cos(theta * 2 - phase * 0.9) * 16;
            const r = baseRadius + warp;
            const x = cx + Math.cos(theta) * r * 1.28;
            const y = cy + Math.sin(theta) * r * 0.86;
            if (s === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.stroke();
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
    />
  );
});

const DOT_GLYPHS: Record<string, string[]> = {
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["01110", "10000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00001", "01110"],
  ":": ["00000", "00100", "00100", "00000", "00100", "00100", "00000"],
};

const DotMatrixDigit = memo(function DotMatrixDigit({
  char,
  accent = false,
  blinking = false,
}: {
  char: string;
  accent?: boolean;
  blinking?: boolean;
}) {
  const rows = DOT_GLYPHS[char] || DOT_GLYPHS["0"];
  return (
    <div className="inline-grid grid-rows-7 gap-[3px] sm:gap-[4px] select-none">
      {rows.map((row, rIdx) => (
        <div key={rIdx} className="grid grid-cols-5 gap-[3px] sm:gap-[4px]">
          {row.split("").map((bit, cIdx) => {
            const on = bit === "1";
            return (
              <span
                key={cIdx}
                className={`w-[6px] h-[6px] sm:w-[8px] sm:h-[8px] rounded-full transition-all duration-150 ${
                  on
                    ? accent
                      ? `bg-[#E03C1F] shadow-[0_0_8px_rgba(224,60,31,0.85)] ${
                          blinking ? "animate-pulse" : ""
                        }`
                      : "bg-current"
                    : "bg-current opacity-[0.1]"
                }`}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
});

const RollingDigit = memo(function RollingDigit({ value }: { value: string }) {
  return (
    <span className="relative inline-block overflow-hidden align-bottom">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: "60%", opacity: 0, filter: "blur(3px)" }}
          animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
          exit={{ y: "-60%", opacity: 0, filter: "blur(3px)" }}
          transition={HARDWARE_SNAP}
          className="inline-block"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
});

const BraunAnalogChronograph = memo(function BraunAnalogChronograph({
  secondsLeft,
  totalSeconds,
  isRunning,
  isDark,
  minutesStr,
  secondsStr,
  breathingActive,
  breathPhase,
  onOpenDurationEditor,
  onRotaryMinutesChange,
  onRotaryCommit,
}: {
  secondsLeft: number;
  totalSeconds: number;
  isRunning: boolean;
  isDark: boolean;
  minutesStr: string;
  secondsStr: string;
  breathingActive: boolean;
  breathPhase: "INHALE" | "HOLD" | "EXHALE";
  onOpenDurationEditor: () => void;
  onRotaryMinutesChange: (mins: number) => void;
  onRotaryCommit: (mins: number) => void;
}) {
  const size = 272;
  const center = size / 2;
  const outerRingRadius = 126;
  const radius = 110;
  const circumference = 2 * Math.PI * radius;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const lastMinsRef = useRef<number | null>(null);

  const elapsed = Math.max(0, totalSeconds - secondsLeft);
  const progress = Math.max(0, Math.min(1, elapsed / Math.max(1, totalSeconds)));
  const activeMins = Math.round(totalSeconds / 60);

  const minuteAngle = dragging
    ? ((activeMins % 60) / 60) * 360
    : isRunning
    ? ((elapsed / 60) / 60) * 360
    : (((secondsLeft / 60) % 60) / 60) * 360;
  const secondAngle = dragging ? 0 : ((elapsed % 60) / 60) * 360;

  const computeMinutes = useCallback((clientX: number, clientY: number) => {
    const el = containerRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const dx = clientX - (rect.left + rect.width / 2);
    const dy = clientY - (rect.top + rect.height / 2);
    if (Math.hypot(dx, dy) < rect.width * 0.16) return null;

    let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    if (deg < 0) deg += 360;
    const mins = Math.round((deg / 360) * 60);
    return mins === 0 ? 60 : Math.max(1, Math.min(60, mins));
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isRunning || breathingActive) return;
    if ((e.target as HTMLElement).closest("button")) return;
    const mins = computeMinutes(e.clientX, e.clientY);
    if (mins === null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    lastMinsRef.current = mins;
    onRotaryMinutesChange(mins);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const mins = computeMinutes(e.clientX, e.clientY);
    if (mins !== null && mins !== lastMinsRef.current) {
      lastMinsRef.current = mins;
      onRotaryMinutesChange(mins);
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragging(false);
    if (lastMinsRef.current !== null) {
      onRotaryCommit(lastMinsRef.current);
      lastMinsRef.current = null;
    }
  };

  const breathScale = !breathingActive
    ? 1
    : breathPhase === "INHALE"
    ? 1.07
    : breathPhase === "HOLD"
    ? 1.07
    : 0.95;

  return (
    <div
      ref={containerRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      title={isRunning ? undefined : "Drag around dial to set minutes"}
      className={`relative flex items-center justify-center select-none w-[244px] h-[244px] sm:w-[272px] sm:h-[272px] touch-none ${
        !isRunning && !breathingActive ? "cursor-grab active:cursor-grabbing" : ""
      }`}
    >
      <motion.div
        animate={
          breathingActive
            ? { scale: breathScale, opacity: 0.85 }
            : isRunning
            ? { scale: [1, 1.025, 1], opacity: [0.45, 0.85, 0.45] }
            : { scale: 1, opacity: 0.38 }
        }
        transition={
          breathingActive
            ? { duration: 4, ease: "easeInOut" }
            : isRunning
            ? { duration: 2.6, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0.25 }
        }
        className="absolute inset-0 rounded-full border border-[#E03C1F]/45 pointer-events-none"
      />

      <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full pointer-events-none">
        <circle
          cx={center}
          cy={center}
          r={outerRingRadius}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.07}
          strokeWidth={1}
        />

        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.11}
          strokeWidth={3}
        />

        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="#E03C1F"
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={
            dragging
              ? circumference * (1 - activeMins / 60)
              : circumference * (1 - progress)
          }
          transform={`rotate(-90 ${center} ${center})`}
        />

        {Array.from({ length: 60 }).map((_, i) => {
          const a = (i * 6 * Math.PI) / 180;
          const isQuarter = i % 15 === 0;
          const isMajor = i % 5 === 0;
          const r1 = isQuarter ? radius - 16 : isMajor ? radius - 11 : radius - 6;
          const r2 = radius - 3;
          return (
            <line
              key={i}
              x1={center + r1 * Math.sin(a)}
              y1={center - r1 * Math.cos(a)}
              x2={center + r2 * Math.sin(a)}
              y2={center - r2 * Math.cos(a)}
              stroke={isQuarter ? "#E03C1F" : "currentColor"}
              strokeOpacity={isQuarter ? 1 : isMajor ? 0.55 : 0.22}
              strokeWidth={isQuarter ? 2 : isMajor ? 1.4 : 0.9}
              strokeLinecap="round"
            />
          );
        })}

        {[
          { label: "60", x: center, y: center - radius + 27 },
          { label: "15", x: center + radius - 26, y: center + 3.5 },
          { label: "45", x: center - radius + 26, y: center + 3.5 },
        ].map((m) => (
          <text
            key={m.label}
            x={m.x}
            y={m.y}
            textAnchor="middle"
            className="font-swiss-mono text-[9px] fill-current opacity-55"
          >
            {m.label}
          </text>
        ))}

        <g transform={`rotate(${minuteAngle} ${center} ${center})`}>
          <line
            x1={center}
            y1={center + 16}
            x2={center}
            y2={center - 72}
            stroke="currentColor"
            strokeWidth={3.25}
            strokeLinecap="round"
          />
        </g>

        <g transform={`rotate(${secondAngle} ${center} ${center})`}>
          <line
            x1={center}
            y1={center + 20}
            x2={center}
            y2={center - 90}
            stroke="#E03C1F"
            strokeWidth={1.65}
            strokeLinecap="round"
          />
        </g>

        <circle cx={center} cy={center} r={4.5} fill="#E03C1F" />
        <circle cx={center} cy={center} r={1.8} fill={isDark ? "#0D0D0F" : "#FAF8F3"} />
      </svg>

      <button
        type="button"
        onClick={onOpenDurationEditor}
        title="Click to edit time"
        className={`absolute bottom-7 px-3.5 py-1 rounded-full border font-swiss-mono text-[11px] font-semibold tracking-wider flex items-center gap-1.5 transition hover:border-[#E03C1F] ${
          isDark
            ? "bg-[#121215]/95 border-white/15 text-white shadow-md"
            : "bg-[#FAF8F3]/95 border-black/10 text-[#171614] shadow-sm"
        }`}
      >
        {breathingActive ? (
          <span className="text-[#E03C1F] text-[10px]">{breathPhase} · 4S</span>
        ) : (
          <>
            <span>
              {minutesStr}:{secondsStr}
            </span>
            <Pencil className="w-2.5 h-2.5 opacity-45" />
          </>
        )}
      </button>
    </div>
  );
});

const StandByDeskOverlay = memo(function StandByDeskOverlay({
  minutes,
  seconds,
  isRunning,
  progressPercent,
  title,
  sessionTag,
  todayMinutes,
  dailyGoalMin,
  onToggleRunning,
  onReset,
  onExit,
}: {
  minutes: string;
  seconds: string;
  isRunning: boolean;
  progressPercent: number;
  title: string;
  sessionTag: SessionCategory;
  todayMinutes: number;
  dailyGoalMin: number;
  onToggleRunning: () => void;
  onReset: () => void;
  onExit: () => void;
}) {
  const [shift, setShift] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const id = setInterval(() => {
      setShift({
        x: Math.round((Math.random() - 0.5) * 12),
        y: Math.round((Math.random() - 0.5) * 12),
      });
    }, 30000);
    return () => clearInterval(id);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[95] bg-[#08080A] text-white flex flex-col justify-between p-6 sm:p-10 select-none"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5 font-swiss-mono text-xs tracking-[0.2em] uppercase">
          <span className="w-2 h-2 rounded-full bg-[#E03C1F] animate-pulse" />
          <span className="text-white/60">STANDBY · {sessionTag}</span>
        </div>

        <div className="flex items-center gap-4">
          <span className="hidden sm:inline font-swiss-mono text-xs text-white/50">
            {todayMinutes}/{dailyGoalMin}m logged
          </span>
          <button
            onClick={onExit}
            className="rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 font-swiss-mono text-[11px] uppercase tracking-widest flex items-center gap-1.5 hover:border-[#E03C1F] transition"
          >
            <Minimize2 className="w-3.5 h-3.5 text-[#E03C1F]" />
            Exit
          </button>
        </div>
      </div>

      <motion.div
        animate={{ x: shift.x, y: shift.y }}
        transition={{ duration: 1.5, ease: "easeInOut" }}
        className="flex flex-col items-center justify-center gap-6 my-auto"
      >
        <p className="font-editorial italic text-3xl sm:text-5xl text-white/90 max-w-2xl truncate px-4">
          {title}
        </p>

        <div className="font-swiss-mono font-bold text-7xl sm:text-9xl tracking-tight tabular-nums flex items-center">
          <span>{minutes}</span>
          <span className="text-[#E03C1F] mx-2">:</span>
          <span>{seconds}</span>
        </div>

        <div className="w-64 sm:w-80 h-1.5 rounded-full bg-white/15 overflow-hidden">
          <div
            className="h-full bg-[#E03C1F] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </motion.div>

      <div className="flex items-center justify-center gap-3">
        <button
          onClick={onToggleRunning}
          className="rounded-full bg-[#E03C1F] text-white px-8 py-3.5 font-swiss-sans text-sm font-medium flex items-center gap-2.5 shadow-[0_12px_32px_rgba(224,60,31,0.4)] hover:opacity-95 transition"
        >
          {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          {isRunning ? "Pause" : "Resume"}
        </button>

        <button
          onClick={onReset}
          className="rounded-full border border-white/15 bg-white/[0.06] p-3.5 hover:border-white/40 transition"
          title="Reset"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
});

const BootSplashOverlay = memo(function BootSplashOverlay({
  isDark,
  onComplete,
}: {
  isDark: boolean;
  onComplete: () => void;
}) {
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setExpanded(true), 220);
    const t2 = setTimeout(onComplete, 1150);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, filter: "blur(8px)" }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center select-none ${
        isDark ? "bg-[#08080A] text-white" : "bg-[#F3EFE6] text-[#171614]"
      }`}
    >
      {/* Expanding Dynamic Island Hardware Pill */}
      <motion.div
        animate={{
          width: expanded ? 280 : 110,
          height: expanded ? 52 : 38,
        }}
        transition={HARDWARE_SNAP}
        className="flex items-center justify-between overflow-hidden rounded-full border border-white/15 bg-[#121214] px-5 text-white shadow-[0_18px_48px_rgba(224,60,31,0.22)]"
      >
        <div className="flex items-center gap-2.5 shrink-0">
          <span className="h-2.5 w-2.5 rounded-full bg-[#E03C1F] animate-pulse" />
          <motion.span
            animate={{ opacity: expanded ? 1 : 0 }}
            transition={{ duration: 0.2 }}
            className="font-swiss-mono text-xs font-semibold tracking-[0.2em] uppercase"
          >
            FOCUS ISLAND
          </motion.span>
        </div>

        <motion.span
          animate={{ opacity: expanded ? 1 : 0 }}
          transition={{ duration: 0.2 }}
          className="font-island-mono text-[10px] tracking-widest text-[#E03C1F] font-semibold shrink-0"
        >
          OS 1.0
        </motion.span>
      </motion.div>

      {/* 5-Dot Matrix Sequence */}
      <div className="mt-6 flex items-center gap-2">
        {[0, 1, 2, 3, 4].map((dot) => (
          <motion.span
            key={dot}
            initial={{ opacity: 0.15, scale: 0.8 }}
            animate={{ opacity: [0.2, 1, 0.2], scale: [0.85, 1.15, 0.85] }}
            transition={{
              duration: 0.7,
              delay: dot * 0.1,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className={`w-1.5 h-1.5 rounded-full ${
              dot === 2 ? "bg-[#E03C1F]" : "bg-current"
            }`}
          />
        ))}
      </div>
    </motion.div>
  );
});

export default function App() {
  
  const [theme, setTheme] = useState<ThemePolarity>(
    () => (localStorage.getItem("fi_v5_theme") as ThemePolarity) || "paper"
  );
  const [clockFace, setClockFace] = useState<ClockFace>(
    () => (localStorage.getItem("fi_v5_face") as ClockFace) || "dial"
  );
  const [backdrop, setBackdrop] = useState<BackdropStyle>(
    () => (localStorage.getItem("fi_v5_backdrop") as BackdropStyle) || "silk"
  );
  const [standbyMode, setStandbyMode] = useState(false);
  const [isBooting, setIsBooting] = useState(true);

  const [durationsMin, setDurationsMin] = useState<Record<TimerMode, number>>(() => {
    const saved = localStorage.getItem("fi_v5_durations");
    return saved
      ? JSON.parse(saved)
      : {
          focus: 25,
          shortBreak: 5,
          longBreak: 15,
        };
  });

  const [mode, setMode] = useState<TimerMode>("focus");
  const [sessionTag, setSessionTag] = useState<SessionCategory>("DEEP WORK");
  const [secondsLeft, setSecondsLeft] = useState(() => durationsMin.focus * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [autoFlow, setAutoFlow] = useState<boolean>(
    () => localStorage.getItem("fi_v5_autoflow") === "true"
  );
  const [justFinishedFocus, setJustFinishedFocus] = useState(false);

  const [wakeLockActive, setWakeLockActive] = useState(false);
  const wakeLockSentinelRef = useRef<WakeLockSentinel | null>(null);

  const [isEditingDuration, setIsEditingDuration] = useState(false);
  const [customMinutesInput, setCustomMinutesInput] = useState("25");
  const [isEditingFocusTitle, setIsEditingFocusTitle] = useState(false);
  const [focusTitleDraft, setFocusTitleDraft] = useState("");
  const [customSessionTitle, setCustomSessionTitle] = useState<string>(
    () => localStorage.getItem("fi_v5_custom_title") || ""
  );

  const [completionModal, setCompletionModal] = useState<CompletionModalData | null>(null);
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathPhase, setBreathPhase] = useState<"INHALE" | "HOLD" | "EXHALE">("INHALE");

  const [islandExpanded, setIslandExpanded] = useState(false);
  const [islandToast, setIslandToast] = useState<IslandToast | null>(null);
  const [swiftDrawerOpen, setSwiftDrawerOpen] = useState(false);

  const [pipActive, setPipActive] = useState(false);
  const pipWindowRef = useRef<Window | null>(null);
  const pipVideoRef = useRef<HTMLVideoElement | null>(null);
  const pipCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const endTimestampRef = useRef<number | null>(null);

  const todayKey = new Date().toISOString().slice(0, 10);
  const dailyGoalMin = 120;

  const [todayMinutes, setTodayMinutes] = useState<number>(() => {
    if (localStorage.getItem("fi_v5_date") !== todayKey) {
      localStorage.setItem("fi_v5_date", todayKey);
      return 0;
    }
    return Number(localStorage.getItem("fi_v5_minutes") || 0);
  });

  const [completedCycles, setCompletedCycles] = useState<number>(() => {
    if (localStorage.getItem("fi_v5_date") !== todayKey) return 0;
    return Number(localStorage.getItem("fi_v5_cycles") || 0);
  });

  const [sessionLog, setSessionLog] = useState<SessionLogItem[]>(() => {
    if (localStorage.getItem("fi_v5_date") !== todayKey) return [];
    const saved = localStorage.getItem("fi_v5_log");
    return saved ? JSON.parse(saved) : [];
  });

  const [scratchpad, setScratchpad] = useState<string>(
    () => localStorage.getItem("fi_v5_scratch") || ""
  );

  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem("fi_v5_tasks");
    return saved
      ? JSON.parse(saved)
      : [
          {
            id: "1",
            title: "Build Focus Island UI",
            completed: false,
            estimatePomos: 2,
            completedPomos: 1,
            tag: "DEEP WORK",
          },
          {
            id: "2",
            title: "Review TypeScript & React Hooks",
            completed: false,
            estimatePomos: 2,
            completedPomos: 0,
            tag: "CODING",
          },
          {
            id: "3",
            title: "SwiftUI ActivityKit Widget Prototype",
            completed: false,
            estimatePomos: 3,
            completedPomos: 0,
            tag: "SWIFT",
          },
        ];
  });

  const [activeTaskId, setActiveTaskId] = useState<string | null>(
    () => localStorage.getItem("fi_v5_active_task") || "2"
  );
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");

  const [soundVolumes, setSoundVolumes] = useState<Record<SoundType, number>>({
    rain: 0,
    brown: 0,
    cafe: 0,
    gamma: 0,
  });
  const [isMuted, setIsMuted] = useState(false);
  const [syncAudioWithTimer, setSyncAudioWithTimer] = useState<boolean>(
    () => localStorage.getItem("fi_v5_audio_sync") === "true"
  );

  const audioCtxRef = useRef<AudioContext | null>(null);
  const soundGainsRef = useRef<Partial<Record<SoundType, GainNode>>>({});
  const audioInitializedRef = useRef(false);

  useEffect(() => {
    localStorage.setItem("fi_v5_theme", theme);
    localStorage.setItem("fi_v5_face", clockFace);
    localStorage.setItem("fi_v5_backdrop", backdrop);
    localStorage.setItem("fi_v5_autoflow", String(autoFlow));
    localStorage.setItem("fi_v5_audio_sync", String(syncAudioWithTimer));
    localStorage.setItem("fi_v5_durations", JSON.stringify(durationsMin));
    localStorage.setItem("fi_v5_custom_title", customSessionTitle);
    localStorage.setItem("fi_v5_date", todayKey);
    localStorage.setItem("fi_v5_minutes", String(todayMinutes));
    localStorage.setItem("fi_v5_cycles", String(completedCycles));
    localStorage.setItem("fi_v5_log", JSON.stringify(sessionLog));
    localStorage.setItem("fi_v5_scratch", scratchpad);
    localStorage.setItem("fi_v5_tasks", JSON.stringify(tasks));
    if (activeTaskId) localStorage.setItem("fi_v5_active_task", activeTaskId);
    else localStorage.removeItem("fi_v5_active_task");
  }, [
    theme,
    clockFace,
    backdrop,
    autoFlow,
    syncAudioWithTimer,
    durationsMin,
    customSessionTitle,
    todayKey,
    todayMinutes,
    completedCycles,
    sessionLog,
    scratchpad,
    tasks,
    activeTaskId,
  ]);

  useEffect(() => {
    let cancelled = false;
    const active = isRunning || standbyMode;

    const acquire = async () => {
      if (!("wakeLock" in navigator)) return;
      try {
        const sentinel = await navigator.wakeLock.request("screen");
        if (cancelled) {
          sentinel.release();
          return;
        }
        wakeLockSentinelRef.current = sentinel;
        setWakeLockActive(true);
        sentinel.addEventListener("release", () => setWakeLockActive(false));
      } catch {
        setWakeLockActive(false);
      }
    };

    const release = async () => {
      if (wakeLockSentinelRef.current) {
        try {
          await wakeLockSentinelRef.current.release();
        } catch {
          // ignore
        }
        wakeLockSentinelRef.current = null;
      }
      setWakeLockActive(false);
    };

    if (active) acquire();
    else release();

    const onVis = () => {
      if (document.visibilityState === "visible" && active) acquire();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVis);
      release();
    };
  }, [isRunning, standbyMode]);

  useEffect(() => {
    if (!breathingActive) return;
    let step = 0;
    const phases: ("INHALE" | "HOLD" | "EXHALE")[] = ["INHALE", "HOLD", "EXHALE"];
    setBreathPhase("INHALE");
    const id = setInterval(() => {
      step = (step + 1) % 3;
      setBreathPhase(phases[step]);
    }, 4000);
    return () => clearInterval(id);
  }, [breathingActive]);

  const playClick = useCallback((freq = 720) => {
    try {
      const ctx = audioCtxRef.current ?? new AudioContext();
      audioCtxRef.current = ctx;
      if (ctx.state === "suspended") ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + 0.025);

      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.025);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.028);
    } catch {
      // ignore
    }
  }, []);

  const showIslandNotice = useCallback((label: string, detail: string) => {
    const id = Date.now().toString();
    setIslandToast({ id, label, detail });
    setTimeout(() => {
      setIslandToast((curr) => (curr?.id === id ? null : curr));
    }, 2200);
  }, []);

  const activeTask = useMemo(
    () => tasks.find((t) => t.id === activeTaskId && !t.completed),
    [tasks, activeTaskId]
  );

  const currentObjectiveTitle =
    activeTask?.title || customSessionTitle || "Deep Work Session";

  const sortedTasks = useMemo(() => {
    const open = tasks.filter((t) => !t.completed);
    const done = tasks.filter((t) => t.completed);
    return [...open, ...done];
  }, [tasks]);

  const openTaskCount = useMemo(
    () => tasks.filter((t) => !t.completed).length,
    [tasks]
  );
  const completedTaskCount = tasks.length - openTaskCount;

  const totalModeSeconds = durationsMin[mode] * 60;
  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");
  const progressRatio = Math.max(
    0,
    Math.min(1, (totalModeSeconds - secondsLeft) / Math.max(1, totalModeSeconds))
  );
  const progressPercent = progressRatio * 100;

  const endsAtLabel = useMemo(() => {
    if (secondsLeft <= 0) return null;
    const end = new Date(Date.now() + secondsLeft * 1000);
    return end.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }, [secondsLeft, isRunning]);

  useEffect(() => {
    document.title = isRunning
      ? `${minutes}:${seconds} · ${currentObjectiveTitle}`
      : "Chronograph — Focus Island";

    const canvas = document.createElement("canvas");
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.beginPath();
      ctx.arc(16, 16, 15, 0, Math.PI * 2);
      ctx.fillStyle = "#171614";
      ctx.fill();

      ctx.beginPath();
      ctx.arc(16, 16, 11, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
      ctx.lineWidth = 3;
      ctx.stroke();

      if (progressRatio > 0 || isRunning) {
        ctx.beginPath();
        ctx.arc(
          16,
          16,
          11,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * Math.max(0.08, progressRatio)
        );
        ctx.strokeStyle = "#E03C1F";
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(16, 16, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = "#E03C1F";
      ctx.fill();

      let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement("link");
        link.rel = "icon";
        document.head.appendChild(link);
      }
      link.href = canvas.toDataURL("image/png");
    }
  }, [isRunning, minutes, seconds, currentObjectiveTitle, progressRatio]);

  const switchMode = useCallback(
    (nextMode: TimerMode, autoStart = false) => {
      playClick(640);
      setBreathingActive(false);
      setIsEditingDuration(false);
      endTimestampRef.current = autoStart
        ? Date.now() + durationsMin[nextMode] * 60 * 1000
        : null;
      setIsRunning(autoStart);
      setJustFinishedFocus(false);
      setMode(nextMode);
      setSecondsLeft(durationsMin[nextMode] * 60);
    },
    [durationsMin, playClick]
  );

  const notifyComplete = useCallback(
    (finishedMode: TimerMode) => {
      try {
        const ctx = new AudioContext();
        const now = ctx.currentTime;
        [523.25, 659.25, 783.99].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now + idx * 0.12);
          gain.gain.setValueAtTime(0.16, now + idx * 0.12);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.8);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.12);
          osc.stop(now + idx * 0.12 + 0.85);
        });
      } catch {
        // ignore
      }

      if ("Notification" in window && Notification.permission === "granted") {
        new Notification(
          finishedMode === "focus" ? "Focus session complete" : "Break finished",
          {
            body:
              finishedMode === "focus"
                ? `${currentObjectiveTitle} (+${durationsMin.focus}m logged)`
                : "Ready for your next focus block.",
          }
        );
      }

      const nextCycles = finishedMode === "focus" ? completedCycles + 1 : completedCycles;
      const minsLogged = durationsMin[finishedMode];

      if (finishedMode === "focus") {
        const finishedTime = new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
        setTodayMinutes((m) => m + minsLogged);
        setCompletedCycles(nextCycles);
        setSessionLog((prev) => [
          {
            id: Date.now().toString(),
            title: currentObjectiveTitle,
            minutes: minsLogged,
            tag: sessionTag,
            finishedAt: finishedTime,
          },
          ...prev.slice(0, 8),
        ]);

        if (activeTaskId) {
          setTasks((prev) =>
            prev.map((t) => {
              if (t.id !== activeTaskId) return t;
              const nextDone = (t.completedPomos || 0) + 1;
              return {
                ...t,
                completedPomos: nextDone,
                estimatePomos: Math.max(t.estimatePomos || 1, nextDone),
              };
            })
          );
        }

        setJustFinishedFocus(true);
      }

      setStandbyMode(false);
      setCompletionModal({
        finishedMode,
        title: finishedMode === "focus" ? currentObjectiveTitle : "Rest & Recharge",
        minutes: minsLogged,
        cycles: nextCycles,
      });

      if (autoFlow) {
        const nextMode: TimerMode =
          finishedMode === "focus"
            ? nextCycles % 4 === 0
              ? "longBreak"
              : "shortBreak"
            : "focus";
        switchMode(nextMode, true);
      }
    },
    [
      durationsMin,
      completedCycles,
      currentObjectiveTitle,
      sessionTag,
      activeTaskId,
      autoFlow,
      switchMode,
    ]
  );

  const toggleRunning = useCallback(() => {
    playClick(isRunning ? 500 : 780);
    setJustFinishedFocus(false);
    setBreathingActive(false);
    setIsEditingDuration(false);

    if (!isRunning) {
      if ("Notification" in window && Notification.permission === "default") {
        Notification.requestPermission();
      }
      const startSeconds = secondsLeft > 0 ? secondsLeft : durationsMin[mode] * 60;
      if (secondsLeft === 0) setSecondsLeft(startSeconds);
      endTimestampRef.current = Date.now() + startSeconds * 1000;
      setIsRunning(true);
      setIslandExpanded(false);
    } else {
      endTimestampRef.current = null;
      setIsRunning(false);
    }
  }, [isRunning, secondsLeft, durationsMin, mode, playClick]);

  const resetCurrentTimer = useCallback(() => {
    playClick(440);
    endTimestampRef.current = null;
    setIsRunning(false);
    setJustFinishedFocus(false);
    setBreathingActive(false);
    setSecondsLeft(durationsMin[mode] * 60);
    showIslandNotice("Reset", `${durationsMin[mode]}:00`);
  }, [durationsMin, mode, playClick, showIslandNotice]);

  useEffect(() => {
    if (!isRunning) return;
    if (!endTimestampRef.current) {
      endTimestampRef.current = Date.now() + secondsLeft * 1000;
    }
    const tick = () => {
      if (!endTimestampRef.current) return;
      const remaining = Math.max(
        0,
        Math.round((endTimestampRef.current - Date.now()) / 1000)
      );
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        endTimestampRef.current = null;
        setIsRunning(false);
        notifyComplete(mode);
      }
    };
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [isRunning, mode, notifyComplete]);

  useEffect(() => {
    if (!pipActive) return;

    const ledCount = Math.round((progressPercent / 100) * 5);

    if (pipWindowRef.current && !pipWindowRef.current.closed) {
      const doc = pipWindowRef.current.document;
      const timeEl = doc.getElementById("pip-time");
      const titleEl = doc.getElementById("pip-title");
      const btnEl = doc.getElementById("pip-btn");
      const leds = doc.querySelectorAll<HTMLElement>("[data-led]");
      if (timeEl) timeEl.textContent = `${minutes}:${seconds}`;
      if (titleEl) titleEl.textContent = currentObjectiveTitle;
      if (btnEl) btnEl.textContent = isRunning ? "Pause" : "Start";
      leds.forEach((dot, idx) => {
        const lit = isRunning && idx <= ledCount;
        dot.style.background =
          lit || (idx === 0 && !isRunning) ? "#E03C1F" : "rgba(255,255,255,0.22)";
      });
    }

    if (pipCanvasRef.current) {
      const ctx = pipCanvasRef.current.getContext("2d");
      if (ctx) {
        const w = 360;
        const h = 150;
        ctx.fillStyle = "#121214";
        ctx.fillRect(0, 0, w, h);

        for (let i = 0; i < 5; i++) {
          ctx.beginPath();
          ctx.arc(28 + i * 12, 34, 3.5, 0, Math.PI * 2);
          ctx.fillStyle =
            (isRunning && i <= ledCount) || (i === 0 && !isRunning)
              ? "#E03C1F"
              : "rgba(255,255,255,0.22)";
          ctx.fill();
        }

        ctx.fillStyle = "#E03C1F";
        ctx.font = "600 13px 'JetBrains Mono', monospace";
        ctx.fillText(sessionTag, 96, 39);

        ctx.fillStyle = "#FFFFFF";
        ctx.font = "700 46px 'JetBrains Mono', monospace";
        ctx.fillText(`${minutes}:${seconds}`, 24, 96);

        ctx.fillStyle = "rgba(255,255,255,0.75)";
        ctx.font = "italic 16px 'Newsreader', Georgia, serif";
        ctx.fillText(currentObjectiveTitle.slice(0, 32), 24, 126);
      }
    }
  }, [pipActive, minutes, seconds, currentObjectiveTitle, isRunning, progressPercent, sessionTag]);

  const togglePictureInPicture = useCallback(async () => {
    playClick(680);

    if (pipActive) {
      if (pipWindowRef.current && !pipWindowRef.current.closed) {
        pipWindowRef.current.close();
      }
      pipWindowRef.current = null;
      if (document.pictureInPictureElement) {
        try {
          await document.exitPictureInPicture();
        } catch {
          // ignore
        }
      }
      setPipActive(false);
      return;
    }

    const docPiP = (
      window as unknown as {
        documentPictureInPicture?: {
          requestWindow: (opts: { width: number; height: number }) => Promise<Window>;
        };
      }
    ).documentPictureInPicture;

    if (docPiP) {
      try {
        const pipWin = await docPiP.requestWindow({ width: 320, height: 112 });
        pipWindowRef.current = pipWin;

        const fontLink = pipWin.document.createElement("link");
        fontLink.rel = "stylesheet";
        fontLink.href =
          "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@600;700&family=Newsreader:ital,opsz,wght@1,6..72,400..600&family=Space+Grotesk:wght@600&display=swap";
        pipWin.document.head.appendChild(fontLink);

        pipWin.document.body.style.cssText =
          "margin:0;background:#09090B;display:flex;align-items:center;justify-content:center;height:100vh;font-family:'Space Grotesk',-apple-system,sans-serif;user-select:none;";
        pipWin.document.body.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;width:92%;padding:12px 16px;border-radius:999px;background:#121214;border:1px solid rgba(255,255,255,0.14);color:#fff;box-shadow:0 12px 30px rgba(0,0,0,0.45);">
            <div style="display:flex;align-items:center;gap:10px;min-width:0;">
              <div style="display:flex;gap:3px;flex-shrink:0;">
                ${[0, 1, 2, 3, 4]
                  .map(
                    (i) =>
                      `<span data-led="${i}" style="width:6px;height:6px;border-radius:50%;background:${
                        i === 0 ? "#E03C1F" : "rgba(255,255,255,0.22)"
                      };"></span>`
                  )
                  .join("")}
              </div>
              <span id="pip-time" style="font-family:'JetBrains Mono',monospace;font-size:14px;font-weight:700;">${minutes}:${seconds}</span>
              <span id="pip-title" style="font-family:'Newsreader',Georgia,serif;font-style:italic;font-size:14px;color:rgba(255,255,255,0.9);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:115px;">${currentObjectiveTitle}</span>
            </div>
            <button id="pip-btn" style="border:none;border-radius:999px;background:#E03C1F;color:#fff;padding:5px 12px;font-family:'Space Grotesk',sans-serif;font-size:11px;font-weight:600;cursor:pointer;flex-shrink:0;">
              ${isRunning ? "Pause" : "Start"}
            </button>
          </div>
        `;
        pipWin.document.getElementById("pip-btn")?.addEventListener("click", () => {
          toggleRunning();
        });
        pipWin.addEventListener("pagehide", () => {
          pipWindowRef.current = null;
          setPipActive(false);
        });
        setPipActive(true);
        showIslandNotice("PiP Active", "Floating mini-timer");
        return;
      } catch {
        // Fallback to video canvas PiP below
      }
    }

    try {
      const canvas = pipCanvasRef.current ?? document.createElement("canvas");
      canvas.width = 360;
      canvas.height = 150;
      pipCanvasRef.current = canvas;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#121214";
        ctx.fillRect(0, 0, 360, 150);
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "700 46px 'JetBrains Mono', monospace";
        ctx.fillText(`${minutes}:${seconds}`, 24, 96);
      }

      const video = pipVideoRef.current ?? document.createElement("video");
      video.muted = true;
      video.playsInline = true;
      video.srcObject = canvas.captureStream(5);
      pipVideoRef.current = video;
      await video.play();
      await video.requestPictureInPicture();
      video.addEventListener(
        "leavepictureinpicture",
        () => {
          setPipActive(false);
        },
        { once: true }
      );
      setPipActive(true);
      showIslandNotice("PiP Active", "Floating timer");
    } catch {
      showIslandNotice("PiP Blocked", "Allow PiP in browser");
    }
  }, [
    pipActive,
    playClick,
    minutes,
    seconds,
    currentObjectiveTitle,
    isRunning,
    toggleRunning,
    showIslandNotice,
  ]);

  const ensureAudioGraph = useCallback(() => {
    if (audioInitializedRef.current) {
      if (audioCtxRef.current?.state === "suspended") {
        audioCtxRef.current.resume();
      }
      return;
    }
    const ctx = audioCtxRef.current ?? new AudioContext();
    audioCtxRef.current = ctx;
    if (ctx.state === "suspended") ctx.resume();

    const makeNoiseBuffer = (type: "rain" | "brown" | "cafe") => {
      const len = ctx.sampleRate * 3;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        if (type === "brown") {
          data[i] = (last + 0.02 * w) / 1.02;
          last = data[i];
          data[i] *= 3.0;
        } else if (type === "cafe") {
          data[i] = (last + 0.045 * w) / 1.045;
          last = data[i];
          data[i] *= 2.2;
        } else {
          data[i] = (last + 0.08 * w) / 1.08;
          last = data[i];
          data[i] *= 1.6;
        }
      }
      return buf;
    };

    (["rain", "brown", "cafe"] as const).forEach((ch) => {
      const src = ctx.createBufferSource();
      src.buffer = makeNoiseBuffer(ch);
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = ch === "cafe" ? "bandpass" : "lowpass";
      filter.frequency.value = ch === "rain" ? 950 : ch === "cafe" ? 420 : 240;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();
      soundGainsRef.current[ch] = gain;
    });

    const merger = ctx.createChannelMerger(2);
    const oscL = ctx.createOscillator();
    const oscR = ctx.createOscillator();
    oscL.frequency.value = 200;
    oscR.frequency.value = 240;
    const gammaGain = ctx.createGain();
    gammaGain.gain.value = 0;
    oscL.connect(merger, 0, 0);
    oscR.connect(merger, 0, 1);
    merger.connect(gammaGain);
    gammaGain.connect(ctx.destination);
    oscL.start();
    oscR.start();
    soundGainsRef.current.gamma = gammaGain;

    audioInitializedRef.current = true;
  }, []);

  useEffect(() => {
    const anyOn = Object.values(soundVolumes).some((v) => v > 0);
    if (!anyOn && !audioInitializedRef.current) return;
    ensureAudioGraph();
    const ctx = audioCtxRef.current;
    if (!ctx) return;

    const shouldSilenceForPause = syncAudioWithTimer && !isRunning;

    SOUNDS.forEach(({ id }) => {
      const node = soundGainsRef.current[id];
      if (node) {
        const scale = id === "gamma" ? 0.2 : 0.45;
        const target = isMuted || shouldSilenceForPause ? 0 : soundVolumes[id] * scale;
        node.gain.setTargetAtTime(target, ctx.currentTime, 0.22);
      }
    });
  }, [soundVolumes, isMuted, syncAudioWithTimer, isRunning, ensureAudioGraph]);

  const activeSoundsList = useMemo(
    () => (isMuted ? [] : SOUNDS.filter((s) => soundVolumes[s.id] > 0)),
    [soundVolumes, isMuted]
  );

  const hasActiveAudio =
    activeSoundsList.length > 0 && !(syncAudioWithTimer && !isRunning);

  const cycleClockFace = useCallback(() => {
    playClick(660);
    const faces: ClockFace[] = ["dial", "nothing", "swiss"];
    setClockFace((curr) => faces[(faces.indexOf(curr) + 1) % faces.length]);
  }, [playClick]);

  const cycleBackdrop = useCallback(() => {
    playClick(680);
    const styles: BackdropStyle[] = ["silk", "aurora", "topo"];
    setBackdrop((curr) => styles[(styles.indexOf(curr) + 1) % styles.length]);
  }, [playClick]);

  const cycleSessionCategory = useCallback(() => {
    playClick(680);
    setSessionTag((curr) => {
      const next =
        SESSION_CATEGORIES[(SESSION_CATEGORIES.indexOf(curr) + 1) % SESSION_CATEGORIES.length];
      if (next === "SWIFT") setSwiftDrawerOpen(true);
      showIslandNotice("Track", next);
      return next;
    });
  }, [playClick, showIslandNotice]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.code === "Space") {
        e.preventDefault();
        toggleRunning();
      } else if (e.key === "Escape" && standbyMode) {
        setStandbyMode(false);
      } else if (e.key.toLowerCase() === "s") {
        playClick(660);
        setStandbyMode((s) => !s);
      } else if (e.key.toLowerCase() === "p") {
        togglePictureInPicture();
      } else if (e.key.toLowerCase() === "r") {
        resetCurrentTimer();
      } else if (e.key.toLowerCase() === "m") {
        playClick(600);
        setIsMuted((m) => !m);
      } else if (e.key.toLowerCase() === "t") {
        playClick(560);
        setTheme((t) => (t === "paper" ? "oled" : "paper"));
      } else if (e.key.toLowerCase() === "c") {
        cycleClockFace();
      } else if (e.key.toLowerCase() === "b") {
        cycleBackdrop();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    toggleRunning,
    resetCurrentTimer,
    playClick,
    cycleClockFace,
    cycleBackdrop,
    standbyMode,
    togglePictureInPicture,
  ]);

  const applyMinutesDirect = (mins: number) => {
    playClick(700);
    setDurationsMin((prev) => ({ ...prev, [mode]: mins }));
    endTimestampRef.current = isRunning ? Date.now() + mins * 60 * 1000 : null;
    setSecondsLeft(mins * 60);
    setIsEditingDuration(false);
    showIslandNotice("Timer set", `${mins}m`);
  };

  const applyCustomDuration = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const parsed = parseInt(customMinutesInput, 10);
    if (!isNaN(parsed) && parsed >= 1 && parsed <= 180) {
      applyMinutesDirect(parsed);
    } else {
      setIsEditingDuration(false);
    }
  };

  const handleRotaryMinutesChange = useCallback(
    (mins: number) => {
      playClick(420 + mins * 6);
      setDurationsMin((prev) => ({ ...prev, [mode]: mins }));
      setSecondsLeft(mins * 60);
    },
    [mode, playClick]
  );

  const handleRotaryCommit = useCallback(
    (mins: number) => {
      showIslandNotice("Dial set", `${mins}m`);
    },
    [showIslandNotice]
  );

  const startRenamingFocusTitle = () => {
    playClick(640);
    setFocusTitleDraft(currentObjectiveTitle);
    setIsEditingFocusTitle(true);
  };

  const saveFocusTitleRename = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = focusTitleDraft.trim();
    if (trimmed) {
      if (activeTask) {
        setTasks((prev) =>
          prev.map((t) => (t.id === activeTask.id ? { ...t, title: trimmed } : t))
        );
      } else {
        setCustomSessionTitle(trimmed);
      }
      showIslandNotice("Updated", trimmed);
    }
    setIsEditingFocusTitle(false);
  };

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTaskTitle.trim();
    if (!trimmed) return;
    playClick(740);
    const task: Task = {
      id: Date.now().toString(),
      title: trimmed,
      completed: false,
      estimatePomos: 1,
      completedPomos: 0,
      tag: sessionTag,
    };
    setTasks((prev) => [task, ...prev]);
    setActiveTaskId(task.id);
    setNewTaskTitle("");
    showIslandNotice("Pinned", trimmed);
  };

  const cycleTaskEstimate = (id: string) => {
    playClick(680);
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const done = t.completedPomos || 0;
        const currentEst = Math.max(1, t.estimatePomos || 1);
        const nextEst = currentEst >= 5 ? Math.max(1, done) : currentEst + 1;
        return { ...t, estimatePomos: nextEst };
      })
    );
  };

  const applySwiftTemplate = (tpl: { title: string; mins: number }) => {
    playClick(760);
    setSessionTag("SWIFT");
    setMode("focus");
    setDurationsMin((prev) => ({ ...prev, focus: tpl.mins }));
    setSecondsLeft(tpl.mins * 60);
    endTimestampRef.current = null;
    setIsRunning(false);

    const existing = tasks.find((t) => t.title === tpl.title && !t.completed);
    if (existing) {
      setActiveTaskId(existing.id);
    } else {
      const task: Task = {
        id: Date.now().toString(),
        title: tpl.title,
        completed: false,
        estimatePomos: Math.max(1, Math.round(tpl.mins / 25)),
        completedPomos: 0,
        tag: "SWIFT",
      };
      setTasks((prev) => [task, ...prev]);
      setActiveTaskId(task.id);
    }
    setSwiftDrawerOpen(false);
    showIslandNotice("Swift Sprint", `${tpl.mins}m`);
  };

  const toggleTask = (id: string) => {
    playClick(640);
    setTasks((prev) => {
      const updated = prev.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      );
      if (id === activeTaskId) {
        const nextOpen = updated.find((t) => !t.completed && t.id !== id);
        setActiveTaskId(nextOpen ? nextOpen.id : null);
      }
      return updated;
    });
  };

  const saveTaskEdit = (id: string) => {
    const trimmed = editingTitle.trim();
    if (trimmed) {
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, title: trimmed } : t))
      );
    }
    setEditingTaskId(null);
  };

  const deleteTask = (id: string) => {
    playClick(440);
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (activeTaskId === id) setActiveTaskId(null);
  };

  const toggleSoundChannel = (id: SoundType) => {
    playClick(640);
    setIsMuted(false);
    setSoundVolumes((prev) => ({
      ...prev,
      [id]: prev[id] > 0 ? 0 : 0.55,
    }));
  };

  const copySessionMarkdown = () => {
    playClick(720);
    const lines = [
      `### Chronograph Focus Log — ${todayKey} (${todayMinutes}m total)`,
      ...sessionLog.map(
        (s) => `- **${s.minutes}m** [${s.tag}] · ${s.title} (${s.finishedAt})`
      ),
    ];
    navigator.clipboard?.writeText(lines.join("\n"));
    showIslandNotice("Copied", "Markdown log");
  };

  const isDark = theme === "oled";
  const islandLedCount = Math.round((progressPercent / 100) * 5);
  const goalPercent = Math.min(100, Math.round((todayMinutes / dailyGoalMin) * 100));

  const cardSurface = isDark
    ? "bg-[#111114]/90 border-white/[0.11] shadow-[0_24px_60px_rgba(0,0,0,0.75)]"
    : "bg-[#FAF8F3]/94 border-black/[0.06] shadow-[0_18px_48px_rgba(23,22,20,0.05)]";

  return (
    <div
      className={`relative min-h-[100dvh] w-full flex flex-col justify-between transition-colors duration-300 ${
        isDark ? "bg-[#09090B] text-white" : "bg-[#F3EFE6] text-[#171614]"
      }`}
    >

      <AnimatePresence>
  {isBooting && (
    <BootSplashOverlay
      isDark={isDark}
      onComplete={() => setIsBooting(false)}
    />
  )}
</AnimatePresence>

      <LiveAmbientCanvas
        isDark={isDark}
        backdrop={backdrop}
        isRunning={isRunning}
        hasAudio={hasActiveAudio}
      />

      <AnimatePresence>
        {standbyMode && (
          <StandByDeskOverlay
            minutes={minutes}
            seconds={seconds}
            isRunning={isRunning}
            progressPercent={progressPercent}
            title={currentObjectiveTitle}
            sessionTag={sessionTag}
            todayMinutes={todayMinutes}
            dailyGoalMin={dailyGoalMin}
            onToggleRunning={toggleRunning}
            onReset={resetCurrentTimer}
            onExit={() => {
              playClick(520);
              setStandbyMode(false);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {completionModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={IOS_EASE}
            className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/65 backdrop-blur-md"
            onClick={() => setCompletionModal(null)}
          >
            <motion.div
              initial={{ scale: 0.96, y: 10, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.96, y: 8, opacity: 0 }}
              transition={IOS_EASE}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-sm rounded-[28px] border p-6 text-center space-y-5 backdrop-blur-2xl ${
                isDark
                  ? "bg-[#141418]/95 border-white/15 text-white"
                  : "bg-[#FAF8F3]/95 border-black/10 text-[#171614]"
              }`}
            >
              <div className="mx-auto w-12 h-12 rounded-full bg-[#E03C1F]/15 border border-[#E03C1F]/40 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-[#E03C1F]" />
              </div>

              <div className="space-y-1">
                <span className="font-swiss-mono text-[10px] uppercase tracking-[0.2em] text-[#E03C1F] font-semibold">
                  {completionModal.finishedMode === "focus"
                    ? "Session Complete"
                    : "Break Complete"}
                </span>
                <h2 className="font-editorial italic text-3xl leading-snug">
                  {completionModal.title}
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-2.5 font-swiss-mono">
                <div className="rounded-2xl border border-current/10 bg-current/[0.04] p-3">
                  <div className="text-[9px] uppercase opacity-55">Logged</div>
                  <div className="text-base font-bold mt-0.5 text-[#E03C1F]">
                    +{completionModal.minutes}m
                  </div>
                </div>
                <div className="rounded-2xl border border-current/10 bg-current/[0.04] p-3">
                  <div className="text-[9px] uppercase opacity-55">Daily Goal</div>
                  <div className="text-base font-bold mt-0.5">
                    {todayMinutes}/{dailyGoalMin}m
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                {completionModal.finishedMode === "focus" ? (
                  <button
                    onClick={() => {
                      const nextBreak: TimerMode =
                        completionModal.cycles % 4 === 0 ? "longBreak" : "shortBreak";
                      setCompletionModal(null);
                      switchMode(nextBreak, true);
                    }}
                    className="w-full rounded-full bg-[#E03C1F] text-white py-3 px-5 font-swiss-sans text-sm font-medium flex items-center justify-center gap-2 hover:opacity-95 transition"
                  >
                    Start {completionModal.cycles % 4 === 0 ? "Long Break" : "Short Break"}{" "}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setCompletionModal(null);
                      switchMode("focus", true);
                    }}
                    className="w-full rounded-full bg-[#E03C1F] text-white py-3 px-5 font-swiss-sans text-sm font-medium flex items-center justify-center gap-2 hover:opacity-95 transition"
                  >
                    Start Next Focus <ArrowRight className="w-4 h-4" />
                  </button>
                )}

                <button
                  onClick={() => setCompletionModal(null)}
                  className="w-full rounded-full py-2 font-swiss-mono text-[10px] uppercase tracking-widest opacity-55 hover:opacity-100 transition"
                >
                  Dismiss
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="relative z-40 w-full max-w-[1280px] mx-auto px-4 sm:px-8 pt-3 sm:pt-4 pb-2">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-2.5">
          <div className="flex items-center justify-between md:justify-start gap-2 font-swiss-mono text-[11px] tracking-[0.16em] uppercase order-2 md:order-1">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#E03C1F]" />
              <span className="font-semibold">CHRONOGRAPH</span>
              <span className="opacity-30">/</span>
              <button
                type="button"
                onClick={cycleSessionCategory}
                title="Click to switch track (Deep Work / Swift / Coding / Study)"
                className="text-[#E03C1F] font-semibold hover:underline underline-offset-4 cursor-pointer flex items-center gap-1"
              >
                <span>{sessionTag}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                playClick(680);
                setSwiftDrawerOpen((v) => !v);
              }}
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[9px] tracking-wider transition ${
                sessionTag === "SWIFT" || swiftDrawerOpen
                  ? "border-[#E03C1F]/60 bg-[#E03C1F]/12 text-[#E03C1F] font-semibold"
                  : "border-current/12 bg-current/[0.03] opacity-65 hover:opacity-100"
              }`}
              title="Swift Focus Templates"
            >
              <Code2 className="w-2.5 h-2.5" />
              <span>SWIFT</span>
            </button>
          </div>

          <div className="relative flex flex-col items-center justify-center order-1 md:order-2">
            <motion.div
              layout
              onClick={() => {
                playClick(620);
                setIslandExpanded((e) => !e);
              }}
              transition={{
                layout: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
              }}
              className={`relative overflow-hidden cursor-pointer backdrop-blur-2xl border transition-colors ${
                islandExpanded
                  ? "rounded-[26px] w-full sm:w-[390px] p-4 sm:p-5 bg-[#121214]/96 border-white/12 text-white shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
                  : "rounded-full px-4 py-1.5 max-w-[94vw] bg-[#121214]/95 border-white/12 text-white shadow-[0_10px_28px_rgba(0,0,0,0.24)]"
              }`}
            >
              <div className="absolute top-0 inset-x-4 h-[1.5px] bg-white/[0.06] overflow-hidden rounded-full pointer-events-none">
                <div
                  className="h-full bg-[#E03C1F] transition-all duration-300 ease-out"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <motion.div layout="position" className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex items-center gap-[3.5px] shrink-0">
                    {[0, 1, 2, 3, 4].map((dot) => {
                      const lit = isRunning && dot <= islandLedCount;
                      return (
                        <span
                          key={dot}
                          className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
                            lit
                              ? "bg-[#E03C1F]"
                              : dot === 0 && !isRunning
                              ? "bg-[#E03C1F]"
                              : "bg-white/20"
                          }`}
                        />
                      );
                    })}
                  </div>

                  <span className="font-island-mono text-[10px] text-white/30">·</span>

                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-island-mono text-[13px] font-semibold tracking-tight text-white shrink-0">
                      {minutes}:{seconds}
                    </span>
                    <span className="font-editorial italic text-[15px] text-white/90 truncate max-w-[155px] sm:max-w-[205px]">
                      {justFinishedFocus ? "Session Complete" : currentObjectiveTitle}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {hasActiveAudio && (
                    <div className="flex items-end gap-0.5 h-2.5">
                      {[0.4, 1, 0.55, 0.9].map((h, i) => (
                        <motion.span
                          key={i}
                          animate={{ height: ["2px", `${h * 10}px`, "3px"] }}
                          transition={{
                            duration: 0.55 + i * 0.14,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }}
                          className="w-0.5 rounded-full bg-[#E03C1F]"
                        />
                      ))}
                    </div>
                  )}

                  {isRunning ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleRunning();
                      }}
                      className="rounded-full bg-[#E03C1F] text-white px-3 py-0.5 font-island-display text-[11px] font-semibold tracking-wide hover:opacity-90 transition-opacity"
                    >
                      Pause
                    </button>
                  ) : justFinishedFocus ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        switchMode(completedCycles % 4 === 0 ? "longBreak" : "shortBreak", true);
                      }}
                      className="rounded-full bg-[#E03C1F] text-white px-3 py-0.5 font-island-display text-[11px] font-semibold tracking-wide flex items-center gap-1 hover:opacity-90 transition-opacity"
                    >
                      Break <ArrowRight className="w-2.5 h-2.5" />
                    </button>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleRunning();
                      }}
                      className="rounded-full bg-[#E03C1F] text-white px-3 py-0.5 font-island-display text-[11px] font-semibold tracking-wide hover:opacity-90 transition-opacity"
                    >
                      Start
                    </button>
                  )}
                </div>
              </motion.div>

              <AnimatePresence initial={false}>
                {islandExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="mt-3.5 pt-3.5 border-t border-white/10 space-y-3">
                      <div className="flex items-center justify-between font-island-mono text-[9.5px] uppercase tracking-[0.16em] text-white/50">
                        <span className="flex items-center gap-1.5">
                          <span>CHRONOGRAPH</span>
                          <span className="text-[#E03C1F]">//</span>
                          <span>TELEMETRY</span>
                        </span>
                        <span className="text-[#E03C1F] font-semibold">{goalPercent}% GOAL</span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-2.5">
                          <div className="font-island-mono text-white/45 text-[9px] tracking-wider">
                            TODAY
                          </div>
                          <div className="font-island-display text-sm font-semibold mt-0.5 text-white">
                            {todayMinutes}/{dailyGoalMin}m
                          </div>
                        </div>

                        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-2.5">
                          <div className="font-island-mono text-white/45 text-[9px] tracking-wider">
                            CYCLES
                          </div>
                          <div className="font-island-display text-sm font-semibold mt-0.5 text-[#E03C1F]">
                            {String(completedCycles).padStart(2, "0")}
                          </div>
                        </div>

                        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-2.5">
                          <div className="font-island-mono text-white/45 text-[9px] tracking-wider">
                            ENDS
                          </div>
                          <div className="font-island-display text-sm font-semibold mt-0.5 text-white">
                            {endsAtLabel || "--:--"}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-4 gap-1 p-1 rounded-full bg-white/[0.04] border border-white/[0.07]">
                        {SESSION_CATEGORIES.map((tag) => {
                          const active = sessionTag === tag;
                          return (
                            <button
                              key={tag}
                              onClick={(e) => {
                                e.stopPropagation();
                                playClick(640);
                                setSessionTag(tag);
                              }}
                              className={`relative py-1 rounded-full font-island-display text-[10px] font-semibold tracking-wider transition-colors z-10 ${
                                active ? "text-white" : "text-white/60 hover:text-white"
                              }`}
                            >
                              {active && (
                                <motion.div
                                  layoutId="islandCategorySlide"
                                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                                  className="absolute inset-0 rounded-full bg-[#E03C1F] -z-10"
                                />
                              )}
                              {tag}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            <AnimatePresence>
              {islandToast && (
                <motion.div
                  key={islandToast.id}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute top-full mt-2 z-50 rounded-full px-3.5 py-1 bg-[#121214] border border-white/12 text-white shadow-lg flex items-center gap-2 whitespace-nowrap"
                >
                  <Bell className="w-3 h-3 text-[#E03C1F]" />
                  <span className="font-island-mono text-[9.5px] uppercase tracking-wider">
                    {islandToast.label}
                  </span>
                  <span className="text-white/30">·</span>
                  <span className="font-editorial italic text-xs text-white/90">
                    {islandToast.detail}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center justify-end gap-1.5 sm:gap-2 font-swiss-mono text-[10px] order-3">
            <button
              onClick={togglePictureInPicture}
              className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 transition uppercase tracking-wider ${
                pipActive
                  ? "border-[#E03C1F] bg-[#E03C1F]/12 text-[#E03C1F] font-semibold"
                  : "border-current/12 bg-current/[0.03] hover:border-[#E03C1F] hover:text-[#E03C1F]"
              }`}
              title="Floating Picture-in-Picture Mini Timer (P)"
            >
              <PictureInPicture2 className="w-3 h-3 text-[#E03C1F]" />
              <span className="hidden xl:inline">PIP</span>
            </button>

            <button
              onClick={() => {
                playClick(660);
                setStandbyMode(true);
              }}
              className="flex items-center gap-1.5 rounded-full border border-current/12 bg-current/[0.03] px-2.5 py-1 hover:border-[#E03C1F] hover:text-[#E03C1F] transition uppercase tracking-wider"
              title="StandBy Clock (S)"
            >
              <Maximize2 className="w-3 h-3 text-[#E03C1F]" />
              <span className="hidden sm:inline">STANDBY</span>
            </button>

            <button
              onClick={cycleBackdrop}
              className="flex items-center gap-1.5 rounded-full border border-current/12 bg-current/[0.03] px-2.5 py-1 hover:border-[#E03C1F] transition uppercase tracking-wider"
              title="Switch Backdrop: Silk / Aurora / Topo (B)"
            >
              <Layers className="w-3 h-3 text-[#E03C1F]" />
              <span>{backdrop.toUpperCase()}</span>
            </button>

            <button
              onClick={cycleClockFace}
              className="flex items-center gap-1.5 rounded-full border border-current/12 bg-current/[0.03] px-2.5 py-1 hover:border-[#E03C1F] transition uppercase tracking-wider"
              title="Switch Clock Face: Dial / Nothing / Swiss (C)"
            >
              {clockFace === "dial" ? (
                <>
                  <Disc className="w-3 h-3 text-[#E03C1F]" />
                  <span>DIAL</span>
                </>
              ) : clockFace === "nothing" ? (
                <>
                  <Grid className="w-3 h-3 text-[#E03C1F]" />
                  <span>NOTHING</span>
                </>
              ) : (
                <>
                  <Clock className="w-3 h-3 text-[#E03C1F]" />
                  <span>SWISS</span>
                </>
              )}
            </button>

            <button
              onClick={() => {
                playClick(560);
                setTheme((t) => (t === "paper" ? "oled" : "paper"));
              }}
              className="flex items-center gap-1.5 rounded-full border border-current/12 bg-current/[0.03] px-2.5 py-1 hover:border-[#E03C1F] transition uppercase tracking-wider"
              title="Toggle Paper / OLED Theme (T)"
            >
              <span
                className={`w-2 h-2 rounded-full border border-current/40 ${
                  isDark ? "bg-white" : "bg-[#171614]"
                }`}
              />
              <span>{isDark ? "OLED" : "PAPER"}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-8 py-2 sm:py-4 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-stretch">
        <section
          className={`lg:col-span-6 rounded-[30px] border backdrop-blur-2xl p-6 sm:p-8 flex flex-col justify-between space-y-5 ${cardSurface}`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex rounded-full bg-current/[0.04] p-1">
              {(
                [
                  { id: "focus", label: `Focus ${durationsMin.focus}m` },
                  { id: "shortBreak", label: `Short ${durationsMin.shortBreak}m` },
                  { id: "longBreak", label: `Long ${durationsMin.longBreak}m` },
                ] as const
              ).map((tab) => {
                const active = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => switchMode(tab.id)}
                    className={`relative px-3.5 py-1.5 rounded-full font-swiss-sans text-xs font-medium transition-colors z-10 ${
                      active
                        ? isDark
                          ? "text-black"
                          : "text-white"
                        : "opacity-60 hover:opacity-100"
                    }`}
                  >
                    {active && (
                      <motion.div
                        layoutId="braunModePill"
                        transition={IOS_EASE}
                        className={`absolute inset-0 rounded-full -z-10 ${
                          isDark ? "bg-white" : "bg-[#171614]"
                        }`}
                      />
                    )}
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => {
                playClick(640);
                setAutoFlow((a) => !a);
                showIslandNotice("Auto-Flow", !autoFlow ? "On" : "Off");
              }}
              className={`px-3 py-1 rounded-full border font-swiss-mono text-[10px] uppercase tracking-wider transition ${
                autoFlow
                  ? "border-[#E03C1F]/60 bg-[#E03C1F]/10 text-[#E03C1F] font-semibold"
                  : "border-current/12 opacity-55 hover:opacity-100"
              }`}
            >
              AUTO {autoFlow ? "ON" : "OFF"}
            </button>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5 font-swiss-mono text-[10px]">
              <span className="uppercase tracking-[0.18em] opacity-55">
                FOCUSING ON
              </span>
              <button
                type="button"
                onClick={() => {
                  setCustomMinutesInput(String(durationsMin[mode]));
                  setIsEditingDuration((v) => !v);
                }}
                className="flex items-center gap-1 rounded-full border border-current/12 bg-current/[0.03] px-2.5 py-0.5 uppercase tracking-wider opacity-75 hover:opacity-100 hover:border-[#E03C1F] transition"
              >
                <Pencil className="w-2.5 h-2.5" /> EDIT TIME
              </button>
            </div>

            {isEditingFocusTitle ? (
              <form onSubmit={saveFocusTitleRename} className="mb-3">
                <input
                  autoFocus
                  value={focusTitleDraft}
                  onChange={(e) => setFocusTitleDraft(e.target.value)}
                  onBlur={() => saveFocusTitleRename()}
                  className="w-full bg-transparent border-b border-[#E03C1F] font-editorial italic text-[32px] sm:text-[38px] outline-none pb-1"
                />
              </form>
            ) : (
              <div
                onClick={startRenamingFocusTitle}
                title="Click to rename objective"
                className="group flex items-start justify-between gap-2 cursor-pointer mb-3"
              >
                <h1 className="font-editorial italic text-[32px] sm:text-[38px] leading-[1.12] line-clamp-2 group-hover:text-[#E03C1F] transition-colors">
                  {currentObjectiveTitle}
                </h1>
                <Pencil className="w-3.5 h-3.5 mt-2 shrink-0 opacity-35 group-hover:opacity-100 group-hover:text-[#E03C1F] transition" />
              </div>
            )}

            <AnimatePresence>
              {isEditingDuration && (
                <motion.form
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={IOS_EASE}
                  onSubmit={applyCustomDuration}
                  className="overflow-hidden mb-3"
                >
                  <div className="rounded-2xl border border-[#E03C1F]/35 bg-[#E03C1F]/8 p-2.5 flex flex-wrap items-center justify-between gap-2 font-swiss-mono text-xs">
                    <div className="flex items-center gap-1">
                      {QUICK_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => applyMinutesDirect(preset)}
                          className={`px-2 py-0.5 rounded-full text-[10px] transition ${
                            durationsMin[mode] === preset
                              ? "bg-[#E03C1F] text-white font-semibold"
                              : "bg-current/[0.06] opacity-70 hover:opacity-100"
                          }`}
                        >
                          {preset}m
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <input
                        autoFocus
                        type="number"
                        min={1}
                        max={180}
                        value={customMinutesInput}
                        onChange={(e) => setCustomMinutesInput(e.target.value)}
                        className="w-16 rounded-full border border-current/25 bg-transparent px-2.5 py-0.5 text-center font-semibold outline-none focus:border-[#E03C1F]"
                      />
                      <button
                        type="submit"
                        className="rounded-full bg-[#E03C1F] text-white px-3 py-0.5 text-[10px] font-semibold uppercase"
                      >
                        SET
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsEditingDuration(false)}
                        className="p-1 opacity-60 hover:opacity-100"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            <AnimatePresence mode="wait">
              {clockFace === "dial" ? (
                <motion.div
                  key="dial"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={IOS_EASE}
                  className="flex justify-center py-1"
                >
                  <BraunAnalogChronograph
                    secondsLeft={secondsLeft}
                    totalSeconds={totalModeSeconds}
                    isRunning={isRunning}
                    isDark={isDark}
                    minutesStr={minutes}
                    secondsStr={seconds}
                    breathingActive={breathingActive}
                    breathPhase={breathPhase}
                    onOpenDurationEditor={() => {
                      setCustomMinutesInput(String(durationsMin[mode]));
                      setIsEditingDuration((v) => !v);
                    }}
                    onRotaryMinutesChange={handleRotaryMinutesChange}
                    onRotaryCommit={handleRotaryCommit}
                  />
                </motion.div>
              ) : clockFace === "nothing" ? (
                <motion.div
                  key="nothing"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={IOS_EASE}
                  className="rounded-[24px] border border-current/10 bg-current/[0.03] p-7 sm:p-9 flex flex-col items-center justify-center space-y-6 my-2"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setCustomMinutesInput(String(durationsMin[mode]));
                      setIsEditingDuration((v) => !v);
                    }}
                    className="flex items-center justify-center gap-2.5 sm:gap-3.5 py-2 cursor-pointer"
                  >
                    <DotMatrixDigit char={minutes[0]} />
                    <DotMatrixDigit char={minutes[1]} />
                    <DotMatrixDigit char=":" accent blinking={isRunning} />
                    <DotMatrixDigit char={seconds[0]} accent />
                    <DotMatrixDigit char={seconds[1]} accent />
                  </button>

                  <div className="w-full flex items-center justify-between font-swiss-mono text-[10px] opacity-55">
                    <span>{Math.round(progressPercent)}% COMPLETE</span>
                    <span>{durationsMin[mode]}M BLOCK</span>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="swiss"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={IOS_EASE}
                  className="rounded-[24px] border border-current/10 bg-current/[0.03] p-7 sm:p-9 flex flex-col items-center justify-center space-y-6 my-2"
                >
                  <div
                    onClick={() => {
                      setCustomMinutesInput(String(durationsMin[mode]));
                      setIsEditingDuration((v) => !v);
                    }}
                    className="font-swiss-mono font-semibold text-6xl sm:text-7xl tracking-tight tabular-nums flex items-center justify-center cursor-pointer"
                  >
                    <RollingDigit value={minutes[0]} />
                    <RollingDigit value={minutes[1]} />
                    <span className="text-[#E03C1F] mx-1">:</span>
                    <RollingDigit value={seconds[0]} />
                    <RollingDigit value={seconds[1]} />
                  </div>

                  <div className="w-full flex items-center justify-between font-swiss-mono text-[10px] opacity-55">
                    <span>{Math.round(progressPercent)}% COMPLETE</span>
                    <span>{durationsMin[mode]}M BLOCK</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-3 flex items-center justify-between font-swiss-mono text-[10px]">
              <div className="flex items-center gap-2">
                <span className="uppercase tracking-[0.14em] opacity-55">CYCLE</span>
                <div className="flex items-center gap-1" title="4-Pomodoro Cycle">
                  {[0, 1, 2, 3].map((dot) => (
                    <span
                      key={dot}
                      className={`w-1.5 h-1.5 rounded-full ${
                        dot <= completedCycles % 4 ? "bg-[#E03C1F]" : "bg-current/20"
                      }`}
                    />
                  ))}
                </div>
                {isRunning && wakeLockActive && (
                  <span className="text-[#E03C1F] font-semibold">· AWAKE</span>
                )}
              </div>

              {endsAtLabel && (
                <span className="opacity-55 uppercase tracking-wider">
                  ENDS {endsAtLabel}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleRunning}
              className="flex-1 rounded-full bg-[#E03C1F] text-white py-3.5 px-6 font-swiss-sans text-sm font-semibold flex items-center justify-center gap-2.5 shadow-[0_12px_28px_rgba(224,60,31,0.32)] hover:opacity-95 active:scale-[0.99] transition"
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>
                {isRunning ? "Pause" : mode === "focus" ? "Start Focus" : "Start Break"}
              </span>
            </button>

            {mode !== "focus" && (
              <button
                onClick={() => {
                  playClick(620);
                  setBreathingActive((b) => !b);
                }}
                className={`rounded-full border px-4 py-3.5 font-swiss-mono text-[10px] uppercase tracking-wider flex items-center gap-1.5 transition ${
                  breathingActive
                    ? "border-[#E03C1F] bg-[#E03C1F]/12 text-[#E03C1F]"
                    : "border-current/15 bg-current/[0.03] hover:border-current/40"
                }`}
                title="4-4-4 Box Breathing"
              >
                <Wind className="w-3.5 h-3.5" />
                <span>{breathingActive ? "Stop" : "Breathe"}</span>
              </button>
            )}

            <button
              onClick={resetCurrentTimer}
              className="rounded-full border border-current/12 bg-current/[0.02] p-3.5 hover:border-current/40 active:scale-95 transition"
              title="Reset Timer (R)"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </section>

        <div className="lg:col-span-6 flex flex-col gap-4 sm:gap-6">
          <section
            className={`rounded-[30px] border backdrop-blur-2xl p-6 sm:p-7 flex-1 flex flex-col justify-between ${cardSurface}`}
          >
            <div>
              <div className="flex items-center justify-between mb-3 font-swiss-mono text-[10px] uppercase tracking-[0.18em]">
                <span className="opacity-65">TASKS ({openTaskCount})</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      playClick(680);
                      setSwiftDrawerOpen((v) => !v);
                    }}
                    className={`flex items-center gap-1 transition ${
                      swiftDrawerOpen
                        ? "text-[#E03C1F] font-semibold"
                        : "opacity-55 hover:opacity-100 hover:text-[#E03C1F]"
                    }`}
                  >
                    <Code2 className="w-3 h-3" />
                    <span>SWIFT PRESETS</span>
                  </button>

                  {completedTaskCount > 0 && (
                    <button
                      onClick={() => {
                        playClick(460);
                        setTasks((prev) => prev.filter((t) => !t.completed));
                      }}
                      className="opacity-55 hover:opacity-100 hover:text-[#E03C1F] transition"
                    >
                      CLEAR DONE
                    </button>
                  )}
                </div>
              </div>

              <AnimatePresence>
                {swiftDrawerOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={IOS_EASE}
                    className="overflow-hidden mb-3"
                  >
                    <div className="rounded-2xl border border-[#E03C1F]/25 bg-[#E03C1F]/[0.05] p-3 space-y-2">
                      <div className="flex items-center justify-between font-swiss-mono text-[9px] uppercase tracking-[0.16em] text-[#E03C1F] font-semibold">
                        <span>SWIFT DEVELOPMENT SPRINTS</span>
                        <button
                          type="button"
                          onClick={() => setSwiftDrawerOpen(false)}
                          className="opacity-70 hover:opacity-100"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 gap-1.5">
                        {SWIFT_TEMPLATES.map((tpl) => (
                          <button
                            key={tpl.title}
                            type="button"
                            onClick={() => applySwiftTemplate(tpl)}
                            className="flex items-center justify-between rounded-xl border border-current/10 bg-current/[0.03] px-3 py-1.5 text-left hover:border-[#E03C1F] transition"
                          >
                            <span className="font-swiss-sans text-xs font-medium truncate pr-2">
                              {tpl.title}
                            </span>
                            <span className="font-swiss-mono text-[10px] text-[#E03C1F] font-semibold shrink-0">
                              {tpl.mins}m →
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={addTask} className="flex items-center gap-2.5 mb-3">
                <input
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Add a task..."
                  className="flex-1 bg-transparent border-b border-current/15 py-2 font-swiss-sans text-sm placeholder:opacity-40 focus:border-[#E03C1F] outline-none transition-colors"
                />
                <button
                  type="submit"
                  className={`rounded-full p-2.5 transition ${
                    isDark ? "bg-white text-black" : "bg-[#171614] text-white"
                  }`}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </form>

              <div className="divide-y divide-current/10 max-h-[215px] overflow-y-auto pr-1">
                <AnimatePresence initial={false}>
                  {sortedTasks.map((task) => {
                    const isPinned = task.id === activeTaskId && !task.completed;
                    const isEditing = editingTaskId === task.id;
                    const est = Math.max(1, task.estimatePomos || 1);
                    const done = task.completedPomos || 0;

                    return (
                      <motion.div
                        key={task.id}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={IOS_EASE}
                        className="group flex items-center justify-between gap-2 py-2.5"
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <button
                            onClick={() => toggleTask(task.id)}
                            className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition ${
                              task.completed
                                ? "bg-[#E03C1F] border-[#E03C1F] text-white"
                                : "border-current/30 hover:border-[#E03C1F]"
                            }`}
                          >
                            {task.completed && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                          </button>

                          {isEditing ? (
                            <input
                              autoFocus
                              value={editingTitle}
                              onChange={(e) => setEditingTitle(e.target.value)}
                              onBlur={() => saveTaskEdit(task.id)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") saveTaskEdit(task.id);
                                if (e.key === "Escape") setEditingTaskId(null);
                              }}
                              className="flex-1 bg-transparent border-b border-[#E03C1F] font-swiss-sans text-sm outline-none"
                            />
                          ) : (
                            <div
                              onClick={() => {
                                if (!task.completed) {
                                  playClick(640);
                                  setActiveTaskId(task.id);
                                  if (task.tag) setSessionTag(task.tag);
                                  showIslandNotice("Pinned", task.title);
                                }
                              }}
                              onDoubleClick={() => {
                                setEditingTaskId(task.id);
                                setEditingTitle(task.title);
                              }}
                              className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer"
                            >
                              <span
                                className={`font-swiss-sans text-sm truncate transition-opacity ${
                                  task.completed ? "line-through opacity-35" : ""
                                }`}
                              >
                                {task.title}
                              </span>
                              {task.tag === "SWIFT" && !task.completed && (
                                <span className="shrink-0 rounded-full border border-[#E03C1F]/30 bg-[#E03C1F]/10 px-1.5 py-0.2 font-swiss-mono text-[8px] font-semibold text-[#E03C1F]">
                                  SWIFT
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {!task.completed && !isEditing && (
                            <button
                              type="button"
                              onClick={() => cycleTaskEstimate(task.id)}
                              title={`${done}/${est} Pomodoros completed — click to adjust target`}
                              className="flex items-center gap-1 px-1.5 py-1 rounded-full hover:bg-current/[0.05] transition"
                            >
                              {Array.from({ length: est }).map((_, idx) => (
                                <span
                                  key={idx}
                                  className={`w-1.5 h-1.5 rounded-full transition-colors ${
                                    idx < done
                                      ? "bg-[#E03C1F]"
                                      : "border border-current/35 bg-transparent"
                                  }`}
                                />
                              ))}
                            </button>
                          )}

                          {!task.completed && !isEditing && (
                            <>
                              <button
                                onClick={() => {
                                  setEditingTaskId(task.id);
                                  setEditingTitle(task.title);
                                }}
                                className="p-1 opacity-40 sm:opacity-0 sm:group-hover:opacity-65 hover:!opacity-100 transition"
                                title="Edit"
                              >
                                <Pencil className="w-3 h-3" />
                              </button>

                              <button
                                onClick={() => {
                                  playClick(640);
                                  setActiveTaskId(task.id);
                                  if (task.tag) setSessionTag(task.tag);
                                  showIslandNotice("Pinned", task.title);
                                }}
                                className={`px-2.5 py-0.5 rounded-full font-swiss-sans text-[11px] font-medium transition ${
                                  isPinned
                                    ? "bg-[#E03C1F] text-white"
                                    : "opacity-65 hover:opacity-100"
                                }`}
                              >
                                {isPinned ? "Active" : "Pin"}
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => deleteTask(task.id)}
                            className="p-1 opacity-40 hover:opacity-100 hover:text-[#E03C1F] transition"
                            title="Delete"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-current/10 space-y-2.5">
              <div className="flex items-center justify-between gap-3 font-swiss-mono text-[10px]">
                <span className="flex items-center gap-1.5 opacity-60 uppercase tracking-wider shrink-0">
                  <Flame className="w-3 h-3 text-[#E03C1F]" />
                  DAILY GOAL · {todayMinutes}/{dailyGoalMin}M
                </span>
                <div className="flex-1 h-1.5 rounded-full bg-current/10 overflow-hidden max-w-[160px]">
                  <div
                    className="h-full bg-[#E03C1F] rounded-full transition-all duration-300"
                    style={{ width: `${goalPercent}%` }}
                  />
                </div>
              </div>

              <input
                value={scratchpad}
                onChange={(e) => setScratchpad(e.target.value)}
                placeholder="Quick note or Swift snippet..."
                className="w-full bg-transparent font-swiss-sans text-xs placeholder:opacity-40 outline-none"
              />
            </div>
          </section>

          <section
            className={`rounded-[30px] border backdrop-blur-2xl p-6 sm:p-7 space-y-4 ${cardSurface}`}
          >
            <div className="flex items-center justify-between gap-2 font-swiss-mono text-[10px]">
              <span className="uppercase tracking-[0.18em] opacity-65 flex items-center gap-1.5">
                {hasActiveAudio ? (
                  <Volume2 className="w-3.5 h-3.5 text-[#E03C1F]" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5" />
                )}
                AMBIENT MIXER{" "}
                {activeSoundsList.length > 0 && `(${activeSoundsList.length} ACTIVE)`}
              </span>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    playClick(620);
                    setSyncAudioWithTimer((v) => !v);
                    showIslandNotice(
                      "Audio Sync",
                      !syncAudioWithTimer ? "With Timer" : "Always On"
                    );
                  }}
                  title="Auto-fade ambient audio with Start/Pause"
                  className={`uppercase tracking-wider transition ${
                    syncAudioWithTimer
                      ? "text-[#E03C1F] font-semibold"
                      : "opacity-55 hover:opacity-100"
                  }`}
                >
                  SYNC {syncAudioWithTimer ? "ON" : "OFF"}
                </button>

                {activeSoundsList.length > 0 && (
                  <button
                    onClick={() => {
                      playClick(500);
                      setSoundVolumes({ rain: 0, brown: 0, cafe: 0, gamma: 0 });
                    }}
                    className="text-[#E03C1F] uppercase tracking-wider font-semibold"
                  >
                    MUTE ALL
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2 text-center">
              {SOUNDS.map((s) => {
                const vol = isMuted ? 0 : soundVolumes[s.id];
                const active = vol > 0;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => toggleSoundChannel(s.id)}
                    className={`relative overflow-hidden py-2 px-2.5 rounded-full border font-swiss-sans text-xs font-medium transition ${
                      active
                        ? "border-[#E03C1F]/60 text-[#E03C1F] font-semibold"
                        : "border-transparent opacity-80 hover:opacity-100 hover:bg-current/[0.04]"
                    }`}
                  >
                    {active && (
                      <span
                        className="absolute inset-y-0 left-0 bg-[#E03C1F]/14 pointer-events-none transition-all duration-150"
                        style={{ width: `${Math.round(vol * 100)}%` }}
                      />
                    )}
                    <span className="relative z-10 flex items-center justify-center gap-1">
                      <span>{s.label}</span>
                      {active && (
                        <span className="font-swiss-mono text-[9px] opacity-80">
                          {Math.round(vol * 100)}%
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence>
              {activeSoundsList.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={IOS_EASE}
                  className="overflow-hidden space-y-2 pt-0.5"
                >
                  {activeSoundsList.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center gap-3 font-swiss-mono text-[10px]"
                    >
                      <span className="uppercase opacity-65 w-11">{s.label}</span>
                      <input
                        type="range"
                        min={0.05}
                        max={1}
                        step={0.05}
                        value={soundVolumes[s.id]}
                        onChange={(e) => {
                          setIsMuted(false);
                          setSoundVolumes((prev) => ({
                            ...prev,
                            [s.id]: Number(e.target.value),
                          }));
                        }}
                        className="flex-1 accent-[#E03C1F] cursor-pointer h-1"
                      />
                      <span className="opacity-60 w-8 text-right">
                        {Math.round(soundVolumes[s.id] * 100)}%
                      </span>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {sessionLog.length > 0 && (
              <div className="pt-3 border-t border-current/10">
                <div className="flex items-center justify-between mb-1.5 font-swiss-mono text-[10px]">
                  <span className="uppercase tracking-[0.16em] opacity-55">
                    COMPLETED TODAY ({sessionLog.length})
                  </span>
                  <button
                    onClick={copySessionMarkdown}
                    className="flex items-center gap-1 uppercase tracking-wider opacity-60 hover:opacity-100 hover:text-[#E03C1F] transition"
                  >
                    <Copy className="w-2.5 h-2.5" /> COPY LOG
                  </button>
                </div>

                <div className="space-y-1">
                  {sessionLog.slice(0, 2).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between text-xs opacity-90"
                    >
                      <span className="truncate max-w-[260px]">
                        <span className="font-swiss-mono text-[10px] text-[#E03C1F] font-semibold">
                          {item.minutes}m
                        </span>{" "}
                        · <span className="font-swiss-sans">{item.title}</span>
                      </span>
                      <span className="font-swiss-mono text-[10px] opacity-50 shrink-0">
                        {item.finishedAt}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      </main>

      <footer className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-8 py-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] flex items-center justify-between font-swiss-mono text-[10px] opacity-55">
        <span className="hidden sm:inline">
          Space · Start/Pause &nbsp;·&nbsp; P · PiP &nbsp;·&nbsp; C · Dial/Nothing/Swiss &nbsp;·&nbsp; B · Silk/Aurora/Topo &nbsp;·&nbsp; R · Reset &nbsp;·&nbsp; T · Theme &nbsp;·&nbsp; M · Mute
        </span>
        <span className="sm:hidden">
          {todayMinutes}/{dailyGoalMin}m today · {completedCycles} cycles
        </span>
        <span className="flex items-center gap-1.5 ml-auto uppercase tracking-wider">
          <Sparkles className="w-3 h-3 text-[#E03C1F]" /> FOCUS ISLAND
        </span>
      </footer>
    </div>
  );
}