"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  ExternalLink,
  FileText,
  Lock,
  Mail,
  Phone,
  Plus,
  Send,
  Star,
  Trash2,
  Video,
  X,
  XCircle,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiMobile, ApplicationItem, getCvFileUrl } from "@/lib/apiMobile";
import { ATSColors } from "@/constants/atsTheme";
import { MobileStatusBadge } from "@/components/mobile/MobileStatusBadge";
import { CandidateDetailSkeleton } from "@/components/mobile/MobileSkeletons";
import { MobileSuccessModal } from "@/components/mobile/MobileSuccessModal";
import { MobileConfirmModal } from "@/components/mobile/MobileConfirmModal";

const PIPELINE_STEPS = [
  { key: "REVIEW", label: "Review" },
  { key: "INTERVIEW_1", label: "Int 1" },
  { key: "FORM", label: "Form" },
  { key: "INTERVIEW_2", label: "Int 2" },
  { key: "INTERVIEW_3", label: "Int 3" },
  { key: "ACCEPTED", label: "Lolos" },
];

const MONTH_NAMES_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const DAY_NAMES_ID = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatDateDisplay(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  if (!y || !m || !d) return dateKey;
  const dateObj = new Date(y, m - 1, d);
  const dayName = DAY_NAMES_ID[dateObj.getDay()] || "";
  const monthName = MONTH_NAMES_ID[m - 1] || "";
  return `${dayName}, ${d} ${monthName} ${y}`;
}

function getStageRank(status: string): number {
  const upper = (status || "").toUpperCase();
  if (upper === "REVIEW") return 0;
  if (upper === "INTERVIEW" || upper === "INTERVIEW_1" || upper === "WAITING_CONFIRMATION_1") {
    return 1;
  }
  if (upper === "INTERVIEW_2" || upper === "WAITING_CONFIRMATION_2") return 2;
  if (upper === "INTERVIEW_3" || upper === "WAITING_CONFIRMATION_3") return 3;
  if (upper === "ACCEPTED") return 4;
  if (upper === "REJECTED" || upper === "INTERVIEW_REJECTED" || upper === "NOT_CONTINUING") {
    return 99;
  }
  return 1;
}

function isCandidateFormConfirmed(app: ApplicationItem): boolean {
  const form = app.candidateForm;
  if (!form) return false;
  return (
    form.willContinue === true ||
    form.status === "CONTINUING" ||
    form.status === "SUBMITTED"
  );
}

function getNextInterviewStage(status: string): "INTERVIEW_1" | "INTERVIEW_2" | "INTERVIEW_3" {
  const upper = (status || "").toUpperCase();
  if (upper.includes("2") || upper.includes("3")) return "INTERVIEW_3";
  if (upper.includes("1") || upper === "INTERVIEW") return "INTERVIEW_2";
  return "INTERVIEW_1";
}

function getStageMeta(stageValue: string) {
  const upper = stageValue.toUpperCase();
  if (upper.includes("3")) {
    return {
      title: "Jadwalkan Interview 3",
      subtitle: "Email SMTP formal Tahap 3 akan dikirim otomatis ke kandidat & interviewer",
      badge: "Tahap 3",
      stageLabel: "Interview 3",
      badgeBg: ATSColors.emerald50,
      badgeBorder: ATSColors.emerald200,
      badgeText: ATSColors.emerald700,
    };
  }
  if (upper.includes("2")) {
    return {
      title: "Jadwalkan Interview 2",
      subtitle: "Email SMTP formal Tahap 2 akan dikirim otomatis ke kandidat & interviewer",
      badge: "Tahap 2",
      stageLabel: "Interview 2",
      badgeBg: ATSColors.purple50,
      badgeBorder: ATSColors.purple200,
      badgeText: ATSColors.purple700,
    };
  }
  return {
    title: "Jadwalkan Interview 1",
    subtitle: "Email SMTP formal Tahap 1 akan dikirim otomatis ke kandidat & interviewer",
    badge: "Tahap 1",
    stageLabel: "Interview 1",
    badgeBg: ATSColors.blue50,
    badgeBorder: ATSColors.blue200,
    badgeText: ATSColors.blue700,
  };
}

