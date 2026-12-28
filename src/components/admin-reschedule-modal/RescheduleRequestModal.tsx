"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Calendar,
  Clock,
  Video,
  AlertCircle,
  Sparkles,
  User,
  Mail,
  CheckCircle2,
} from "lucide-react";
import { API_URL } from "@/lib/api";
import { getAuthToken } from "@/lib/auth";
import { formatForDateTimeLocal, dateTimeLocalToISO } from "@/lib/dateUtils";

interface RescheduleRequestModalProps {
  show: boolean;
  onClose: () => void;
  onSuccess: () => void;
  interviewId?: string;
  candidateName: string;
  candidateEmail: string;
  jobTitle: string;
  rescheduleStartDate?: string | null;
  rescheduleEndDate?: string | null;
  reschedulePreferredTime?: string | null;
  rescheduleNote?: string | null;
  currentMeetLink?: string | null;
}

export default function RescheduleRequestModal({
  show,
  onClose,
  onSuccess,
  interviewId,
  candidateName,
  candidateEmail,
  jobTitle,
  rescheduleStartDate,
  rescheduleEndDate,
  reschedulePreferredTime,
  rescheduleNote,
  currentMeetLink,
}: RescheduleRequestModalProps) {
  const [interviewDateStr, setInterviewDateStr] = useState<string>("");

  const rescheduleDatePart = interviewDateStr.includes("T") ? interviewDateStr.split("T")[0] : interviewDateStr;
  const rescheduleTimePart = interviewDateStr.includes("T") ? interviewDateStr.split("T")[1] : "10:00";
  const rescheduleHourPart = rescheduleTimePart ? rescheduleTimePart.split(":")[0] : "10";
  const rescheduleMinutePart = rescheduleTimePart ? rescheduleTimePart.split(":")[1] : "00";
  const [meetLink, setMeetLink] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");

  useEffect(() => {
    if (!show) return;

    setErrorMsg("");
    setMeetLink(currentMeetLink || "");

    if (rescheduleStartDate) {
      const d = new Date(rescheduleStartDate);
      d.setHours(10, 0, 0, 0);
      setInterviewDateStr(formatForDateTimeLocal(d));
    } else {
      const now = new Date();
      now.setDate(now.getDate() + 1);
      now.setHours(10, 0, 0, 0);
      setInterviewDateStr(formatForDateTimeLocal(now));
    }
  }, [show, rescheduleStartDate, currentMeetLink]);

  if (!show || !interviewId) return null;

  const handleGenerateMeetLink = () => {
    const randomCode =
      Math.random().toString(36).substring(2, 5) +
      "-" +
      Math.random().toString(36).substring(2, 6) +
      "-" +
      Math.random().toString(36).substring(2, 5);
    setMeetLink(`https://meet.google.com/${randomCode}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!interviewDateStr) {
      setErrorMsg("Silakan atur tanggal dan waktu interview baru.");
      return;
    }

    try {
      setSubmitting(true);
      const token = getAuthToken();

      const res = await fetch(`${API_URL}/interviews/${interviewId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          interviewDate: dateTimeLocalToISO(interviewDateStr),
          meetLink,
          resendEmail: true,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Gagal mengatur perubahan jadwal.");
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "Terjadi kesalahan.");
    } finally {
      setSubmitting(false);
    }
  };

  const formattedStart = rescheduleStartDate
    ? new Date(rescheduleStartDate).toLocaleDateString("id-ID", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Tidak ditentukan";

  const formattedEnd = rescheduleEndDate
    ? new Date(rescheduleEndDate).toLocaleDateString("id-ID", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : formattedStart;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
        <div className="bg-amber-600 px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-white/20 text-white flex items-center justify-center shadow-xs">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold">Atur Perubahan Jadwal</h3>
              <p className="text-xs text-amber-100">Kandidat: {candidateName}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-amber-700 text-white transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/90 space-y-2">
            <h4 className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-amber-700" />
              Permintaan Waktu Luang Pelamar:
            </h4>

            <div className="text-xs text-slate-800 space-y-1 font-medium">
              <p>
                • <strong>Rentang Tanggal:</strong> {formattedStart}{" "}
                {formattedEnd !== formattedStart ? `s/d ${formattedEnd}` : ""}
              </p>
              <p>
                • <strong>Jam / Sesi Pilihan:</strong>{" "}
                {reschedulePreferredTime || "Fleksibel"}
              </p>
              {rescheduleNote && (
                <p className="text-slate-600 bg-white/80 p-2.5 rounded-xl border border-amber-200/60 mt-1 italic">
                  "{rescheduleNote}"
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-blue-600" />
                Tentukan Tanggal &amp; Waktu Baru
              </label>
              <span className="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-md">
                Format 24 Jam
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <div className="sm:col-span-6 relative flex items-center">
                <Calendar className="absolute left-3.5 h-4 w-4 text-slate-400 pointer-events-none" />
                <input
                  type="date"
                  required
                  value={rescheduleDatePart}
                  onChange={(e) => setInterviewDateStr(`${e.target.value}T${rescheduleHourPart}:${rescheduleMinutePart}`)}
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition cursor-pointer"
                />
              </div>

              <div className="sm:col-span-6 flex items-center gap-1.5">
                <div className="flex-1 relative flex items-center">
                  <select
                    value={rescheduleHourPart}
                    onChange={(e) => setInterviewDateStr(`${rescheduleDatePart}T${e.target.value}:${rescheduleMinutePart}`)}
                    className="w-full px-2 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition cursor-pointer"
                  >
                    {Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0")).map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>

                <span className="text-xs font-bold text-slate-400">:</span>

                <div className="flex-1 relative flex items-center">
                  <select
                    value={rescheduleMinutePart}
                    onChange={(e) => setInterviewDateStr(`${rescheduleDatePart}T${rescheduleHourPart}:${e.target.value}`)}
                    className="w-full px-2 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition cursor-pointer"
                  >
                    {Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0")).map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <span className="text-xs font-bold text-slate-500">WIB</span>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Video className="h-3.5 w-3.5 text-emerald-600" />
                Link Google Meet
              </label>
              <button
                type="button"
                onClick={handleGenerateMeetLink}
                className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 transition cursor-pointer"
              >
                <Sparkles className="h-3 w-3" />
                Buat Otomatis
              </button>
            </div>
            <input
              type="url"
              placeholder="https://meet.google.com/abc-defg-hij"
              value={meetLink}
              onChange={(e) => setMeetLink(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition"
            />
          </div>

          <p className="text-[11px] text-slate-500 bg-blue-50/60 p-3 rounded-xl border border-blue-100 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" />
            <span>Email undangan baru & link Google Meet akan otomatis dikirimkan ke <strong>{candidateEmail}</strong>.</span>
          </p>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold text-xs transition cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl font-semibold text-xs shadow-sm hover:shadow transition cursor-pointer"
            >
              {submitting ? "Menyimpan & Kirim Email..." : "Tetapkan Jadwal Baru & Kirim Email"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
