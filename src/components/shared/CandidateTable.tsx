import React, { useState } from "react";
import StatusBadge from "./StatusBadge";
import DeclineReasonModal from "@/components/admin-decline-modal/DeclineReasonModal";
import RescheduleRequestModal from "@/components/admin-reschedule-modal/RescheduleRequestModal";
import { getCvUrl, downloadCvFile } from "@/lib/cvHelper";
import { Download, FileText } from "lucide-react";

export interface CandidateCV {
  id?: string;
  fileName?: string;
  fileUrl?: string;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  location?: string | null;
  summary?: string | null;
  education?: any;
  experience?: any;
  skills?: any;
  organizations?: any;
  certifications?: any;
  matchScore?: number | null;
  matchAnalysis?: string | null;
  matchingSkills?: any;
  missingSkills?: any;
  lastRelevantJob?: string | null;
  relevantExperienceYears?: number | null;
  educationLevel?: string | null;
  educationStatus?: string | null;
  educationInstitution?: string | null;
}

export interface InterviewInfo {
  id?: string;
  stage?: string;
  interviewDate: string;
  meetLink?: string | null;
  emailSent?: boolean;
  status?: string;
  declineReason?: string | null;
  rescheduleStartDate?: string | null;
  rescheduleEndDate?: string | null;
  reschedulePreferredTime?: string | null;
  rescheduleNote?: string | null;
}

export interface InterviewResultInfo {
  id?: string;
  englishSkill?: number | null;
  speakingSkill?: number | null;
  technicalSkill?: number | null;
  notes?: string | null;
  stage?: string | null;
}

export interface CandidateFormInfo {
  id: string;
  applicationId: string;
  status: "SENT" | "CONTINUING" | "DECLINED" | "SUBMITTED" | string;
  willContinue: boolean | null;
  declineReason?: string | null;
  emailSent: boolean;
  sentAt: string;
  respondedAt?: string | null;
  submittedAt?: string | null;
  formData?: Record<string, any> | null;
  ijazahSmaFileName?: string | null;
  ijazahUnivFileName?: string | null;
  formUrl?: string;
}

export interface ApplicationData {
  id: string;
  status:
    | "REVIEW"
    | "INTERVIEW"
    | "INTERVIEW_1"
    | "INTERVIEW_2"
    | "INTERVIEW_3"
    | "WAITING_CONFIRMATION_1"
    | "WAITING_CONFIRMATION_2"
    | "WAITING_CONFIRMATION_3"
    | "ACCEPTED"
    | "REJECTED"
    | "INTERVIEW_REJECTED"
    | "RESCHEDULE_REQUESTED"
    | "NOT_CONTINUING"
    | string;
  appliedAt: string;
  jobId: string;
  cv?: CandidateCV | null;
  interview?: InterviewInfo | null;
  interviewResult?: InterviewResultInfo | null;
  candidateForm?: CandidateFormInfo | null;
}

interface CandidateTableProps {
  applications: ApplicationData[];
  onSelectCandidate: (application: ApplicationData) => void;
  onRefresh?: () => void;
}

export function calculateMatchScore(cv?: CandidateCV | null): number {
  if (!cv) return 50;

  if (typeof cv.matchScore === "number" && cv.matchScore > 0) {
    return cv.matchScore;
  }

  const skills = Array.isArray(cv.skills) ? cv.skills : [];
  if (skills.length === 0) {
    return cv.summary ? 65 : 45;
  }
  const score = Math.min(92, Math.max(55, 60 + Math.min(6, skills.length) * 5));
  return score;
}

