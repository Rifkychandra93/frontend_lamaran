"use client";

import { useMemo, useState } from "react";
import { WeeklyDataPoint } from "@/lib/apiMobile";

const CHART_HEIGHT = 136;
const TOP_PAD = 14;
const BOTTOM_PAD = 14;
const PLOT_HEIGHT = CHART_HEIGHT - TOP_PAD - BOTTOM_PAD;
const VIEW_WIDTH = 300;
const SIDE_PAD = 16;

export function MobileWeeklyChart({ data }: { data: WeeklyDataPoint[] }) {
  const [selectedIndex, setSelectedIndex] = useState<number>(
    Math.max(0, data.length - 1)
  );

  const totalWeekly = useMemo(
    () => data.reduce((sum, item) => sum + item.count, 0),
    [data]
  );

  const maxCount = useMemo(() => {
    const highest = Math.max(0, ...data.map((d) => d.count));
    if (highest <= 2) return 2;
    return highest % 2 === 0 ? highest : highest + 1;
  }, [data]);

  const yTicks = useMemo(
    () => [maxCount, Math.round(maxCount / 2), 0],
    [maxCount]
  );

  const points = useMemo(() => {
    if (data.length === 0) return [];
    const usableWidth = VIEW_WIDTH - SIDE_PAD * 2;
    const stepX =
      data.length > 1 ? usableWidth / (data.length - 1) : usableWidth / 2;

    return data.map((item, idx) => {
      const x = data.length > 1 ? SIDE_PAD + idx * stepX : VIEW_WIDTH / 2;
      const leftPct = (x / VIEW_WIDTH) * 100;
      const ratio = maxCount > 0 ? item.count / maxCount : 0;
      const y = TOP_PAD + PLOT_HEIGHT - ratio * PLOT_HEIGHT;
      const barHeight = Math.max(0, ratio * PLOT_HEIGHT);
      return { x, leftPct, y, barHeight, ...item };
    });
  }, [data, maxCount]);

  const activePoint =
    points[selectedIndex] || points[points.length - 1] || null;

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div className="bg-white rounded-[22px] border border-[#F1F5F9] p-4 shadow-sm">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="text-[15px] font-extrabold text-[#0F172A]">
            Pelamar Masuk per Minggu
          </h3>
          <p className="text-[11px] text-[#94A3B8] mt-0.5">
            Ketuk titik untuk lihat detail harian
          </p>
        </div>
        <span className="bg-[#EFF6FF] border border-[#BFDBFE] px-2.5 py-1 rounded-full text-[11px] font-extrabold text-[#1D4ED8] shrink-0">
          {totalWeekly} Pelamar
        </span>
      </div>

      {activePoint ? (
        <div className="flex items-center justify-between bg-[#F3F6FB] border border-[#F1F5F9] rounded-[12px] px-3 py-2 mb-2.5">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#2563EB] shrink-0" />
            <span className="text-[12px] font-bold text-[#0F172A]">
              {activePoint.label} ({activePoint.date})
            </span>
          </div>
          <span className="text-[12px] font-extrabold text-[#2563EB]">
            {activePoint.count} pelamar
          </span>
        </div>
      ) : null}

      <div className="flex items-start">
        <div
          className="w-[26px] flex flex-col justify-between items-end pr-2 py-2 shrink-0"
          style={{ height: CHART_HEIGHT }}
        >
          {yTicks.map((tick) => (
            <span key={tick} className="text-[11px] font-semibold text-[#64748B]">
              {tick}
            </span>
          ))}
        </div>

        <div className="flex-1 min-w-0">
          <div className="relative w-full" style={{ height: CHART_HEIGHT }}>
            <svg
              viewBox={`0 0 ${VIEW_WIDTH} ${CHART_HEIGHT}`}
              className="w-full h-full block"
              preserveAspectRatio="none"
            >
              <line
                x1="0"
                y1={TOP_PAD}
                x2={VIEW_WIDTH}
                y2={TOP_PAD}
                stroke="#E2E8F0"
                strokeDasharray="4 4"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
              <line
                x1="0"
                y1={TOP_PAD + PLOT_HEIGHT / 2}
                x2={VIEW_WIDTH}
                y2={TOP_PAD + PLOT_HEIGHT / 2}
                stroke="#E2E8F0"
                strokeDasharray="4 4"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
              <line
                x1="0"
                y1={TOP_PAD + PLOT_HEIGHT}
                x2={VIEW_WIDTH}
                y2={TOP_PAD + PLOT_HEIGHT}
                stroke="#CBD5E1"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />

              {points.length > 1 ? (
                <polyline
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                  points={polylinePoints}
                />
              ) : null}
            </svg>

            {points.map((pt, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={`bar-${pt.date}`}
                  className="absolute -translate-x-1/2 w-4 rounded-t-[6px] pointer-events-none transition-colors"
                  style={{
                    left: `${pt.leftPct}%`,
                    top: `${pt.y}px`,
                    height: `${pt.barHeight}px`,
                    backgroundColor: isSelected
                      ? "rgba(37, 99, 235, 0.24)"
                      : "rgba(37, 99, 235, 0.12)",
                  }}
                />
              );
            })}

            {points.map((pt, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={pt.date}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  aria-label={`${pt.label}: ${pt.count} pelamar`}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center cursor-pointer"
                  style={{
                    left: `${pt.leftPct}%`,
                    top: `${pt.y}px`,
                  }}
                >
                  <span
                    className={`rounded-full bg-[#2563EB] block transition-all ${
                      isSelected
                        ? "w-[13px] h-[13px] ring-[3px] ring-[#DBEAFE]"
                        : "w-[9px] h-[9px] ring-2 ring-white"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="relative h-6 mt-1">
            {points.map((pt, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={pt.date}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  style={{ left: `${pt.leftPct}%` }}
                  className={`absolute -translate-x-1/2 py-1 px-1 text-[11px] cursor-pointer ${
                    isSelected
                      ? "text-[#2563EB] font-extrabold"
                      : "text-[#64748B] font-semibold"
                  }`}
                >
                  {pt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
