"use client";

import React from "react";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  Filter,
  Grid,
  List,
  CalendarDays,
} from "lucide-react";
import { CalendarViewMode, JobInfo } from "./types";

interface CalendarHeaderProps {
  currentDate: Date;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onToday: () => void;
  viewMode: CalendarViewMode;
  onViewModeChange: (mode: CalendarViewMode) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedJobId: string;
  onJobFilterChange: (jobId: string) => void;
  jobs: JobInfo[];
  totalEventsCount: number;
  onOpenNewSchedule: () => void;
}

export default function CalendarHeader({
  currentDate,
  onPrevMonth,
  onNextMonth,
  onToday,
  viewMode,
  onViewModeChange,
  searchQuery,
  onSearchChange,
  selectedJobId,
  onJobFilterChange,
  jobs,
  totalEventsCount,
  onOpenNewSchedule,
}: CalendarHeaderProps) {
  const monthYearString = currentDate.toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 mb-6 space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-xl font-bold text-slate-900 capitalize tracking-tight flex items-center gap-2">
                {monthYearString}
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                  {totalEventsCount} Jadwal
                </span>
              </h1>
              <p className="text-xs text-slate-500">
                Kelola jadwal interview kandidat & link Google Meet
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/70 ml-0 md:ml-2">
            <button
              onClick={onPrevMonth}
              title="Bulan Sebelumnya"
              className="p-1.5 rounded-lg text-slate-600 hover:bg-white hover:text-slate-900 hover:shadow-2xs transition cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={onToday}
              className="px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-white hover:text-blue-600 hover:shadow-2xs rounded-lg transition cursor-pointer"
            >
              Hari Ini
            </button>
            <button
              onClick={onNextMonth}
              title="Bulan Berikutnya"
              className="p-1.5 rounded-lg text-slate-600 hover:bg-white hover:text-slate-900 hover:shadow-2xs transition cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/70">
            <button
              onClick={() => onViewModeChange("month")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                viewMode === "month"
                  ? "bg-white text-blue-600 font-semibold shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Grid className="h-3.5 w-3.5" />
              Bulan
            </button>
            <button
              onClick={() => onViewModeChange("week")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                viewMode === "week"
                  ? "bg-white text-blue-600 font-semibold shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <CalendarDays className="h-3.5 w-3.5" />
              Minggu
            </button>
            <button
              onClick={() => onViewModeChange("agenda")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                viewMode === "agenda"
                  ? "bg-white text-blue-600 font-semibold shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <List className="h-3.5 w-3.5" />
              Daftar Agenda
            </button>
          </div>
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari kandidat atau posisi..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="h-3.5 w-3.5 text-slate-400 shrink-0 hidden sm:block" />
          <select
            value={selectedJobId}
            onChange={(e) => onJobFilterChange(e.target.value)}
            className="w-full sm:w-60 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition cursor-pointer"
          >
            <option value="ALL">Semua Posisi Pekerjaan</option>
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.title}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
