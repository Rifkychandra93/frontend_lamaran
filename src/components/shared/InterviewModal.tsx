import React, { FormEvent, useState } from "react";
import { X, Calendar, Video, Mail, Send, Loader2, Plus, Trash2, UserPlus, Clock } from "lucide-react";
import Alert from "./Alert";
import { getAuthToken } from "@/lib/auth";

import { dateTimeLocalToISO } from "@/lib/dateUtils";

interface InterviewModalProps {
  show: boolean;
  onClose: () => void;
  applicationId: string;
  candidateName: string;
  candidateEmail: string;
  stage?: string;
  onSuccess: () => void;
}

export default function InterviewModal({
  show,
  onClose,
  applicationId,
  candidateName,
  candidateEmail,
  stage = "INTERVIEW_1",
  onSuccess,
}: InterviewModalProps) {
  const [interviewDate, setInterviewDate] = useState(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    const h = String(now.getHours()).padStart(2, "0");
    const min = String(now.getMinutes()).padStart(2, "0");
    return `${y}-${m}-${d}T${h}:${min}`;
  });

  const datePart = interviewDate.includes("T") ? interviewDate.split("T")[0] : interviewDate;
  const timePart = interviewDate.includes("T") ? interviewDate.split("T")[1] : "09:00";
  const hourPart = timePart ? timePart.split(":")[0] : "09";
  const minutePart = timePart ? timePart.split(":")[1] : "00";

  const [meetLink, setMeetLink] = useState("");
  const [additionalEmails, setAdditionalEmails] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!show) return null;

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  function getToken() {
    return getAuthToken();
  }

  function handleAddEmail() {
    setAdditionalEmails((prev) => [...prev, ""]);
  }

  function handleRemoveEmail(index: number) {
    setAdditionalEmails((prev) => prev.filter((_, i) => i !== index));
  }

  function handleEmailChange(index: number, value: string) {
    setAdditionalEmails((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  }

  const stageUpper = stage.toUpperCase();
  let modalTitle = "Jadwalkan Interview 1";
  let modalSubtitle = "Email SMTP formal Tahap 1 akan dikirim otomatis";
  let stageBadgeLabel = "Tahap 1";
  let badgeStyle = "bg-blue-50 text-blue-700 border-blue-200";

  if (stageUpper.includes("3") || stageUpper === "INTERVIEW_3") {
    modalTitle = "Jadwalkan Interview 3";
    modalSubtitle = "Email SMTP formal Tahap 3 akan dikirim otomatis ke kandidat & pewawancara tambahan";
    stageBadgeLabel = "Tahap 3";
    badgeStyle = "bg-emerald-50 text-emerald-700 border-emerald-200";
  } else if (stageUpper.includes("2") || stageUpper === "INTERVIEW_2") {
    modalTitle = "Jadwalkan Interview 2";
    modalSubtitle = "Email SMTP formal Tahap 2 akan dikirim otomatis ke kandidat & pewawancara tambahan";
    stageBadgeLabel = "Tahap 2";
    badgeStyle = "bg-purple-50 text-purple-700 border-purple-200";
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!interviewDate) {
      setError("Silakan atur tanggal dan waktu wawancara interview.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const token = getToken();

      const cleanedEmails = additionalEmails
        .map((email) => email.trim())
        .filter((email) => email.length > 0);

      const response = await fetch(`${API_URL}/interviews/${applicationId}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          interviewDate: dateTimeLocalToISO(interviewDate),
          meetLink,
          stage,
          additionalEmails: cleanedEmails,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal menjadwalkan interview");
      }

      onSuccess();
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal mengirimkan undangan interview"
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto">
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl sm:rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xl transition-all my-auto">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shrink-0">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 leading-tight">
                  {modalTitle}
                </h3>
              </div>
              <p className="text-xs font-medium text-slate-500 mt-0.5">
                {modalSubtitle}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            type="button"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-5 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Penerima Utama (Kandidat)
              </span>
              <p className="text-sm font-bold text-slate-900">{candidateName}</p>
            </div>
            <span className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-extrabold ${badgeStyle}`}>
              {stageBadgeLabel}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium pt-1 border-t border-slate-200/60">
            <Mail className="h-3.5 w-3.5 text-slate-400" />
            {candidateEmail}
          </div>
        </div>

        {error && <Alert type="error" message={error} className="mb-5" />}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Tanggal &amp; Waktu Interview
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <div className="sm:col-span-6 relative flex items-center">
                <Calendar className="absolute left-3.5 h-4 w-4 text-slate-400 pointer-events-none" />
                <input
                  type="date"
                  required
                  value={datePart}
                  onChange={(e) => setInterviewDate(`${e.target.value}T${hourPart}:${minutePart}`)}
                  className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-3 py-2.5 text-sm font-semibold text-slate-900 shadow-2xs outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100 cursor-pointer"
                />
              </div>

              <div className="sm:col-span-6 flex items-center gap-2">
                <div className="flex-1 relative flex items-center">
                  <Clock className="absolute left-3 h-4 w-4 text-slate-400 pointer-events-none" />
                  <select
                    value={hourPart}
                    onChange={(e) => setInterviewDate(`${datePart}T${e.target.value}:${minutePart}`)}
                    className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-2 py-2.5 text-sm font-bold text-slate-900 shadow-2xs outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100 cursor-pointer"
                  >
                    {Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0")).map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>

                <span className="text-sm font-bold text-slate-400">:</span>

                <div className="flex-1 relative">
                  <select
                    value={minutePart}
                    onChange={(e) => setInterviewDate(`${datePart}T${hourPart}:${e.target.value}`)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-bold text-slate-900 shadow-2xs outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100 cursor-pointer"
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

            {datePart && (
              <p className="text-[11px] font-semibold text-slate-500">
                Waktu terpilih: <span className="text-blue-700 font-bold">{datePart} pukul {hourPart}:{minutePart} WIB</span>
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">
              Link Google Meet 
            </label>
            <div className="relative flex items-center">
              <Video className="absolute left-3.5 h-4 w-4 text-slate-400" />
              <input
                type="url"
                required
                placeholder="Masukan Link Google Meet"
                value={meetLink}
                onChange={(e) => setMeetLink(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 shadow-2xs outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Link Google Meet ini Akan Dikirim Otomatis Melalui Email
            </p>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <UserPlus className="h-4 w-4 text-purple-600" />
                Email Interviewer
              </label>
              <button
                type="button"
                onClick={handleAddEmail}
                className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800 transition cursor-pointer bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-lg border border-blue-200"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Email
              </button>
            </div>
            <p className="text-[11px] text-slate-500">
              Masukan Alamat Email Interviewer
            </p>

            {additionalEmails.length === 0 ? (
              <div className="p-3 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 text-center">
                <button
                  type="button"
                  onClick={handleAddEmail}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 transition"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Klik untuk menambahkan email tujuan
                </button>
              </div>
            ) : (
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {additionalEmails.map((email, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <div className="relative flex-1 flex items-center">
                      <Mail className="absolute left-3.5 h-4 w-4 text-purple-400" />
                      <input
                        type="email"
                        placeholder={`Masukan Email Interviewer`}
                        value={email}
                        onChange={(e) => handleEmailChange(idx, e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-3 py-2 text-xs text-slate-900 shadow-2xs outline-none transition focus:border-purple-600 focus:ring-2 focus:ring-purple-100"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveEmail(idx)}
                      className="p-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 transition shrink-0 cursor-pointer"
                      title="Hapus email ini"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-3 border-t border-slate-100 pt-4 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-500/20 hover:bg-blue-700 disabled:opacity-50 transition"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Mengirim Email SMTP...
                </>
              ) : (
                <>
                  Kirim Undangan
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
