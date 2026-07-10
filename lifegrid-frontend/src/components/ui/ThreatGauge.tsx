import { useMemo } from "react";
import { motion } from "framer-motion";

interface ThreatGaugeProps {
  score: number; // 0-100
  size?: number;
  label?: string;
}

function scoreToColor(score: number): string {
  if (score >= 75) return "#FF0A3F";
  if (score >= 50) return "#FFB300";
  if (score >= 25) return "#00FF9C";
  return "#00E676";
}

function scoreToState(score: number): string {
  if (score >= 75) return "CRITICAL";
  if (score >= 50) return "ELEVATED";
  if (score >= 25) return "WATCHING";
  return "NOMINAL";
}

const TICK_COUNT = 40;

/**
 * The mission-control centerpiece: an AI-fusion core. A radial gauge for
 * the threat score sits inside layered rotating rings, orbiting fusion
 * nodes (representing individual sensor streams being combined), and a
 * tick-marked dial — visually communicating "many signals, one number"
 * at a glance. Same props as before (score/size/label), so nothing that
 * calls this component needs to change.
 */
export function ThreatGauge({ score, size = 240, label = "Threat Score" }: ThreatGaugeProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const color = scoreToColor(clamped);
  const state = scoreToState(clamped);
  const radius = size / 2 - 22;
  const circumference = 2 * Math.PI * radius;
  const offset = useMemo(() => circumference * (1 - clamped / 100), [circumference, clamped]);

  const ticks = useMemo(
    () =>
      Array.from({ length: TICK_COUNT }).map((_, i) => {
        const angle = (i / TICK_COUNT) * 360;
        const active = angle <= (clamped / 100) * 360;
        return { angle, active };
      }),
    [clamped]
  );

  const nodes = useMemo(
    () =>
      Array.from({ length: 5 }).map((_, i) => ({
        id: i,
        angle: (i / 5) * 360,
        orbitDuration: 14 + i * 3,
        reverse: i % 2 === 0,
      })),
    []
  );

  return (
    <div className="relative flex items-center justify-center" style={{ width: size + 70, height: size + 70 }}>
      {/* Deep ambient core glow, pulses with the current severity color */}
      <motion.div
        className="absolute rounded-full blur-2xl"
        style={{ width: size * 0.7, height: size * 0.7, backgroundColor: color, opacity: 0.18 }}
        animate={{ opacity: [0.1, 0.28, 0.1], scale: [1, 1.08, 1] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Outer fusion rings, counter-rotating at different speeds */}
      <motion.div
        className="absolute rounded-full border border-accent-blue/12"
        style={{ width: size + 70, height: size + 70 }}
        animate={{ rotate: 360 }}
        transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
      />
      <motion.div
        className="absolute rounded-full border border-dashed border-accent-cyan/10"
        style={{ width: size + 46, height: size + 46 }}
        animate={{ rotate: -360 }}
        transition={{ duration: 70, repeat: Infinity, ease: "linear" }}
      />

      {/* Orbiting sensor-fusion nodes */}
      {nodes.map((node) => (
        <motion.div
          key={node.id}
          className="absolute inset-0"
          animate={{ rotate: node.reverse ? -360 : 360 }}
          transition={{ duration: node.orbitDuration, repeat: Infinity, ease: "linear" }}
          style={{ transform: `rotate(${node.angle}deg)` }}
        >
          <span
            className="absolute rounded-full"
            style={{
              width: 4, height: 4,
              top: 6, left: "50%",
              backgroundColor: color,
              boxShadow: `0 0 8px ${color}`,
              transform: "translateX(-50%)",
            }}
          />
        </motion.div>
      ))}

      {/* Tick-marked dial */}
      <svg width={size + 24} height={size + 24} className="absolute">
        {ticks.map((t, i) => (
          <line
            key={i}
            x1={(size + 24) / 2}
            y1={6}
            x2={(size + 24) / 2}
            y2={t.active ? 14 : 11}
            stroke={t.active ? color : "rgba(255,255,255,0.08)"}
            strokeWidth={t.active ? 1.6 : 1}
            transform={`rotate(${t.angle} ${(size + 24) / 2} ${(size + 24) / 2})`}
          />
        ))}
      </svg>

      <svg width={size} height={size} className="-rotate-90 relative">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={9} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={9}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={false}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          style={{ filter: `drop-shadow(0 0 10px ${color}90)` }}
        />
      </svg>

      <div className="absolute flex flex-col items-center">
        <span className="text-[9px] tracking-[0.25em] text-text-muted font-mono mb-1">EDGE AI FUSION CORE</span>
        <motion.span
          key={Math.round(clamped)}
          initial={{ opacity: 0.4, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="text-5xl font-display font-bold tabular-nums leading-none"
          style={{ color, textShadow: `0 0 24px ${color}60` }}
        >
          {clamped.toFixed(0)}
        </motion.span>
        <span className="text-[10px] text-text-muted mt-2 uppercase tracking-wider font-mono">{label}</span>
        <span
          className="mt-2 px-2 py-0.5 rounded-full text-[9px] font-mono tracking-widest border"
          style={{ color, borderColor: `${color}40`, backgroundColor: `${color}12` }}
        >
          {state}
        </span>
      </div>
    </div>
  );
}