export function getMatchBadgeStyle(score: number) {
  if (score >= 80) {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (score >= 65) {
    return "bg-blue-50 text-blue-700 border-blue-200";
  }
  if (score >= 50) {
    return "bg-amber-50 text-amber-700 border-amber-200";
  }
  return "bg-rose-50 text-rose-700 border-rose-200";
}

export default function CandidateTable({
  applications,
  onSelectCandidate,
  onRefresh,
}: CandidateTableProps) {
  const [selectedDeclineApp, setSelectedDeclineApp] = useState<ApplicationData | null>(null);
  const [selectedRescheduleApp, setSelectedRescheduleApp] = useState<ApplicationData | null>(null);

  if (applications.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-xs">
        <h3 className="text-base font-bold text-slate-800">
          Belum Ada Berkas Pelamar
        </h3>
        <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
          Belum ada kandidat yang mengajukan CV untuk posisi pekerjaan ini.
        </p>
      </div>
    );
  }

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "";

  const renderActionButton = (app: ApplicationData, isBlock = false) => {
    if (app.status === "INTERVIEW_REJECTED") {
      return (
        <button
          onClick={() => setSelectedDeclineApp(app)}
          className={`${
            isBlock ? "w-full" : "inline-flex"
          } items-center justify-center gap-1 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-2xs hover:bg-blue-700 active:bg-blue-800 transition cursor-pointer`}
        >
          Alasan Menolak
        </button>
      );
    }

    if (app.status === "RESCHEDULE_REQUESTED") {
      return (
        <button
          onClick={() => setSelectedRescheduleApp(app)}
          className={`${
            isBlock ? "w-full" : "inline-flex"
          } items-center justify-center gap-1 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-2xs hover:bg-blue-700 active:bg-blue-800 transition cursor-pointer`}
        >
          Atur Jadwal
        </button>
      );
    }

    return (
      <button
        onClick={() => onSelectCandidate(app)}
        className={`${
          isBlock ? "w-full" : "inline-flex"
        } items-center justify-center gap-1 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-2xs hover:bg-blue-700 active:bg-blue-800 transition cursor-pointer`}
      >
        Lihat Detail
      </button>
    );
  };

  return (
    <div className="space-y-4">
      <div className="sm:hidden space-y-3.5">
        {applications.map((app) => {
          const formattedDate = new Date(app.appliedAt).toLocaleDateString(
            "id-ID",
            {
              day: "numeric",
              month: "short",
              year: "numeric",
            }
          );

          const candidateName = app.cv?.name || "Pelamar (Tanpa Nama)";
          const candidateEmail = app.cv?.email || "Email tidak terdeteksi";
          const candidatePhone = app.cv?.phone || "-";

          const cvFileUrl = getCvUrl(app.cv?.fileUrl);

          return (
            <div
              key={app.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-slate-900 text-base leading-snug">
                    {candidateName}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5 truncate max-w-[200px]">
                    {candidateEmail}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    No. HP: {candidatePhone} • {formattedDate}
                  </p>
                </div>
                <StatusBadge status={app.status} />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-700">
                  {app.cv?.relevantExperienceYears
                    ? `${app.cv.relevantExperienceYears} Tahun Pengalaman`
                    : "< 1 Tahun Pengalaman"}
                </span>

                {cvFileUrl && (
                  <div className="flex items-center gap-2.5">
                    <a
                      href={cvFileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Lihat CV
                    </a>
                    <button
                      onClick={() => downloadCvFile(app.cv?.fileUrl, candidateName)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-blue-600 cursor-pointer"
                      title="Unduh CV PDF"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Unduh
                    </button>
                  </div>
                )}
              </div>

              {renderActionButton(app, true)}
            </div>
          );
        })}
      </div>

      <div className="hidden sm:block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-700">
              <tr>
                <th className="px-6 py-4">Kandidat</th>
                <th className="px-6 py-4">Dokumen CV</th>
                <th className="px-6 py-4">Pengalaman</th>
                <th className="px-6 py-4">Status Pipeline</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applications.map((app) => {
                const formattedDate = new Date(app.appliedAt).toLocaleDateString(
                  "id-ID",
                  {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  }
                );

                const candidateName = app.cv?.name || "Pelamar (Tanpa Nama)";
                const candidateEmail = app.cv?.email || "Email tidak terdeteksi";
                const candidatePhone = app.cv?.phone || "-";

                const cvFileUrl = getCvUrl(app.cv?.fileUrl);

                return (
                  <tr key={app.id} className="hover:bg-blue-50/30 transition">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900 text-base">
                        {candidateName}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {candidateEmail} • {candidatePhone}
                      </div>
                      <div className="mt-1 text-[11px] text-slate-400">
                        Melamar: {formattedDate}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      {cvFileUrl ? (
                        <div className="flex items-center gap-2">
                          <a
                            href={cvFileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50/70 px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 transition"
                            title="Buka CV di tab baru"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            Lihat CV
                          </a>
                          <button
                            onClick={() => downloadCvFile(app.cv?.fileUrl, candidateName)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                            title="Unduh file CV PDF"
                          >
                            <Download className="h-3.5 w-3.5" />
                            Unduh
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 font-mono">CV Terlampir</span>
                      )}
                    </td>

                    <td className="px-6 py-4">
                      <span className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-bold text-slate-700 min-w-[160px] text-center whitespace-nowrap">
                        {app.cv?.relevantExperienceYears
                          ? `${app.cv.relevantExperienceYears} Tahun Pengalaman`
                          : "< 1 Tahun Pengalaman"}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <StatusBadge status={app.status} />
                    </td>
                          
                    <td className="px-6 py-4 text-right">
                      {renderActionButton(app, false)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {selectedDeclineApp && (
        <DeclineReasonModal
          show={!!selectedDeclineApp}
          onClose={() => setSelectedDeclineApp(null)}
          candidateName={selectedDeclineApp.cv?.name || "Pelamar"}
          candidateEmail={selectedDeclineApp.cv?.email || "-"}
          candidatePhone={selectedDeclineApp.cv?.phone || undefined}
          jobTitle="Lowongan Pekerjaan"
          declineReason={selectedDeclineApp.interview?.declineReason}
        />
      )}

      {selectedRescheduleApp && (
        <RescheduleRequestModal
          show={!!selectedRescheduleApp}
          onClose={() => setSelectedRescheduleApp(null)}
          onSuccess={() => {
            setSelectedRescheduleApp(null);
            if (onRefresh) onRefresh();
          }}
          interviewId={selectedRescheduleApp.interview?.id}
          candidateName={selectedRescheduleApp.cv?.name || "Pelamar"}
          candidateEmail={selectedRescheduleApp.cv?.email || "-"}
          jobTitle="Lowongan Pekerjaan"
          rescheduleStartDate={selectedRescheduleApp.interview?.rescheduleStartDate}
          rescheduleEndDate={selectedRescheduleApp.interview?.rescheduleEndDate}
          reschedulePreferredTime={selectedRescheduleApp.interview?.reschedulePreferredTime}
          rescheduleNote={selectedRescheduleApp.interview?.rescheduleNote}
          currentMeetLink={selectedRescheduleApp.interview?.meetLink}
        />
      )}
    </div>
  );
}

