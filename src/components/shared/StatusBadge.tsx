import React from "react";

interface StatusBadgeProps {
  status: "active" | "inactive" | string;
  label?: string;
}

export default function StatusBadge({ status, label }: StatusBadgeProps) {
  const normalized = status.toLowerCase();

  if (normalized === "active" || normalized === "aktif" || normalized === "true") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200/80">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
        {label || "Aktif"}
      </span>
    );
  }

  if (normalized === "diterima" || normalized === "accepted") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 border border-blue-200">
        <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
        {label || "Diterima"}
      </span>
    );
  }

  if (normalized === "ditolak" || normalized === "rejected") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 border border-rose-200">
        <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
        {label || "Ditolak"}
      </span>
    );
  }

  if (normalized === "proses" || normalized === "in_review" || normalized === "review") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 border border-amber-200">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
        {label || "Dalam Proses"}
      </span>
    );
  }

  if (normalized.startsWith("waiting_confirmation")) {
    const stageNum = normalized.slice(-1);
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 border border-sky-200">
        <span className="h-1.5 w-1.5 rounded-full bg-sky-500 animate-pulse" />
        {label || `Menunggu Konfirmasi Interview ${stageNum}`}
      </span>
    );
  }

  if (normalized === "interview" || normalized === "interview_1") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 border border-blue-200">
        <span className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-pulse" />
        {label || (normalized === "interview_1" ? "Interview 1" : "Interview & Meet")}
      </span>
    );
  }

  if (normalized === "interview_2") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700 border border-purple-200">
        <span className="h-1.5 w-1.5 rounded-full bg-purple-600 animate-pulse" />
        {label || "Interview 2"}
      </span>
    );
  }

  if (normalized === "interview_3") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 border border-indigo-200">
        <span className="h-1.5 w-1.5 rounded-full bg-indigo-600 animate-pulse" />
        {label || "Interview 3"}
      </span>
    );
  }

  if (normalized === "interview_rejected" || normalized === "menolak interview") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 border border-rose-200">
        <span className="h-1.5 w-1.5 rounded-full bg-rose-600" />
        {label || "Menolak Interview"}
      </span>
    );
  }

  if (normalized === "not_continuing" || normalized === "tidak melanjutkan") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 border border-rose-200">
        <span className="h-1.5 w-1.5 rounded-full bg-rose-600" />
        {label || "Tidak Melanjutkan"}
      </span>
    );
  }

  if (normalized === "reschedule_requested" || normalized === "minta perubahan jadwal") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 border border-amber-300">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-600 animate-pulse" />
        {label || "Minta Perubahan Jadwal"}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 border border-slate-200">
      <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
      {label || (normalized === "inactive" ? "Ditutup" : status)}
    </span>
  );
}
