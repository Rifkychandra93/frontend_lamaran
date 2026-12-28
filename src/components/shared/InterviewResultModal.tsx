"use client";

import React, { useState, useEffect } from "react";
import { API_URL } from "@/lib/api";
import { getAuthToken } from "@/lib/auth";

interface InterviewResultData {
  englishSkill?: number | null;
  speakingSkill?: number | null;
  technicalSkill?: number | null;
  notes?: string | null;
}

interface InterviewResultModalProps {
  isOpen: boolean;
  onClose: () => void;
  applicationId: string;
  candidateName: string;
  currentResult?: InterviewResultData | null;
  onSuccess: () => void;
}

export default function InterviewResultModal({
  isOpen,
  onClose,
  applicationId,
  candidateName,
  currentResult,
  onSuccess,
}: InterviewResultModalProps) {
  const [englishSkill, setEnglishSkill] = useState<string>("");
  const [speakingSkill, setSpeakingSkill] = useState<string>("");
  const [technicalSkill, setTechnicalSkill] = useState<string>("");
  const [notes, setNotes] = useState<string>("");

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (currentResult) {
      setEnglishSkill(currentResult.englishSkill ? String(currentResult.englishSkill) : "");
      setSpeakingSkill(currentResult.speakingSkill ? String(currentResult.speakingSkill) : "");
      setTechnicalSkill(currentResult.technicalSkill ? String(currentResult.technicalSkill) : "");
      setNotes(currentResult.notes || "");
    } else {
      setEnglishSkill("");
      setSpeakingSkill("");
      setTechnicalSkill("");
      setNotes("");
    }
    setError("");
  }, [currentResult, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const token = getAuthToken();
      if (!token) throw new Error("Sesi login telah berakhir");

      const response = await fetch(`${API_URL}/interviews/${applicationId}/result`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          englishSkill: englishSkill ? Number(englishSkill) : undefined,
          speakingSkill: speakingSkill ? Number(speakingSkill) : undefined,
          technicalSkill: technicalSkill ? Number(technicalSkill) : undefined,
          notes,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Gagal menyimpan penilaian interview");
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan saat menyimpan penilaian");
    } finally {
      setLoading(false);
    }
  };

  const scoreOptions = Array.from({ length: 10 }, (_, i) => i + 1);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-100 overflow-hidden animate-in zoom-in-95 duration-200 my-8">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <span className="px-3 py-1 rounded-full bg-white/20 text-white text-[11px] font-extrabold uppercase tracking-wider">
                Evaluasi & Assessment
              </span>
              <h3 className="text-xl font-extrabold mt-2">Input Hasil Interview</h3>
              <p className="text-xs text-blue-100 mt-1">
                Kandidat: <strong className="text-white">{candidateName}</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="h-8 w-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold">
              {error}
            </div>
          )}

          <p className="text-xs text-slate-500 leading-relaxed">
            Isikan nilai kemampuan dan deskripsi catatan setelah interview. Form dapat disimpan meskipun tidak diisi penuh.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">
                Bahasa Inggris
              </label>
              <select
                value={englishSkill}
                onChange={(e) => setEnglishSkill(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-blue-600 focus:bg-white transition"
              >
                <option value="">- Pilih (1-10) -</option>
                {scoreOptions.map((val) => (
                  <option key={`eng-${val}`} value={val}>
                    {val} / 10
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">
                Komunikasi &amp; Speaking
              </label>
              <select
                value={speakingSkill}
                onChange={(e) => setSpeakingSkill(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-blue-600 focus:bg-white transition"
              >
                <option value="">- Pilih (1-10) -</option>
                {scoreOptions.map((val) => (
                  <option key={`speak-${val}`} value={val}>
                    {val} / 10
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">
                Skill Teknis
              </label>
              <select
                value={technicalSkill}
                onChange={(e) => setTechnicalSkill(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-blue-600 focus:bg-white transition"
              >
                <option value="">- Pilih (1-10) -</option>
                {scoreOptions.map((val) => (
                  <option key={`tech-${val}`} value={val}>
                    {val} / 10
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 block">
              Catatan &amp; Deskripsi Hasil Interview (HR/Interviewer)
            </label>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Tuliskan impresi, kelebihan, kekurangan, atau rangkuman wawancara kandidat..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-medium text-slate-800 outline-none focus:border-blue-600 focus:bg-white transition leading-relaxed"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 transition cursor-pointer disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 text-xs font-bold shadow-md shadow-blue-600/20 transition cursor-pointer disabled:opacity-50"
            >
              {loading ? "Menyimpan..." : "Simpan Hasil Interview"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
