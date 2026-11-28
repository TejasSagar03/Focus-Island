import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  Sparkles,
  Wind,
  Copy,
  Layers,
  Pencil,
  SlidersHorizontal,
  ArrowUp,
  ArrowDown,
  RefreshCw,
} from "lucide-react";

type TimerMode = "focus" | "shortBreak" | "longBreak";
type ThemePolarity = "light" | "dark";
type ClockFace = "analog" | "digital";
type BgScene = "silk" | "aurora" | "topo";
type SynthPreset = "rain" | "brown" | "cafe" | "gamma" | "ocean" | "pink";

interface SoundSlot {
  id: string;
  label: string;
  preset: SynthPreset;
  volume: number;
}

interface Task {
  id: string;
  title: string;
  completed: boolean;
  blocks?: number;
}

interface SessionLogItem {
  id: string;
  title: string;
  minutes: number;
  finishedAt: string;
}

interface IslandToast {
  id: string;
  label: string;
  detail: string;
}

const IOS_FLUID_SPRING = {
  type: "spring",
  stiffness: 390,
  damping: 29,
  mass: 0.85,
} as const;

const NOTHING_SNAP_SPRING = {
  type: "spring",
  stiffness: 520,
  damping: 35,
} as const;

const FOCUS_PRESETS = [15, 25, 45, 60] as const;
const SESSION_TAGS = ["Deep Work", "Code", "Study", "Design"] as const;

const SYNTH_OPTIONS: { value: SynthPreset; name: string }[] = [
  { value: "rain", name: "Soft Rain" },
  { value: "brown", name: "Brown Noise" },
  { value: "cafe", name: "Cafe Ambience" },
  { value: "gamma", name: "40Hz Binaural" },
  { value: "ocean", name: "Ocean Surf" },
  { value: "pink", name: "Pink Noise" },
];

const DEFAULT_SOUND_SLOTS: SoundSlot[] = [
  { id: "slot-1", label: "Rain", preset: "rain", volume: 0 },
  { id: "slot-2", label: "Brown", preset: "brown", volume: 0 },
  { id: "slot-3", label: "Cafe", preset: "cafe", volume: 0 },
  { id: "slot-4", label: "40Hz", preset: "gamma", volume: 0 },
];

const TASK_TEMPLATES: { name: string; items: string[] }[] = [
  { name: "Coding Sprint", items: ["Fix core bug", "Write unit tests", "Push release"] },
  { name: "Study Block", items: ["Read chapter notes", "Solve practice problems", "Summarize key concepts"] },
  { name: "Clean Slate", items: ["Priority task"] },
];

const RollingDigit = memo(function RollingDigit({ value }: { value: string }) {
  return (
    <span className="relative inline-block overflow-hidden align-bottom">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: "65%", opacity: 0, filter: "blur(4px)" }}
          animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
          exit={{ y: "-65%", opacity: 0, filter: "blur(4px)" }}
          transition={NOTHING_SNAP_SPRING}
          className="inline-block"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
});

