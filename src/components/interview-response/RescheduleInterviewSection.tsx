"use client";

import React, { useState } from "react";
import { AlertCircle, Calendar, Clock, Edit3 } from "lucide-react";

interface RescheduleInterviewSectionProps {
  onSubmit: (data: {
    startDate?: string;
    endDate?: string;
    preferredTime?: string;
    note?: string;
  }) => Promise<void>;
  isSubmitting: boolean;
}

export default function RescheduleInterviewSection({
  onSubmit,
  isSubmitting,
}: RescheduleInterviewSectionProps) {
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [preferredTime, setPreferredTime] = useState<string>("09:00 - 12:00 WIB");
  const [customTime, setCustomTime] = useState<string>("");
  const [note, setNote] = useState<string>("");
  const [error, setError] = useState<string>("");

  const timeOptions = [
    "09:00 - 12:00 WIB (Pagi)",
    "13:00 - 16:00 WIB (Siang/Sore)",
    "Bisa Kapan Saja (Fleksibel)",
    "Jam Lainnya (Tuliskan di catatan)",
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!startDate) {
      setError("Silakan atur tanggal mulai luang Anda.");
      return;
    }

    const timeString = customTime.trim() ? customTime.trim() : preferredTime;

    try {
      await onSubmit({
        startDate,
        endDate: endDate || startDate,
        preferredTime: timeString,
        note: note.trim(),
      });
    } catch (err: any) {
      setError(err.message || "Gagal mengajukan perubahan jadwal.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 animate-in fade-in duration-200">
      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-3">
        <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
          <Calendar className="h-4 w-4 text-amber-600" />
          Rentang Tanggal Luang (Ketersediaan Anda)
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <span className="text-[11px] font-semibold text-slate-500">Mulai Tanggal</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-900 font-medium focus:outline-none focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition"
              required
            />
          </div>

          <div className="space-y-1">
            <span className="text-[11px] font-semibold text-slate-500">Sampai Tanggal (Opsional)</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-900 font-medium focus:outline-none focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition"
            />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
          <Clock className="h-4 w-4 text-amber-600" />
          Pilihan Jam / Sesi yang Diharapkan
        </label>
        <select
          value={preferredTime}
          onChange={(e) => setPreferredTime(e.target.value)}
          className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-900 font-medium focus:outline-none focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition cursor-pointer"
        >
          {timeOptions.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      {preferredTime.includes("Jam Lainnya") && (
        <div className="space-y-1">
          <span className="text-[11px] font-semibold text-slate-500">Tuliskan Jam Spesifik</span>
          <input
            type="text"
            placeholder="Contoh: Jam 14:00 - 15:30 WIB"
            value={customTime}
            onChange={(e) => setCustomTime(e.target.value)}
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition"
          />
        </div>
      )}

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
          <Edit3 className="h-4 w-4 text-slate-400" />
          Catatan Tambahan untuk HRD (Opsional)
        </label>
        <textarea
          rows={3}
          placeholder="Jelaskan alasan singkat permintaan perubahan jadwal ini..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs rounded-2xl shadow-sm hover:shadow transition cursor-pointer"
      >
        {isSubmitting ? "Mengirimkan Permintaan..." : "Kirimkan Permintaan Perubahan Jadwal"}
      </button>
    </form>
  );
}
