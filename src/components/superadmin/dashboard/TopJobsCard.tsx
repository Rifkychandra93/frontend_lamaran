"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

interface TopJob {
  id: string;
  title: string;
  slug: string;
  isActive: boolean;
  applicantCount: number;
}

interface Props {
  jobs: TopJob[];
  totalApplicants: number;
}

const COLORS = [
  "#2563eb", 
  "#f59e0b", 
  "#10b981",
  "#8b5cf6", 
  "#ec4899", 
  "#06b6d4", 
];

export default function TopJobsCard({ jobs, totalApplicants }: Props) {
  const chartData = jobs.map((job, idx) => ({
    name: job.title,
    value: job.applicantCount,
    color: COLORS[idx % COLORS.length],
  }));

  const hasData = totalApplicants > 0 && chartData.length > 0;
  const displayData = hasData
    ? chartData
    : [{ name: "Belum Ada Pelamar", value: 1, color: "#e2e8f0" }];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs h-full flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            Lowongan Terpopuler
          </h3>
          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
            Top 5
          </span>
        </div>
        <p className="text-[11px] text-slate-400">
          Distribusi pelamar masuk berdasarkan posisi lowongan
        </p>
      </div>

      <div className="relative my-4 flex items-center justify-center">
        <div className="w-full h-48 sm:h-52">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length && hasData) {
                    const data = payload[0];
                    const count = data.value as number;
                    const pct = totalApplicants > 0 ? Math.round((count / totalApplicants) * 100) : 0;
                    return (
                      <div className="rounded-xl border border-slate-200 bg-white/95 backdrop-blur-xs p-2.5 shadow-lg text-xs">
                        <p className="font-bold text-slate-900">{data.name}</p>
                        <p className="text-slate-600 mt-0.5">
                          <span className="font-semibold text-blue-600">{count} pelamar</span> ({pct}%)
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Pie
                data={displayData}
                cx="50%"
                cy="50%"
                innerRadius={52}
                outerRadius={74}
                paddingAngle={hasData ? 3 : 0}
                dataKey="value"
                stroke="none"
              >
                {displayData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.color}
                    className="transition-transform duration-300 hover:scale-105 origin-center cursor-pointer"
                  />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-none">
            {totalApplicants}
          </span>
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
            Total Pelamar
          </span>
        </div>
      </div>

      <div className="space-y-2.5 pt-2 border-t border-slate-100">
        {jobs.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-2">
            Belum ada data pelamar.
          </p>
        ) : (
          jobs.slice(0, 5).map((job, idx) => {
            const color = COLORS[idx % COLORS.length];
            const pct =
              totalApplicants > 0
                ? Math.round((job.applicantCount / totalApplicants) * 100)
                : 0;

            return (
              <div key={job.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 min-w-0 pr-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0 shadow-xs"
                      style={{ backgroundColor: color }}
                    />
                    <span className="font-semibold text-slate-800 truncate" title={job.title}>
                      {job.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0 text-right">
                    <span className="text-[11px] text-slate-400">{pct}%</span>
                    <span className="font-bold text-slate-900 w-5 text-right">
                      {job.applicantCount}
                    </span>
                  </div>
                </div>
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, backgroundColor: color }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}