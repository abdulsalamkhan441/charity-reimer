"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { animate, motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";
import type {
  ChartBlock,
  GaugeBlock,
  StatsBlock,
  TimelineBlock,
  TrendsBlock,
} from "./insights-data";

/* ------------------------------------------------------------------ */
/* Animated "research" blocks for the article reader.                  */
/* Colours come only from your globals.css @theme variables.           */
/* Everything animates once, when it scrolls into view, and respects   */
/* prefers-reduced-motion.                                             */
/* ------------------------------------------------------------------ */

const EASE = [0.22, 1, 0.36, 1] as const;
const SERIES = [
  "var(--color-accent-champagne)",
  "var(--color-bg-ivory)",
  "var(--color-accent-sage-light)",
];

const fmt = (n: number, d = 0) =>
  n.toLocaleString("en-CA", { minimumFractionDigits: d, maximumFractionDigits: d });

function useReveal<T extends Element>(amount = 0.35) {
  const ref = useRef<T>(null);
  const inView = useInView(ref, { once: true, amount });
  return { ref, inView };
}

/** Tweens a number once `run` turns true. Jumps straight to the end for reduced motion. */
function useTween(to: number, run: boolean, from = 0, duration = 1.6, delay = 0) {
  const reduce = useReducedMotion();
  const [v, setV] = useState(from);
  useEffect(() => {
    if (!run) return;
    if (reduce) {
      const id = window.setTimeout(() => setV(to), 0);
      return () => window.clearTimeout(id);
    }
    const controls = animate(from, to, { duration, delay, ease: EASE, onUpdate: setV });
    return () => controls.stop();
  }, [run, to, from, duration, delay, reduce]);
  return v;
}

/* ---------------------------- shared frame ------------------------- */
function Frame({
  eyebrow,
  title,
  subtitle,
  illustrative,
  source,
  children,
}: {
  eyebrow: string;
  title?: string;
  subtitle?: string;
  illustrative?: boolean;
  source?: string;
  children: ReactNode;
}) {
  return (
    <figure className="!my-10 overflow-hidden rounded-3xl border border-bg-ivory/10 bg-brand-navy-dark/70 p-5 sm:p-7">
      <figcaption className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-2 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-accent-champagne">
            <span aria-hidden className="h-px w-5 bg-accent-champagne" />
            {eyebrow}
          </p>
          {title && <p className="mt-3 font-serif text-2xl leading-tight text-bg-ivory">{title}</p>}
          {subtitle && <p className="mt-1 font-sans text-sm text-bg-ivory/60">{subtitle}</p>}
        </div>
        {illustrative && (
          <span className="shrink-0 rounded-full border border-dashed border-accent-champagne/50 px-2.5 py-1 font-sans text-[11px] font-semibold text-accent-champagne">
            Sample data
          </span>
        )}
      </figcaption>
      <div className="mt-6">{children}</div>
      {source && (
        <p className="mt-5 border-t border-bg-ivory/10 pt-3 font-sans text-xs leading-relaxed text-bg-ivory/50">
          Source: {source}
        </p>
      )}
    </figure>
  );
}

/* ------------------------------- stats ----------------------------- */
function StatCard({
  item,
  run,
  index,
}: {
  item: StatsBlock["items"][number];
  run: boolean;
  index: number;
}) {
  const d = item.decimals ?? 0;
  const v = useTween(item.value, run, 0, 1.7, index * 0.12);
  const Arrow = item.delta === undefined ? null : item.delta > 0 ? ArrowUpRight : item.delta < 0 ? ArrowDownRight : ArrowRight;
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={run ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.6, ease: EASE, delay: index * 0.12 }}
      className="flex flex-col rounded-2xl border border-bg-ivory/10 bg-bg-ivory/[0.04] p-4"
    >
      <p className="font-sans text-xs font-semibold text-bg-ivory/60">{item.label}</p>
      <p className="mt-3 font-serif text-4xl tabular-nums leading-none text-accent-champagne">
        {item.prefix}
        {fmt(v, d)}
        {item.suffix && <span className="text-2xl">{item.suffix}</span>}
      </p>
      {Arrow && item.delta !== undefined && (
        <p className="mt-3 inline-flex w-fit items-center gap-1 rounded-full bg-bg-ivory/10 px-2.5 py-1 font-sans text-xs font-semibold text-bg-ivory">
          <Arrow size={13} aria-hidden />
          {fmt(Math.abs(item.delta), 1)}%
          {item.deltaLabel && <span className="font-normal text-bg-ivory/60">{item.deltaLabel}</span>}
        </p>
      )}
      {item.note && <p className="mt-3 font-sans text-xs leading-relaxed text-bg-ivory/55">{item.note}</p>}
      <motion.span
        aria-hidden
        initial={{ scaleX: 0 }}
        animate={run ? { scaleX: 1 } : undefined}
        transition={{ duration: 1, ease: EASE, delay: 0.3 + index * 0.12 }}
        className="mt-auto block h-px origin-left bg-accent-champagne/50 pt-0"
      />
    </motion.div>
  );
}

