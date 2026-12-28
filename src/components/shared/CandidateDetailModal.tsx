import React, { useState } from "react";
import { X, FileText, ExternalLink, Calendar, Video, CheckCircle2, Sparkles, User, Mail, Phone, MapPin, Briefcase, GraduationCap, Award, Download } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { ApplicationData } from "./CandidateTable";
import { getCvUrl, downloadCvFile } from "@/lib/cvHelper";

interface CandidateDetailModalProps {
  show: boolean;
  onClose: () => void;
  application: ApplicationData | null;
  onUpdateStatus: (applicationId: string, newStatus: string) => Promise<void>;
  onOpenScheduleInterview: (application: ApplicationData) => void;
}

export default function CandidateDetailModal({
  show,
  onClose,
  application,
  onUpdateStatus,
  onOpenScheduleInterview,
}: CandidateDetailModalProps) {
  const [updating, setUpdating] = useState(false);

  if (!show || !application) return null;

  const appData = application;
  const cv = appData.cv;
  const interview = appData.interview;

  const candidateName = cv?.name || "Kandidat (Tanpa Nama)";
  const candidateEmail = cv?.email || "Email tidak terdeteksi";
  const candidatePhone = cv?.phone || "Nomor HP tidak ada";
  const candidateLocation = cv?.location || "Lokasi tidak dicantumkan";

  const cvFileUrl = getCvUrl(cv?.fileUrl);

  const skillsList = Array.isArray(cv?.skills) ? cv.skills : [];
  const experienceList = Array.isArray(cv?.experience) ? cv.experience : [];
  const educationList = Array.isArray(cv?.education) ? cv.education : [];
  const certificationsList = Array.isArray(cv?.certifications) ? cv.certifications : [];

  function getStageRank(status: string): number {
    const upper = (status || "").toUpperCase();
    if (upper === "REVIEW") return 0;
    if (upper === "INTERVIEW" || upper === "INTERVIEW_1" || upper === "WAITING_CONFIRMATION_1") return 1;
    if (upper === "INTERVIEW_2" || upper === "WAITING_CONFIRMATION_2") return 2;
    if (upper === "INTERVIEW_3" || upper === "WAITING_CONFIRMATION_3") return 3;
    if (upper === "ACCEPTED") return 4;
    if (upper === "REJECTED") return 99;
    return 1;
  }

  async function handleStatusSelect(newStatus: string) {
    if (newStatus === "INTERVIEW" || newStatus.startsWith("INTERVIEW_")) {
      const stage = newStatus === "INTERVIEW" ? "INTERVIEW_1" : newStatus;
      onOpenScheduleInterview(appData);
      return;
    }

    setUpdating(true);
    try {
      await onUpdateStatus(appData.id, newStatus);
    } finally {
      setUpdating(false);
    }
  }

  const currentRank = getStageRank(appData.status);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 sm:p-6 overflow-y-auto">
      <div className="relative w-full max-w-3xl rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xl transition-all my-8 max-h-[90vh] flex flex-col">
        <div className="flex items-start justify-between border-b border-slate-100 pb-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 font-bold text-xl">
              <User className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-extrabold text-slate-900 leading-tight">
                  {candidateName}
                </h2>
                <StatusBadge status={appData.status} />
              </div>
              <p className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5 text-blue-600" /> {candidateEmail}</span>
                <span className="flex items-center gap-1"><Phone className="h-3.5 w-3.5 text-blue-600" /> {candidatePhone}</span>
                <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-blue-600" /> {candidateLocation}</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            type="button"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-6 space-y-6 pr-1">

          <div className="rounded-2xl border border-blue-100 bg-blue-50/40 p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-blue-700 flex items-center gap-1.5">
                  Alur Hiring Pipeline
                </span>
                <p className="text-xs text-slate-500 mt-0.5">
                  Ubah status lamaran kandidat secara langsung
                </p>
              </div>

              {cvFileUrl && (
                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={cvFileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-blue-200 px-3.5 py-2 text-xs font-semibold text-blue-700 shadow-2xs hover:bg-blue-50 transition"
                  >
                    <FileText className="h-4 w-4 text-blue-600" />
                    Lihat CV
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <button
                    onClick={() => downloadCvFile(cv?.fileUrl, candidateName)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-2xs hover:bg-blue-700 transition cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                    Unduh CV
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
              <button
                disabled={updating || currentRank > 0 || appData.status === "REJECTED"}
                onClick={() => handleStatusSelect("REVIEW")}
                title={currentRank > 0 ? "Status tidak dapat dikembalikan ke tahap Review" : ""}
                className={`rounded-xl px-2.5 py-2 text-xs font-bold transition border ${
                  appData.status === "REVIEW"
                    ? "bg-blue-600 text-white border-blue-700 shadow-xs"
                    : currentRank > 0 || appData.status === "REJECTED"
                    ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed opacity-60"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-blue-50 hover:text-blue-700"
                }`}
              >
                Review
              </button>

              <button
                disabled={updating || currentRank > 1 || appData.status === "REJECTED" || appData.status === "ACCEPTED"}
                onClick={() => handleStatusSelect("INTERVIEW_1")}
                title={currentRank > 1 ? "Status tidak dapat dikembalikan ke Interview 1" : ""}
                className={`rounded-xl px-2.5 py-2 text-xs font-bold transition border ${
                  appData.status === "INTERVIEW_1" || appData.status === "INTERVIEW" || appData.status === "WAITING_CONFIRMATION_1"
                    ? "bg-blue-600 text-white border-blue-700 shadow-xs"
                    : currentRank > 1 || appData.status === "REJECTED" || appData.status === "ACCEPTED"
                    ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed opacity-60"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-blue-50 hover:text-blue-700"
                }`}
              >
                Interview 1
              </button>

              <button
                disabled={updating || currentRank < 1 || currentRank > 2 || appData.status === "REJECTED" || appData.status === "ACCEPTED"}
                onClick={() => handleStatusSelect("INTERVIEW_2")}
                title={currentRank < 1 ? "Pelamar harus melalui tahap Interview 1 terlebih dahulu" : currentRank > 2 ? "Status tidak dapat dikembalikan ke Interview 2" : ""}
                className={`rounded-xl px-2.5 py-2 text-xs font-bold transition border ${
                  appData.status === "INTERVIEW_2" || appData.status === "WAITING_CONFIRMATION_2"
                    ? "bg-blue-600 text-white border-blue-700 shadow-xs"
                    : currentRank < 1 || currentRank > 2 || appData.status === "REJECTED" || appData.status === "ACCEPTED"
                    ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed opacity-60"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-blue-50 hover:text-blue-700"
                }`}
              >
                Interview 2
              </button>

              <button
                disabled={updating || currentRank < 2 || currentRank > 3 || appData.status === "REJECTED" || appData.status === "ACCEPTED"}
                onClick={() => handleStatusSelect("INTERVIEW_3")}
                title={currentRank < 2 ? "Pelamar harus melalui tahap Interview 2 terlebih dahulu" : currentRank > 3 ? "Status tidak dapat dikembalikan ke Interview 3" : ""}
                className={`rounded-xl px-2.5 py-2 text-xs font-bold transition border ${
                  appData.status === "INTERVIEW_3" || appData.status === "WAITING_CONFIRMATION_3"
                    ? "bg-blue-600 text-white border-blue-700 shadow-xs"
                    : currentRank < 2 || currentRank > 3 || appData.status === "REJECTED" || appData.status === "ACCEPTED"
                    ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed opacity-60"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-blue-50 hover:text-blue-700"
                }`}
              >
                Interview 3
              </button>

              <button
                disabled={updating || currentRank < 2 || appData.status === "ACCEPTED" || appData.status === "REJECTED"}
                onClick={() => handleStatusSelect("ACCEPTED")}
                title={currentRank < 2 ? "Pelamar harus melalui tahap Interview terlebih dahulu" : appData.status === "ACCEPTED" ? "Pelamar sudah Diterima" : ""}
                className={`rounded-xl px-2.5 py-2 text-xs font-bold transition border ${
                  appData.status === "ACCEPTED"
                    ? "bg-emerald-600 text-white border-emerald-700 shadow-xs"
                    : currentRank < 2 || appData.status === "ACCEPTED" || appData.status === "REJECTED"
                    ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed opacity-60"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-emerald-50 hover:text-emerald-700"
                }`}
              >
                Accepted
              </button>

              <button
                disabled={updating || appData.status === "REJECTED"}
                onClick={() => handleStatusSelect("REJECTED")}
                title={appData.status === "REJECTED" ? "Pelamar sudah Ditolak" : ""}
                className={`rounded-xl px-2.5 py-2 text-xs font-bold transition border ${
                  appData.status === "REJECTED"
                    ? "bg-rose-600 text-white border-rose-700 shadow-xs"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-rose-50 hover:text-rose-700"
                }`}
              >
                Rejected
              </button>
            </div>
          </div>

          {interview && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs font-semibold text-emerald-900 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div>
                  <p className="font-bold text-sm text-emerald-900">Jadwal Interview Terkonfirmasi</p>
                  <p className="text-xs text-emerald-700 font-medium">
                    {new Date(interview.interviewDate).toLocaleString("id-ID", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>

              {interview.meetLink && (
                <a
                  href={interview.meetLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-bold text-white shadow-2xs hover:bg-blue-700 transition"
                >
                  <Video className="h-4 w-4" />
                  Buka Google Meet
                </a>
              )}
            </div>
          )}

          {(cv?.lastRelevantJob || cv?.relevantExperienceYears || cv?.educationLevel || cv?.educationStatus) && (
            <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-5 shadow-2xs space-y-3">
              <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-blue-900">
                <span>🎯</span> Insight Latar Belakang &amp; Record Studi
              </h3>
              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-white p-3 rounded-xl border border-blue-100 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">Pengalaman Kerja Terakhir Relevan</span>
                  <p className="font-extrabold text-slate-800">
                    {cv.lastRelevantJob || "Belum ada posisi serupa"}
                  </p>
                  <p className="text-slate-500 font-medium">
                    Estimasi Durasi: <span className="font-bold text-blue-700">{cv.relevantExperienceYears ? `${cv.relevantExperienceYears} Tahun` : "Tanpa pengalaman / < 1 tahun"}</span>
                  </p>
                </div>

                <div className="bg-white p-3 rounded-xl border border-blue-100 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">Record Studi &amp; Status Pendidikan</span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="inline-flex items-center rounded-md bg-blue-100 text-blue-800 px-2 py-0.5 font-bold text-[10px]">
                      {cv.educationLevel || "Pendidikan N/A"}
                    </span>
                    <span className={`inline-flex items-center rounded-md px-2 py-0.5 font-bold text-[10px] ${
                      cv.educationStatus === "Fresh Graduate"
                        ? "bg-emerald-100 text-emerald-800"
                        : cv.educationStatus === "Masih Kuliah"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-purple-100 text-purple-800"
                    }`}>
                      {cv.educationStatus || "Status N/A"}
                    </span>
                  </div>
                  <p className="text-slate-600 font-medium text-[11px] truncate" title={cv.educationInstitution || ""}>
                    {cv.educationInstitution || "Institusi tidak dicantumkan"}
                  </p>
                </div>
              </div>
            </div>
          )}

          {cv?.summary && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-2">
                Ringkasan Profil
              </h3>
              <p className="text-xs leading-relaxed text-slate-600 whitespace-pre-line bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                {cv.summary}
              </p>
            </div>
          )}

          {skillsList.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-3">
                Keahlian / Skills ({skillsList.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {skillsList.map((skill: string, index: number) => (
                  <span
                    key={index}
                    className="inline-flex items-center rounded-lg border border-blue-200 bg-blue-50/70 px-2.5 py-1 text-xs font-medium text-blue-800"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {experienceList.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-3">
                Pengalaman Kerja
              </h3>
              <ul className="space-y-2 text-xs text-slate-600">
                {experienceList.map((item: string, index: number) => (
                  <li key={index} className="flex items-start gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            {educationList.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-2">
                  Pendidikan
                </h3>
                <ul className="space-y-1.5 text-xs text-slate-600">
                  {educationList.map((edu: string, idx: number) => (
                    <li key={idx} className="bg-slate-50 p-2 rounded-lg border border-slate-100">{edu}</li>
                  ))}
                </ul>
              </div>
            )}

            {certificationsList.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-2">
                  Sertifikasi
                </h3>
                <ul className="space-y-1.5 text-xs text-slate-600">
                  {certificationsList.map((cert: string, idx: number) => (
                    <li key={idx} className="bg-slate-50 p-2 rounded-lg border border-slate-100">{cert}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-slate-100 pt-4 flex justify-end">
          <button
            onClick={onClose}
            className="rounded-xl bg-slate-100 px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 transition"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
