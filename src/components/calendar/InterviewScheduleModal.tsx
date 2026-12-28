"use client";

import React, { useState, useEffect } from "react";
import { InterviewEvent, JobInfo, ApplicationInfo } from "./types";
import {
  X,
  Calendar,
  Clock,
  Video,
  Mail,
  User,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { API_URL } from "@/lib/api";
import { getAuthToken } from "@/lib/auth";
import { fetchWithCache, getCachedData } from "@/lib/dataCache";
import { formatForDateTimeLocal, dateTimeLocalToISO } from "@/lib/dateUtils";
import { Skeleton } from "@/components/shared/Skeleton";

interface InterviewScheduleModalProps {
  show: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialDate?: Date | null;
  editingEvent?: InterviewEvent | null;
  jobs: JobInfo[];
}

export default function InterviewScheduleModal({
  show,
  onClose,
  onSuccess,
  initialDate,
  editingEvent,
  jobs,
}: InterviewScheduleModalProps) {
  const [selectedJobId, setSelectedJobId] = useState<string>("");
  const [applications, setApplications] = useState<ApplicationInfo[]>([]);
  const [selectedAppId, setSelectedAppId] = useState<string>("");
  const [interviewDateStr, setInterviewDateStr] = useState<string>("");

  const scheduleDatePart = interviewDateStr.includes("T") ? interviewDateStr.split("T")[0] : interviewDateStr;
  const scheduleTimePart = interviewDateStr.includes("T") ? interviewDateStr.split("T")[1] : "10:00";
  const scheduleHourPart = scheduleTimePart ? scheduleTimePart.split(":")[0] : "10";
  const scheduleMinutePart = scheduleTimePart ? scheduleTimePart.split(":")[1] : "00";
  const [meetLink, setMeetLink] = useState<string>("");
  const [resendEmail, setResendEmail] = useState<boolean>(true);
  const [loadingApps, setLoadingApps] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");

  useEffect(() => {
    if (!show) return;

    setErrorMsg("");
    if (editingEvent) {
      setSelectedAppId(editingEvent.applicationId);
      setInterviewDateStr(formatForDateTimeLocal(editingEvent.interviewDate));
      setMeetLink(editingEvent.meetLink || "");
      setResendEmail(true);
    } else {
      setSelectedJobId("");
      setSelectedAppId("");
      setMeetLink("");
      setResendEmail(true);

      if (initialDate) {
        const d = new Date(initialDate);
        d.setHours(10, 0, 0, 0);
        setInterviewDateStr(formatForDateTimeLocal(d));
      } else {
        const now = new Date();
        now.setHours(now.getHours() + 1, 0, 0, 0);
        setInterviewDateStr(formatForDateTimeLocal(now));
      }
    }
  }, [show, initialDate, editingEvent]);

  useEffect(() => {
    if (!selectedJobId || editingEvent) return;

    const appsUrl = `${API_URL}/applications/${selectedJobId}`;
    const token = getAuthToken();
    const cached = getCachedData<{ success?: boolean; data?: ApplicationInfo[] }>(appsUrl, token);
    if (cached?.success) {
      setApplications(cached.data || []);
      setLoadingApps(false);
    }

    async function fetchApps() {
      try {
        if (!cached) setLoadingApps(true);
        const data = await fetchWithCache<{ success?: boolean; data?: ApplicationInfo[] }>(appsUrl, {
          token,
          force: Boolean(cached),
        });
        if (data.success) {
          setApplications(data.data || []);
        } else {
          setApplications([]);
        }
      } catch (e) {
        console.error("Gagal load kandidat:", e);
      } finally {
        setLoadingApps(false);
      }
    }

    fetchApps();
  }, [selectedJobId, editingEvent]);

  if (!show) return null;

  const handleGenerateMeetLink = () => {
    const randomCode = Math.random().toString(36).substring(2, 5) + "-" +
                       Math.random().toString(36).substring(2, 6) + "-" +
                       Math.random().toString(36).substring(2, 5);
    setMeetLink(`https://meet.google.com/${randomCode}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!editingEvent && !selectedAppId) {
      setErrorMsg("Silakan pilih pelamar/kandidat terlebih dahulu.");
      return;
    }

    if (!interviewDateStr) {
      setErrorMsg("Silakan isi tanggal dan waktu wawancara interview.");
      return;
    }

    try {
      setSubmitting(true);
      const token = getAuthToken();

      if (editingEvent) {
        const res = await fetch(`${API_URL}/interviews/${editingEvent.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            interviewDate: dateTimeLocalToISO(interviewDateStr),
            meetLink,
            resendEmail,
          }),
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.message || "Gagal memperbarui interview");
        }
      } else {
        const res = await fetch(`${API_URL}/interviews/${selectedAppId}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            interviewDate: dateTimeLocalToISO(interviewDateStr),
            meetLink,
          }),
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.message || "Gagal menjadwalkan interview");
        }
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "Terjadi kesalahan");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
        <div className="bg-slate-900 px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold">
                {editingEvent ? "Ubah Jadwal Interview" : "Jadwalkan Interview Baru"}
              </h3>
              <p className="text-xs text-slate-400">
                {editingEvent
                  ? `Kandidat: ${editingEvent.application?.cv?.name || "Kandidat"}`
                  : "Atur waktu interview & link Google Meet"}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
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

          {!editingEvent && (
            <>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Pilih Posisi Pekerjaan
                </label>
                <select
                  value={selectedJobId}
                  onChange={(e) => {
                    setSelectedJobId(e.target.value);
                    setSelectedAppId("");
                  }}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition cursor-pointer"
                  required
                >
                  <option value="">-- Pilih Posisi --</option>
                  {jobs.map((job) => (
                    <option key={job.id} value={job.id}>
                      {job.title}
                    </option>
                  ))}
                </select>
              </div>

              {selectedJobId && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Pilih Pelamar / Kandidat
                  </label>
                  {loadingApps ? (
                    <Skeleton className="h-10 w-full rounded-xl" />
                  ) : applications.length === 0 ? (
                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-700 font-medium">
                      Belum ada pelamar untuk posisi ini.
                    </div>
                  ) : (
                    <select
                      value={selectedAppId}
                      onChange={(e) => setSelectedAppId(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition cursor-pointer"
                      required
                    >
                      <option value="">-- Pilih Pelamar --</option>
                      {applications.map((app) => {
                        const name = app.cv?.name || "Kandidat Tanpa Nama";
                        const email = app.cv?.email || "";
                        const statusBadge =
                          app.status === "INTERVIEW"
                            ? " (Sudah ada jadwal)"
                            : "";

                        return (
                          <option key={app.id} value={app.id}>
                            {name} {email ? `(${email})` : ""} {statusBadge}
                          </option>
                        );
                      })}
                    </select>
                  )}
                </div>
              )}
            </>
          )}

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-blue-600" />
                Tanggal &amp; Waktu Interview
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
                  value={scheduleDatePart}
                  onChange={(e) => setInterviewDateStr(`${e.target.value}T${scheduleHourPart}:${scheduleMinutePart}`)}
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition cursor-pointer"
                />
              </div>

              <div className="sm:col-span-6 flex items-center gap-1.5">
                <div className="flex-1 relative flex items-center">
                  <select
                    value={scheduleHourPart}
                    onChange={(e) => setInterviewDateStr(`${scheduleDatePart}T${e.target.value}:${scheduleMinutePart}`)}
                    className="w-full px-2 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition cursor-pointer"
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
                    value={scheduleMinutePart}
                    onChange={(e) => setInterviewDateStr(`${scheduleDatePart}T${scheduleHourPart}:${e.target.value}`)}
                    className="w-full px-2 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition cursor-pointer"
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
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
            />
          </div>

          <div className="p-3.5 rounded-2xl bg-blue-50/60 border border-blue-100 flex items-center gap-3">
            <input
              type="checkbox"
              id="resendEmailCheckbox"
              checked={resendEmail}
              onChange={(e) => setResendEmail(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 transition cursor-pointer"
            />
            <label
              htmlFor="resendEmailCheckbox"
              className="text-xs font-semibold text-slate-700 cursor-pointer select-none"
            >
              Kirim email undangan otomatis & link Google Meet ke kandidat
            </label>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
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
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl font-semibold text-xs shadow-sm hover:shadow transition cursor-pointer flex items-center gap-2"
            >
              {submitting
                ? "Menyimpan..."
                : editingEvent
                ? "Simpan Perubahan"
                : "Jadwalkan Interview"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