export function StatsView({ block }: { block: StatsBlock }) {
  const { ref, inView } = useReveal<HTMLDivElement>(0.3);
  return (
    <Frame eyebrow="Key figures" title={block.title} illustrative={block.illustrative} source={block.source}>
      <div ref={ref} className="grid gap-3 sm:grid-cols-3">
        {block.items.map((item, i) => (
          <StatCard key={item.label} item={item} run={inView} index={i} />
        ))}
      </div>
    </Frame>
  );
}

/* ------------------------------- charts ---------------------------- */
function smooth(p: [number, number][]) {
  if (p.length < 2) return "";
  let d = `M${p[0][0]},${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] ?? p[i];
    const p1 = p[i];
    const p2 = p[i + 1];
    const p3 = p[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${c1x},${c1y} ${c2x},${c2y} ${p2[0]},${p2[1]}`;
  }
  return d;
}

function Legend({ names }: { names: string[] }) {
  if (names.length < 2) return null;
  return (
    <ul className="mb-4 flex flex-wrap gap-x-5 gap-y-1">
      {names.map((n, i) => (
        <li key={n} className="flex items-center gap-2 font-sans text-xs text-bg-ivory/70">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: SERIES[i % SERIES.length] }} />
          {n}
        </li>
      ))}
    </ul>
  );
}

