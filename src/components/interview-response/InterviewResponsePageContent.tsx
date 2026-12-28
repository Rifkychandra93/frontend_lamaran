"use client";

import React, { useState, useEffect } from "react";
import { PublicInterviewData, ResponseTab } from "./types";
import DeclineInterviewSection from "./DeclineInterviewSection";
import RescheduleInterviewSection from "./RescheduleInterviewSection";
import { InterviewResponseSkeleton } from "@/components/shared/Skeleton";
import { API_URL } from "@/lib/api";
import {
  Calendar,
  Clock,
  Briefcase,
  CheckCircle2,
  XCircle,
  Video,
  Loader2,
  Building2,
  HelpCircle,
} from "lucide-react";

interface InterviewResponsePageContentProps {
  interviewId: string;
}

export default function InterviewResponsePageContent({
  interviewId,
}: InterviewResponsePageContentProps) {
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [interviewData, setInterviewData] = useState<PublicInterviewData | null>(null);

  const [activeTab, setActiveTab] = useState<ResponseTab>("DECLINE");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submittedSuccess, setSubmittedSuccess] = useState<boolean>(false);
  const [submittedType, setSubmittedType] = useState<ResponseTab>("DECLINE");

  useEffect(() => {
    async function fetchDetails() {
      try {
        setLoading(true);
        const res = await fetch(`${API_URL}/interviews/public/${interviewId}`);
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.message || "Undangan interview tidak ditemukan");
        }
        setInterviewData(data.data);

        if (data.data.status === "CONFIRMED") {
          setSubmittedType("CONFIRM");
          setSubmittedSuccess(true);
        } else if (data.data.status === "DECLINED" || data.data.applicationStatus === "INTERVIEW_REJECTED") {
          setSubmittedType("DECLINE");
          setSubmittedSuccess(true);
        } else if (data.data.status === "RESCHEDULE_REQUESTED" || data.data.applicationStatus === "RESCHEDULE_REQUESTED") {
          setSubmittedType("RESCHEDULE");
          setSubmittedSuccess(true);
        } else {
          const urlParams = new URLSearchParams(window.location.search);
          const action = urlParams.get("action");
          if (action === "confirm") {
            handleConfirmSubmit();
          } else if (action === "reschedule") {
            setActiveTab("RESCHEDULE");
          }
        }
      } catch (err: any) {
        setError(err.message || "Gagal memuat detail wawancara.");
      } finally {
        setLoading(false);
      }
    }

    if (interviewId) {
      fetchDetails();
    }
  }, [interviewId]);

  const handleConfirmSubmit = async () => {
    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/interviews/public/respond/${interviewId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          responseType: "CONFIRM",
        }),
      });

      const resData = await res.json();
      if (!res.ok || !resData.success) {
        throw new Error(resData.message || "Gagal mengonfirmasi kehadiran.");
      }

      setSubmittedType("CONFIRM");
      setSubmittedSuccess(true);
    } catch (err: any) {
      setError(err.message || "Gagal mengonfirmasi kehadiran.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeclineSubmit = async (reason: string) => {
    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/interviews/public/respond/${interviewId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          responseType: "DECLINE",
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Gagal menyimpan respon penolakan.");
      }

      setSubmittedType("DECLINE");
      setSubmittedSuccess(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRescheduleSubmit = async (data: {
    startDate?: string;
    endDate?: string;
    preferredTime?: string;
    note?: string;
  }) => {
    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/interviews/public/respond/${interviewId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          responseType: "RESCHEDULE",
          rescheduleStartDate: data.startDate,
          rescheduleEndDate: data.endDate,
          reschedulePreferredTime: data.preferredTime,
          rescheduleNote: data.note,
        }),
      });

      const resData = await res.json();
      if (!res.ok || !resData.success) {
        throw new Error(resData.message || "Gagal mengirimkan permintaan perubahan jadwal.");
      }

      setSubmittedType("RESCHEDULE");
      setSubmittedSuccess(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <InterviewResponseSkeleton />;
  }

  if (error || !interviewData) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <div className="h-16 w-16 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mb-4">
          <XCircle className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">Undangan Tidak Ditemukan</h2>
        <p className="text-sm text-slate-500 max-w-md mb-6">
          {error || "Link undangan interview tidak valid atau telah kadaluarsa."}
        </p>
      </div>
    );
  }

  const interviewDateObj = new Date(interviewData.interviewDate);
  const formattedDate = interviewDateObj.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const formattedTime = interviewDateObj.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="min-h-screen bg-slate-100/70 py-10 px-4 sm:px-6 font-sans">
      <div className="max-w-xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <img
            src="/logo-fps.png"
            alt="Logo FPS"
            className="mx-auto h-14 w-14 object-contain rounded-2xl bg-white p-1 border border-slate-200 shadow-sm"
          />
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Web Lamaran Kerja
          </h1>
          <p className="text-xs font-semibold text-slate-500">
            Halaman Respon Undangan Wawancara Pelamar
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-md p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Building2 className="h-4 w-4 text-blue-600" />
              Detail Undangan Interview
            </span>
            <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold">
              {interviewData.jobTitle}
            </span>
          </div>

          <div className="space-y-2">
            <h3 className="text-lg font-bold text-slate-900">
              Halo, {interviewData.candidateName}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Anda diundang untuk mengikuti sesi wawancara interview untuk posisi{" "}
              <strong className="text-slate-900">{interviewData.jobTitle}</strong>.
            </p>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
              <div className="flex items-center gap-3 text-xs font-semibold text-slate-800">
                <Calendar className="h-4 w-4 text-blue-600 shrink-0" />
                <span>Hari & Tanggal: {formattedDate}</span>
              </div>
              <div className="flex items-center gap-3 text-xs font-semibold text-slate-800">
                <Clock className="h-4 w-4 text-blue-600 shrink-0" />
                <span>Pukul: {formattedTime} WIB</span>
              </div>
              {interviewData.meetLink && (
                <div className="flex items-center gap-3 text-xs font-semibold text-emerald-700">
                  <Video className="h-4 w-4 shrink-0" />
                  <span>Google Meet: Link telah dilampirkan</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {submittedSuccess ? (
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-md p-8 text-center space-y-4 animate-in zoom-in-95 duration-200">
            <div className="h-16 w-16 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            {submittedType === "CONFIRM" ? (
              <>
                <h3 className="text-lg font-bold text-slate-900">
                  Kehadiran Interview Berhasil Dikonfirmasi!
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed max-w-md mx-auto">
                  Terima kasih atas konfirmasi kehadiran Anda. Jadwal interview telah terkonfirmasi. Tim HRD kami siap menyambut Anda pada waktu yang ditentukan.
                </p>
              </>
            ) : submittedType === "DECLINE" ? (
              <>
                <h3 className="text-lg font-bold text-slate-900">
                  Penolakan Interview Berhasil Disimpan
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed max-w-md mx-auto">
                  Terima kasih atas konfirmasi Anda. Kami mengapresiasi waktu dan respon yang Anda berikan. Status pendaftaran Anda telah diperbarui.
                </p>
              </>
            ) : (
              <>
                <h3 className="text-lg font-bold text-slate-900">
                  Permintaan Perubahan Jadwal Terkirim
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed max-w-md mx-auto">
                  Permintaan ketersediaan waktu Anda telah diteruskan ke Tim HRD. Tim kami akan meninjau dan mengirimkan jadwal interview baru melalui email.
                </p>
              </>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-md p-6 space-y-6">
            <div className="space-y-1 text-center">
              <h3 className="text-base font-bold text-slate-900 flex items-center justify-center gap-1.5">
                <HelpCircle className="h-4 w-4 text-blue-600" />
                Konfirmasi Ketersediaan Anda
              </h3>
              <p className="text-xs text-slate-500">
                Pilih respon yang ingin Anda sampaikan kepada Tim HRD
              </p>
            </div>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleConfirmSubmit}
              className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition disabled:opacity-50"
            >
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
              <span>Konfirmasi Saya Siap Hadir Interview</span>
            </button>

            <div className="flex items-center justify-center gap-3 p-1.5 bg-slate-100 rounded-2xl border border-slate-200/80">
              <button
                type="button"
                onClick={() => setActiveTab("DECLINE")}
                className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeTab === "DECLINE"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
                }`}
              >
                Tolak Interview
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("RESCHEDULE")}
                className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeTab === "RESCHEDULE"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
                }`}
              >
                Atur Jadwal Ulang
              </button>
            </div>

            {activeTab === "DECLINE" ? (
              <DeclineInterviewSection
                onSubmit={handleDeclineSubmit}
                isSubmitting={isSubmitting}
              />
            ) : (
              <RescheduleInterviewSection
                onSubmit={handleRescheduleSubmit}
                isSubmitting={isSubmitting}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
