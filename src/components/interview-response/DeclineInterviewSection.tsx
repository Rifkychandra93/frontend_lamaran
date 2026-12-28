"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle2, MessageSquareText } from "lucide-react";

interface DeclineInterviewSectionProps {
  onSubmit: (reason: string) => Promise<void>;
  isSubmitting: boolean;
}

export default function DeclineInterviewSection({
  onSubmit,
  isSubmitting,
}: DeclineInterviewSectionProps) {
  const [selectedPreset, setSelectedPreset] = useState<string>("");
  const [customReason, setCustomReason] = useState<string>("");
  const [error, setError] = useState<string>("");

  const presetReasons = [
    "Sudah menerima penawaran kerja di perusahaan lain",
    "Lokasi kerja atau ekspektasi kompensasi tidak sesuai",
    "Ingin fokus pada kesempatan karir lainnya",
    "Jadwal wawancara berbenturan dan tidak memungkinkan diubah",
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    let finalReason = selectedPreset;
    if (customReason.trim()) {
      finalReason = selectedPreset
        ? `${selectedPreset}. Catatan: ${customReason.trim()}`
        : customReason.trim();
    }

    if (!finalReason) {
      setError("Silakan pilih template alasan atau isi alasan menolak secara manual.");
      return;
    }

    try {
      await onSubmit(finalReason);
    } catch (err: any) {
      setError(err.message || "Gagal menyimpan respon.");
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

      <div className="space-y-2.5">
        <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
          <MessageSquareText className="h-4 w-4 text-rose-500" />
          Pilih Alasan Menolak Undangan (Template)
        </label>
        <div className="grid grid-cols-1 gap-2">
          {presetReasons.map((reason, idx) => {
            const isSelected = selectedPreset === reason;
            return (
              <div
                key={idx}
                onClick={() => {
                  if (isSelected) {
                    setSelectedPreset("");
                  } else {
                    setSelectedPreset(reason);
                  }
                }}
                className={`p-3.5 rounded-2xl border text-xs font-medium cursor-pointer transition flex items-start gap-3 ${
                  isSelected
                    ? "bg-rose-50/80 border-rose-300 text-rose-900 shadow-2xs"
                    : "bg-slate-50 border-slate-200/80 text-slate-700 hover:bg-slate-100/80"
                }`}
              >
                <div
                  className={`h-4 w-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                    isSelected
                      ? "border-rose-600 bg-rose-600 text-white"
                      : "border-slate-300 bg-white"
                  }`}
                >
                  {isSelected && <CheckCircle2 className="h-3 w-3" />}
                </div>
                <span>{reason}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-slate-700">
          Alasan Tambahan / Isi Secara Manual (Opsional)
        </label>
        <textarea
          rows={3}
          placeholder="Tuliskan alasan spesifik Anda menolak undangan interview ini..."
          value={customReason}
          onChange={(e) => setCustomReason(e.target.value)}
          className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs rounded-2xl shadow-sm hover:shadow transition cursor-pointer"
      >
        {isSubmitting ? "Mengirimkan Respon..." : "Submit Penolakan Interview"}
      </button>
    </form>
  );
}