function LineView({ block, run }: { block: ChartBlock; run: boolean }) {
  const gid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [hover, setHover] = useState<number | null>(null);
  const W = 640;
  const H = 300;
  const PL = 50;
  const PR = 16;
  const PT = 16;
  const PB = 34;
  const n = block.labels.length;

  const all = block.series.flatMap((s) => s.values);
  const lo = Math.min(...all);
  const hi = Math.max(...all);
  const span = hi - lo || 1;
  const rawMin = block.zero ? 0 : lo - span * 0.18;
  const rawMax = hi + span * 0.12;
  const rawStep = (rawMax - rawMin) / 4;
  const mag = 10 ** Math.floor(Math.log10(rawStep));
  const norm = rawStep / mag;
  const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10) * mag;
  const min = Math.floor(rawMin / step) * step;
  const max = Math.ceil(rawMax / step) * step;
  const ticks: number[] = [];
  for (let t = min; t <= max + step / 2; t += step) ticks.push(t);
  const tickDecimals = block.decimals ?? (step >= 1 ? 0 : step >= 0.1 ? 1 : 2);

  const x = (i: number) => PL + (n === 1 ? 0 : (i * (W - PL - PR)) / (n - 1));
  const y = (v: number) => PT + (1 - (v - min) / (max - min)) * (H - PT - PB);
  const labelStep = n > 8 ? Math.ceil(n / 6) : 1;

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const idx = Math.round(((px - PL) / (W - PL - PR)) * (n - 1));
    setHover(Math.max(0, Math.min(n - 1, idx)));
  };

  const first = block.series[0];
  const firstPts = first.values.map((v, i) => [x(i), y(v)] as [number, number]);
  const firstD = smooth(firstPts);

  return (
    <div>
      <Legend names={block.series.map((s) => s.name)} />
      <div className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full touch-pan-y select-none"
          onPointerMove={onMove}
          onPointerDown={onMove}
          onPointerLeave={() => setHover(null)}
          role="img"
          aria-label={`${block.title}. ${block.series
            .map((s) => `${s.name}: ${s.values.map((v) => `${block.prefix ?? ""}${fmt(v, block.decimals ?? 0)}${block.suffix ?? ""}`).join(", ")}`)
            .join(". ")}`}
        >
          <defs>
            <linearGradient id={`${gid}-area`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-accent-champagne)" stopOpacity="0.35" />
              <stop offset="100%" stopColor="var(--color-accent-champagne)" stopOpacity="0" />
            </linearGradient>
          </defs>

          {ticks.map((t) => (
            <g key={t}>
              <line x1={PL} x2={W - PR} y1={y(t)} y2={y(t)} stroke="var(--color-bg-ivory)" strokeOpacity="0.08" />
              <text x={PL - 10} y={y(t) + 4} textAnchor="end" fontSize="12" fill="var(--color-bg-ivory)" fillOpacity="0.5">
                {block.prefix}
                {fmt(t, tickDecimals)}
                {block.suffix}
              </text>
            </g>
          ))}

          {block.labels.map((l, i) =>
            i % labelStep === 0 ? (
              <text key={l} x={x(i)} y={H - 10} textAnchor="middle" fontSize="12" fill="var(--color-bg-ivory)" fillOpacity="0.5">
                {l}
              </text>
            ) : null
          )}

          {/* soft area under the first series */}
          <motion.path
            d={`${firstD} L${x(n - 1)},${H - PB} L${x(0)},${H - PB} Z`}
            fill={`url(#${gid}-area)`}
            initial={{ opacity: 0 }}
            animate={run ? { opacity: 1 } : undefined}
            transition={{ duration: 1.2, delay: 0.9 }}
          />

          {block.series.map((s, si) => {
            const pts = s.values.map((v, i) => [x(i), y(v)] as [number, number]);
            return (
              <g key={s.name}>
                <motion.path
                  d={smooth(pts)}
                  fill="none"
                  stroke={SERIES[si % SERIES.length]}
                  strokeWidth="2.75"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={run ? { pathLength: 1 } : undefined}
                  transition={{ duration: 1.8, ease: EASE, delay: si * 0.25 }}
                />
                {pts.map(([px, py], i) => (
                  <motion.circle
                    key={i}
                    cx={px}
                    cy={py}
                    fill={SERIES[si % SERIES.length]}
                    stroke="var(--color-brand-navy-dark)"
                    strokeWidth="2"
                    initial={{ r: 0 }}
                    animate={run ? { r: hover === i ? 6 : n > 8 ? 3 : 4.5 } : undefined}
                    transition={{ duration: 0.35, delay: hover === null ? 0.5 + (i / Math.max(1, n - 1)) * 1.5 : 0 }}
                  />
                ))}
              </g>
            );
          })}

          {hover !== null && (
            <line x1={x(hover)} x2={x(hover)} y1={PT} y2={H - PB} stroke="var(--color-accent-champagne)" strokeOpacity="0.5" strokeDasharray="3 5" />
          )}
        </svg>

        {hover !== null && (
          <div
            className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-xl border border-bg-ivory/15 bg-brand-dark/90 px-3 py-2 font-sans text-xs shadow-xl backdrop-blur"
            style={{ left: `${Math.min(86, Math.max(14, (x(hover) / W) * 100))}%` }}
          >
            <p className="font-semibold text-bg-ivory">{block.labels[hover]}</p>
            {block.series.map((s, si) => (
              <p key={s.name} className="mt-1 flex items-center gap-2 text-bg-ivory/75">
                <span className="h-2 w-2 rounded-full" style={{ background: SERIES[si % SERIES.length] }} />
                {block.series.length > 1 && <span>{s.name}</span>}
                <span className="font-semibold tabular-nums text-bg-ivory">
                  {block.prefix}
                  {fmt(s.values[hover], block.decimals ?? 0)}
                  {block.suffix}
                </span>
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function BarView({ block, run }: { block: ChartBlock; run: boolean }) {
  const max = Math.max(...block.series.flatMap((s) => s.values)) || 1;
  const single = block.series.length === 1;
  return (
    <div>
      <Legend names={block.series.map((s) => s.name)} />
      <div className="flex items-end gap-2 pt-6 sm:gap-4">
        {block.labels.map((label, i) => (
          <div key={label} className="flex min-w-0 flex-1 flex-col items-center gap-2">
            <div className="flex h-52 w-full items-end justify-center gap-1.5">
              {block.series.map((s, si) => {
                const v = s.values[i];
                const pct = (v / max) * 100;
                const color =
                  single && block.highlight !== undefined && block.highlight !== i
                    ? "color-mix(in srgb, var(--color-bg-ivory) 28%, transparent)"
                    : SERIES[si % SERIES.length];
                return (
                  <div key={s.name} className="relative flex h-full min-w-0 max-w-[3.5rem] flex-1 items-end">
                    <motion.div
                      className="relative w-full rounded-t-xl"
                      style={{ background: color }}
                      initial={{ height: 0 }}
                      animate={run ? { height: `${pct}%` } : undefined}
                      transition={{ duration: 1.1, ease: EASE, delay: i * 0.09 + si * 0.06 }}
                      title={`${s.name}: ${block.prefix ?? ""}${fmt(v, block.decimals ?? 0)}${block.suffix ?? ""}`}
                    >
                      {single && (
                        <motion.span
                          initial={{ opacity: 0 }}
                          animate={run ? { opacity: 1 } : undefined}
                          transition={{ delay: 0.9 + i * 0.09 }}
                          className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap font-sans text-xs font-semibold tabular-nums text-bg-ivory/80"
                        >
                          {block.prefix}
                          {fmt(v, block.decimals ?? 0)}
                          {block.suffix}
                        </motion.span>
                      )}
                    </motion.div>
                  </div>
                );
              })}
            </div>
            <p className="w-full truncate text-center font-sans text-[11px] text-bg-ivory/60 sm:text-xs">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function HBarView({ block, run }: { block: ChartBlock; run: boolean }) {
  const values = block.series[0].values;
  const max = Math.max(...values) || 1;
  return (
    <ul className="space-y-3.5">
      {block.labels.map((label, i) => {
        const v = values[i];
        const active = block.highlight === undefined || block.highlight === i;
        return (
          <li key={label} className="grid grid-cols-[6.5rem_minmax(0,1fr)_3rem] items-center gap-3 sm:grid-cols-[10rem_minmax(0,1fr)_3.5rem]">
            <span className="truncate font-sans text-sm text-bg-ivory/80">{label}</span>
            <span className="h-3 overflow-hidden rounded-full bg-bg-ivory/10">
              <motion.span
                className="block h-full rounded-full"
                style={{ background: active ? "var(--color-accent-champagne)" : "color-mix(in srgb, var(--color-bg-ivory) 40%, transparent)" }}
                initial={{ width: 0 }}
                animate={run ? { width: `${(v / max) * 100}%` } : undefined}
                transition={{ duration: 1.1, ease: EASE, delay: i * 0.1 }}
              />
            </span>
            <span className="text-right font-sans text-sm font-semibold tabular-nums text-bg-ivory">
              {block.prefix}
              {fmt(v, block.decimals ?? 0)}
              {block.suffix}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export function ChartView({ block }: { block: ChartBlock }) {
  const { ref, inView } = useReveal<HTMLDivElement>(0.3);
  const eyebrow = block.kind === "line" ? "Trend" : block.kind === "bar" ? "Comparison" : "Ranking";
  return (
    <Frame eyebrow={eyebrow} title={block.title} subtitle={block.subtitle} illustrative={block.illustrative} source={block.source}>
      <div ref={ref}>
        {block.kind === "line" && <LineView block={block} run={inView} />}
        {block.kind === "bar" && <BarView block={block} run={inView} />}
        {block.kind === "hbar" && <HBarView block={block} run={inView} />}
      </div>
    </Frame>
  );
}

/* ------------------------------- trends ---------------------------- */
function Spark({ values, run, delay }: { values: number[]; run: boolean; delay: number }) {
  const W = 120;
  const H = 36;
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const span = hi - lo || 1;
  const pts = values.map((v, i) => [4 + (i * (W - 8)) / (values.length - 1), 4 + (1 - (v - lo) / span) * (H - 8)] as [number, number]);
  const last = pts[pts.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-9 w-full" aria-hidden>
      <motion.path
        d={smooth(pts)}
        fill="none"
        stroke="var(--color-accent-champagne)"
        strokeWidth="2.25"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={run ? { pathLength: 1 } : undefined}
        transition={{ duration: 1.3, ease: EASE, delay }}
      />
      <motion.circle
        cx={last[0]}
        cy={last[1]}
        fill="var(--color-accent-champagne)"
        initial={{ r: 0 }}
        animate={run ? { r: 3.5 } : undefined}
        transition={{ delay: delay + 1.1, duration: 0.3 }}
      />
    </svg>
  );
}

export function TrendsView({ block }: { block: TrendsBlock }) {
  const { ref, inView } = useReveal<HTMLUListElement>(0.3);
  const words = { up: "Rising", down: "Easing", flat: "Steady" } as const;
  return (
    <Frame eyebrow="Trend watch" title={block.title} subtitle={block.subtitle} illustrative={block.illustrative} source={block.source}>
      <ul ref={ref} className="divide-y divide-bg-ivory/10">
        {block.items.map((it, i) => {
          const Icon = it.direction === "up" ? ArrowUpRight : it.direction === "down" ? ArrowDownRight : ArrowRight;
          return (
            <motion.li
              key={it.label}
              initial={{ opacity: 0, x: -12 }}
              animate={inView ? { opacity: 1, x: 0 } : undefined}
              transition={{ duration: 0.5, ease: EASE, delay: i * 0.14 }}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 py-4 sm:grid-cols-[minmax(0,1fr)_7.5rem_7rem]"
            >
              <div className="min-w-0">
                <p className="font-sans text-base font-semibold text-bg-ivory">{it.label}</p>
                {it.note && <p className="mt-0.5 font-sans text-sm text-bg-ivory/55">{it.note}</p>}
              </div>
              <span className="order-3 col-span-2 sm:order-none sm:col-span-1">
                <Spark values={it.spark} run={inView} delay={0.2 + i * 0.14} />
              </span>
              <span className="inline-flex items-center justify-self-end gap-1.5 rounded-full bg-bg-ivory/10 px-3 py-1.5 font-sans text-xs font-semibold text-bg-ivory">
                <Icon size={14} className="text-accent-champagne" aria-hidden />
                {it.word ?? words[it.direction]}
              </span>
            </motion.li>
          );
        })}
      </ul>
    </Frame>
  );
}

/* ------------------------------- gauge ----------------------------- */
export function GaugeView({ block }: { block: GaugeBlock }) {
  const { ref, inView } = useReveal<HTMLDivElement>(0.4);
  const v = Math.max(0, Math.min(100, block.value));
  const angle = useTween(-90 + v * 1.8, inView, -90, 2.1, 0.15);
  const zone = v < 35 ? block.leftLabel : v > 65 ? block.rightLabel : block.middleLabel ?? "Balanced";
  const arc = "M50 200 A150 150 0 0 1 350 200";
  return (
    <Frame eyebrow="Market read" title={block.title} subtitle={block.subtitle} illustrative={block.illustrative} source={block.source}>
      <div ref={ref} className="mx-auto max-w-md">
        <svg viewBox="0 0 400 240" className="h-auto w-full" role="img" aria-label={`${block.title}: ${zone}`}>
          <path d={arc} fill="none" stroke="var(--color-bg-ivory)" strokeOpacity="0.1" strokeWidth="20" strokeLinecap="round" />
          <motion.path
            d={arc}
            fill="none"
            stroke="var(--color-accent-champagne)"
            strokeWidth="20"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={inView ? { pathLength: v / 100 } : undefined}
            transition={{ duration: 2.1, ease: EASE, delay: 0.15 }}
          />
          {Array.from({ length: 11 }, (_, i) => {
            const a = ((-90 + i * 18) * Math.PI) / 180;
            const r1 = 124;
            const r2 = i % 5 === 0 ? 112 : 117;
            return (
              <line
                key={i}
                x1={200 + r1 * Math.sin(a)}
                y1={200 - r1 * Math.cos(a)}
                x2={200 + r2 * Math.sin(a)}
                y2={200 - r2 * Math.cos(a)}
                stroke="var(--color-bg-ivory)"
                strokeOpacity="0.35"
                strokeWidth="2"
              />
            );
          })}
          <g transform={`rotate(${angle} 200 200)`}>
            <line x1="200" y1="200" x2="200" y2="84" stroke="var(--color-bg-ivory)" strokeWidth="3.5" strokeLinecap="round" />
          </g>
          <circle cx="200" cy="200" r="10" fill="var(--color-accent-champagne)" stroke="var(--color-brand-navy-dark)" strokeWidth="4" />
          <text x="50" y="232" textAnchor="middle" fontSize="13" fill="var(--color-bg-ivory)" fillOpacity="0.6">
            {block.leftLabel}
          </text>
          <text x="350" y="232" textAnchor="middle" fontSize="13" fill="var(--color-bg-ivory)" fillOpacity="0.6">
            {block.rightLabel}
          </text>
        </svg>
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={inView ? { opacity: 1, y: 0 } : undefined}
          transition={{ delay: 1.6, duration: 0.6 }}
          className="-mt-2 text-center font-serif text-3xl text-bg-ivory"
        >
          {zone}
        </motion.p>
        {block.note && <p className="mx-auto mt-3 max-w-sm text-center font-sans text-sm leading-relaxed text-bg-ivory/60">{block.note}</p>}
      </div>
    </Frame>
  );
}

/* ------------------------------ timeline --------------------------- */
export function TimelineView({ block }: { block: TimelineBlock }) {
  const { ref, inView } = useReveal<HTMLOListElement>(0.15);
  return (
    <Frame eyebrow="Roadmap" title={block.title}>
      <ol ref={ref} className="relative space-y-7">
        <motion.span
          aria-hidden
          initial={{ scaleY: 0 }}
          animate={inView ? { scaleY: 1 } : undefined}
          transition={{ duration: 1.6, ease: EASE }}
          className="absolute bottom-3 left-[11px] top-3 w-px origin-top bg-accent-champagne/40"
        />
        {block.steps.map((s, i) => (
          <motion.li
            key={s.title}
            initial={{ opacity: 0, x: -14 }}
            animate={inView ? { opacity: 1, x: 0 } : undefined}
            transition={{ duration: 0.55, ease: EASE, delay: 0.2 + i * 0.2 }}
            className="relative flex gap-4"
          >
            <span className="relative z-10 mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-accent-champagne bg-brand-navy-dark">
              <span className="h-2 w-2 rounded-full bg-accent-champagne" />
            </span>
            <div className="min-w-0">
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-accent-champagne">{s.label}</p>
              <p className="mt-1 font-serif text-xl leading-snug text-bg-ivory">{s.title}</p>
              <p className="mt-1 font-sans text-sm leading-relaxed text-bg-ivory/65">{s.text}</p>
            </div>
          </motion.li>
        ))}
      </ol>
    </Frame>
  );
}

/* ----------------------------- at a glance ------------------------- */
export function AtAGlance({ items, dataViews }: { items: string[]; dataViews: number }) {
  const { ref, inView } = useReveal<HTMLElement>(0.25);
  return (
    <motion.aside
      ref={ref}
      aria-label="At a glance"
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.7, ease: EASE }}
      className="mb-12 overflow-hidden rounded-3xl border border-accent-champagne/25 bg-gradient-to-br from-bg-ivory/[0.07] to-bg-ivory/[0.02] p-6 sm:p-7"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-accent-champagne">
          <span aria-hidden className="h-px w-5 bg-accent-champagne" />
          At a glance
        </p>
        {dataViews > 0 && (
          <p className="font-sans text-xs text-bg-ivory/55">
            {dataViews} data {dataViews === 1 ? "view" : "views"} inside
          </p>
        )}
      </div>
      <ol className="mt-5 space-y-4">
        {items.map((t, i) => (
          <motion.li
            key={t}
            initial={{ opacity: 0, x: -10 }}
            animate={inView ? { opacity: 1, x: 0 } : undefined}
            transition={{ duration: 0.5, ease: EASE, delay: 0.2 + i * 0.15 }}
            className="flex gap-4"
          >
            <span className="font-serif text-2xl leading-none tabular-nums text-accent-champagne">{String(i + 1).padStart(2, "0")}</span>
            <p className="font-sans text-base leading-relaxed text-bg-ivory/85">{t}</p>
          </motion.li>
        ))}
      </ol>
    </motion.aside>
  );
}