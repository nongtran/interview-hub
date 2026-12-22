import type { ReactNode } from "react";

export type BoxTone = "slate" | "violet" | "emerald" | "sky" | "amber" | "rose";

export interface PatternDiagramSpec {
  id: string;
  title: string;
  family: "Creational" | "Structural" | "Behavioral";
  caption: string;
  viewBox?: string;
  render: () => ReactNode;
}

const TONE_STYLES: Record<
  BoxTone,
  {
    fill: string;
    headerFill: string;
    stroke: string;
    title: string;
    stereo: string;
  }
> = {
  slate: {
    fill: "#0f172a",
    headerFill: "#1e293b",
    stroke: "#475569",
    title: "#f8fafc",
    stereo: "#94a3b8",
  },
  violet: {
    fill: "#17112b",
    headerFill: "#2e1065",
    stroke: "#8b5cf6",
    title: "#ede9fe",
    stereo: "#c4b5fd",
  },
  emerald: {
    fill: "#071f1a",
    headerFill: "#064e3b",
    stroke: "#10b981",
    title: "#d1fae5",
    stereo: "#6ee7b7",
  },
  sky: {
    fill: "#081c2b",
    headerFill: "#0c4a6e",
    stroke: "#38bdf8",
    title: "#e0f2fe",
    stereo: "#7dd3fc",
  },
  amber: {
    fill: "#231707",
    headerFill: "#78350f",
    stroke: "#f59e0b",
    title: "#fef3c7",
    stereo: "#fcd34d",
  },
  rose: {
    fill: "#260b14",
    headerFill: "#881337",
    stroke: "#fb7185",
    title: "#ffe4e6",
    stereo: "#fda4af",
  },
};

export interface UmlBoxProps {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  stereotype?: string;
  lines?: string[];
  tone?: BoxTone;
  dashed?: boolean;
}

export function UmlBox({
  x,
  y,
  w,
  h,
  title,
  stereotype,
  lines = [],
  tone = "slate",
  dashed = false,
}: UmlBoxProps) {
  const s = TONE_STYLES[tone];
  const headerH = stereotype ? 36 : 26;
  const cx = x + w / 2;

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={9}
        fill={s.fill}
        stroke={s.stroke}
        strokeWidth={1.6}
        strokeDasharray={dashed ? "5 3" : undefined}
      />
      <path
        d={`M ${x + 9} ${y} H ${x + w - 9} Q ${x + w} ${y} ${x + w} ${y + 9} V ${y + headerH} H ${x} V ${y + 9} Q ${x} ${y} ${x + 9} ${y} Z`}
        fill={s.headerFill}
      />
      <line
        x1={x}
        y1={y + headerH}
        x2={x + w}
        y2={y + headerH}
        stroke={s.stroke}
        strokeWidth={1}
        strokeOpacity={0.65}
      />
      {stereotype ? (
        <>
          <text
            x={cx}
            y={y + 13}
            textAnchor="middle"
            fill={s.stereo}
            fontSize={9.5}
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          >
            {stereotype}
          </text>
          <text
            x={cx}
            y={y + 29}
            textAnchor="middle"
            fill={s.title}
            fontSize={12}
            fontWeight={700}
            fontFamily="system-ui, -apple-system, sans-serif"
          >
            {title}
          </text>
        </>
      ) : (
        <text
          x={cx}
          y={y + 17.5}
          textAnchor="middle"
          fill={s.title}
          fontSize={12}
          fontWeight={700}
          fontFamily="system-ui, -apple-system, sans-serif"
        >
          {title}
        </text>
      )}
      {lines.map((line, i) => (
        <text
          key={i}
          x={x + 10}
          y={y + headerH + 17 + i * 16}
          fill="#cbd5e1"
          fontSize={10.5}
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        >
          {line}
        </text>
      ))}
    </g>
  );
}

export interface ArrowProps {
  d: string;
  kind?: "call" | "implements" | "extends" | "create" | "compose";
  label?: string;
  lx?: number;
  ly?: number;
  color?: string;
}

export function UmlArrow({
  d,
  kind = "call",
  label,
  lx,
  ly,
  color,
}: ArrowProps) {
  const isDashed = kind === "implements" || kind === "create";
  const stroke =
    color ||
    (kind === "implements" || kind === "extends"
      ? "#a78bfa"
      : kind === "compose"
      ? "#fbbf24"
      : kind === "create"
      ? "#34d399"
      : "#38bdf8");

  const markerEnd =
    kind === "implements" || kind === "extends"
      ? "url(#uml-inherit)"
      : kind === "create"
      ? "url(#uml-arrow-green)"
      : kind === "compose"
      ? "url(#uml-arrow-amber)"
      : "url(#uml-arrow-sky)";

  const markerStart = kind === "compose" ? "url(#uml-diamond)" : undefined;

  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke={stroke}
        strokeWidth={1.7}
        strokeDasharray={isDashed ? "5 4" : undefined}
        markerStart={markerStart}
        markerEnd={markerEnd}
      />
      {label && lx !== undefined && ly !== undefined && (
        <g>
          <rect
            x={lx - label.length * 3.3 - 6}
            y={ly - 10}
            width={label.length * 6.6 + 12}
            height={16}
            rx={5}
            fill="#0b1120"
            stroke={stroke}
            strokeWidth={0.8}
            strokeOpacity={0.6}
          />
          <text
            x={lx}
            y={ly + 1.5}
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize={9.5}
            fontWeight={600}
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          >
            {label}
          </text>
        </g>
      )}
    </g>
  );
}

export function PillNote({
  x,
  y,
  text,
  tone = "amber",
}: {
  x: number;
  y: number;
  text: string;
  tone?: BoxTone;
}) {
  const s = TONE_STYLES[tone];
  const w = Math.max(84, text.length * 6.4 + 20);
  return (
    <g>
      <rect
        x={x - w / 2}
        y={y - 12}
        width={w}
        height={22}
        rx={11}
        fill={s.headerFill}
        stroke={s.stroke}
        strokeWidth={1.2}
      />
      <text
        x={x}
        y={y + 2.5}
        textAnchor="middle"
        fill={s.title}
        fontSize={10}
        fontWeight={700}
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
      >
        {text}
      </text>
    </g>
  );
}