export default function MobileCandidateDetailPage() {
  const router = useRouter();
  const params = useParams<{ jobId: string; applicationId: string }>();
  const jobId = params?.jobId;
  const applicationId = params?.applicationId;
  const { token, user, isRestoring } = useAuth();

  const [application, setApplication] = useState<ApplicationItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(() => formatDateKey(new Date()));
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedHour, setSelectedHour] = useState("10");
  const [selectedMinute, setSelectedMinute] = useState("00");
  const [pickerMode, setPickerMode] = useState<"none" | "date" | "hour" | "minute">("none");
  const [meetLink, setMeetLink] = useState("");
  const [additionalEmails, setAdditionalEmails] = useState<string[]>([]);
  const [stage, setStage] = useState("INTERVIEW_1");

  const [resultOpen, setResultOpen] = useState(false);
  const [englishSkill, setEnglishSkill] = useState("");
  const [speakingSkill, setSpeakingSkill] = useState("");
  const [technicalSkill, setTechnicalSkill] = useState("");
  const [notes, setNotes] = useState("");

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [decisionConfirm, setDecisionConfirm] = useState<"ACCEPTED" | "REJECTED" | null>(null);
  const [busy, setBusy] = useState(false);
  const [successInfo, setSuccessInfo] = useState<{
    visible: boolean;
    title: string;
    message: string;
  }>({ visible: false, title: "", message: "" });

  useEffect(() => {
    if (!isRestoring && (!token || !user)) {
      router.replace("/mobile/login");
    }
  }, [isRestoring, token, user, router]);

  const loadDetail = useCallback(
    async (silent = false) => {
      if (!token || !jobId || !applicationId) return;
      try {
        if (!silent) setLoading(true);
        setErrorMsg("");
        const res = await apiMobile.getApplicationsByJob(token, String(jobId));
        const found = (res.data || []).find((a) => a.id === String(applicationId));
        if (!found) throw new Error("Data pelamar tidak ditemukan");
        setApplication(found);
        if (found.interviewResult) {
          setEnglishSkill(
            found.interviewResult.englishSkill != null
              ? String(found.interviewResult.englishSkill)
              : ""
          );
          setSpeakingSkill(
            found.interviewResult.speakingSkill != null
              ? String(found.interviewResult.speakingSkill)
              : ""
          );
          setTechnicalSkill(
            found.interviewResult.technicalSkill != null
              ? String(found.interviewResult.technicalSkill)
              : ""
          );
          setNotes(found.interviewResult.notes || "");
        }
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : "Gagal memuat detail pelamar"
        );
      } finally {
        setLoading(false);
      }
    },
    [token, jobId, applicationId]
  );

  useEffect(() => {
    if (token && user && jobId && applicationId) {
      loadDetail();
    }
  }, [token, user, jobId, applicationId, loadDetail]);

  function getActiveStepIndex(app: ApplicationItem): number {
    const s = app.status.toUpperCase();
    if (s === "ACCEPTED") return 5;
    if (s.includes("3")) return 4;
    if (s.includes("2")) return 3;
    if (app.candidateForm) return 2;
    if (s.includes("1") || s === "INTERVIEW") return 1;
    return 0;
  }

  function openScheduleModal() {
    if (!application) return;
    const now = new Date();
    const nextHour = (now.getHours() + 1) % 24;
    const nextStage = getNextInterviewStage(application.status);
    setStage(nextStage);
    setSelectedDate(formatDateKey(now));
    setCalendarMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedHour(String(nextHour).padStart(2, "0"));
    setSelectedMinute("00");
    setPickerMode("none");
    setMeetLink("");
    setAdditionalEmails([]);
    setScheduleOpen(true);
  }

  async function handleSchedule() {
    if (!token || !application || !selectedDate) {
      setErrorMsg("Silakan pilih tanggal dan waktu interview.");
      return;
    }
    const isoSource = `${selectedDate}T${selectedHour}:${selectedMinute}:00`;
    const parsed = new Date(isoSource);
    if (isNaN(parsed.getTime())) {
      setErrorMsg("Tanggal atau waktu interview tidak valid.");
      return;
    }
    const cleanedEmails = additionalEmails
      .map((email) => email.trim())
      .filter((email) => email.length > 0);
    setBusy(true);
    setErrorMsg("");
    try {
      await apiMobile.scheduleInterview(token, application.id, {
        interviewDate: parsed.toISOString(),
        meetLink: meetLink.trim() || undefined,
        stage,
        additionalEmails: cleanedEmails,
      });
      setScheduleOpen(false);
      setMeetLink("");
      setAdditionalEmails([]);
      setPickerMode("none");
      setSuccessInfo({
        visible: true,
        title: "Interview Dijadwalkan",
        message: "Undangan jadwal interview berhasil dibuat dan dikirim ke kandidat.",
      });
      await loadDetail(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal menjadwalkan interview"
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveResult() {
    if (!token || !application) return;
    setBusy(true);
    setErrorMsg("");
    try {
      await apiMobile.saveInterviewResult(token, application.id, {
        englishSkill: englishSkill ? Number(englishSkill) : undefined,
        speakingSkill: speakingSkill ? Number(speakingSkill) : undefined,
        technicalSkill: technicalSkill ? Number(technicalSkill) : undefined,
        notes: notes.trim() || undefined,
        stage: application.interview?.stage || "INTERVIEW_1",
      });
      setResultOpen(false);
      setSuccessInfo({
        visible: true,
        title: "Nilai Tersimpan",
        message: "Hasil penilaian interview kandidat berhasil disimpan.",
      });
      await loadDetail(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal menyimpan nilai"
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleSendForm() {
    if (!token || !application) return;
    setBusy(true);
    setErrorMsg("");
    try {
      const res = await apiMobile.sendCandidateForm(token, application.id);
      setSuccessInfo({
        visible: true,
        title: "Form Data Terkirim",
        message: res.message || "Formulir data pelamar berhasil dikirim ke kandidat.",
      });
      await loadDetail(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal mengirim formulir"
      );
    } finally {
      setBusy(false);
    }
  }

  async function executeDecision() {
    if (!token || !application || !decisionConfirm) return;
    const nextStatus = decisionConfirm;
    setBusy(true);
    setErrorMsg("");
    try {
      await apiMobile.updateApplicationStatus(token, application.id, nextStatus);
      setDecisionConfirm(null);
      setSuccessInfo({
        visible: true,
        title: nextStatus === "ACCEPTED" ? "Kandidat Diterima" : "Kandidat Ditolak",
        message: `Status ${application.cv?.name || "pelamar"} berhasil diperbarui menjadi ${
          nextStatus === "ACCEPTED" ? "Diterima" : "Ditolak"
        }.`,
      });
      await loadDetail(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal memperbarui status"
      );
      setDecisionConfirm(null);
    } finally {
      setBusy(false);
    }
  }

  if (!token || !user) return null;

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen bg-[#F3F6FB]">
        <header className="flex items-center gap-2.5 px-3 py-3 bg-white border-b border-[#F1F5F9]">
          <button
            type="button"
            onClick={() => router.back()}
            className="w-9 h-9 rounded-xl bg-[#F3F6FB] flex items-center justify-center text-[#0F172A] cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-[16px] font-extrabold text-[#0F172A]">
            Detail Pelamar & Pipeline
          </h1>
        </header>
        <CandidateDetailSkeleton />
      </div>
    );
  }

  if (!application) {
    return (
      <div className="flex flex-col min-h-screen bg-[#F3F6FB]">
        <header className="flex items-center gap-2.5 px-3 py-3 bg-white border-b border-[#F1F5F9]">
          <button
            type="button"
            onClick={() => router.back()}
            className="w-9 h-9 rounded-xl bg-[#F3F6FB] flex items-center justify-center text-[#0F172A] cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-[16px] font-extrabold text-[#0F172A]">
            Detail Pelamar
          </h1>
        </header>
        <div className="flex-1 flex items-center justify-center p-6">
          <p className="text-[14px] text-[#64748B]">
            {errorMsg || "Data pelamar tidak ditemukan."}
          </p>
        </div>
      </div>
    );
  }

  const cv = application.cv;
  const cvUrl = getCvFileUrl(cv?.fileUrl);
  const activeIndex = getActiveStepIndex(application);
  const isRejected =
    application.status === "REJECTED" ||
    application.status === "INTERVIEW_REJECTED" ||
    application.status === "NOT_CONTINUING";
  const currentRank = getStageRank(application.status);
  const nextInterviewStage = getNextInterviewStage(application.status);
  const isWaitingConfirmation =
    application.status === "WAITING_CONFIRMATION_1" ||
    application.status === "WAITING_CONFIRMATION_2" ||
    application.status === "WAITING_CONFIRMATION_3";
  const isTerminalStatus = application.status === "ACCEPTED" || isRejected;
  const hasReachedInterviewStage =
    (currentRank >= 1 && !isRejected) ||
    Boolean(application.interview) ||
    Boolean(application.candidateForm);
  const lockedByForm =
    nextInterviewStage === "INTERVIEW_2" &&
    currentRank < 2 &&
    !isCandidateFormConfirmed(application);
  const scheduleDisabled =
    busy || isTerminalStatus || isWaitingConfirmation || lockedByForm || currentRank > 3;
  const resultDisabled = busy || !hasReachedInterviewStage;
  const sendFormDisabled =
    busy ||
    !hasReachedInterviewStage ||
    isTerminalStatus ||
    application.candidateForm?.status === "SUBMITTED";
  const scheduleLockMessage = isTerminalStatus
    ? ""
    : isWaitingConfirmation
    ? "Menunggu konfirmasi jadwal interview dari pelamar."
    : lockedByForm
    ? !application.candidateForm
      ? "Kirim Form Data Pelamar terlebih dahulu sebelum lanjut ke Interview 2."
      : "Menunggu konfirmasi pelamar pada Form Data Pelamar sebelum lanjut ke Interview 2."
    : "";

  const interviewTimestamp = application.interview?.interviewDate
    ? new Date(application.interview.interviewDate).getTime()
    : NaN;
  const hasActiveInterview =
    Boolean(application.interview) &&
    !Number.isNaN(interviewTimestamp) &&
    interviewTimestamp > Date.now();

  const scoreMetrics = application.interviewResult
    ? [
        { label: "English", val: application.interviewResult.englishSkill },
        { label: "Speaking", val: application.interviewResult.speakingSkill },
        { label: "Teknis", val: application.interviewResult.technicalSkill },
      ]
    : [];

  return (
    <div className="flex flex-col min-h-screen bg-[#F3F6FB] pb-8">
      <header className="flex items-center gap-2.5 px-3 py-3 bg-white border-b border-[#F1F5F9] sticky top-0 z-20">
        <button
          type="button"
          onClick={() => router.back()}
          className="w-9 h-9 rounded-xl bg-[#F3F6FB] flex items-center justify-center text-[#0F172A] cursor-pointer shrink-0"
          aria-label="Kembali"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h1 className="text-[16px] font-extrabold text-[#0F172A] truncate">
          {cv?.name || "Detail Pelamar"}
        </h1>
      </header>

      {errorMsg ? (
        <div className="mx-4 mt-3 bg-[#FFF1F2] border border-[#FECDD3] rounded-[14px] p-3 text-[12px] font-semibold text-[#BE123C]">
          {errorMsg}
        </div>
      ) : null}

      <div className="p-4 flex flex-col gap-3.5">
        <div
          className="rounded-[24px] p-[18px] shadow-[0_8px_24px_rgba(37,99,235,0.28)]"
          style={{
            background: "linear-gradient(135deg, #0B1528 0%, #163570 50%, #2563EB 100%)",
          }}
        >
          <div className="flex items-center gap-3">
            <div className="w-[52px] h-[52px] rounded-[17px] bg-white/18 border border-white/30 flex items-center justify-center shrink-0">
              <span className="text-[20px] font-extrabold text-white">
                {(cv?.name || "P").charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-[18px] font-extrabold text-white truncate">
                {cv?.name || "Pelamar"}
              </h2>
              <p className="text-[12px] text-[#DBEAFE]/90 truncate mt-0.5">
                {cv?.email || "-"}
              </p>
              <p className="text-[12px] text-[#DBEAFE]/90 truncate mt-0.5">
                {cv?.phone || "-"} {cv?.location ? `• ${cv.location}` : ""}
              </p>
            </div>
            {typeof cv?.matchScore === "number" ? (
              <div className="bg-white/16 border border-white/25 rounded-[14px] px-3 py-1.5 text-center shrink-0">
                <p className="text-[16px] font-extrabold text-white leading-tight">
                  {cv.matchScore}%
                </p>
                <p className="text-[10px] font-bold text-[#DBEAFE]">Match</p>
              </div>
            ) : null}
          </div>

          <div className="flex items-center justify-between gap-2 mt-4 pt-3.5 border-t border-white/16">
            <MobileStatusBadge status={application.status} />
            <div className="flex items-center gap-1.5">
              {cv?.email ? (
                <a
                  href={`mailto:${cv.email}`}
                  className="w-[34px] h-[34px] rounded-[11px] bg-white/16 border border-white/25 flex items-center justify-center text-white"
                  title="Kirim Email"
                >
                  <Mail className="w-4 h-4" />
                </a>
              ) : null}
              {cv?.phone ? (
                <a
                  href={`tel:${cv.phone}`}
                  className="w-[34px] h-[34px] rounded-[11px] bg-white/16 border border-white/25 flex items-center justify-center text-white"
                  title="Telepon"
                >
                  <Phone className="w-4 h-4" />
                </a>
              ) : null}
              {cvUrl ? (
                <a
                  href={cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-[34px] px-2.5 rounded-[11px] bg-white text-[#1D4ED8] text-[12px] font-bold inline-flex items-center gap-1"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>CV PDF</span>
                </a>
              ) : null}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-[22px] border border-[#F1F5F9] p-4 shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-[15px] font-extrabold text-[#0F172A]">
                Alur Pipeline Rekrutmen
              </h3>
              <p className="text-[12px] text-[#64748B] mt-0.5">
                Pilih aksi tahap seleksi kandidat
              </p>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold shrink-0 ${
                isRejected
                  ? "bg-[#FFF1F2] text-[#BE123C]"
                  : "bg-[#EFF6FF] text-[#1D4ED8]"
              }`}
            >
              {isRejected ? "Ditolak" : `Tahap ${activeIndex + 1}/${PIPELINE_STEPS.length}`}
            </span>
          </div>

          <div className="flex items-start justify-between mt-4">
            {PIPELINE_STEPS.map((st, idx) => {
              const done = !isRejected && idx <= activeIndex;
              const isCurrent = !isRejected && idx === activeIndex;
              return (
                <div key={st.key} className="flex-1 flex flex-col items-center">
                  <div className="flex items-center w-full">
                    {idx > 0 ? (
                      <div
                        className={`flex-1 h-0.5 ${
                          done ? "bg-[#2563EB]" : "bg-[#E2E8F0]"
                        }`}
                      />
                    ) : (
                      <div className="flex-1" />
                    )}
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-extrabold shrink-0 ${
                        done
                          ? "bg-[#2563EB] text-white"
                          : "bg-[#EEF2F7] text-[#64748B]"
                      } ${isCurrent ? "ring-4 ring-[#DBEAFE]" : ""}`}
                    >
                      {idx + 1}
                    </div>
                    {idx < PIPELINE_STEPS.length - 1 ? (
                      <div
                        className={`flex-1 h-0.5 ${
                          !isRejected && idx < activeIndex
                            ? "bg-[#2563EB]"
                            : "bg-[#E2E8F0]"
                        }`}
                      />
                    ) : (
                      <div className="flex-1" />
                    )}
                  </div>
                  <span
                    className={`text-[10px] mt-1.5 text-center ${
                      done
                        ? "font-extrabold text-[#1D4ED8]"
                        : "font-semibold text-[#94A3B8]"
                    }`}
                  >
                    {st.label}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-5">
            <p className="text-[10px] font-extrabold text-[#94A3B8] tracking-wider mb-2">
              AKSI TAHAP SELEKSI
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={openScheduleModal}
                disabled={scheduleDisabled}
                className={`rounded-[15px] p-2.5 flex flex-col items-center gap-1.5 border cursor-pointer ${
                  scheduleDisabled
                    ? "bg-[#F3F6FB] border-[#E2E8F0] opacity-55 cursor-not-allowed"
                    : "bg-[#2563EB] border-[#2563EB] text-white shadow-sm"
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-[11px] flex items-center justify-center ${
                    scheduleDisabled ? "bg-[#E2E8F0]" : "bg-white/20"
                  }`}
                >
                  <Calendar
                    className={`w-[18px] h-[18px] ${
                      scheduleDisabled ? "text-[#94A3B8]" : "text-white"
                    }`}
                  />
                </div>
                <span
                  className={`text-[11px] font-bold truncate max-w-full ${
                    scheduleDisabled ? "text-[#94A3B8]" : "text-white"
                  }`}
                >
                  Selanjutnya
                </span>
              </button>

              <button
                type="button"
                onClick={() => setResultOpen(true)}
                disabled={resultDisabled}
                className={`rounded-[15px] p-2.5 flex flex-col items-center gap-1.5 border bg-[#F3F6FB] border-[#E2E8F0] cursor-pointer ${
                  resultDisabled ? "opacity-55 cursor-not-allowed" : ""
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-[11px] flex items-center justify-center ${
                    resultDisabled ? "bg-[#E2E8F0]" : "bg-[#EFF6FF]"
                  }`}
                >
                  <Star
                    className={`w-[18px] h-[18px] ${
                      resultDisabled ? "text-[#94A3B8]" : "text-[#2563EB]"
                    }`}
                  />
                </div>
                <span
                  className={`text-[11px] font-bold truncate max-w-full ${
                    resultDisabled ? "text-[#94A3B8]" : "text-[#0F172A]"
                  }`}
                >
                  Input Nilai
                </span>
              </button>

              <button
                type="button"
                onClick={handleSendForm}
                disabled={sendFormDisabled}
                className={`rounded-[15px] p-2.5 flex flex-col items-center gap-1.5 border bg-[#F3F6FB] border-[#E2E8F0] cursor-pointer ${
                  sendFormDisabled ? "opacity-55 cursor-not-allowed" : ""
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-[11px] flex items-center justify-center ${
                    sendFormDisabled ? "bg-[#E2E8F0]" : "bg-[#EEF2FF]"
                  }`}
                >
                  <Send
                    className={`w-[17px] h-[17px] ${
                      sendFormDisabled ? "text-[#94A3B8]" : "text-[#4F46E5]"
                    }`}
                  />
                </div>
                <span
                  className={`text-[11px] font-bold truncate max-w-full ${
                    sendFormDisabled ? "text-[#94A3B8]" : "text-[#4338CA]"
                  }`}
                >
                  Kirim Form
                </span>
              </button>
            </div>

            {scheduleLockMessage ? (
              <div className="flex items-start gap-2 bg-[#FFFBEB] border border-[#FDE68A] rounded-[12px] p-2.5 mt-2.5">
                <Lock className="w-3.5 h-3.5 text-[#B45309] shrink-0 mt-0.5" />
                <p className="text-[11px] font-semibold text-[#B45309] leading-4">
                  {scheduleLockMessage}
                </p>
              </div>
            ) : null}

            {application.candidateForm ? (
              <button
                type="button"
                onClick={() => setFormModalOpen(true)}
                className="w-full flex items-center justify-between bg-[#F3F6FB] border border-[#E2E8F0] rounded-[13px] px-3 py-2.5 mt-2.5 cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#334155]" />
                  <span className="text-[12px] font-bold text-[#334155]">
                    Status Form Pelamar
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="bg-white border border-[#E2E8F0] px-2 py-0.5 rounded-full text-[10px] font-extrabold text-[#0F172A]">
                    {application.candidateForm.status}
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#64748B]" />
                </div>
              </button>
            ) : null}
          </div>

          <div className="h-px bg-[#F1F5F9] my-4" />

          <div>
            <p className="text-[10px] font-extrabold text-[#94A3B8] tracking-wider mb-2">
              KEPUTUSAN AKHIR
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  if (application.status === "REJECTED") {
                    setErrorMsg("Pelamar yang sudah Ditolak tidak dapat diubah lagi.");
                    return;
                  }
                  setDecisionConfirm("ACCEPTED");
                }}
                className="h-11 rounded-[13px] bg-[#059669] text-white text-[13px] font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <CheckCircle2 className="w-[17px] h-[17px]" />
                <span>Terima</span>
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() => setDecisionConfirm("REJECTED")}
                className="h-11 rounded-[13px] bg-[#FFF1F2] border border-[#FECDD3] text-[#E11D48] text-[13px] font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <XCircle className="w-[17px] h-[17px]" />
                <span>Tolak</span>
              </button>
            </div>
          </div>
        </div>

        {hasActiveInterview && application.interview ? (
          <div className="bg-white rounded-[22px] border border-[#F1F5F9] p-4 shadow-sm">
            <h3 className="text-[15px] font-extrabold text-[#0F172A]">
              Jadwal Interview Aktif
            </h3>
            <p className="text-[13px] text-[#334155] mt-1.5">
              Tahap: {application.interview.stage.replace("_", " ")} •{" "}
              {new Date(application.interview.interviewDate).toLocaleString("id-ID")}
            </p>
            {application.interview.meetLink ? (
              <a
                href={application.interview.meetLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2.5 flex items-center gap-2 bg-[#EFF6FF] border border-[#BFDBFE] rounded-[12px] px-3 py-2 text-[#2563EB]"
              >
                <Video className="w-4 h-4 shrink-0" />
                <span className="flex-1 text-[12px] font-bold truncate">
                  {application.interview.meetLink}
                </span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            ) : null}
          </div>
        ) : null}

        {application.interviewResult ? (
          <div className="bg-white rounded-[22px] border border-[#F1F5F9] p-4 shadow-sm">
            <h3 className="text-[15px] font-extrabold text-[#0F172A] mb-3">
              Hasil Penilaian Interview
            </h3>
            <div className="flex flex-col gap-2.5">
              {scoreMetrics.map((m) => {
                const num = typeof m.val === "number" ? m.val : 0;
                const pct = Math.min(100, Math.max(0, (num / 10) * 100));
                return (
                  <div key={m.label}>
                    <div className="flex justify-between text-[12px] mb-1">
                      <span className="font-bold text-[#334155]">{m.label}</span>
                      <span className="font-extrabold text-[#0F172A]">
                        {m.val ?? "-"}/10
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#EEF2F7] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#2563EB]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            {application.interviewResult.notes ? (
              <div className="mt-3 bg-[#F3F6FB] rounded-[12px] p-3">
                <p className="text-[11px] font-bold text-[#64748B]">
                  Catatan Interviewer
                </p>
                <p className="text-[13px] text-[#0F172A] mt-1">
                  {application.interviewResult.notes}
                </p>
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="bg-white rounded-[22px] border border-[#F1F5F9] p-4 shadow-sm">
          <h3 className="text-[15px] font-extrabold text-[#0F172A]">
            Analisis AI & Profil CV
          </h3>
          {cv?.matchAnalysis ? (
            <p className="text-[13px] text-[#334155] leading-5 mt-2">
              {cv.matchAnalysis}
            </p>
          ) : null}

          {Array.isArray(cv?.matchingSkills) && cv.matchingSkills.length > 0 ? (
            <>
              <p className="text-[12px] font-extrabold text-[#0F172A] mt-3.5 mb-2">
                Keahlian Cocok
              </p>
              <div className="flex flex-wrap gap-1.5">
                {cv.matchingSkills.map((sk, idx) => (
                  <span
                    key={idx}
                    className="bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] px-2.5 py-1 rounded-full text-[11px] font-bold"
                  >
                    {sk}
                  </span>
                ))}
              </div>
            </>
          ) : null}

          {Array.isArray(cv?.missingSkills) && cv.missingSkills.length > 0 ? (
            <>
              <p className="text-[12px] font-extrabold text-[#0F172A] mt-3.5 mb-2">
                Keahlian Kurang
              </p>
              <div className="flex flex-wrap gap-1.5">
                {cv.missingSkills.map((sk, idx) => (
                  <span
                    key={idx}
                    className="bg-[#FFF1F2] border border-[#FECDD3] text-[#BE123C] px-2.5 py-1 rounded-full text-[11px] font-bold"
                  >
                    {sk}
                  </span>
                ))}
              </div>
            </>
          ) : null}

          {cv?.summary ? (
            <>
              <p className="text-[12px] font-extrabold text-[#0F172A] mt-3.5 mb-1">
                Ringkasan
              </p>
              <p className="text-[13px] text-[#334155] leading-5">{cv.summary}</p>
            </>
          ) : null}

          {Array.isArray(cv?.skills) && cv.skills.length > 0 ? (
            <>
              <p className="text-[12px] font-extrabold text-[#0F172A] mt-3.5 mb-2">
                Keahlian
              </p>
              <div className="flex flex-wrap gap-1.5">
                {cv.skills.map((sk, idx) => (
                  <span
                    key={idx}
                    className="bg-[#F3F6FB] border border-[#E2E8F0] text-[#334155] px-2.5 py-1 rounded-full text-[11px] font-semibold"
                  >
                    {sk}
                  </span>
                ))}
              </div>
            </>
          ) : null}

          {Array.isArray(cv?.experience) && cv.experience.length > 0 ? (
            <>
              <p className="text-[12px] font-extrabold text-[#0F172A] mt-3.5 mb-1.5">
                Pengalaman
              </p>
              <ul className="flex flex-col gap-1">
                {cv.experience.map((exp, idx) => (
                  <li key={idx} className="text-[13px] text-[#334155] leading-5">
                    • {exp}
                  </li>
                ))}
              </ul>
            </>
          ) : null}

          {Array.isArray(cv?.education) && cv.education.length > 0 ? (
            <>
              <p className="text-[12px] font-extrabold text-[#0F172A] mt-3.5 mb-1.5">
                Pendidikan
              </p>
              <ul className="flex flex-col gap-1">
                {cv.education.map((edu, idx) => (
                  <li key={idx} className="text-[13px] text-[#334155] leading-5">
                    • {edu}
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      </div>

      {scheduleOpen ? (() => {
        const stageMeta = getStageMeta(stage);
        const year = calendarMonth.getFullYear();
        const month = calendarMonth.getMonth();
        const firstDayOfWeek = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const todayKey = formatDateKey(new Date());
        const calendarCells: Array<number | null> = [
          ...Array.from({ length: firstDayOfWeek }, () => null),
          ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
        ];
        while (calendarCells.length % 7 !== 0) {
          calendarCells.push(null);
        }
        const hourOptions = Array.from({ length: 24 }, (_, i) =>
          String(i).padStart(2, "0")
        );
        const minuteOptions = Array.from({ length: 60 }, (_, i) =>
          String(i).padStart(2, "0")
        );

        return (
          <div className="fixed inset-0 z-50 bg-[#0F172A]/50 flex items-end justify-center">
            <div className="w-full max-w-[480px] bg-white rounded-t-[28px] p-5 pt-3 pb-8 max-h-[90vh] overflow-y-auto">
              <div className="w-[42px] h-1 rounded-full bg-[#E2E8F0] mx-auto mb-3.5" />
              <div className="flex items-start justify-between gap-2 mb-3.5">
                <div className="flex items-start gap-2.5">
                  <div className="w-10 h-10 rounded-[12px] bg-[#EFF6FF] flex items-center justify-center shrink-0">
                    <Calendar className="w-5 h-5 text-[#2563EB]" />
                  </div>
                  <div>
                    <h2 className="text-[17px] font-extrabold text-[#0F172A]">
                      {stageMeta.title}
                    </h2>
                    <p className="text-[11px] text-[#64748B] leading-4 mt-0.5">
                      {stageMeta.subtitle}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setScheduleOpen(false)}
                  className="w-[34px] h-[34px] rounded-full bg-[#F3F6FB] flex items-center justify-center text-[#64748B] shrink-0 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="bg-[#F3F6FB] border border-[#E2E8F0] rounded-[16px] p-3 mb-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-extrabold text-[#94A3B8] tracking-wider">
                      PENERIMA UTAMA (KANDIDAT)
                    </p>
                    <p className="text-[14px] font-extrabold text-[#0F172A] mt-0.5">
                      {cv?.name || "Kandidat"}
                    </p>
                  </div>
                  <span
                    className="border px-2.5 py-0.5 rounded-full text-[11px] font-extrabold"
                    style={{
                      backgroundColor: stageMeta.badgeBg,
                      borderColor: stageMeta.badgeBorder,
                      color: stageMeta.badgeText,
                    }}
                  >
                    {stageMeta.badge}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 mt-2 text-[#64748B]">
                  <Mail className="w-3.5 h-3.5" />
                  <span className="text-[12px] truncate">{cv?.email || "-"}</span>
                </div>
              </div>

              <p className="text-[11px] font-extrabold text-[#334155] tracking-wider mt-3 mb-1.5">
                TAHAP INTERVIEW SELANJUTNYA
              </p>
              <div className="flex items-center justify-between bg-[#F3F6FB] border border-[#E2E8F0] rounded-[13px] px-3 py-2.5">
                <div>
                  <p className="text-[13px] font-extrabold text-[#0F172A]">
                    {stageMeta.stageLabel}
                  </p>
                  <p className="text-[11px] text-[#64748B]">
                    Otomatis menyesuaikan progres pelamar
                  </p>
                </div>
                <span className="bg-[#EFF6FF] px-2.5 py-1 rounded-full text-[11px] font-extrabold text-[#1D4ED8]">
                  {stageMeta.badge}
                </span>
              </div>

              <p className="text-[11px] font-extrabold text-[#334155] tracking-wider mt-3.5 mb-1.5">
                TANGGAL & WAKTU INTERVIEW
              </p>
              <button
                type="button"
                onClick={() =>
                  setPickerMode((prev) => (prev === "date" ? "none" : "date"))
                }
                className={`w-full flex items-center justify-between border rounded-[13px] px-3.5 py-2.5 bg-[#F3F6FB] cursor-pointer ${
                  pickerMode === "date" ? "border-[#2563EB]" : "border-[#E2E8F0]"
                }`}
              >
                <span className="text-[13px] font-bold text-[#0F172A]">
                  {formatDateDisplay(selectedDate)}
                </span>
                {pickerMode === "date" ? (
                  <ChevronUp className="w-4 h-4 text-[#64748B]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#64748B]" />
                )}
              </button>

              {pickerMode === "date" ? (
                <div className="mt-2 bg-[#F3F6FB] border border-[#E2E8F0] rounded-[14px] p-3">
                  <div className="flex items-center justify-between mb-2">
                    <button
                      type="button"
                      onClick={() => setCalendarMonth(new Date(year, month - 1, 1))}
                      className="w-8 h-8 rounded-lg bg-white border border-[#E2E8F0] flex items-center justify-center cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-[13px] font-extrabold text-[#0F172A]">
                      {MONTH_NAMES_ID[month]} {year}
                    </span>
                    <button
                      type="button"
                      onClick={() => setCalendarMonth(new Date(year, month + 1, 1))}
                      className="w-8 h-8 rounded-lg bg-white border border-[#E2E8F0] flex items-center justify-center cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-7 text-center mb-1">
                    {DAY_NAMES_ID.map((d) => (
                      <span key={d} className="text-[10px] font-bold text-[#64748B]">
                        {d}
                      </span>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 gap-1">
                    {calendarCells.map((dayNum, idx) => {
                      if (dayNum === null) {
                        return <div key={`empty-${idx}`} className="h-8" />;
                      }
                      const cellKey = `${year}-${String(month + 1).padStart(
                        2,
                        "0"
                      )}-${String(dayNum).padStart(2, "0")}`;
                      const isSelected = cellKey === selectedDate;
                      const isToday = cellKey === todayKey;
                      return (
                        <button
                          key={cellKey}
                          type="button"
                          onClick={() => {
                            setSelectedDate(cellKey);
                            setPickerMode("none");
                          }}
                          className={`h-8 rounded-lg text-[12px] font-bold cursor-pointer ${
                            isSelected
                              ? "bg-[#2563EB] text-white"
                              : isToday
                              ? "bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]"
                              : "text-[#0F172A] hover:bg-white"
                          }`}
                        >
                          {dayNum}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              <div className="flex items-center gap-2 mt-2.5">
                <button
                  type="button"
                  onClick={() =>
                    setPickerMode((prev) => (prev === "hour" ? "none" : "hour"))
                  }
                  className={`flex-1 flex items-center justify-between border rounded-[13px] px-3 py-2.5 bg-[#F3F6FB] cursor-pointer ${
                    pickerMode === "hour" ? "border-[#2563EB]" : "border-[#E2E8F0]"
                  }`}
                >
                  <Clock className="w-4 h-4 text-[#64748B]" />
                  <span className="text-[14px] font-bold text-[#0F172A]">
                    {selectedHour}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
                </button>
                <span className="font-extrabold text-[#0F172A]">:</span>
                <button
                  type="button"
                  onClick={() =>
                    setPickerMode((prev) => (prev === "minute" ? "none" : "minute"))
                  }
                  className={`flex-1 flex items-center justify-between border rounded-[13px] px-3 py-2.5 bg-[#F3F6FB] cursor-pointer ${
                    pickerMode === "minute" ? "border-[#2563EB]" : "border-[#E2E8F0]"
                  }`}
                >
                  <span className="text-[14px] font-bold text-[#0F172A]">
                    {selectedMinute}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
                </button>
                <span className="px-3 py-2.5 rounded-[13px] bg-[#EFF6FF] text-[12px] font-extrabold text-[#1D4ED8]">
                  WIB
                </span>
              </div>

              {pickerMode === "hour" ? (
                <div className="mt-2 bg-[#F3F6FB] border border-[#E2E8F0] rounded-[13px] p-2 grid grid-cols-6 gap-1.5">
                  {hourOptions.map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => {
                        setSelectedHour(h);
                        setPickerMode("none");
                      }}
                      className={`py-1.5 rounded-lg text-[12px] font-bold cursor-pointer ${
                        h === selectedHour
                          ? "bg-[#2563EB] text-white"
                          : "bg-white text-[#0F172A]"
                      }`}
                    >
                      {h}
                    </button>
                  ))}
                </div>
              ) : null}

              {pickerMode === "minute" ? (
                <div className="mt-2 bg-[#F3F6FB] border border-[#E2E8F0] rounded-[13px] p-2 max-h-40 overflow-y-auto grid grid-cols-6 gap-1.5">
                  {minuteOptions.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setSelectedMinute(m);
                        setPickerMode("none");
                      }}
                      className={`py-1.5 rounded-lg text-[12px] font-bold cursor-pointer ${
                        m === selectedMinute
                          ? "bg-[#2563EB] text-white"
                          : "bg-white text-[#0F172A]"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              ) : null}

              <p className="text-[12px] text-[#64748B] mt-2">
                Waktu terpilih:{" "}
                <strong className="text-[#0F172A]">
                  {selectedDate} pukul {selectedHour}:{selectedMinute} WIB
                </strong>
              </p>

              <p className="text-[11px] font-extrabold text-[#334155] tracking-wider mt-3.5 mb-1.5">
                LINK GOOGLE MEET
              </p>
              <div className="flex items-center gap-2 border border-[#E2E8F0] rounded-[13px] px-3 py-2.5 bg-[#F3F6FB]">
                <Video className="w-4 h-4 text-[#64748B] shrink-0" />
                <input
                  type="url"
                  placeholder="Masukkan Link Google Meet"
                  value={meetLink}
                  onChange={(e) => setMeetLink(e.target.value)}
                  className="flex-1 bg-transparent text-[13px] text-[#0F172A] outline-none"
                />
              </div>
              <p className="text-[11px] text-[#94A3B8] mt-1">
                Link Google Meet ini akan dikirim otomatis melalui email
              </p>

              <div className="mt-4">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-extrabold text-[#334155] tracking-wider">
                    EMAIL INTERVIEWER
                  </p>
                  <button
                    type="button"
                    onClick={() => setAdditionalEmails((prev) => [...prev, ""])}
                    className="inline-flex items-center gap-1 text-[12px] font-bold text-[#2563EB] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Email</span>
                  </button>
                </div>
                <p className="text-[11px] text-[#94A3B8] mt-0.5 mb-2">
                  Masukkan alamat email interviewer tambahan
                </p>

                {additionalEmails.length === 0 ? (
                  <button
                    type="button"
                    onClick={() => setAdditionalEmails([""])}
                    className="w-full border border-dashed border-[#CBD5E1] rounded-[13px] py-3 flex items-center justify-center gap-1.5 text-[12px] font-semibold text-[#64748B] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Klik untuk menambahkan email tujuan</span>
                  </button>
                ) : (
                  <div className="flex flex-col gap-2">
                    {additionalEmails.map((emailVal, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <div className="flex-1 flex items-center gap-2 border border-[#E2E8F0] rounded-[13px] px-3 py-2 bg-[#F3F6FB]">
                          <Mail className="w-4 h-4 text-[#9333EA] shrink-0" />
                          <input
                            type="email"
                            placeholder="Masukkan Email Interviewer"
                            value={emailVal}
                            onChange={(e) =>
                              setAdditionalEmails((prev) =>
                                prev.map((v, i) => (i === idx ? e.target.value : v))
                              )
                            }
                            className="flex-1 bg-transparent text-[13px] text-[#0F172A] outline-none"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setAdditionalEmails((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          className="w-9 h-9 rounded-[11px] bg-[#FFF1F2] border border-[#FECDD3] text-[#E11D48] flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2.5 mt-5">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setScheduleOpen(false)}
                  className="flex-1 h-12 rounded-[14px] bg-[#F3F6FB] border border-[#E2E8F0] text-[#334155] text-[14px] font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleSchedule}
                  className="flex-1 h-12 rounded-[14px] bg-[#2563EB] text-white text-[14px] font-bold shadow-[0_8px_16px_rgba(37,99,235,0.28)] cursor-pointer disabled:opacity-70"
                >
                  {busy ? "Mengirim..." : "Kirim Undangan"}
                </button>
              </div>
            </div>
          </div>
        );
      })() : null}

      {resultOpen ? (
        <div className="fixed inset-0 z-50 bg-[#0F172A]/50 flex items-end justify-center">
          <div className="w-full max-w-[480px] bg-white rounded-t-[28px] p-5 pt-3 pb-8">
            <div className="w-[42px] h-1 rounded-full bg-[#E2E8F0] mx-auto mb-3.5" />
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[17px] font-extrabold text-[#0F172A]">
                Input Nilai Interview
              </h2>
              <button
                type="button"
                onClick={() => setResultOpen(false)}
                className="w-[34px] h-[34px] rounded-full bg-[#F3F6FB] flex items-center justify-center text-[#64748B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col">
              <label className="text-[12px] font-bold text-[#334155] mb-1.5 mt-2">
                English Skill (1-10)
              </label>
              <input
                type="number"
                min={1}
                max={10}
                placeholder="8"
                value={englishSkill}
                onChange={(e) => setEnglishSkill(e.target.value)}
                className="border border-[#E2E8F0] rounded-[13px] px-3.5 py-2.5 text-[14px] text-[#0F172A] bg-[#F3F6FB] outline-none"
              />

              <label className="text-[12px] font-bold text-[#334155] mb-1.5 mt-3">
                Speaking Skill (1-10)
              </label>
              <input
                type="number"
                min={1}
                max={10}
                placeholder="8"
                value={speakingSkill}
                onChange={(e) => setSpeakingSkill(e.target.value)}
                className="border border-[#E2E8F0] rounded-[13px] px-3.5 py-2.5 text-[14px] text-[#0F172A] bg-[#F3F6FB] outline-none"
              />

              <label className="text-[12px] font-bold text-[#334155] mb-1.5 mt-3">
                Technical Skill (1-10)
              </label>
              <input
                type="number"
                min={1}
                max={10}
                placeholder="9"
                value={technicalSkill}
                onChange={(e) => setTechnicalSkill(e.target.value)}
                className="border border-[#E2E8F0] rounded-[13px] px-3.5 py-2.5 text-[14px] text-[#0F172A] bg-[#F3F6FB] outline-none"
              />

              <label className="text-[12px] font-bold text-[#334155] mb-1.5 mt-3">
                Catatan Interviewer
              </label>
              <textarea
                rows={3}
                placeholder="Catatan evaluasi kandidat..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="border border-[#E2E8F0] rounded-[13px] px-3.5 py-2.5 text-[14px] text-[#0F172A] bg-[#F3F6FB] outline-none resize-none"
              />

              <button
                type="button"
                disabled={busy}
                onClick={handleSaveResult}
                className="mt-5 h-[50px] rounded-[14px] bg-[#2563EB] text-white text-[15px] font-bold shadow-[0_8px_16px_rgba(37,99,235,0.28)] cursor-pointer disabled:opacity-70"
              >
                {busy ? "Menyimpan..." : "Simpan Nilai"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {formModalOpen ? (
        <div className="fixed inset-0 z-50 bg-[#0F172A]/50 flex items-end justify-center">
          <div className="w-full max-w-[480px] bg-white rounded-t-[28px] p-5 pt-3 pb-8 max-h-[78vh] overflow-y-auto">
            <div className="w-[42px] h-1 rounded-full bg-[#E2E8F0] mx-auto mb-3.5" />
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[17px] font-extrabold text-[#0F172A]">
                Status Form Data Pelamar
              </h2>
              <button
                type="button"
                onClick={() => setFormModalOpen(false)}
                className="w-[34px] h-[34px] rounded-full bg-[#F3F6FB] flex items-center justify-center text-[#64748B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-col gap-2 text-[13px] text-[#334155]">
              <p>Status: {application.candidateForm?.status}</p>
              <p>
                Bersedia Lanjut:{" "}
                {application.candidateForm?.willContinue === true
                  ? "Ya"
                  : application.candidateForm?.willContinue === false
                  ? "Tidak"
                  : "Belum merespon"}
              </p>
              {application.candidateForm?.declineReason ? (
                <p>Alasan: {application.candidateForm.declineReason}</p>
              ) : null}
              {application.candidateForm?.formData ? (
                <div className="bg-[#F3F6FB] border border-[#E2E8F0] rounded-[13px] p-3 mt-2 flex flex-col gap-1.5">
                  {Object.entries(application.candidateForm.formData).map(([k, v]) => (
                    <p key={k} className="text-[12px]">
                      <strong className="text-[#0F172A]">{k}:</strong> {String(v)}
                    </p>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      <MobileConfirmModal
        visible={Boolean(decisionConfirm)}
        title={decisionConfirm === "ACCEPTED" ? "Terima Kandidat" : "Tolak Kandidat"}
        message={`Ubah status ${cv?.name || "pelamar"} menjadi ${decisionConfirm || ""}?`}
        confirmText="Ya, Lanjutkan"
        destructive={decisionConfirm === "REJECTED"}
        busy={busy}
        onCancel={() => setDecisionConfirm(null)}
        onConfirm={executeDecision}
      />

      <MobileSuccessModal
        visible={successInfo.visible}
        title={successInfo.title}
        message={successInfo.message}
        onClose={() => setSuccessInfo((prev) => ({ ...prev, visible: false }))}
      />
    </div>
  );
}
