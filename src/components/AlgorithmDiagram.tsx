import React from "react";
import { Eye } from "lucide-react";
import type { AlgorithmVisualId, LessonVisual } from "../data/lessons";

interface AlgorithmDiagramProps {
  visual: LessonVisual;
}

function SharedDefs() {
  return (
    <defs>
      <marker
        id="alg-arrow-slate"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto-start-reverse"
      >
        <path d="M 0 1.5 L 9 5 L 0 8.5 z" className="fill-slate-400 dark:fill-slate-500" />
      </marker>
      <marker
        id="alg-arrow-emerald"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto-start-reverse"
      >
        <path d="M 0 1.5 L 9 5 L 0 8.5 z" className="fill-emerald-500 dark:fill-emerald-400" />
      </marker>
      <marker
        id="alg-arrow-sky"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto-start-reverse"
      >
        <path d="M 0 1.5 L 9 5 L 0 8.5 z" className="fill-sky-500 dark:fill-sky-400" />
      </marker>
      <marker
        id="alg-arrow-rose"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto-start-reverse"
      >
        <path d="M 0 1.5 L 9 5 L 0 8.5 z" className="fill-rose-500 dark:fill-rose-400" />
      </marker>
      <marker
        id="alg-arrow-amber"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto-start-reverse"
      >
        <path d="M 0 1.5 L 9 5 L 0 8.5 z" className="fill-amber-500 dark:fill-amber-400" />
      </marker>
    </defs>
  );
}