const BootSplashOverlay = memo(function BootSplashOverlay({
  isDark,
  onComplete,
}: {
  isDark: boolean;
  onComplete: () => void;
}) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const duration = 1150;
    let raf: number;

    const step = (now: number) => {
      const pct = Math.min(100, Math.round(((now - start) / duration) * 100));
      setProgress(pct);
      if (pct < 100) {
        raf = requestAnimationFrame(step);
      } else {
        setTimeout(onComplete, 180);
      }
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, filter: "blur(12px)", scale: 1.03 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center px-6 ${
        isDark ? "bg-[#0B0B0D] text-[#F4F1EA]" : "bg-[#F3EFE6] text-[#141413]"
      }`}
    >
      <div className="relative w-28 h-28 flex items-center justify-center mb-6">
        <svg width="112" height="112" viewBox="0 0 112 112">
          <circle
            cx="56"
            cy="56"
            r="48"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.12"
            strokeWidth="3"
          />
          <circle
            cx="56"
            cy="56"
            r="48"
            fill="none"
            stroke="#D9381E"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={301.6}
            strokeDashoffset={301.6 * (1 - progress / 100)}
            transform="rotate(-90 56 56)"
          />
        </svg>

        <motion.div
          animate={{ rotate: progress * 3.6 }}
          transition={{ ease: "linear", duration: 0.05 }}
          className="absolute w-0.5 h-10 bg-[#D9381E] origin-bottom bottom-1/2 rounded-full"
        />
        <span className="w-2.5 h-2.5 rounded-full bg-[#D9381E] z-10" />
      </div>

      <motion.div
        initial={{ scaleX: 0.6, opacity: 0 }}
        animate={{ scaleX: 1, opacity: 1 }}
        transition={IOS_FLUID_SPRING}
        className={`rounded-full px-5 py-2 flex items-center gap-3 shadow-xl ${
          isDark ? "bg-[#F4F1EA] text-[#141413]" : "bg-[#141413] text-[#F4F1EA]"
        }`}
      >
        <span className="w-2 h-2 rounded-full bg-[#D9381E] animate-ping" />
        <span className="font-swiss-mono text-[11px] tracking-[0.18em] uppercase font-medium">
          CHRONOGRAPH · {String(progress).padStart(3, "0")}%
        </span>
      </motion.div>
    </motion.div>
  );
});

const UpgradedLiveCanvas = memo(function UpgradedLiveCanvas({
  isDark,
  isRunning,
  hasAudio,
  scene,
  clickRipple,
}: {
  isDark: boolean;
  isRunning: boolean;
  hasAudio: boolean;
  scene: BgScene;
  clickRipple: { x: number; y: number; key: number } | null;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ nx: 0.5, ny: 0.5, targetNx: 0.5, targetNy: 0.5 });
  const rippleStateRef = useRef({ x: 0.5, y: 0.5, strength: 0 });

  useEffect(() => {
    if (clickRipple) {
      rippleStateRef.current = {
        x: clickRipple.x / window.innerWidth,
        y: clickRipple.y / window.innerHeight,
        strength: 1,
      };
    }
  }, [clickRipple]);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      pointerRef.current.targetNx = e.clientX / window.innerWidth;
      pointerRef.current.targetNy = e.clientY / window.innerHeight;
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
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
      if (document.hidden) {
        animId = requestAnimationFrame(render);
        return;
      }

      const w = window.innerWidth;
      const h = window.innerHeight;

      pointerRef.current.nx += (pointerRef.current.targetNx - pointerRef.current.nx) * 0.04;
      pointerRef.current.ny += (pointerRef.current.targetNy - pointerRef.current.ny) * 0.04;
      rippleStateRef.current.strength *= 0.94;

      ctx.clearRect(0, 0, w, h);

      const speed = isRunning ? 0.015 : 0.0055;
      const amp =
        (hasAudio ? 1.35 : isRunning ? 1.15 : 0.85) +
        rippleStateRef.current.strength * 0.65;
      phase += speed;

      const driftX = Math.sin(phase * 0.45) * 0.07;
      const driftY = Math.cos(phase * 0.35) * 0.05;

      const halo1X = w * (0.25 + pointerRef.current.nx * 0.35 + driftX);
      const halo1Y = h * (0.3 + pointerRef.current.ny * 0.2 + driftY);
      const haloScale = scene === "aurora" ? 0.72 : 0.5;
      const grad1 = ctx.createRadialGradient(
        halo1X,
        halo1Y,
        0,
        halo1X,
        halo1Y,
        Math.max(w, h) * haloScale
      );

      if (isDark) {
        grad1.addColorStop(
          0,
          scene === "aurora"
            ? "rgba(217, 56, 30, 0.22)"
            : isRunning
            ? "rgba(217, 56, 30, 0.15)"
            : "rgba(217, 56, 30, 0.08)"
        );
        grad1.addColorStop(1, "rgba(11, 11, 13, 0)");
      } else {
        grad1.addColorStop(
          0,
          scene === "aurora"
            ? "rgba(217, 56, 30, 0.16)"
            : isRunning
            ? "rgba(217, 56, 30, 0.11)"
            : "rgba(217, 56, 30, 0.06)"
        );
        grad1.addColorStop(1, "rgba(243, 239, 230, 0)");
      }
      ctx.fillStyle = grad1;
      ctx.fillRect(0, 0, w, h);

      if (rippleStateRef.current.strength > 0.02) {
        const rx = rippleStateRef.current.x * w;
        const ry = rippleStateRef.current.y * h;
        const rRad = (1 - rippleStateRef.current.strength) * 260 + 20;
        ctx.beginPath();
        ctx.arc(rx, ry, rRad, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(217, 56, 30, ${rippleStateRef.current.strength * 0.35})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      if (scene === "topo") {
        const cx = w * (0.48 + (pointerRef.current.nx - 0.5) * 0.12);
        const cy = h * (0.52 + (pointerRef.current.ny - 0.5) * 0.12);
        const rings = 11;

        for (let r = 1; r <= rings; r++) {
          ctx.beginPath();
          const baseRad = r * (Math.min(w, h) * 0.065);
          for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.08) {
            const warp =
              Math.sin(a * 3 + phase + r * 0.4) * 14 * amp +
              Math.cos(a * 2 - phase * 0.8 + r) * 10 * amp;
            const rad = baseRad + warp;
            const x = cx + Math.cos(a) * rad * 1.35;
            const y = cy + Math.sin(a) * rad * 0.85;
            if (a === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
          if (r === 4) {
            ctx.strokeStyle = isDark ? "rgba(217, 56, 30, 0.5)" : "rgba(217, 56, 30, 0.38)";
            ctx.lineWidth = 1.4;
          } else {
            ctx.strokeStyle = isDark
              ? "rgba(244, 241, 234, 0.075)"
              : "rgba(20, 20, 19, 0.075)";
            ctx.lineWidth = 1;
          }
          ctx.stroke();
        }
      } else {
        const ribbonCount = scene === "aurora" ? 10 : 16;
        const baseHorizon = h * (0.64 + (pointerRef.current.ny - 0.5) * 0.05);

        for (let r = 0; r < ribbonCount; r++) {
          const ratio = r / (ribbonCount - 1);
          ctx.beginPath();

          for (let x = 0; x <= w; x += 10) {
            const nx = x / w;
            const distFromCursor = Math.abs(nx - pointerRef.current.nx);
            const cursorLift = Math.exp(-distFromCursor * 5) * 28;

            const wave1 = Math.sin(nx * 3.8 + phase + r * 0.24) * 32 * amp;
            const wave2 = Math.cos(nx * 7.0 - phase * 1.15 + r * 0.15) * 12 * amp;
            const y = baseHorizon + r * 13 + wave1 + wave2 - cursorLift;

            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }

          if (r === 4) {
            ctx.strokeStyle = isDark ? "rgba(217, 56, 30, 0.65)" : "rgba(217, 56, 30, 0.48)";
            ctx.lineWidth = 1.6;
          } else {
            const alpha = (1 - ratio * 0.65) * (isDark ? 0.14 : 0.13);
            ctx.strokeStyle = isDark
              ? `rgba(244, 241, 234, ${alpha})`
              : `rgba(20, 20, 19, ${alpha})`;
            ctx.lineWidth = scene === "aurora" ? 2 : 1;
          }

          ctx.stroke();
        }
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, [isDark, isRunning, hasAudio, scene]);

  return <canvas ref={canvasRef} className="fixed inset-0 w-full h-full pointer-events-none z-0" />;
});

const AnalogChronographDial = memo(function AnalogChronographDial({
  secondsLeft,
  totalSeconds,
  isRunning,
  isDark,
  minutesStr,
  secondsStr,
  breathingActive,
  breathPhase,
  onSelectPreset,
}: {
  secondsLeft: number;
  totalSeconds: number;
  isRunning: boolean;
  isDark: boolean;
  minutesStr: string;
  secondsStr: string;
  breathingActive: boolean;
  breathPhase: "Inhale" | "Hold" | "Exhale";
  onSelectPreset: (mins: number) => void;
}) {
  const size = 256;
  const center = size / 2;
  const radius = 108;
  const circumference = 2 * Math.PI * radius;

  const progress = Math.max(0, Math.min(1, (totalSeconds - secondsLeft) / totalSeconds));
  const strokeDashoffset = circumference * (1 - progress);

  const remainingMinutes = secondsLeft / 60;
  const minuteAngle = (remainingMinutes / 60) * 360;
  const secondAngle = ((secondsLeft % 60) / 60) * 360;

  const breathScale =
    !breathingActive ? 1 : breathPhase === "Inhale" ? 1.12 : breathPhase === "Hold" ? 1.12 : 0.96;

  return (
    <div className="relative flex items-center justify-center select-none my-1">
      <motion.div
        animate={
          breathingActive
            ? { scale: breathScale, opacity: 0.75 }
            : isRunning
            ? { scale: [1, 1.045, 1], opacity: [0.35, 0.65, 0.35] }
            : { scale: 1, opacity: 0.15 }
        }
        transition={
          breathingActive
            ? { duration: 4, ease: "easeInOut" }
            : { duration: 3.2, repeat: Infinity, ease: "easeInOut" }
        }
        className="absolute w-[270px] h-[270px] rounded-full border-2 border-[#D9381E]/55 pointer-events-none"
      />

      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
        <circle
          cx={center}
          cy={center}
          r={radius + 9}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.12}
          strokeWidth={1}
        />

        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.08}
          strokeWidth={4}
        />

        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="#D9381E"
          strokeWidth={4}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          transform={`rotate(-90 ${center} ${center})`}
          style={{ transition: "stroke-dashoffset 0.35s cubic-bezier(0.22, 1, 0.36, 1)" }}
        />

        {Array.from({ length: 60 }).map((_, i) => {
          const angle = (i * 6 * Math.PI) / 180;
          const isMajor = i % 5 === 0;
          const isQuarter = i % 15 === 0;
          const innerR = isQuarter ? radius - 16 : isMajor ? radius - 12 : radius - 7;
          const outerR = radius - 3;

          const x1 = center + innerR * Math.sin(angle);
          const y1 = center - innerR * Math.cos(angle);
          const x2 = center + outerR * Math.sin(angle);
          const y2 = center - outerR * Math.cos(angle);

          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={isQuarter ? "#D9381E" : "currentColor"}
              strokeOpacity={isQuarter ? 0.95 : isMajor ? 0.55 : 0.22}
              strokeWidth={isQuarter ? 2 : isMajor ? 1.5 : 1}
              strokeLinecap="round"
            />
          );
        })}

        {[
          { mins: 60, label: "60", x: center, y: center - radius + 26 },
          { mins: 15, label: "15", x: center + radius - 26, y: center + 3 },
          { mins: 30, label: "30", x: center, y: center + radius - 21 },
          { mins: 45, label: "45", x: center - radius + 26, y: center + 3 },
        ].map((mark) => (
          <text
            key={mark.mins}
            x={mark.x}
            y={mark.y}
            textAnchor="middle"
            onClick={() => onSelectPreset(mark.mins)}
            className="font-swiss-mono text-[10px] fill-current opacity-55 hover:opacity-100 hover:fill-[#D9381E] cursor-pointer transition-opacity"
          >
            {mark.label}
          </text>
        ))}

        <g transform={`rotate(${minuteAngle} ${center} ${center})`}>
          <line
            x1={center}
            y1={center + 14}
            x2={center}
            y2={center - 68}
            stroke="currentColor"
            strokeWidth={3.5}
            strokeLinecap="round"
          />
        </g>

        <g
          transform={`rotate(${secondAngle} ${center} ${center})`}
          style={{ transition: isRunning ? "transform 0.2s linear" : "transform 0.4s ease-out" }}
        >
          <line
            x1={center}
            y1={center + 20}
            x2={center}
            y2={center - 88}
            stroke="#D9381E"
            strokeWidth={1.75}
            strokeLinecap="round"
          />
        </g>

        <circle cx={center} cy={center} r={5.5} fill="#D9381E" />
        <circle cx={center} cy={center} r={2} fill={isDark ? "#0B0B0D" : "#F3EFE6"} />
      </svg>

      <div
        className={`absolute bottom-9 px-3 py-0.5 rounded-full border font-swiss-mono text-xs font-semibold tracking-wider backdrop-blur-md ${
          isDark
            ? "bg-[#0B0B0D]/80 border-white/15 text-[#F4F1EA]"
            : "bg-[#F3EFE6]/85 border-black/15 text-[#141413]"
        }`}
      >
        {breathingActive ? (
          <span className="text-[#D9381E] uppercase text-[10px]">{breathPhase} · 4s</span>
        ) : (
          `${minutesStr}:${secondsStr}`
        )}
      </div>
    </div>
  );
});

export default function App() {
  const [isBooting, setIsBooting] = useState(true);

  const [durationsMin, setDurationsMin] = useState<Record<TimerMode, number>>({
    focus: 25,
    shortBreak: 5,
    longBreak: 15,
  });

  const [mode, setMode] = useState<TimerMode>("focus");
  const [clockFace, setClockFace] = useState<ClockFace>(
    () => (localStorage.getItem("fi_face") as ClockFace) || "analog"
  );
  const [bgScene, setBgScene] = useState<BgScene>(
    () => (localStorage.getItem("fi_scene") as BgScene) || "silk"
  );
  const [sessionTag, setSessionTag] = useState<string>("Deep Work");
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [autoFlow, setAutoFlow] = useState<boolean>(
    () => localStorage.getItem("fi_autoflow") === "true"
  );
  const [justFinishedFocus, setJustFinishedFocus] = useState(false);
  const [clickRipple, setClickRipple] = useState<{
    x: number;
    y: number;
    key: number;
  } | null>(null);

  const [breathingActive, setBreathingActive] = useState(false);
  const [breathPhase, setBreathPhase] = useState<"Inhale" | "Hold" | "Exhale">("Inhale");

  const endTimestampRef = useRef<number | null>(null);

  const [theme, setTheme] = useState<ThemePolarity>(
    () => (localStorage.getItem("fi_theme") as ThemePolarity) || "light"
  );
  const [irisPulse, setIrisPulse] = useState<{
    x: number;
    y: number;
    toDark: boolean;
    key: number;
  } | null>(null);
  const toggleBtnRef = useRef<HTMLButtonElement | null>(null);

  const [islandExpanded, setIslandExpanded] = useState(false);
  const [islandToast, setIslandToast] = useState<IslandToast | null>(null);
  const [liveTimeStr, setLiveTimeStr] = useState(() =>
    new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  );

  // Editable Section Headers
  const [objectivesHeading, setObjectivesHeading] = useState(
    () => localStorage.getItem("fi_obj_heading") || "Objectives"
  );
  const [editingObjHeading, setEditingObjHeading] = useState(false);

  const [mixerHeading, setMixerHeading] = useState(
    () => localStorage.getItem("fi_mix_heading") || "Ambient Mixer"
  );
  const [editingMixHeading, setEditingMixHeading] = useState(false);

  const todayKey = new Date().toISOString().slice(0, 10);
  const dailyGoalMin = 120;
  const [todayMinutes, setTodayMinutes] = useState<number>(() => {
    if (localStorage.getItem("fi_date") !== todayKey) {
      localStorage.setItem("fi_date", todayKey);
      return 0;
    }
    return Number(localStorage.getItem("fi_minutes") || 0);
  });
  const [completedCycles, setCompletedCycles] = useState<number>(() => {
    if (localStorage.getItem("fi_date") !== todayKey) return 0;
    return Number(localStorage.getItem("fi_cycles") || 0);
  });

  const [sessionLog, setSessionLog] = useState<SessionLogItem[]>(() => {
    if (localStorage.getItem("fi_date") !== todayKey) return [];
    const saved = localStorage.getItem("fi_log");
    return saved ? JSON.parse(saved) : [];
  });

  const [scratchpad, setScratchpad] = useState<string>(
    () => localStorage.getItem("fi_scratch") || ""
  );

  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem("fi_tasks");
    return saved
      ? JSON.parse(saved)
      : [
          { id: "1", title: "Ship UI polish", completed: false, blocks: 2 },
          { id: "2", title: "Deep focus session", completed: false, blocks: 1 },
        ];
  });
  const [activeTaskId, setActiveTaskId] = useState<string | null>(
    () => localStorage.getItem("fi_active_task") || "2"
  );
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [showTemplates, setShowTemplates] = useState(false);

  // Customizable & Replaceable Sound Slots
  const [soundSlots, setSoundSlots] = useState<SoundSlot[]>(() => {
    const saved = localStorage.getItem("fi_sound_slots");
    return saved ? JSON.parse(saved) : DEFAULT_SOUND_SLOTS;
  });
  const [editingSlotId, setEditingSlotId] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const presetGainsRef = useRef<Partial<Record<SynthPreset, GainNode>>>({});
  const audioInitializedRef = useRef(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setLiveTimeStr(
        new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      );
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!breathingActive) return;
    let step = 0;
    const phases: ("Inhale" | "Hold" | "Exhale")[] = ["Inhale", "Hold", "Exhale"];
    setBreathPhase("Inhale");
    const timer = setInterval(() => {
      step = (step + 1) % 3;
      setBreathPhase(phases[step]);
    }, 4000);
    return () => clearInterval(timer);
  }, [breathingActive]);

  const playClick = useCallback((pitch = 680) => {
    try {
      const ctx = audioCtxRef.current ?? new AudioContext();
      audioCtxRef.current = ctx;
      if (ctx.state === "suspended") ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(pitch, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(115, ctx.currentTime + 0.028);

      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.028);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.03);
    } catch {
      // Blocked
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("fi_theme", theme);
    localStorage.setItem("fi_face", clockFace);
    localStorage.setItem("fi_scene", bgScene);
    localStorage.setItem("fi_autoflow", String(autoFlow));
    localStorage.setItem("fi_date", todayKey);
    localStorage.setItem("fi_minutes", String(todayMinutes));
    localStorage.setItem("fi_cycles", String(completedCycles));
    localStorage.setItem("fi_log", JSON.stringify(sessionLog));
    localStorage.setItem("fi_scratch", scratchpad);
    localStorage.setItem("fi_tasks", JSON.stringify(tasks));
    localStorage.setItem("fi_obj_heading", objectivesHeading);
    localStorage.setItem("fi_mix_heading", mixerHeading);
    localStorage.setItem("fi_sound_slots", JSON.stringify(soundSlots));
    if (activeTaskId) localStorage.setItem("fi_active_task", activeTaskId);
    else localStorage.removeItem("fi_active_task");
  }, [
    theme,
    clockFace,
    bgScene,
    autoFlow,
    todayKey,
    todayMinutes,
    completedCycles,
    sessionLog,
    scratchpad,
    tasks,
    objectivesHeading,
    mixerHeading,
    soundSlots,
    activeTaskId,
  ]);

  const showIslandNotice = useCallback((label: string, detail: string) => {
    const id = Date.now().toString();
    setIslandToast({ id, label, detail });
    setTimeout(() => {
      setIslandToast((curr) => (curr?.id === id ? null : curr));
    }, 2400);
  }, []);

  const toggleThemePolarity = useCallback(() => {
    playClick(540);
    const nextTheme: ThemePolarity = theme === "light" ? "dark" : "light";
    const rect = toggleBtnRef.current?.getBoundingClientRect();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const y = rect ? rect.top + rect.height / 2 : 40;

    setIrisPulse({ x, y, toDark: nextTheme === "dark", key: Date.now() });
    setTheme(nextTheme);
  }, [theme, playClick]);

  const activeTask = useMemo(
    () => tasks.find((t) => t.id === activeTaskId && !t.completed),
    [tasks, activeTaskId]
  );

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
    Math.min(1, (totalModeSeconds - secondsLeft) / totalModeSeconds)
  );
  const progressPercent = progressRatio * 100;

  const endsAtLabel = useMemo(() => {
    if (secondsLeft <= 0) return null;
    const end = new Date(Date.now() + secondsLeft * 1000);
    return end.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }, [secondsLeft, isRunning]);

  useEffect(() => {
    document.title = isRunning
      ? `${minutes}:${seconds} · ${activeTask?.title || sessionTag}`
      : "Chronograph";

    const favCanvas = document.createElement("canvas");
    favCanvas.width = 32;
    favCanvas.height = 32;
    const fctx = favCanvas.getContext("2d");
    if (fctx) {
      fctx.beginPath();
      fctx.arc(16, 16, 14, 0, Math.PI * 2);
      fctx.fillStyle = theme === "dark" ? "#141413" : "#F3EFE6";
      fctx.fill();

      fctx.beginPath();
      fctx.arc(16, 16, 11, 0, Math.PI * 2);
      fctx.strokeStyle = "rgba(217, 56, 30, 0.25)";
      fctx.lineWidth = 3;
      fctx.stroke();

      if (progressRatio > 0 || isRunning) {
        fctx.beginPath();
        fctx.arc(
          16,
          16,
          11,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * (isRunning ? Math.max(0.06, progressRatio) : progressRatio)
        );
        fctx.strokeStyle = "#D9381E";
        fctx.lineWidth = 3;
        fctx.lineCap = "round";
        fctx.stroke();
      }

      fctx.beginPath();
      fctx.arc(16, 16, 3.5, 0, Math.PI * 2);
      fctx.fillStyle = "#D9381E";
      fctx.fill();

      let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement("link");
        link.rel = "icon";
        document.head.appendChild(link);
      }
      link.href = favCanvas.toDataURL("image/png");
    }
  }, [isRunning, minutes, seconds, activeTask, sessionTag, progressRatio, theme]);

  const switchMode = useCallback(
    (newMode: TimerMode, autoStart = false) => {
      playClick(600);
      setBreathingActive(false);
      endTimestampRef.current = autoStart
        ? Date.now() + durationsMin[newMode] * 60 * 1000
        : null;
      setIsRunning(autoStart);
      setJustFinishedFocus(false);
      setMode(newMode);
      setSecondsLeft(durationsMin[newMode] * 60);
    },
    [durationsMin, playClick]
  );

  const notifyComplete = useCallback(
    (finishedMode: TimerMode) => {
      try {
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(528, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(792, ctx.currentTime + 0.45);
        gain.gain.setValueAtTime(0.22, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 1.2);
      } catch {
        // Blocked
      }

      if ("Notification" in window && Notification.permission === "granted") {
        new Notification(
          finishedMode === "focus" ? "Focus Complete" : "Break Over",
          {
            body:
              finishedMode === "focus"
                ? `+${durationsMin.focus}m logged.`
                : "Ready for your next focus block.",
          }
        );
      }

      if (finishedMode === "focus") {
        const minsLogged = durationsMin.focus;
        const finishedTime = new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
        const nextCycles = completedCycles + 1;
        setTodayMinutes((m) => m + minsLogged);
        setCompletedCycles(nextCycles);
        setSessionLog((prev) => [
          {
            id: Date.now().toString(),
            title: activeTask?.title || sessionTag,
            minutes: minsLogged,
            finishedAt: finishedTime,
          },
          ...prev.slice(0, 6),
        ]);

        if (activeTask && activeTask.blocks && activeTask.blocks > 0) {
          setTasks((prev) =>
            prev.map((t) =>
              t.id === activeTask.id
                ? {
                    ...t,
                    blocks: Math.max(0, (t.blocks || 1) - 1),
                    completed: (t.blocks || 1) - 1 === 0 ? true : t.completed,
                  }
                : t
            )
          );
        }

        const nextBreak: TimerMode = nextCycles % 4 === 0 ? "longBreak" : "shortBreak";
        if (autoFlow) {
          switchMode(nextBreak, true);
          showIslandNotice("Auto-Flow", `Starting ${nextBreak === "longBreak" ? "Long" : "Short"} Break`);
          return;
        }
        setJustFinishedFocus(true);
      } else if (autoFlow) {
        switchMode("focus", true);
        showIslandNotice("Auto-Flow", "Back to Focus");
        return;
      }

      showIslandNotice(
        finishedMode === "focus" ? "Cycle Complete" : "Break Over",
        finishedMode === "focus" ? `+${durationsMin.focus}m logged` : "Ready to focus"
      );
    },
    [
      durationsMin.focus,
      completedCycles,
      activeTask,
      sessionTag,
      autoFlow,
      switchMode,
      showIslandNotice,
    ]
  );

  const toggleRunning = useCallback(() => {
    playClick(isRunning ? 480 : 750);
    setJustFinishedFocus(false);
    setBreathingActive(false);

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

    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [isRunning, mode, notifyComplete]);

  // Multi-preset Web Audio Synthesizer (Rain, Brown, Cafe, 40Hz, Ocean, Pink)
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

    const makeNoiseBuffer = (modeType: Exclude<SynthPreset, "gamma">) => {
      const size = ctx.sampleRate * 4;
      const buf = ctx.createBuffer(1, size, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let last = 0;
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < size; i++) {
        const w = Math.random() * 2 - 1;
        if (modeType === "brown") {
          data[i] = (last + 0.02 * w) / 1.02;
          last = data[i];
          data[i] *= 3.0;
        } else if (modeType === "cafe") {
          data[i] = (last + 0.045 * w) / 1.045;
          last = data[i];
          data[i] *= 2.2;
        } else if (modeType === "ocean") {
          const swell = 0.55 + 0.45 * Math.sin((i / ctx.sampleRate) * 0.55);
          data[i] = ((last + 0.025 * w) / 1.025) * 2.8 * swell;
          last = (last + 0.025 * w) / 1.025;
        } else if (modeType === "pink") {
          b0 = 0.99765 * b0 + w * 0.099046;
          b1 = 0.96300 * b1 + w * 0.2965164;
          b2 = 0.57000 * b2 + w * 1.0526913;
          data[i] = (b0 + b1 + b2 + w * 0.1848) * 0.22;
        } else {
          data[i] = (last + 0.08 * w) / 1.08;
          last = data[i];
          data[i] *= 1.6;
        }
      }
      return buf;
    };

    (["rain", "brown", "cafe", "ocean", "pink"] as const).forEach((ch) => {
      const src = ctx.createBufferSource();
      src.buffer = makeNoiseBuffer(ch);
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = ch === "cafe" ? "bandpass" : "lowpass";
      filter.frequency.value =
        ch === "rain" ? 950 : ch === "cafe" ? 420 : ch === "ocean" ? 340 : ch === "pink" ? 720 : 250;
      const g = ctx.createGain();
      g.gain.value = 0;
      src.connect(filter);
      filter.connect(g);
      g.connect(ctx.destination);
      src.start();
      presetGainsRef.current[ch] = g;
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
    presetGainsRef.current.gamma = gammaGain;

    audioInitializedRef.current = true;
  }, []);

  useEffect(() => {
    const hasAnySound = soundSlots.some((s) => s.volume > 0);
    if (!hasAnySound && !audioInitializedRef.current) return;
    ensureAudioGraph();

    const ctx = audioCtxRef.current;
    if (!ctx) return;

    const aggregated: Record<SynthPreset, number> = {
      rain: 0,
      brown: 0,
      cafe: 0,
      gamma: 0,
      ocean: 0,
      pink: 0,
    };

    soundSlots.forEach((slot) => {
      aggregated[slot.preset] = Math.min(1, aggregated[slot.preset] + slot.volume);
    });

    (Object.keys(aggregated) as SynthPreset[]).forEach((preset) => {
      const node = presetGainsRef.current[preset];
      if (node) {
        const target = isMuted ? 0 : aggregated[preset] * 0.55;
        node.gain.setTargetAtTime(target, ctx.currentTime, 0.08);
      }
    });
  }, [soundSlots, isMuted, ensureAudioGraph]);

  const hasActiveAudio = useMemo(
    () => !isMuted && soundSlots.some((s) => s.volume > 0),
    [soundSlots, isMuted]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.code === "Space") {
        e.preventDefault();
        toggleRunning();
      } else if (e.key.toLowerCase() === "r") {
        playClick(440);
        endTimestampRef.current = null;
        setIsRunning(false);
        setJustFinishedFocus(false);
        setBreathingActive(false);
        setSecondsLeft(durationsMin[mode] * 60);
        showIslandNotice("Reset", `${durationsMin[mode]}:00`);
      } else if (e.key.toLowerCase() === "m") {
        playClick(600);
        setIsMuted((m) => !m);
      } else if (e.key.toLowerCase() === "t") {
        toggleThemePolarity();
      } else if (e.key.toLowerCase() === "c") {
        playClick(650);
        setClockFace((f) => (f === "analog" ? "digital" : "analog"));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleRunning, mode, durationsMin, toggleThemePolarity, playClick, showIslandNotice]);

  const setExactDuration = (mins: number) => {
    playClick(680);
    const clamped = Math.max(1, Math.min(90, mins));
    setDurationsMin((prev) => ({ ...prev, [mode]: clamped }));
    if (!isRunning) {
      setSecondsLeft(clamped * 60);
    } else {
      endTimestampRef.current = Date.now() + clamped * 60 * 1000;
      setSecondsLeft(clamped * 60);
    }
    showIslandNotice("Timer Set", `${clamped} minutes`);
  };

  const adjustCurrentDuration = (delta: number) => {
    setExactDuration(durationsMin[mode] + delta);
  };

  // Sound Slot Actions
  const toggleSlotMute = (slotId: string) => {
    playClick(620);
    setIsMuted(false);
    setSoundSlots((prev) =>
      prev.map((s) =>
        s.id === slotId ? { ...s, volume: s.volume > 0 ? 0 : 0.45 } : s
      )
    );
  };

  const updateSlot = (slotId: string, patch: Partial<SoundSlot>) => {
    setIsMuted(false);
    setSoundSlots((prev) =>
      prev.map((s) => (s.id === slotId ? { ...s, ...patch } : s))
    );
  };

  const applyMixerPreset = (presetName: "rainyCafe" | "deepFocus" | "silence") => {
    playClick(640);
    setIsMuted(false);
    if (presetName === "silence") {
      setSoundSlots((prev) => prev.map((s) => ({ ...s, volume: 0 })));
      return;
    }
    if (presetName === "rainyCafe") {
      setSoundSlots([
        { id: "slot-1", label: "Rain", preset: "rain", volume: 0.5 },
        { id: "slot-2", label: "Cafe", preset: "cafe", volume: 0.35 },
        { id: "slot-3", label: "Brown", preset: "brown", volume: 0 },
        { id: "slot-4", label: "40Hz", preset: "gamma", volume: 0 },
      ]);
      showIslandNotice("Mixer", "Rainy Cafe loaded");
    } else {
      setSoundSlots([
        { id: "slot-1", label: "Brown", preset: "brown", volume: 0.5 },
        { id: "slot-2", label: "40Hz", preset: "gamma", volume: 0.25 },
        { id: "slot-3", label: "Ocean", preset: "ocean", volume: 0 },
        { id: "slot-4", label: "Pink", preset: "pink", volume: 0 },
      ]);
      showIslandNotice("Mixer", "Deep Focus loaded");
    }
  };

  // Task Actions
  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTaskTitle.trim();
    if (!trimmed) return;
    playClick(720);
    const task: Task = {
      id: Date.now().toString(),
      title: trimmed,
      completed: false,
      blocks: 1,
    };
    setTasks((prev) => [task, ...prev]);
    setActiveTaskId(task.id);
    setNewTaskTitle("");
    showIslandNotice("Pinned", trimmed);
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

  const moveTask = (id: string, dir: -1 | 1) => {
    playClick(600);
    setTasks((prev) => {
      const idx = prev.findIndex((t) => t.id === id);
      if (idx < 0) return prev;
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const cycleTaskBlocks = (id: string) => {
    playClick(650);
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, blocks: ((t.blocks || 1) % 4) + 1 } : t
      )
    );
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

  const replaceAllTasks = (items: string[], label: string) => {
    playClick(680);
    const next: Task[] = items.map((title, idx) => ({
      id: `${Date.now()}-${idx}`,
      title,
      completed: false,
      blocks: 1,
    }));
    setTasks(next);
    setActiveTaskId(next[0]?.id || null);
    setShowTemplates(false);
    showIslandNotice("Replaced", label);
  };

  const copySessionMarkdown = () => {
    playClick(700);
    const lines = [
      `### Focus Log — ${todayKey} (${todayMinutes}m total)`,
      ...sessionLog.map((s) => `- **${s.minutes}m** · ${s.title} (${s.finishedAt})`),
    ];
    navigator.clipboard?.writeText(lines.join("\n"));
    showIslandNotice("Copied", "Markdown log copied");
  };

  const isDark = theme === "dark";
  const glyphDots = 24;
  const litGlyphCount = Math.round((progressPercent / 100) * glyphDots);
  const goalPercent = Math.min(100, Math.round((todayMinutes / dailyGoalMin) * 100));

  const cardSurfaceClass = isDark
    ? "bg-[#141417]/65 border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
    : "bg-white/55 border-black/10 shadow-[0_20px_50px_rgba(20,20,19,0.06)]";

  return (
    <div
      onClick={(e) => {
        if ((e.target as HTMLElement).tagName === "DIV") {
          setClickRipple({ x: e.clientX, y: e.clientY, key: Date.now() });
        }
      }}
      className={`relative min-h-screen w-full flex flex-col justify-between transition-colors duration-500 overflow-hidden ${
        isDark ? "bg-[#0B0B0D] text-[#F4F1EA]" : "bg-[#F3EFE6] text-[#141413]"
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

      <AnimatePresence>
        {irisPulse && (
          <motion.div
            key={irisPulse.key}
            initial={{
              clipPath: `circle(0px at ${irisPulse.x}px ${irisPulse.y}px)`,
              opacity: 0.45,
            }}
            animate={{
              clipPath: `circle(150vmax at ${irisPulse.x}px ${irisPulse.y}px)`,
              opacity: 0,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            onAnimationComplete={() => setIrisPulse(null)}
            className="fixed inset-0 pointer-events-none z-40"
            style={{ backgroundColor: irisPulse.toDark ? "#0B0B0D" : "#F3EFE6" }}
          />
        )}
      </AnimatePresence>

      <UpgradedLiveCanvas
        isDark={isDark}
        isRunning={isRunning}
        hasAudio={hasActiveAudio}
        scene={bgScene}
        clickRipple={clickRipple}
      />

      {/* iOS FLUID MORPHING DYNAMIC ISLAND */}
      <motion.div
        initial={{ y: -32, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ ...IOS_FLUID_SPRING, delay: 1.15 }}
        className="fixed top-4 left-0 right-0 z-50 flex flex-col items-center pointer-events-none px-4 gap-2"
      >
        <motion.div
          layout
          onClick={() => {
            playClick(600);
            setIslandExpanded((e) => !e);
          }}
          transition={IOS_FLUID_SPRING}
          className={`pointer-events-auto cursor-pointer border shadow-xl transition-colors ${
            islandExpanded
              ? `rounded-[26px] w-full max-w-[330px] p-4 ${
                  isDark
                    ? "ios-frosted-light text-[#141413]"
                    : "ios-frosted-dark text-[#F4F1EA]"
                }`
              : `rounded-full px-4 py-2 ${
                  isDark
                    ? "bg-[#F4F1EA] text-[#141413] border-[#F4F1EA]"
                    : "bg-[#141413] text-[#F4F1EA] border-[#141413]"
                }`
          }`}
        >
          <motion.div layout className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="relative flex h-2 w-2 shrink-0">
                {isRunning && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D9381E] opacity-80" />
                )}
                <span
                  className={`relative inline-flex rounded-full h-2 w-2 ${
                    isRunning ? "bg-[#D9381E]" : "bg-current opacity-40"
                  }`}
                />
              </span>

              <span className="font-swiss-mono text-[11px] tracking-wide truncate max-w-[190px] sm:max-w-[230px]">
                {justFinishedFocus
                  ? "Session complete"
                  : !isRunning
                  ? activeTask
                    ? activeTask.title
                    : `${sessionTag} · Ready`
                  : `${minutes}:${seconds} · ${activeTask ? activeTask.title : sessionTag}`}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {hasActiveAudio && (
                <div className="flex items-end gap-0.5 h-2.5">
                  {[0.4, 1, 0.55, 0.9].map((h, idx) => (
                    <motion.span
                      key={idx}
                      animate={{ height: ["2px", `${h * 10}px`, "3px"] }}
                      transition={{
                        duration: 0.45 + idx * 0.14,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="w-0.5 rounded-full bg-[#D9381E]"
                    />
                  ))}
                </div>
              )}

              {isRunning && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleRunning();
                  }}
                  className="rounded-full bg-[#D9381E] text-white px-2.5 py-0.5 font-swiss-sans text-[10px] font-semibold"
                >
                  Pause
                </button>
              )}

              {justFinishedFocus && !isRunning && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    switchMode(completedCycles % 4 === 0 ? "longBreak" : "shortBreak", true);
                  }}
                  className="rounded-full bg-[#D9381E] text-white px-2.5 py-0.5 font-swiss-sans text-[10px] font-semibold flex items-center gap-1"
                >
                  Break <ArrowRight className="w-2.5 h-2.5" />
                </button>
              )}
            </div>
          </motion.div>

          <AnimatePresence>
            {islandExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={IOS_FLUID_SPRING}
                className="overflow-hidden"
              >
                <div className="mt-3 pt-3 border-t border-current/15 space-y-2.5 font-swiss-mono text-[11px]">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-xl bg-current/5 p-2">
                      <div className="opacity-55 text-[9px]">GOAL</div>
                      <div className="text-xs font-semibold mt-0.5">
                        {todayMinutes}/{dailyGoalMin}m
                      </div>
                    </div>
                    <div className="rounded-xl bg-current/5 p-2">
                      <div className="opacity-55 text-[9px]">CYCLES</div>
                      <div className="text-xs font-semibold mt-0.5 text-[#D9381E]">
                        {completedCycles}
                      </div>
                    </div>
                    <div className="rounded-xl bg-current/5 p-2">
                      <div className="opacity-55 text-[9px]">FINISH</div>
                      <div className="text-xs font-semibold mt-0.5">
                        {endsAtLabel || "--:--"}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-1 pt-1">
                    {SESSION_TAGS.map((tag) => (
                      <button
                        key={tag}
                        onClick={(e) => {
                          e.stopPropagation();
                          playClick(640);
                          setSessionTag(tag);
                        }}
                        className={`flex-1 py-1 rounded-full text-[9px] font-swiss-sans font-medium transition ${
                          sessionTag === tag
                            ? "bg-[#D9381E] text-white"
                            : "bg-current/5 opacity-70 hover:opacity-100"
                        }`}
                      >
                        {tag}
                      </button>
                    ))}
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
              initial={{ opacity: 0, y: -12, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.92 }}
              transition={IOS_FLUID_SPRING}
              className={`rounded-full px-3.5 py-1 border shadow-md flex items-center gap-2 font-swiss-sans text-[11px] ${
                isDark
                  ? "ios-frosted-light text-[#141413]"
                  : "ios-frosted-dark text-[#F4F1EA]"
              }`}
            >
              <Bell className="w-3 h-3 text-[#D9381E]" />
              <span className="font-semibold">{islandToast.label}</span>
              <span className="opacity-40">·</span>
              <span className="opacity-85 truncate max-w-[150px]">{islandToast.detail}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* HEADER BAR */}
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...IOS_FLUID_SPRING, delay: 1.2 }}
        className="relative z-10 w-full max-w-6xl mx-auto px-6 sm:px-10 pt-16 sm:pt-7 pb-4 flex items-center justify-between border-b border-current/12"
      >
        <div className="flex items-center gap-2.5 font-swiss-mono text-[11px] tracking-[0.16em] uppercase opacity-80">
          <span className="font-semibold">CHRONOGRAPH</span>
          <span>/</span>
          <span className="text-[#D9381E] font-medium">{sessionTag}</span>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3.5">
          <div
            className="hidden sm:flex items-center gap-2 font-swiss-mono text-[10px] opacity-80"
            title={`Daily Goal: ${todayMinutes} / ${dailyGoalMin} mins`}
          >
            <svg width="18" height="18" viewBox="0 0 20 20">
              <circle
                cx="10"
                cy="10"
                r="8"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.2"
                strokeWidth="2.5"
              />
              <circle
                cx="10"
                cy="10"
                r="8"
                fill="none"
                stroke="#D9381E"
                strokeWidth="2.5"
                strokeDasharray={50.26}
                strokeDashoffset={50.26 * (1 - goalPercent / 100)}
                transform="rotate(-90 10 10)"
                strokeLinecap="round"
              />
            </svg>
            <span>
              {todayMinutes}/{dailyGoalMin}m
            </span>
          </div>

          <span className="hidden md:inline font-swiss-mono text-[11px] opacity-45">
            {liveTimeStr}
          </span>

          <button
            onClick={() => {
              playClick(620);
              const order: BgScene[] = ["silk", "aurora", "topo"];
              const next = order[(order.indexOf(bgScene) + 1) % order.length];
              setBgScene(next);
              showIslandNotice("Canvas", next.toUpperCase());
            }}
            className="flex items-center gap-1.5 rounded-full border border-current/20 bg-current/[0.04] px-3 py-1 hover:border-current/45 transition font-swiss-mono text-[10px] tracking-widest uppercase"
            title="Switch Live Canvas"
          >
            <Layers className="w-3 h-3 text-[#D9381E]" />
            <span>{bgScene}</span>
          </button>

          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={() => {
              playClick(640);
              setClockFace((f) => (f === "analog" ? "digital" : "analog"));
            }}
            className="flex items-center gap-1.5 rounded-full border border-current/20 bg-current/[0.04] px-3 py-1 hover:border-current/45 transition font-swiss-mono text-[10px] tracking-widest uppercase"
            title="Switch Clock Face (C)"
          >
            {clockFace === "analog" ? (
              <>
                <Disc className="w-3 h-3 text-[#D9381E]" />
                <span>DIAL</span>
              </>
            ) : (
              <>
                <Clock className="w-3 h-3 text-[#D9381E]" />
                <span>DIGITS</span>
              </>
            )}
          </motion.button>

          <motion.button
            ref={toggleBtnRef}
            whileTap={{ scale: 0.92 }}
            onClick={toggleThemePolarity}
            className="flex items-center gap-2 rounded-full border border-current/20 bg-current/[0.04] pl-2 pr-3 py-1 hover:border-current/45 transition"
            title="Switch Theme (T)"
          >
            <span className="relative w-4 h-4 rounded-full border border-current/40 overflow-hidden flex items-center justify-center">
              <motion.span
                animate={{
                  x: isDark ? 0 : 7,
                  backgroundColor: isDark ? "#F4F1EA" : "#141413",
                }}
                transition={IOS_FLUID_SPRING}
                className="w-3.5 h-3.5 rounded-full block"
              />
            </span>
            <span className="font-swiss-mono text-[10px] tracking-widest uppercase font-medium">
              {isDark ? "INK" : "PAPER"}
            </span>
          </motion.button>
        </div>
      </motion.header>

      {/* FROSTED BENTO WORKSPACE */}
      <main className="relative z-10 w-full max-w-6xl mx-auto px-6 sm:px-10 py-6 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* LEFT BENTO CARD: TIMER & DIAL */}
        <motion.section
          initial={{ opacity: 0, y: 22, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ ...IOS_FLUID_SPRING, delay: 1.25 }}
          className={`lg:col-span-6 rounded-[28px] border backdrop-blur-md p-6 sm:p-8 flex flex-col justify-between space-y-5 transition-colors ${cardSurfaceClass}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-full bg-current/[0.06] p-1">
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
                          ? "text-[#141413]"
                          : "text-[#F4F1EA]"
                        : "opacity-65 hover:opacity-100"
                    }`}
                  >
                    {active && (
                      <motion.div
                        layoutId="bentoModePill"
                        transition={IOS_FLUID_SPRING}
                        className={`absolute inset-0 rounded-full -z-10 ${
                          isDark ? "bg-[#F4F1EA]" : "bg-[#141413]"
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
                showIslandNotice("Auto-Flow", !autoFlow ? "Enabled" : "Off");
              }}
              className={`px-3 py-1 rounded-full border font-swiss-mono text-[10px] uppercase tracking-wider transition ${
                autoFlow
                  ? "border-[#D9381E] bg-[#D9381E]/15 text-[#D9381E] font-semibold"
                  : "border-current/15 opacity-55 hover:opacity-100"
              }`}
              title="Automatically advance Focus → Break → Focus"
            >
              Auto {autoFlow ? "On" : "Off"}
            </button>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="font-swiss-mono text-[10px] uppercase tracking-[0.18em] opacity-55">
                Focusing On
              </span>
              <div className="flex items-center gap-1 font-swiss-mono text-[10px]">
                <button
                  onClick={() => adjustCurrentDuration(-5)}
                  className="px-2 py-0.5 rounded-full bg-current/[0.06] hover:bg-current/15 transition"
                >
                  -5m
                </button>
                <button
                  onClick={() => adjustCurrentDuration(5)}
                  className="px-2 py-0.5 rounded-full bg-current/[0.06] hover:bg-current/15 transition"
                >
                  +5m
                </button>
              </div>
            </div>

            <motion.h1
              key={activeTask?.id || "empty"}
              initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={IOS_FLUID_SPRING}
              className="font-editorial italic text-2xl sm:text-3xl leading-snug line-clamp-2 break-words mb-3"
            >
              {activeTask ? activeTask.title : `${sessionTag} Session`}
            </motion.h1>

            <AnimatePresence mode="wait">
              {clockFace === "analog" ? (
                <motion.div
                  key="analog"
                  initial={{ opacity: 0, scale: 0.92, filter: "blur(6px)" }}
                  animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, scale: 0.92, filter: "blur(6px)" }}
                  transition={IOS_FLUID_SPRING}
                  className="flex flex-col items-center"
                >
                  <AnalogChronographDial
                    secondsLeft={secondsLeft}
                    totalSeconds={totalModeSeconds}
                    isRunning={isRunning}
                    isDark={isDark}
                    minutesStr={minutes}
                    secondsStr={seconds}
                    breathingActive={breathingActive}
                    breathPhase={breathPhase}
                    onSelectPreset={setExactDuration}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="digital"
                  initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -10, filter: "blur(6px)" }}
                  transition={IOS_FLUID_SPRING}
                  className="py-7"
                >
                  <div className="font-swiss-mono font-semibold text-6xl sm:text-7xl leading-none tracking-tight flex items-center justify-center">
                    <RollingDigit value={minutes[0]} />
                    <RollingDigit value={minutes[1]} />
                    <span className={isRunning ? "animate-pulse mx-1" : "mx-1"}>:</span>
                    <RollingDigit value={seconds[0]} />
                    <RollingDigit value={seconds[1]} />
                  </div>

                  <div className="mt-7 flex items-center justify-between gap-1">
                    {Array.from({ length: glyphDots }).map((_, idx) => {
                      const isElapsed = idx < litGlyphCount;
                      const isHead = isRunning && idx === litGlyphCount;
                      return (
                        <span
                          key={idx}
                          className={`h-1.5 w-1.5 rounded-full transition-all duration-300 ${
                            isHead
                              ? "bg-[#D9381E] scale-125 shadow-[0_0_8px_#D9381E]"
                              : isElapsed
                              ? "bg-[#D9381E]"
                              : "bg-current opacity-20"
                          }`}
                        />
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-swiss-mono text-[10px]">
              <div className="flex items-center gap-1">
                {FOCUS_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    onClick={() => setExactDuration(preset)}
                    className={`px-2 py-0.5 rounded-full border transition ${
                      durationsMin[mode] === preset
                        ? "border-current/40 bg-current/10 font-semibold"
                        : "border-transparent opacity-55 hover:opacity-100"
                    }`}
                  >
                    {preset}m
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5" title="4-Cycle Long Break Chain">
                {[0, 1, 2, 3].map((dot) => {
                  const filled = dot < completedCycles % 4;
                  return (
                    <span
                      key={dot}
                      className={`w-2 h-2 rounded-full transition-colors ${
                        filled ? "bg-[#D9381E]" : "bg-current/20"
                      }`}
                    />
                  );
                })}
              </div>

              {endsAtLabel && (
                <span className="opacity-55 uppercase tracking-wider">
                  Ends {endsAtLabel}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <motion.button
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.96 }}
              transition={IOS_FLUID_SPRING}
              onClick={toggleRunning}
              className="flex-1 rounded-full bg-[#D9381E] text-white py-3.5 px-6 font-swiss-sans text-xs font-semibold flex items-center justify-center gap-2 shadow-xl shadow-[#D9381E]/25 hover:opacity-95 transition"
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isRunning ? "Pause" : mode === "focus" ? "Start Focus" : "Start Break"}
            </motion.button>

            {mode !== "focus" && (
              <motion.button
                whileTap={{ scale: 0.94 }}
                onClick={() => {
                  playClick(600);
                  setBreathingActive((b) => !b);
                }}
                className={`rounded-full border px-4 py-3.5 font-swiss-sans text-xs font-medium flex items-center gap-1.5 transition ${
                  breathingActive
                    ? "border-[#D9381E] bg-[#D9381E]/15 text-[#D9381E]"
                    : "border-current/15 bg-current/[0.04] hover:bg-current/10"
                }`}
                title="4-4-4 Box Breathing Guide"
              >
                <Wind className="w-4 h-4" />
                <span>{breathingActive ? "Stop" : "Breathe"}</span>
              </motion.button>
            )}

            <motion.button
              whileTap={{ scale: 0.9, rotate: -60 }}
              transition={IOS_FLUID_SPRING}
              onClick={() => {
                playClick(440);
                endTimestampRef.current = null;
                setIsRunning(false);
                setJustFinishedFocus(false);
                setBreathingActive(false);
                setSecondsLeft(durationsMin[mode] * 60);
                showIslandNotice("Reset", `${durationsMin[mode]}:00`);
              }}
              className="rounded-full border border-current/15 bg-current/[0.04] p-3.5 hover:bg-current/10 transition"
              title="Reset (R)"
            >
              <RotateCcw className="w-4 h-4" />
            </motion.button>
          </div>
        </motion.section>

        {/* RIGHT BENTO STACK: CUSTOMIZABLE, EDITABLE & REPLACEABLE */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          {/* OBJECTIVES CARD */}
          <motion.section
            initial={{ opacity: 0, y: 22, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ ...IOS_FLUID_SPRING, delay: 1.32 }}
            className={`rounded-[28px] border backdrop-blur-md p-6 flex-1 flex flex-col justify-between transition-colors ${cardSurfaceClass}`}
          >
            <div>
              {/* Editable Card Title + Replace Templates Bar */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-1.5">
                  {editingObjHeading ? (
                    <input
                      autoFocus
                      value={objectivesHeading}
                      onChange={(e) => setObjectivesHeading(e.target.value)}
                      onBlur={() => {
                        if (!objectivesHeading.trim()) setObjectivesHeading("Objectives");
                        setEditingObjHeading(false);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") setEditingObjHeading(false);
                      }}
                      className="bg-transparent border-b border-current font-swiss-mono text-[11px] uppercase tracking-[0.16em] outline-none w-36"
                    />
                  ) : (
                    <button
                      onClick={() => setEditingObjHeading(true)}
                      title="Click to rename section"
                      className="font-swiss-mono text-[11px] uppercase tracking-[0.16em] opacity-70 hover:opacity-100 flex items-center gap-1.5 transition"
                    >
                      <span>
                        {objectivesHeading} ({openTaskCount})
                      </span>
                      <Pencil className="w-2.5 h-2.5 opacity-45" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      playClick(620);
                      setShowTemplates((s) => !s);
                    }}
                    className={`flex items-center gap-1 font-swiss-mono text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full border transition ${
                      showTemplates
                        ? "border-[#D9381E] text-[#D9381E] bg-[#D9381E]/10"
                        : "border-current/15 opacity-60 hover:opacity-100"
                    }`}
                    title="Replace task list with a template"
                  >
                    <RefreshCw className="w-2.5 h-2.5" /> Replace
                  </button>

                  {completedTaskCount > 0 && (
                    <button
                      onClick={() => {
                        playClick(460);
                        setTasks((prev) => prev.filter((t) => !t.completed));
                        showIslandNotice("Cleared", "Completed tasks removed");
                      }}
                      className="font-swiss-mono text-[9px] uppercase tracking-wider opacity-55 hover:opacity-100 hover:text-[#D9381E] transition"
                    >
                      Clear ({completedTaskCount})
                    </button>
                  )}
                </div>
              </div>

              {/* 1-Click Replace Templates Drawer */}
              <AnimatePresence>
                {showTemplates && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={IOS_FLUID_SPRING}
                    className="overflow-hidden mb-3"
                  >
                    <div className="rounded-2xl border border-current/10 bg-current/[0.03] p-2.5 flex flex-wrap items-center gap-1.5">
                      <span className="font-swiss-mono text-[9px] uppercase opacity-50 mr-1">
                        Presets:
                      </span>
                      {TASK_TEMPLATES.map((tpl) => (
                        <button
                          key={tpl.name}
                          onClick={() => replaceAllTasks(tpl.items, tpl.name)}
                          className="px-2.5 py-1 rounded-full bg-current/[0.06] hover:bg-[#D9381E] hover:text-white font-swiss-sans text-[11px] font-medium transition"
                        >
                          {tpl.name}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={addTask} className="flex gap-2 mb-3">
                <input
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Add a task and press Enter..."
                  className="flex-1 bg-transparent border-b border-current/25 py-2 font-swiss-sans text-sm placeholder:opacity-45 focus:border-current outline-none transition-colors"
                />
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  type="submit"
                  className={`rounded-full p-2 transition ${
                    isDark ? "bg-[#F4F1EA] text-[#141413]" : "bg-[#141413] text-[#F4F1EA]"
                  }`}
                >
                  <Plus className="w-4 h-4" />
                </motion.button>
              </form>

              <div className="divide-y divide-current/10 max-h-[185px] overflow-y-auto pr-1">
                <AnimatePresence initial={false}>
                  {sortedTasks.map((task, index) => {
                    const isPinned = task.id === activeTaskId && !task.completed;
                    const isEditing = editingTaskId === task.id;
                    return (
                      <motion.div
                        key={task.id}
                        layout
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={IOS_FLUID_SPRING}
                        className="group flex items-center justify-between gap-2 py-2.5"
                      >
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <button
                            onClick={() => toggleTask(task.id)}
                            className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition ${
                              task.completed
                                ? "bg-[#D9381E] border-[#D9381E] text-white"
                                : "border-current/35 hover:border-current"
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
                              className="flex-1 bg-transparent border-b border-[#D9381E] font-swiss-sans text-sm outline-none"
                            />
                          ) : (
                            <span
                              onClick={() => {
                                if (!task.completed) {
                                  playClick(620);
                                  setActiveTaskId(task.id);
                                  showIslandNotice("Pinned", task.title);
                                }
                              }}
                              onDoubleClick={() => {
                                setEditingTaskId(task.id);
                                setEditingTitle(task.title);
                              }}
                              title="Click to pin · Double-click to edit"
                              className={`font-swiss-sans text-sm truncate cursor-pointer transition-opacity ${
                                task.completed ? "line-through opacity-40" : "font-medium"
                              }`}
                            >
                              {task.title}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          {!task.completed && (
                            <>
                              {/* Reorder Up/Down on Hover */}
                              <div className="hidden sm:flex items-center opacity-0 group-hover:opacity-70 transition-opacity">
                                <button
                                  onClick={() => moveTask(task.id, -1)}
                                  disabled={index === 0}
                                  className="p-0.5 hover:text-[#D9381E] disabled:opacity-25"
                                  title="Move Up"
                                >
                                  <ArrowUp className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={() => moveTask(task.id, 1)}
                                  className="p-0.5 hover:text-[#D9381E]"
                                  title="Move Down"
                                >
                                  <ArrowDown className="w-3 h-3" />
                                </button>
                              </div>

                              {/* Explicit Edit Button */}
                              <button
                                onClick={() => {
                                  setEditingTaskId(task.id);
                                  setEditingTitle(task.title);
                                }}
                                className="p-1 opacity-45 hover:opacity-100 hover:text-[#D9381E] transition"
                                title="Edit task"
                              >
                                <Pencil className="w-3 h-3" />
                              </button>

                              <button
                                onClick={() => cycleTaskBlocks(task.id)}
                                className="px-1.5 py-0.5 rounded-full bg-current/[0.05] font-swiss-mono text-[9px] opacity-65 hover:opacity-100 transition"
                                title="Estimated focus blocks"
                              >
                                {task.blocks || 1}×
                              </button>

                              <button
                                onClick={() => {
                                  playClick(620);
                                  setActiveTaskId(task.id);
                                  showIslandNotice("Pinned", task.title);
                                }}
                                className={`px-2.5 py-0.5 rounded-full font-swiss-sans text-[10px] font-medium transition ${
                                  isPinned
                                    ? "bg-[#D9381E] text-white"
                                    : "bg-current/[0.06] opacity-70 hover:opacity-100"
                                }`}
                              >
                                {isPinned ? "Active" : "Pin"}
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => deleteTask(task.id)}
                            className="p-1 opacity-40 hover:opacity-100 hover:text-[#D9381E] transition"
                            title="Delete task"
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

            <div className="mt-4 pt-3 border-t border-current/10 flex items-center justify-between gap-2">
              <input
                value={scratchpad}
                onChange={(e) => setScratchpad(e.target.value)}
                placeholder="Quick scratchpad · park a thought without breaking flow..."
                className="flex-1 bg-transparent font-swiss-sans text-xs placeholder:opacity-45 outline-none"
              />
              {scratchpad && (
                <button
                  onClick={() => setScratchpad("")}
                  className="font-swiss-mono text-[9px] uppercase opacity-45 hover:opacity-100"
                >
                  Clear
                </button>
              )}
            </div>
          </motion.section>

          {/* CUSTOMIZABLE & REPLACEABLE AMBIENT MIXER CARD */}
          <motion.section
            initial={{ opacity: 0, y: 22, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ ...IOS_FLUID_SPRING, delay: 1.4 }}
            className={`rounded-[28px] border backdrop-blur-md p-6 space-y-4 transition-colors ${cardSurfaceClass}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {hasActiveAudio ? (
                  <Volume2 className="w-3.5 h-3.5 text-[#D9381E]" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 opacity-65" />
                )}

                {editingMixHeading ? (
                  <input
                    autoFocus
                    value={mixerHeading}
                    onChange={(e) => setMixerHeading(e.target.value)}
                    onBlur={() => {
                      if (!mixerHeading.trim()) setMixerHeading("Ambient Mixer");
                      setEditingMixHeading(false);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") setEditingMixHeading(false);
                    }}
                    className="bg-transparent border-b border-current font-swiss-mono text-[10px] uppercase tracking-[0.16em] outline-none w-36"
                  />
                ) : (
                  <button
                    onClick={() => setEditingMixHeading(true)}
                    title="Click to rename mixer"
                    className="font-swiss-mono text-[10px] uppercase tracking-[0.16em] opacity-70 hover:opacity-100 flex items-center gap-1.5 transition"
                  >
                    <span>{mixerHeading}</span>
                    <Pencil className="w-2.5 h-2.5 opacity-45" />
                  </button>
                )}
              </div>

              {/* Quick Replace Mixer Presets */}
              <div className="flex items-center gap-1.5 font-swiss-mono text-[9px]">
                <button
                  onClick={() => applyMixerPreset("rainyCafe")}
                  className="px-2 py-0.5 rounded-full bg-current/[0.05] hover:bg-current/15 transition"
                >
                  Rainy Cafe
                </button>
                <button
                  onClick={() => applyMixerPreset("deepFocus")}
                  className="px-2 py-0.5 rounded-full bg-current/[0.05] hover:bg-current/15 transition"
                >
                  Deep Focus
                </button>
                {soundSlots.some((s) => s.volume > 0) && (
                  <button
                    onClick={() => applyMixerPreset("silence")}
                    className="px-2 py-0.5 rounded-full text-[#D9381E] hover:bg-[#D9381E]/10 transition"
                  >
                    Mute
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {soundSlots.map((slot) => {
                const active = slot.volume > 0 && !isMuted;
                const isCustomizing = editingSlotId === slot.id;
                return (
                  <div
                    key={slot.id}
                    className={`rounded-2xl border p-3 transition flex flex-col justify-between ${
                      active
                        ? "border-[#D9381E]/55 bg-[#D9381E]/[0.08]"
                        : "border-current/10 bg-current/[0.02]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-2">
                      <button
                        onClick={() => toggleSlotMute(slot.id)}
                        className="font-swiss-sans text-xs font-medium truncate text-left flex-1"
                        title="Toggle sound"
                      >
                        {slot.label}
                      </button>

                      <button
                        onClick={() => {
                          playClick(620);
                          setEditingSlotId(isCustomizing ? null : slot.id);
                        }}
                        className={`p-1 rounded-full transition ${
                          isCustomizing
                            ? "text-[#D9381E] bg-[#D9381E]/15"
                            : "opacity-45 hover:opacity-100"
                        }`}
                        title="Customize label or replace sound"
                      >
                        <SlidersHorizontal className="w-3 h-3" />
                      </button>
                    </div>

                    {isCustomizing ? (
                      <div className="space-y-1.5 pt-0.5">
                        <input
                          value={slot.label}
                          onChange={(e) => updateSlot(slot.id, { label: e.target.value })}
                          placeholder="Label"
                          className="w-full bg-current/[0.06] rounded px-1.5 py-0.5 font-swiss-sans text-[11px] outline-none"
                        />
                        <select
                          value={slot.preset}
                          onChange={(e) => {
                            const nextPreset = e.target.value as SynthPreset;
                            const found = SYNTH_OPTIONS.find((o) => o.value === nextPreset);
                            updateSlot(slot.id, {
                              preset: nextPreset,
                              label: found ? found.name.split(" ")[0] : slot.label,
                              volume: slot.volume > 0 ? slot.volume : 0.45,
                            });
                          }}
                          className={`w-full rounded px-1 py-0.5 font-swiss-mono text-[10px] outline-none ${
                            isDark ? "bg-[#1C1C20] text-[#F4F1EA]" : "bg-white text-[#141413]"
                          }`}
                        >
                          {SYNTH_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={slot.volume}
                        onChange={(e) =>
                          updateSlot(slot.id, { volume: Number(e.target.value) })
                        }
                        className="w-full accent-[#D9381E] cursor-pointer h-1"
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {sessionLog.length > 0 && (
              <div className="pt-3 border-t border-current/10">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-swiss-mono text-[10px] uppercase tracking-[0.16em] opacity-55">
                    Completed Today ({completedCycles})
                  </span>
                  <button
                    onClick={copySessionMarkdown}
                    className="flex items-center gap-1 font-swiss-mono text-[9px] uppercase tracking-wider opacity-60 hover:opacity-100 hover:text-[#D9381E] transition"
                  >
                    <Copy className="w-2.5 h-2.5" /> Copy Log
                  </button>
                </div>
                <div className="space-y-1">
                  {sessionLog.slice(0, 2).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between font-swiss-mono text-[10px] opacity-75"
                    >
                      <span className="truncate max-w-[260px]">
                        <span className="text-[#D9381E] font-semibold">{item.minutes}m</span> ·{" "}
                        {item.title}
                      </span>
                      <span className="opacity-55 shrink-0">{item.finishedAt}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.section>
        </div>
      </main>

      {/* WIDE FOOTER */}
      <footer className="relative z-10 w-full max-w-6xl mx-auto px-6 sm:px-10 py-4 border-t border-current/12 flex flex-wrap items-center justify-between gap-2 font-swiss-mono text-[10px] opacity-55">
        <span>
          Space · Start/Pause &nbsp;·&nbsp; C · Dial/Digits &nbsp;·&nbsp; R · Reset &nbsp;·&nbsp; T · Theme &nbsp;·&nbsp; M · Mute
        </span>
        <span className="flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-[#D9381E]" /> FOCUS ISLAND
        </span>
      </footer>
    </div>
  );
}