function renderVisualBody(id: AlgorithmVisualId): React.ReactNode {
  switch (id) {
    case "arrays": {
      const vals = [-2, 1, -3, 4, -1, 2, 1, -5];
      return (
        <>
          <text x="36" y="28" className="fill-slate-500 dark:fill-slate-400 text-[11px] font-bold">
            CONTIGUOUS MEMORY (addr = base + i × 4 bytes) — O(1) random access
          </text>
          {/* Highlighted Kadane window [3..6] */}
          <rect
            x="282"
            y="42"
            width="316"
            height="108"
            rx="14"
            className="fill-emerald-50/80 dark:fill-emerald-950/35 stroke-emerald-400 dark:stroke-emerald-600"
            strokeWidth="2"
            strokeDasharray="6 4"
          />
          <text x="440" y="60" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-extrabold">
            Best Subarray [3..6] • sum = 6
          </text>
          {vals.map((v, i) => {
            const x = 48 + i * 78;
            const inBest = i >= 3 && i <= 6;
            return (
              <g key={i}>
                <rect
                  x={x}
                  y="72"
                  width="68"
                  height="48"
                  rx="10"
                  className={
                    inBest
                      ? "fill-emerald-500/15 dark:fill-emerald-500/25 stroke-emerald-500"
                      : "fill-slate-100 dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-700"
                  }
                  strokeWidth="2"
                />
                <text
                  x={x + 34}
                  y="101"
                  textAnchor="middle"
                  className={
                    inBest
                      ? "fill-emerald-800 dark:fill-emerald-200 text-[15px] font-mono font-extrabold"
                      : "fill-slate-800 dark:fill-slate-200 text-[15px] font-mono font-bold"
                  }
                >
                  {v}
                </text>
                <text
                  x={x + 34}
                  y="138"
                  textAnchor="middle"
                  className="fill-slate-400 dark:fill-slate-500 text-[11px] font-mono"
                >
                  [{i}]
                </text>
              </g>
            );
          })}
          {/* Kadane recurrence box */}
          <rect x="48" y="172" width="624" height="62" rx="12" className="fill-slate-50 dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.5" />
          <text x="68" y="198" className="fill-indigo-600 dark:fill-indigo-400 text-[12px] font-mono font-bold">
            Kadane Invariant: cur = max(nums[i], cur + nums[i])
          </text>
          <text x="68" y="218" className="fill-slate-600 dark:fill-slate-300 text-[11px]">
            At i=3 (val=4): prior cur = -2 hurts us → restart fresh at 4! Then 4 → 3 → 5 → 6 (best).
          </text>
        </>
      );
    }

    case "stack-queue": {
      const stackItems = [
        { label: "idx 5 (72°)", active: true },
        { label: "idx 2 (75°)", active: false },
      ];
      return (
        <>
          {/* Left: LIFO Stack */}
          <text x="115" y="28" textAnchor="middle" className="fill-indigo-600 dark:fill-indigo-400 text-[12px] font-extrabold">
            LIFO STACK (ArrayDeque)
          </text>
          <path d="M 55 58 L 55 210 L 175 210 L 175 58" fill="none" className="stroke-slate-300 dark:stroke-slate-600" strokeWidth="2.5" />
          <path d="M 85 42 L 85 74" className="stroke-emerald-500" strokeWidth="2" markerEnd="url(#alg-arrow-emerald)" />
          <text x="62" y="54" className="fill-emerald-600 dark:fill-emerald-400 text-[10px] font-bold">push</text>
          <path d="M 145 74 L 145 42" className="stroke-rose-500" strokeWidth="2" markerEnd="url(#alg-arrow-rose)" />
          <text x="152" y="54" className="fill-rose-600 dark:fill-rose-400 text-[10px] font-bold">pop</text>
          {stackItems.map((item, idx) => (
            <g key={item.label}>
              <rect
                x="67"
                y={104 + idx * 48}
                width="96"
                height="38"
                rx="8"
                className={
                  item.active
                    ? "fill-indigo-500/20 stroke-indigo-500"
                    : "fill-slate-100 dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-600"
                }
                strokeWidth="2"
              />
              <text x="115" y={127 + idx * 48} textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[12px] font-mono font-bold">
                {item.label}
              </text>
            </g>
          ))}
          <text x="115" y="232" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[11px]">
            Monotonic Decreasing (75° &gt; 72°)
          </text>

          {/* Right: FIFO Queue & Monotonic Deque */}
          <text x="485" y="28" textAnchor="middle" className="fill-sky-600 dark:fill-sky-400 text-[12px] font-extrabold">
            FIFO QUEUE / MONOTONIC DEQUE
          </text>
          <line x1="275" y1="86" x2="675" y2="86" className="stroke-slate-300 dark:stroke-slate-600" strokeWidth="2" />
          <line x1="275" y1="146" x2="675" y2="146" className="stroke-slate-300 dark:stroke-slate-600" strokeWidth="2" />
          {[
            { x: 295, txt: "max: 9", sub: "front", cls: "fill-emerald-500/20 stroke-emerald-500" },
            { x: 395, txt: "7", sub: "idx 4", cls: "fill-sky-500/15 stroke-sky-500" },
            { x: 495, txt: "5", sub: "idx 5", cls: "fill-sky-500/15 stroke-sky-500" },
            { x: 595, txt: "3", sub: "back", cls: "fill-slate-100 dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-600" },
          ].map((c) => (
            <g key={c.txt}>
              <rect x={c.x} y="96" width="80" height="40" rx="8" className={c.cls} strokeWidth="2" />
              <text x={c.x + 40} y="120" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[12px] font-mono font-bold">
                {c.txt}
              </text>
              <text x={c.x + 40} y="164" textAnchor="middle" className="fill-slate-400 text-[10px] font-mono">
                {c.sub}
              </text>
            </g>
          ))}
          <path d="M 288 116 L 240 116" className="stroke-rose-500" strokeWidth="2" markerEnd="url(#alg-arrow-rose)" />
          <text x="236" y="106" textAnchor="end" className="fill-rose-600 dark:fill-rose-400 text-[10px] font-bold">pollFirst</text>
          <text x="236" y="132" textAnchor="end" className="fill-slate-400 text-[10px]">expired</text>

          <rect x="275" y="186" width="400" height="46" rx="10" className="fill-slate-50 dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.5" />
          <text x="475" y="206" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-mono font-bold">
            Each element enters ONCE and exits AT MOST ONCE → O(n)
          </text>
          <text x="475" y="222" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
            Always store INDICES so you can check distance &amp; window expiry in O(1)
          </text>
        </>
      );
    }

    case "hashing": {
      const keys = [
        { k: '"eat"', y: 66, bucket: 1 },
        { k: '"tea"', y: 128, bucket: 1 },
        { k: '"tan"', y: 190, bucket: 3 },
      ];
      return (
        <>
          <text x="36" y="26" className="fill-slate-500 dark:fill-slate-400 text-[11px] font-bold">
            HASH FUNCTION → BUCKET INDEX (h ^ (h &gt;&gt;&gt; 16)) &amp; (cap - 1)
          </text>
          {/* Keys */}
          {keys.map((item) => (
            <g key={item.k}>
              <rect x="36" y={item.y - 18} width="86" height="36" rx="8" className="fill-sky-500/15 stroke-sky-500" strokeWidth="2" />
              <text x="79" y={item.y + 4} textAnchor="middle" className="fill-sky-800 dark:fill-sky-200 text-[13px] font-mono font-bold">
                {item.k}
              </text>
              <line x1="122" y1={item.y} x2="188" y2="128" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="1.8" markerEnd="url(#alg-arrow-slate)" />
            </g>
          ))}

          {/* Hash box */}
          <rect x="194" y="96" width="110" height="64" rx="12" className="fill-indigo-500/15 stroke-indigo-500" strokeWidth="2" />
          <text x="249" y="124" textAnchor="middle" className="fill-indigo-700 dark:fill-indigo-300 text-[12px] font-mono font-extrabold">
            hash(key)
          </text>
          <text x="249" y="143" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono">
            % capacity
          </text>

          {/* Arrows to buckets */}
          <path d="M 304 116 C 340 116, 345 92, 378 92" fill="none" className="stroke-emerald-500" strokeWidth="2" markerEnd="url(#alg-arrow-emerald)" />
          <path d="M 304 140 C 340 140, 345 180, 378 180" fill="none" className="stroke-amber-500" strokeWidth="2" markerEnd="url(#alg-arrow-amber)" />

          {/* Buckets */}
          {[0, 1, 2, 3].map((b) => {
            const by = 46 + b * 44;
            return (
              <g key={b}>
                <rect x="384" y={by} width="54" height="36" rx="6" className="fill-slate-100 dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-600" strokeWidth="1.8" />
                <text x="411" y={by + 22} textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[12px] font-mono font-bold">
                  [{b}]
                </text>
              </g>
            );
          })}

          {/* Chained entries for bucket 1 */}
          <line x1="438" y1="108" x2="468" y2="108" className="stroke-emerald-500" strokeWidth="2" markerEnd="url(#alg-arrow-emerald)" />
          <rect x="474" y="90" width="90" height="36" rx="8" className="fill-emerald-500/15 stroke-emerald-500" strokeWidth="2" />
          <text x="519" y="112" textAnchor="middle" className="fill-emerald-800 dark:fill-emerald-200 text-[12px] font-mono font-bold">eat → 0</text>
          <line x1="564" y1="108" x2="594" y2="108" className="stroke-emerald-500" strokeWidth="2" markerEnd="url(#alg-arrow-emerald)" />
          <rect x="600" y="90" width="90" height="36" rx="8" className="fill-emerald-500/15 stroke-emerald-500" strokeWidth="2" />
          <text x="645" y="112" textAnchor="middle" className="fill-emerald-800 dark:fill-emerald-200 text-[12px] font-mono font-bold">tea → 1</text>

          {/* Entry for bucket 3 */}
          <line x1="438" y1="196" x2="468" y2="196" className="stroke-amber-500" strokeWidth="2" markerEnd="url(#alg-arrow-amber)" />
          <rect x="474" y="178" width="90" height="36" rx="8" className="fill-amber-500/15 stroke-amber-500" strokeWidth="2" />
          <text x="519" y="200" textAnchor="middle" className="fill-amber-800 dark:fill-amber-200 text-[12px] font-mono font-bold">tan → 2</text>

          <text x="582" y="152" textAnchor="middle" className="fill-slate-400 text-[10px] font-mono">
            Collision chain (Red-Black Tree if len ≥ 8)
          </text>
        </>
      );
    }

    case "two-pointers": {
      const sorted = [-4, -1, 0, 2, 5, 8];
      return (
        <>
          <text x="36" y="28" className="fill-slate-500 dark:fill-slate-400 text-[11px] font-bold">
            SORTED ARRAY • TARGET SUM = 4 — CONVERGING OPPOSITE POINTERS
          </text>
          {sorted.map((v, i) => {
            const x = 72 + i * 96;
            const isL = i === 1;
            const isR = i === 4;
            return (
              <g key={i}>
                <rect
                  x={x}
                  y="74"
                  width="76"
                  height="52"
                  rx="10"
                  className={
                    isL
                      ? "fill-sky-500/20 stroke-sky-500"
                      : isR
                      ? "fill-emerald-500/20 stroke-emerald-500"
                      : "fill-slate-100 dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-700"
                  }
                  strokeWidth="2"
                />
                <text x={x + 38} y="106" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[15px] font-mono font-extrabold">
                  {v}
                </text>
                <text x={x + 38} y="144" textAnchor="middle" className="fill-slate-400 text-[11px] font-mono">
                  [{i}]
                </text>
              </g>
            );
          })}
          {/* L pointer */}
          <path d="M 206 176 L 206 154" className="stroke-sky-500" strokeWidth="2.5" markerEnd="url(#alg-arrow-sky)" />
          <text x="206" y="196" textAnchor="middle" className="fill-sky-600 dark:fill-sky-400 text-[12px] font-mono font-extrabold">
            L → (sum &lt; target)
          </text>
          {/* R pointer */}
          <path d="M 494 176 L 494 154" className="stroke-emerald-500" strokeWidth="2.5" markerEnd="url(#alg-arrow-emerald)" />
          <text x="494" y="196" textAnchor="middle" className="fill-emerald-600 dark:fill-emerald-400 text-[12px] font-mono font-extrabold">
            ← R (sum &gt; target)
          </text>
          {/* Sum pill */}
          <rect x="242" y="212" width="236" height="32" rx="16" className="fill-emerald-500/15 stroke-emerald-500" strokeWidth="1.5" />
          <text x="360" y="232" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[12px] font-mono font-bold">
            A[L] + A[R] = -1 + 5 = 4 ✓
          </text>
        </>
      );
    }

    case "prefix-sum": {
      const arr = [2, 4, -1, 5, 3];
      const pref = [0, 2, 6, 5, 10, 13];
      return (
        <>
          <text x="36" y="26" className="fill-slate-500 dark:fill-slate-400 text-[11px] font-bold">
            ORIGINAL ARRAY A[0..4] &amp; 1-INDEXED PREFIX SUM P[0..5]
          </text>
          <text x="42" y="72" className="fill-slate-500 dark:fill-slate-400 text-[12px] font-mono font-bold">A:</text>
          {arr.map((v, i) => {
            const x = 156 + i * 92;
            const inRange = i >= 1 && i <= 3;
            return (
              <g key={i}>
                <rect
                  x={x}
                  y="46"
                  width="76"
                  height="42"
                  rx="8"
                  className={
                    inRange
                      ? "fill-emerald-500/20 stroke-emerald-500"
                      : "fill-slate-100 dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-700"
                  }
                  strokeWidth="2"
                />
                <text x={x + 38} y="72" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[14px] font-mono font-bold">
                  {v}
                </text>
              </g>
            );
          })}

          <text x="42" y="148" className="fill-indigo-600 dark:fill-indigo-400 text-[12px] font-mono font-bold">P:</text>
          {pref.map((v, i) => {
            const x = 76 + i * 92;
            const isBoundary = i === 1 || i === 4;
            return (
              <g key={i}>
                <rect
                  x={x}
                  y="122"
                  width="76"
                  height="42"
                  rx="8"
                  className={
                    isBoundary
                      ? "fill-indigo-500/20 stroke-indigo-500"
                      : "fill-slate-50 dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700"
                  }
                  strokeWidth="2"
                />
                <text x={x + 38} y="148" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[14px] font-mono font-bold">
                  {v}
                </text>
                <text x={x + 38} y="180" textAnchor="middle" className="fill-slate-400 text-[10px] font-mono">
                  P[{i}]
                </text>
              </g>
            );
          })}

          {/* Bracket formula */}
          <path d="M 206 188 L 206 202 L 482 202 L 482 188" fill="none" className="stroke-indigo-500" strokeWidth="2" />
          <rect x="190" y="210" width="340" height="34" rx="10" className="fill-indigo-500/15 stroke-indigo-500" strokeWidth="1.5" />
          <text x="360" y="232" textAnchor="middle" className="fill-indigo-700 dark:fill-indigo-300 text-[12px] font-mono font-extrabold">
            sum(1..3) = P[4] − P[1] = 10 − 2 = 8  (O(1))
          </text>
        </>
      );
    }

    case "sorting": {
      return (
        <>
          <text x="36" y="24" className="fill-slate-500 dark:fill-slate-400 text-[11px] font-bold">
            MERGE SORT: DIVIDE (log n LEVELS) → STABLE LINEAR MERGE (O(n) PER LEVEL)
          </text>
          {/* Root unsorted */}
          <rect x="270" y="36" width="180" height="32" rx="8" className="fill-slate-100 dark:fill-slate-800 stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.8" />
          <text x="360" y="57" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[13px] font-mono font-bold">[ 8, 3, 5, 1 ]</text>

          {/* Split arrows */}
          <line x1="320" y1="68" x2="220" y2="96" className="stroke-slate-400" strokeWidth="1.6" markerEnd="url(#alg-arrow-slate)" />
          <line x1="400" y1="68" x2="500" y2="96" className="stroke-slate-400" strokeWidth="1.6" markerEnd="url(#alg-arrow-slate)" />
          <text x="140" y="86" className="fill-sky-600 dark:fill-sky-400 text-[10px] font-bold">DIVIDE ↓</text>

          {/* Level 2 */}
          <rect x="155" y="100" width="116" height="30" rx="8" className="fill-sky-500/15 stroke-sky-500" strokeWidth="1.8" />
          <text x="213" y="120" textAnchor="middle" className="fill-sky-800 dark:fill-sky-200 text-[12px] font-mono font-bold">[ 8, 3 ]</text>
          <rect x="449" y="100" width="116" height="30" rx="8" className="fill-sky-500/15 stroke-sky-500" strokeWidth="1.8" />
          <text x="507" y="120" textAnchor="middle" className="fill-sky-800 dark:fill-sky-200 text-[12px] font-mono font-bold">[ 5, 1 ]</text>

          {/* Merge arrows down to sorted halves */}
          <line x1="213" y1="130" x2="213" y2="156" className="stroke-emerald-500" strokeWidth="1.8" markerEnd="url(#alg-arrow-emerald)" />
          <line x1="507" y1="130" x2="507" y2="156" className="stroke-emerald-500" strokeWidth="1.8" markerEnd="url(#alg-arrow-emerald)" />
          <text x="140" y="150" className="fill-emerald-600 dark:fill-emerald-400 text-[10px] font-bold">MERGE ↓</text>

          {/* Sorted halves */}
          <rect x="155" y="160" width="116" height="30" rx="8" className="fill-emerald-500/15 stroke-emerald-500" strokeWidth="1.8" />
          <text x="213" y="180" textAnchor="middle" className="fill-emerald-800 dark:fill-emerald-200 text-[12px] font-mono font-bold">[ 3, 8 ]</text>
          <rect x="449" y="160" width="116" height="30" rx="8" className="fill-emerald-500/15 stroke-emerald-500" strokeWidth="1.8" />
          <text x="507" y="180" textAnchor="middle" className="fill-emerald-800 dark:fill-emerald-200 text-[12px] font-mono font-bold">[ 1, 5 ]</text>

          {/* Final merge */}
          <line x1="255" y1="190" x2="320" y2="212" className="stroke-emerald-500" strokeWidth="2" markerEnd="url(#alg-arrow-emerald)" />
          <line x1="465" y1="190" x2="400" y2="212" className="stroke-emerald-500" strokeWidth="2" markerEnd="url(#alg-arrow-emerald)" />
          <rect x="260" y="214" width="200" height="34" rx="10" className="fill-emerald-500/20 stroke-emerald-500" strokeWidth="2" />
          <text x="360" y="236" textAnchor="middle" className="fill-emerald-800 dark:fill-emerald-200 text-[13px] font-mono font-extrabold">
            [ 1, 3, 5, 8 ]  •  O(n log n)
          </text>
        </>
      );
    }

    case "linked-list": {
      return (
        <>
          <text x="36" y="26" className="fill-slate-500 dark:fill-slate-400 text-[11px] font-bold">
            1) IN-PLACE REVERSAL (prev / curr / next)
          </text>
          {[
            { x: 48, lbl: "null", sub: "prev", cls: "fill-slate-100 dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-600" },
            { x: 184, lbl: "1", sub: "curr", cls: "fill-indigo-500/20 stroke-indigo-500" },
            { x: 320, lbl: "2", sub: "next", cls: "fill-sky-500/15 stroke-sky-500" },
            { x: 456, lbl: "3", sub: "", cls: "fill-slate-100 dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-600" },
          ].map((n) => (
            <g key={n.lbl}>
              <rect x={n.x} y="42" width="84" height="38" rx="9" className={n.cls} strokeWidth="2" />
              <text x={n.x + 42} y="66" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[13px] font-mono font-bold">
                {n.lbl}
              </text>
              {n.sub && (
                <text x={n.x + 42} y="96" textAnchor="middle" className="fill-indigo-600 dark:fill-indigo-400 text-[11px] font-mono font-bold">
                  {n.sub}
                </text>
              )}
            </g>
          ))}
          {/* Reversed arrow curr -> prev */}
          <path d="M 184 61 L 138 61" className="stroke-emerald-500" strokeWidth="2.5" markerEnd="url(#alg-arrow-emerald)" />
          <text x="160" y="52" textAnchor="middle" className="fill-emerald-600 dark:fill-emerald-400 text-[9px] font-bold">flip</text>
          {/* Remaining forward arrows */}
          <path d="M 404 61 L 450 61" className="stroke-slate-400" strokeWidth="2" markerEnd="url(#alg-arrow-slate)" />

          {/* 2) LRU Sentinel Doubly Linked List */}
          <text x="36" y="138" className="fill-slate-500 dark:fill-slate-400 text-[11px] font-bold">
            2) LRU CACHE: SENTINEL DOUBLY LINKED LIST + HashMap&lt;Key, Node&gt; (O(1))
          </text>
          {[
            { x: 44, lbl: "HEAD", sub: "sentinel", cls: "fill-slate-200 dark:fill-slate-800 stroke-slate-400" },
            { x: 204, lbl: "K1 : A", sub: "MRU", cls: "fill-emerald-500/20 stroke-emerald-500" },
            { x: 384, lbl: "K2 : B", sub: "LRU (evict)", cls: "fill-rose-500/15 stroke-rose-500" },
            { x: 564, lbl: "TAIL", sub: "sentinel", cls: "fill-slate-200 dark:fill-slate-800 stroke-slate-400" },
          ].map((n) => (
            <g key={n.lbl}>
              <rect x={n.x} y="156" width="112" height="44" rx="10" className={n.cls} strokeWidth="2" />
              <text x={n.x + 56} y="182" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[12px] font-mono font-bold">
                {n.lbl}
              </text>
              <text x={n.x + 56} y="218" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono">
                {n.sub}
              </text>
            </g>
          ))}
          {[156, 316, 496].map((x) => (
            <g key={x}>
              <line x1={x + 4} y1="170" x2={x + 42} y2="170" className="stroke-slate-400" strokeWidth="1.8" markerEnd="url(#alg-arrow-slate)" />
              <line x1={x + 42} y1="186" x2={x + 4} y2="186" className="stroke-slate-400" strokeWidth="1.8" markerEnd="url(#alg-arrow-slate)" />
            </g>
          ))}
        </>
      );
    }

    case "sliding-window": {
      const chars = ["e", "c", "e", "b", "a", "b"];
      return (
        <>
          <text x="36" y="28" className="fill-slate-500 dark:fill-slate-400 text-[11px] font-bold">
            SLIDING WINDOW [L..R] (AT MOST K = 2 DISTINCT CHARS)
          </text>
          {/* Active Window Box */}
          <rect
            x="64"
            y="50"
            width="284"
            height="92"
            rx="14"
            className="fill-emerald-500/10 stroke-emerald-500"
            strokeWidth="2.5"
          />
          <text x="206" y="68" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-extrabold">
            Valid Window "ece" (len = 3, distinct = 2)
          </text>
          {chars.map((c, i) => {
            const x = 76 + i * 94;
            const inWin = i <= 2;
            const incoming = i === 3;
            return (
              <g key={i}>
                <rect
                  x={x}
                  y="78"
                  width="74"
                  height="48"
                  rx="10"
                  className={
                    inWin
                      ? "fill-emerald-500/20 stroke-emerald-500"
                      : incoming
                      ? "fill-amber-500/20 stroke-amber-500"
                      : "fill-slate-100 dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-700"
                  }
                  strokeWidth="2"
                />
                <text x={x + 37} y="108" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[16px] font-mono font-extrabold">
                  {c}
                </text>
                <text x={x + 37} y="160" textAnchor="middle" className="fill-slate-400 text-[11px] font-mono">
                  [{i}]
                </text>
              </g>
            );
          })}

          {/* Shrink Left & Expand Right arrows */}
          <path d="M 113 182 L 195 182" className="stroke-rose-500" strokeWidth="2.2" markerEnd="url(#alg-arrow-rose)" />
          <text x="154" y="200" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 text-[11px] font-mono font-bold">
            L++ (while &gt; k)
          </text>
          <path d="M 301 182 L 385 182" className="stroke-emerald-500" strokeWidth="2.2" markerEnd="url(#alg-arrow-emerald)" />
          <text x="343" y="200" textAnchor="middle" className="fill-emerald-600 dark:fill-emerald-400 text-[11px] font-mono font-bold">
            R++ (expand)
          </text>

          {/* Freq map pill */}
          <rect x="448" y="176" width="218" height="44" rx="10" className="fill-slate-50 dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.5" />
          <text x="557" y="196" textAnchor="middle" className="fill-indigo-600 dark:fill-indigo-400 text-[11px] font-mono font-bold">
            freq = &#123; e: 2, c: 1 &#125;
          </text>
          <text x="557" y="212" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
            Delete key when count == 0
          </text>
        </>
      );
    }

    case "binary-search": {
      const vals = [2, 5, 8, 12, 16, 23, 38, 56];
      return (
        <>
          <text x="36" y="26" className="fill-slate-500 dark:fill-slate-400 text-[11px] font-bold">
            SEARCH TARGET = 23 — EACH PROBE HALVES THE SEARCH SPACE (N → N/2 → N/4)
          </text>
          {/* Step 1: full array */}
          <text x="36" y="68" className="fill-slate-500 dark:fill-slate-400 text-[11px] font-mono font-bold">Step 1:</text>
          {vals.map((v, i) => {
            const x = 104 + i * 72;
            const isMid = i === 3;
            return (
              <g key={i}>
                <rect
                  x={x}
                  y="44"
                  width="64"
                  height="38"
                  rx="8"
                  className={
                    isMid
                      ? "fill-amber-500/20 stroke-amber-500"
                      : "fill-slate-100 dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-700"
                  }
                  strokeWidth="2"
                />
                <text x={x + 32} y="68" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[13px] font-mono font-bold">
                  {v}
                </text>
              </g>
            );
          })}
          <text x="136" y="96" textAnchor="middle" className="fill-sky-600 dark:fill-sky-400 text-[10px] font-mono font-bold">lo</text>
          <text x="352" y="96" textAnchor="middle" className="fill-amber-600 dark:fill-amber-400 text-[10px] font-mono font-bold">mid (12 &lt; 23)</text>
          <text x="640" y="96" textAnchor="middle" className="fill-sky-600 dark:fill-sky-400 text-[10px] font-mono font-bold">hi</text>

          {/* Step 2: right half only */}
          <text x="36" y="148" className="fill-slate-500 dark:fill-slate-400 text-[11px] font-mono font-bold">Step 2:</text>
          {vals.map((v, i) => {
            const x = 104 + i * 72;
            const discarded = i <= 3;
            const isFound = i === 5;
            return (
              <g key={i} opacity={discarded ? 0.3 : 1}>
                <rect
                  x={x}
                  y="124"
                  width="64"
                  height="38"
                  rx="8"
                  className={
                    isFound
                      ? "fill-emerald-500/25 stroke-emerald-500"
                      : "fill-slate-100 dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-700"
                  }
                  strokeWidth="2"
                />
                <text x={x + 32} y="148" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[13px] font-mono font-bold">
                  {v}
                </text>
              </g>
            );
          })}
          <text x="496" y="178" textAnchor="middle" className="fill-emerald-600 dark:fill-emerald-400 text-[11px] font-mono font-extrabold">
            mid = 5 → Found 23! ✓
          </text>

          {/* Monotonic curve banner */}
          <rect x="104" y="198" width="568" height="44" rx="10" className="fill-indigo-500/10 stroke-indigo-400 dark:stroke-indigo-700" strokeWidth="1.5" />
          <text x="388" y="218" textAnchor="middle" className="fill-indigo-700 dark:fill-indigo-300 text-[11px] font-mono font-bold">
            Binary Search on Answer: [ F, F, F, F, T, T, T ] → finds FIRST True in O(log Range)
          </text>
          <text x="388" y="234" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
            Always use mid = lo + (hi - lo) / 2 to prevent 32-bit integer overflow
          </text>
        </>
      );
    }

    case "tree": {
      const nodes = [
        { id: "8", x: 250, y: 54, cls: "fill-indigo-500/20 stroke-indigo-500" },
        { id: "4", x: 150, y: 122, cls: "fill-sky-500/20 stroke-sky-500" },
        { id: "12", x: 350, y: 122, cls: "fill-sky-500/20 stroke-sky-500" },
        { id: "2", x: 96, y: 192, cls: "fill-emerald-500/20 stroke-emerald-500" },
        { id: "6", x: 204, y: 192, cls: "fill-emerald-500/20 stroke-emerald-500" },
        { id: "10", x: 296, y: 192, cls: "fill-emerald-500/20 stroke-emerald-500" },
        { id: "14", x: 404, y: 192, cls: "fill-emerald-500/20 stroke-emerald-500" },
      ];
      const edges = [
        [250, 74, 150, 102],
        [250, 74, 350, 102],
        [150, 142, 96, 172],
        [150, 142, 204, 172],
        [350, 142, 296, 172],
        [350, 142, 404, 172],
      ];
      return (
        <>
          {/* BFS Level Bands */}
          <rect x="34" y="32" width="406" height="44" rx="8" className="fill-indigo-500/5" />
          <rect x="34" y="100" width="406" height="44" rx="8" className="fill-sky-500/5" />
          <rect x="34" y="170" width="406" height="44" rx="8" className="fill-emerald-500/5" />
          <text x="44" y="58" className="fill-indigo-500 text-[10px] font-mono font-bold">L0</text>
          <text x="44" y="126" className="fill-sky-500 text-[10px] font-mono font-bold">L1</text>
          <text x="44" y="196" className="fill-emerald-500 text-[10px] font-mono font-bold">L2</text>

          {edges.map(([x1, y1, x2, y2], idx) => (
            <line key={idx} x1={x1} y1={y1} x2={x2} y2={y2} className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="2" />
          ))}
          {nodes.map((n) => (
            <g key={n.id}>
              <circle cx={n.x} cy={n.y} r="20" className={n.cls} strokeWidth="2.2" />
              <text x={n.x} y={n.y + 5} textAnchor="middle" className="fill-slate-900 dark:fill-white text-[13px] font-mono font-extrabold">
                {n.id}
              </text>
            </g>
          ))}

          {/* Traversal Legend Card */}
          <rect x="466" y="34" width="224" height="196" rx="12" className="fill-slate-50 dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.5" />
          <text x="482" y="58" className="fill-slate-900 dark:fill-white text-[12px] font-extrabold">BST Invariant</text>
          <text x="482" y="76" className="fill-slate-600 dark:fill-slate-300 text-[11px] font-mono">left &lt; root &lt; right</text>
          <line x1="482" y1="88" x2="674" y2="88" className="stroke-slate-200 dark:stroke-slate-700" />
          <text x="482" y="110" className="fill-emerald-600 dark:fill-emerald-400 text-[11px] font-bold">Inorder (Sorted!):</text>
          <text x="482" y="126" className="fill-slate-600 dark:fill-slate-300 text-[11px] font-mono">2, 4, 6, 8, 10, 12, 14</text>
          <text x="482" y="152" className="fill-indigo-600 dark:fill-indigo-400 text-[11px] font-bold">Preorder (Serialize):</text>
          <text x="482" y="168" className="fill-slate-600 dark:fill-slate-300 text-[11px] font-mono">8, 4, 2, 6, 12, 10, 14</text>
          <text x="482" y="194" className="fill-sky-600 dark:fill-sky-400 text-[11px] font-bold">BFS (Level Order):</text>
          <text x="482" y="210" className="fill-slate-600 dark:fill-slate-300 text-[11px] font-mono">[8] → [4,12] → [2,6,10,14]</text>
        </>
      );
    }

    case "recursion": {
      const frames = [
        { call: "fastPow(2, 8)", ret: "returns 16 × 16 = 256", y: 42 },
        { call: "fastPow(2, 4)", ret: "returns 4 × 4 = 16", y: 94 },
        { call: "fastPow(2, 2)", ret: "returns 2 × 2 = 4", y: 146 },
        { call: "fastPow(2, 1)", ret: "base → returns 2", y: 198, base: true },
      ];
      return (
        <>
          <text x="36" y="24" className="fill-slate-500 dark:fill-slate-400 text-[11px] font-bold">
            CALL STACK FRAMES (DEPTH = O(log n)) — DESCEND TO BASE CASE, UNWIND UPWARD
          </text>
          {frames.map((f) => (
            <g key={f.call}>
              <rect
                x="110"
                y={f.y}
                width="206"
                height="38"
                rx="9"
                className={
                  f.base
                    ? "fill-amber-500/20 stroke-amber-500"
                    : "fill-indigo-500/15 stroke-indigo-500"
                }
                strokeWidth="2"
              />
              <text x="213" y={f.y + 24} textAnchor="middle" className="fill-slate-900 dark:fill-white text-[13px] font-mono font-bold">
                {f.call}
              </text>

              <rect x="410" y={f.y} width="240" height="38" rx="9" className="fill-emerald-500/15 stroke-emerald-500" strokeWidth="1.8" />
              <text x="530" y={f.y + 24} textAnchor="middle" className="fill-emerald-800 dark:fill-emerald-200 text-[12px] font-mono font-bold">
                {f.ret}
              </text>
              <line x1="322" y1={f.y + 19} x2="404" y2={f.y + 19} className="stroke-slate-400" strokeWidth="1.5" strokeDasharray="4 3" />
            </g>
          ))}
          {/* Push arrow down */}
          <path d="M 76 52 L 76 226" className="stroke-indigo-500" strokeWidth="2.5" markerEnd="url(#alg-arrow-sky)" />
          <text x="64" y="140" textAnchor="middle" transform="rotate(-90 64 140)" className="fill-indigo-600 dark:fill-indigo-400 text-[11px] font-extrabold">
            PUSH CALLS ↓
          </text>
          {/* Unwind arrow up */}
          <path d="M 678 226 L 678 52" className="stroke-emerald-500" strokeWidth="2.5" markerEnd="url(#alg-arrow-emerald)" />
          <text x="694" y="140" textAnchor="middle" transform="rotate(-90 694 140)" className="fill-emerald-600 dark:fill-emerald-400 text-[11px] font-extrabold">
            UNWIND ↑
          </text>
        </>
      );
    }

    case "heap": {
      const treeNodes = [
        { v: 1, i: 0, x: 185, y: 54 },
        { v: 3, i: 1, x: 112, y: 122 },
        { v: 5, i: 2, x: 258, y: 122 },
        { v: 8, i: 3, x: 76, y: 190 },
        { v: 7, i: 4, x: 148, y: 190 },
        { v: 9, i: 5, x: 222, y: 190 },
      ];
      const edges = [
        [185, 74, 112, 102],
        [185, 74, 258, 102],
        [112, 142, 76, 170],
        [112, 142, 148, 170],
        [258, 142, 222, 170],
      ];
      const arr = [1, 3, 5, 8, 7, 9];
      return (
        <>
          <text x="185" y="24" textAnchor="middle" className="fill-emerald-600 dark:fill-emerald-400 text-[11px] font-extrabold">
            MIN-HEAP TREE (parent ≤ children)
          </text>
          {edges.map(([x1, y1, x2, y2], idx) => (
            <line key={idx} x1={x1} y1={y1} x2={x2} y2={y2} className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="2" />
          ))}
          {treeNodes.map((n) => (
            <g key={n.i}>
              <circle
                cx={n.x}
                cy={n.y}
                r="20"
                className={
                  n.i === 0
                    ? "fill-emerald-500/25 stroke-emerald-500"
                    : "fill-sky-500/15 stroke-sky-500"
                }
                strokeWidth="2.2"
              />
              <text x={n.x} y={n.y + 5} textAnchor="middle" className="fill-slate-900 dark:fill-white text-[14px] font-mono font-extrabold">
                {n.v}
              </text>
            </g>
          ))}

          {/* Right side: Backing flat array */}
          <text x="518" y="24" textAnchor="middle" className="fill-indigo-600 dark:fill-indigo-400 text-[11px] font-extrabold">
            CONTIGUOUS BACKING ARRAY (ZERO POINTERS)
          </text>
          {arr.map((v, i) => {
            const x = 352 + i * 56;
            return (
              <g key={i}>
                <rect
                  x={x}
                  y="92"
                  width="48"
                  height="44"
                  rx="8"
                  className={
                    i === 0
                      ? "fill-emerald-500/25 stroke-emerald-500"
                      : "fill-slate-100 dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-700"
                  }
                  strokeWidth="2"
                />
                <text x={x + 24} y="119" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[14px] font-mono font-bold">
                  {v}
                </text>
                <text x={x + 24} y="152" textAnchor="middle" className="fill-slate-400 text-[10px] font-mono">
                  [{i}]
                </text>
              </g>
            );
          })}
          {/* Child arcs from index 1 -> 3 & 4 */}
          <path d="M 432 90 C 455 56, 515 56, 542 90" fill="none" className="stroke-indigo-500" strokeWidth="1.8" markerEnd="url(#alg-arrow-sky)" />
          <path d="M 432 90 C 465 44, 565 44, 598 90" fill="none" className="stroke-indigo-500" strokeWidth="1.8" markerEnd="url(#alg-arrow-sky)" />
          <text x="518" y="54" textAnchor="middle" className="fill-indigo-600 dark:fill-indigo-400 text-[10px] font-mono font-bold">
            left = 2i + 1 • right = 2i + 2
          </text>

          <rect x="352" y="176" width="330" height="54" rx="10" className="fill-slate-50 dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.5" />
          <text x="517" y="198" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-mono font-bold">
            peek(): O(1) • offer/poll(): O(log k) • heapify: O(n)
          </text>
          <text x="517" y="216" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
            Top-K Largest → Min-Heap(K) • K-Way Merge → O(N log K)
          </text>
        </>
      );
    }

    case "backtracking": {
      return (
        <>
          <text x="36" y="24" className="fill-slate-500 dark:fill-slate-400 text-[11px] font-bold">
            DECISION TREE: CHOOSE → EXPLORE → UNCHOOSE (PRUNE INVALID BRANCHES EARLY)
          </text>
          {/* Edges */}
          <line x1="360" y1="62" x2="180" y2="108" className="stroke-emerald-500" strokeWidth="2.2" />
          <line x1="360" y1="62" x2="360" y2="108" className="stroke-emerald-500" strokeWidth="2.2" />
          <line x1="360" y1="62" x2="540" y2="108" className="stroke-rose-400" strokeWidth="2" strokeDasharray="5 4" />

          <line x1="180" y1="142" x2="110" y2="190" className="stroke-emerald-500" strokeWidth="2.2" />
          <line x1="180" y1="142" x2="250" y2="190" className="stroke-rose-400" strokeWidth="2" strokeDasharray="5 4" />
          <line x1="360" y1="142" x2="360" y2="190" className="stroke-emerald-500" strokeWidth="2.2" />

          {/* Root */}
          <rect x="300" y="34" width="120" height="30" rx="15" className="fill-indigo-500/20 stroke-indigo-500" strokeWidth="2" />
          <text x="360" y="54" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[12px] font-mono font-bold">path = []</text>

          {/* Level 1 */}
          <rect x="122" y="110" width="116" height="32" rx="10" className="fill-emerald-500/15 stroke-emerald-500" strokeWidth="2" />
          <text x="180" y="130" textAnchor="middle" className="fill-emerald-800 dark:fill-emerald-200 text-[12px] font-mono font-bold">[1] rem=2</text>

          <rect x="302" y="110" width="116" height="32" rx="10" className="fill-emerald-500/15 stroke-emerald-500" strokeWidth="2" />
          <text x="360" y="130" textAnchor="middle" className="fill-emerald-800 dark:fill-emerald-200 text-[12px] font-mono font-bold">[2] rem=1</text>

          <rect x="470" y="110" width="144" height="32" rx="10" className="fill-rose-500/15 stroke-rose-500" strokeWidth="2" />
          <text x="542" y="130" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[11px] font-mono font-bold">[5] &gt; 3 PRUNED ✕</text>

          {/* Level 2 */}
          <rect x="44" y="192" width="132" height="36" rx="10" className="fill-emerald-500/25 stroke-emerald-500" strokeWidth="2.2" />
          <text x="110" y="214" textAnchor="middle" className="fill-emerald-800 dark:fill-emerald-200 text-[12px] font-mono font-extrabold">[1, 2] ✓ SAVE</text>

          <rect x="196" y="192" width="118" height="36" rx="10" className="fill-rose-500/15 stroke-rose-500" strokeWidth="1.8" />
          <text x="255" y="214" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[11px] font-mono font-bold">dead end ↺</text>

          <rect x="330" y="192" width="128" height="36" rx="10" className="fill-amber-500/15 stroke-amber-500" strokeWidth="1.8" />
          <text x="394" y="214" textAnchor="middle" className="fill-amber-800 dark:fill-amber-200 text-[11px] font-mono font-bold">dup skip (i&gt;start)</text>
        </>
      );
    }

    case "dp": {
      const cols = ["", "r", "o", "s"];
      const rows = ["", "h", "o", "r"];
      const grid = [
        [0, 1, 2, 3],
        [1, 1, 2, 3],
        [2, 2, 1, 2],
        [3, 2, 2, 2],
      ];
      return (
        <>
          <text x="36" y="24" className="fill-slate-500 dark:fill-slate-400 text-[11px] font-bold">
            2D DP TABLE (EDIT DISTANCE: "hor" → "ros") — CELL TRANSITIONS
          </text>
          {/* Column headers */}
          {cols.map((c, j) => (
            <text key={j} x={156 + j * 62} y="54" textAnchor="middle" className="fill-indigo-600 dark:fill-indigo-400 text-[12px] font-mono font-extrabold">
              {c === "" ? "∅" : `'${c}'`}
            </text>
          ))}
          {rows.map((r, i) => (
            <g key={i}>
              <text x="100" y={88 + i * 42} textAnchor="middle" className="fill-indigo-600 dark:fill-indigo-400 text-[12px] font-mono font-extrabold">
                {r === "" ? "∅" : `'${r}'`}
              </text>
              {grid[i].map((val, j) => {
                const x = 128 + j * 62;
                const y = 64 + i * 42;
                const isTarget = i === 3 && j === 3;
                const isDep = (i === 2 && j === 2) || (i === 2 && j === 3) || (i === 3 && j === 2);
                return (
                  <g key={j}>
                    <rect
                      x={x}
                      y={y}
                      width="54"
                      height="34"
                      rx="7"
                      className={
                        isTarget
                          ? "fill-emerald-500/25 stroke-emerald-500"
                          : isDep
                          ? "fill-sky-500/20 stroke-sky-500"
                          : "fill-slate-100 dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-700"
                      }
                      strokeWidth="2"
                    />
                    <text x={x + 27} y={y + 22} textAnchor="middle" className="fill-slate-900 dark:fill-white text-[13px] font-mono font-bold">
                      {val}
                    </text>
                  </g>
                );
              })}
            </g>
          ))}

          {/* Transition explanation card */}
          <rect x="406" y="64" width="280" height="162" rx="12" className="fill-slate-50 dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.5" />
          <text x="424" y="88" className="fill-emerald-600 dark:fill-emerald-400 text-[12px] font-extrabold">
            dp[i][j] Transition Dependencies
          </text>
          <text x="424" y="114" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-mono">
            ↘ dp[i-1][j-1] : match (+0) / replace (+1)
          </text>
          <text x="424" y="138" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-mono">
            ↓ dp[i-1][j]   : delete char (+1)
          </text>
          <text x="424" y="162" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-mono">
            → dp[i][j-1]   : insert char (+1)
          </text>
          <line x1="424" y1="178" x2="668" y2="178" className="stroke-slate-200 dark:stroke-slate-700" />
          <text x="424" y="200" className="fill-indigo-600 dark:fill-indigo-400 text-[11px] font-bold">
            Row i only reads Row i-1 → compress to O(n)
          </text>
        </>
      );
    }

    case "graph": {
      const nodes = [
        { id: "S", d: "d=0", x: 96, y: 132, cls: "fill-emerald-500/25 stroke-emerald-500" },
        { id: "A", d: "d=2", x: 256, y: 68, cls: "fill-sky-500/20 stroke-sky-500" },
        { id: "B", d: "d=5", x: 256, y: 196, cls: "fill-sky-500/20 stroke-sky-500" },
        { id: "C", d: "d=4", x: 432, y: 132, cls: "fill-indigo-500/20 stroke-indigo-500" },
        { id: "T", d: "d=7", x: 604, y: 132, cls: "fill-amber-500/20 stroke-amber-500" },
      ];
      return (
        <>
          <text x="36" y="24" className="fill-slate-500 dark:fill-slate-400 text-[11px] font-bold">
            WEIGHTED DIRECTED GRAPH — DIJKSTRA EDGE RELAXATION (dist[u] + w &lt; dist[v])
          </text>
          {/* Edges */}
          <line x1="118" y1="122" x2="232" y2="76" className="stroke-emerald-500" strokeWidth="2.5" markerEnd="url(#alg-arrow-emerald)" />
          <text x="168" y="88" className="fill-emerald-600 dark:fill-emerald-400 text-[11px] font-mono font-extrabold">w=2</text>

          <line x1="118" y1="142" x2="232" y2="188" className="stroke-slate-400" strokeWidth="2" markerEnd="url(#alg-arrow-slate)" />
          <text x="168" y="180" className="fill-slate-500 dark:fill-slate-400 text-[11px] font-mono font-bold">w=5</text>

          <line x1="278" y1="76" x2="408" y2="122" className="stroke-emerald-500" strokeWidth="2.5" markerEnd="url(#alg-arrow-emerald)" />
          <text x="350" y="88" className="fill-emerald-600 dark:fill-emerald-400 text-[11px] font-mono font-extrabold">w=2</text>

          <line x1="278" y1="188" x2="408" y2="142" className="stroke-slate-400" strokeWidth="2" markerEnd="url(#alg-arrow-slate)" />
          <text x="350" y="180" className="fill-slate-500 dark:fill-slate-400 text-[11px] font-mono font-bold">w=1</text>

          <line x1="456" y1="132" x2="578" y2="132" className="stroke-emerald-500" strokeWidth="2.5" markerEnd="url(#alg-arrow-emerald)" />
          <text x="516" y="122" textAnchor="middle" className="fill-emerald-600 dark:fill-emerald-400 text-[11px] font-mono font-extrabold">w=3</text>

          {nodes.map((n) => (
            <g key={n.id}>
              <circle cx={n.x} cy={n.y} r="23" className={n.cls} strokeWidth="2.2" />
              <text x={n.x} y={n.y + 5} textAnchor="middle" className="fill-slate-900 dark:fill-white text-[14px] font-mono font-extrabold">
                {n.id}
              </text>
              <text x={n.x} y={n.y + 40} textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[11px] font-mono font-bold">
                {n.d}
              </text>
            </g>
          ))}
          <text x="360" y="246" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-mono font-bold">
            Shortest Path S → A → C → T (cost 2 + 2 + 3 = 7) • O((V + E) log V)
          </text>
        </>
      );
    }
  }
}

export function AlgorithmDiagram({ visual }: AlgorithmDiagramProps) {
  return (
    <figure className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/70 overflow-hidden shadow-xs">
      <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-slate-50 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-400">
          <Eye className="w-4 h-4 shrink-0" />
          <span>Visual Mental Model • {visual.title}</span>
        </div>
      </div>

      <div className="p-3 sm:p-4 overflow-x-auto">
        <svg
          viewBox="0 0 720 260"
          role="img"
          aria-label={visual.title}
          className="w-full min-w-[540px] h-auto select-none"
        >
          <SharedDefs />
          {renderVisualBody(visual.id)}
        </svg>
      </div>

      <figcaption className="px-4 py-2.5 bg-slate-50/80 dark:bg-slate-900/60 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
        {visual.caption}
      </figcaption>
    </figure>
  );
}
