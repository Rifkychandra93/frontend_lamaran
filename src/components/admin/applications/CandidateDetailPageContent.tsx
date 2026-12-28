"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import AdminSidebar from "@/components/admin/sidebar/AdminSidebar";
import SuperAdminSidebar from "@/components/superadmin/dashboard/SuperAdminSidebar";
import StatusBadge from "@/components/shared/StatusBadge";
import InterviewModal from "@/components/shared/InterviewModal";
import InterviewResultModal from "@/components/shared/InterviewResultModal";
import CandidateFormResponseModal from "@/components/shared/CandidateFormResponseModal";
import SuccessToast from "@/components/shared/SuccessToast";
import Alert from "@/components/shared/Alert";
import { ApplicationData, calculateMatchScore, getMatchBadgeStyle } from "@/components/shared/CandidateTable";
import { CandidateDetailSkeleton } from "@/components/shared/Skeleton";
import { getCvUrl, downloadCvFile } from "@/lib/cvHelper";
import { getAuthToken, clearAuthToken, getAdminRole, AdminRole } from "@/lib/auth";
import { fetchWithCache, getCachedData, invalidateCache } from "@/lib/dataCache";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function CandidateDetailPageContent() {
  const params = useParams();
  const jobId = params.id as string;
  const applicationId = params.applicationId as string;
  const router = useRouter();
  const appsUrl = `${API_URL}/applications/${jobId}`;

  const [role, setRole] = useState<AdminRole | null>(() => getAdminRole());
  const [application, setApplication] = useState<ApplicationData | null>(() => {
    if (!jobId || !applicationId) return null;
    const cached = getCachedData<{ data?: ApplicationData[] }>(appsUrl, getAuthToken());
    return cached?.data?.find((app) => app.id === applicationId) || null;
  });
  const [loading, setLoading] = useState<boolean>(() => {
    if (!jobId || !applicationId) return true;
    const cached = getCachedData<{ data?: ApplicationData[] }>(appsUrl, getAuthToken());
    return !cached?.data?.some((app) => app.id === applicationId);
  });
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [updating, setUpdating] = useState(false);
  const [sendingForm, setSendingForm] = useState(false);
  const [showInterviewModal, setShowInterviewModal] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);
  const [showFormResponseModal, setShowFormResponseModal] = useState(false);
  const [selectedInterviewStage, setSelectedInterviewStage] = useState<string>("INTERVIEW_1");
  const [now, setNow] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  function getToken() {
    return getAuthToken();
  }

  async function fetchCandidateDetail(forceRefresh = false) {
    try {
      const token = getToken();

      if (!token) {
        router.push("/admin/login");
        return;
      }

      const cached = getCachedData<{ data?: ApplicationData[] }>(appsUrl, token);
      if (!cached?.data?.some((app) => app.id === applicationId)) {
        setLoading(true);
      }
      setError("");

      const result = await fetchWithCache<{ data?: ApplicationData[] }>(appsUrl, {
        token,
        force: forceRefresh,
      });

      const allApps: ApplicationData[] = result.data || [];
      const found = allApps.find((app) => app.id === applicationId);

      if (!found) {
        throw new Error("Data kandidat tidak ditemukan");
      }

      setApplication(found);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal mengambil detail kandidat"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setRole(getAdminRole());
    if (jobId && applicationId) {
      const token = getToken();
      fetchCandidateDetail(Boolean(getCachedData(appsUrl, token)));
    }
  }, [jobId, applicationId]);

  function getStageRank(status: string): number {
    const upper = (status || "").toUpperCase();
    if (upper === "REVIEW") return 0;
    if (upper === "INTERVIEW" || upper === "INTERVIEW_1" || upper === "WAITING_CONFIRMATION_1") return 1;
    if (upper === "INTERVIEW_2" || upper === "WAITING_CONFIRMATION_2") return 2;
    if (upper === "INTERVIEW_3" || upper === "WAITING_CONFIRMATION_3") return 3;
    if (upper === "ACCEPTED") return 4;
    if (upper === "REJECTED" || upper === "NOT_CONTINUING") return 99;
    return 1;
  }

  function isCandidateFormConfirmed(): boolean {
    const form = application?.candidateForm;
    if (!form) return false;
    return (
      form.willContinue === true ||
      form.status === "CONTINUING" ||
      form.status === "SUBMITTED"
    );
  }

  async function handleUpdateStatus(newStatus: string) {
    if (!application) return;

    const currentRank = getStageRank(application.status);

    if (application.status === "REJECTED" && newStatus !== "REJECTED") {
      setError("Pelamar yang sudah Ditolak (Rejected) tidak dapat diubah statusnya lagi.");
      return;
    }

    if (application.status === "NOT_CONTINUING" && newStatus !== "REJECTED") {
      setError("Pelamar yang memilih Tidak Melanjutkan tidak dapat dipindahkan ke tahap selanjutnya.");
      return;
    }

    if (newStatus === "ACCEPTED") {
      if (currentRank < 2) {
        setError(
          "Pelamar harus melalui setidaknya tahap Interview terlebih dahulu sebelum Diterima (Accepted)."
        );
        return;
      }
    }

    if (newStatus === "INTERVIEW" || newStatus.startsWith("INTERVIEW_")) {
      const stage = newStatus === "INTERVIEW" ? "INTERVIEW_1" : newStatus;
      const stageTargetRank = getStageRank(stage);

      if (stageTargetRank < currentRank) {
        setError("Status pipeline tidak dapat dikembalikan ke tahap interview sebelumnya.");
        return;
      }

      if (stageTargetRank > currentRank + 1) {
        setError("Status pipeline harus berurutan secara bertahap dan tidak boleh melompati tahap.");
        return;
      }

      if (stage === "INTERVIEW_2" && currentRank < 2 && !isCandidateFormConfirmed()) {
        setError("Kirim Form Data Pelamar dan tunggu konfirmasi pelamar terlebih dahulu sebelum melanjutkan ke Interview 2.");
        return;
      }

      setSelectedInterviewStage(stage);
      setShowInterviewModal(true);
      return;
    }

    if (newStatus === "REVIEW") {
      if (currentRank > 0) {
        setError("Pelamar yang sudah berada di tahap Interview tidak dapat dikembalikan ke tahap Review.");
        return;
      }
    }

    setUpdating(true);
    setError("");

    try {
      const token = getToken();

      const response = await fetch(
        `${API_URL}/applications/${applicationId}/status`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal memperbarui status kandidat");
      }

      setSuccessMsg(`Status pipeline kandidat berhasil diubah menjadi ${newStatus}`);
      setTimeout(() => setSuccessMsg(""), 3500);

      setApplication((prev) => (prev ? { ...prev, status: newStatus } : null));
      invalidateCache(`/applications/${jobId}`);
      invalidateCache("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal memperbarui status kandidat"
      );
    } finally {
      setUpdating(false);
    }
  }

  function handleInterviewSuccess() {
    setSuccessMsg("Undangan interview & link Google Meet via SMTP berhasil dikirimkan ke email kandidat!");
    setTimeout(() => setSuccessMsg(""), 5000);
    invalidateCache(`/applications/${jobId}`);
    invalidateCache("/interviews");
    invalidateCache("/dashboard");
    fetchCandidateDetail(true);
  }

  async function handleSendCandidateForm() {
    if (!application) return;
    setSendingForm(true);
    setError("");
    try {
      const token = getToken();
      const response = await fetch(
        `${API_URL}/candidate-forms/${application.id}/send`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Gagal mengirim form data pelamar");
      }

      if (result.emailSent) {
        setSuccessMsg("Link Form Data Pelamar berhasil dikirim ke email pelamar via SMTP.");
        setTimeout(() => setSuccessMsg(""), 5000);
      } else {
        setError(result.message || "Form dibuat, namun pengiriman email SMTP gagal.");
      }

      invalidateCache(`/applications/${jobId}`);
      await fetchCandidateDetail(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal mengirim form data pelamar"
      );
    } finally {
      setSendingForm(false);
    }
  }

  function handleLogout() {
    clearAuthToken();
    router.push("/admin/login");
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
        {role === "SUPER_ADMIN" ? (
          <SuperAdminSidebar onLogout={handleLogout} />
        ) : (
          <AdminSidebar onLogout={handleLogout} />
        )}
        <main className="flex-1 min-w-0 w-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          <CandidateDetailSkeleton />
        </main>
      </div>
    );
  }

  if (error && !application) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
        {role === "SUPER_ADMIN" ? (
          <SuperAdminSidebar onLogout={handleLogout} />
        ) : (
          <AdminSidebar onLogout={handleLogout} />
        )}
        <main className="flex-1 min-w-0 w-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
          <Alert type="error" message={error} className="mb-6" />
          <Link
            href={`/admin/jobs/${jobId}/applications`}
            className="inline-flex items-center text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            Kembali ke Daftar Kandidat
          </Link>
        </main>
      </div>
    );
  }

  if (!application) return null;

  const cv = application.cv;
  const interview = application.interview;

  const candidateName = cv?.name || "Pelamar (Tanpa Nama)";
  const candidateEmail = cv?.email || "Email tidak terdeteksi";
  const candidatePhone = cv?.phone || "-";
  const candidateLocation = cv?.location || "-";

  const cvFileUrl = getCvUrl(cv?.fileUrl);

  const skillsList = Array.isArray(cv?.skills) ? cv.skills : [];
  const experienceList = Array.isArray(cv?.experience) ? cv.experience : [];
  const educationList = Array.isArray(cv?.education) ? cv.education : [];
  const certificationsList = Array.isArray(cv?.certifications) ? cv.certifications : [];

  const matchScore = calculateMatchScore(cv);
  const badgeStyle = getMatchBadgeStyle(matchScore);
  const matchingSkillsList = Array.isArray(cv?.matchingSkills) ? cv.matchingSkills : [];
  const missingSkillsList = Array.isArray(cv?.missingSkills) ? cv.missingSkills : [];

  function handleDownloadPDF() {
    if (!cv?.fileUrl) return;
    downloadCvFile(cv.fileUrl, candidateName);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {role === "SUPER_ADMIN" ? (
        <SuperAdminSidebar onLogout={handleLogout} />
      ) : (
        <AdminSidebar onLogout={handleLogout} />
      )}

      <main className="flex-1 min-w-0 w-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <Link
          href={`/admin/jobs/${jobId}/applications`}
          className="inline-flex items-center text-xs sm:text-sm font-semibold text-slate-600 hover:text-blue-600 transition"
        >
          Kembali ke Daftar Kandidat
        </Link>

        {error && <Alert type="error" message={error} />}
        <SuccessToast
          show={Boolean(successMsg)}
          onClose={() => setSuccessMsg("")}
          title="Berhasil"
          message={successMsg}
        />

        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-6 mb-6">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
                  {candidateName}
                </h1>
                <StatusBadge status={application.status} />
              </div>
              <p className="mt-2 text-xs font-medium text-slate-500 leading-relaxed">
                Email: <span className="text-slate-800 font-semibold">{candidateEmail}</span> • Telepon: <span className="text-slate-800 font-semibold">{candidatePhone}</span> • Lokasi: <span className="text-slate-800 font-semibold">{candidateLocation}</span>
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className={`inline-flex items-center rounded-full border px-4 py-2 text-xs font-extrabold ${badgeStyle}`}>
                {matchScore}% Kecocokan Lowongan
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {cvFileUrl ? (
              <>
                <a
                  href={cvFileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 rounded-xl transition"
                >
                  Lihat CV PDF
                </a>

                <button
                  onClick={handleDownloadPDF}
                  className="inline-flex items-center justify-center bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white rounded-xl shadow-2xs hover:bg-blue-700 transition"
                >
                  Unduh CV PDF
                </button>
              </>
            ) : (
              <span className="text-xs text-slate-400">File CV tidak tersedia</span>
            )}

            {(application.status.startsWith("INTERVIEW") ||
              application.status.startsWith("WAITING_CONFIRMATION") ||
              application.status === "NOT_CONTINUING" ||
              application.interview ||
              application.candidateForm) && (
              <>
                <button
                  type="button"
                  onClick={() => setShowResultModal(true)}
                  className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 text-xs font-bold rounded-xl shadow-xs transition gap-1.5 cursor-pointer"
                >
                  <span>Input Hasil Interview</span>
                </button>

                {application.candidateForm?.status !== "SUBMITTED" &&
                  application.status !== "REJECTED" &&
                  application.status !== "ACCEPTED" && (
                  <button
                    type="button"
                    disabled={sendingForm}
                    onClick={handleSendCandidateForm}
                    className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2.5 text-xs font-bold rounded-xl shadow-xs transition gap-1.5 cursor-pointer"
                  >
                    <span>
                      {sendingForm
                        ? "Mengirim Form..."
                        : application.candidateForm
                        ? "Kirim Ulang Form Data Pelamar"
                        : "Kirim Form Data Pelamar"}
                    </span>
                  </button>
                )}

                {application.candidateForm && (
                  <button
                    type="button"
                    onClick={() => setShowFormResponseModal(true)}
                    className="inline-flex items-center justify-center border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 px-4 py-2.5 text-xs font-bold rounded-xl shadow-xs transition gap-1.5 cursor-pointer"
                  >
                    <span>Lihat Respon Form</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <span>Alur Hiring Pipeline Status</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Klik pada tahapan di bawah. Setiap tombol Interview menyediakan form link Google Meet &amp; pengiriman email SMTP resmi secara terpisah.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5 sm:gap-4">
            {(() => {
              const currentRank = getStageRank(application.status);
              const isWaitingConfirmation =
                application.status === "WAITING_CONFIRMATION_1" ||
                application.status === "WAITING_CONFIRMATION_2" ||
                application.status === "WAITING_CONFIRMATION_3";
              const formConfirmed = isCandidateFormConfirmed();
              const interview1Disabled =
                updating ||
                isWaitingConfirmation ||
                currentRank > 1 ||
                application.status === "REJECTED" ||
                application.status === "ACCEPTED";
              const interview2LockedByForm = currentRank < 2 && !formConfirmed;
              const interview2Disabled =
                updating ||
                isWaitingConfirmation ||
                currentRank < 1 ||
                currentRank > 2 ||
                application.status === "REJECTED" ||
                application.status === "ACCEPTED" ||
                interview2LockedByForm;
              const interview3Disabled =
                updating ||
                isWaitingConfirmation ||
                currentRank < 2 ||
                currentRank > 3 ||
                application.status === "REJECTED" ||
                application.status === "ACCEPTED";
              const waitingTitle = "Menunggu konfirmasi jadwal interview dari pelamar";
              const interview2Title =
                currentRank < 1
                  ? "Pelamar harus melalui tahap Interview 1 terlebih dahulu"
                  : currentRank > 2
                  ? "Status tidak dapat dikembalikan ke Interview 2"
                  : isWaitingConfirmation
                  ? waitingTitle
                  : interview2LockedByForm
                  ? !application.candidateForm
                    ? "Kirim Form Data Pelamar terlebih dahulu sebelum ke Interview 2"
                    : "Menunggu konfirmasi pelamar pada Form Data Pelamar"
                  : "";
              const interview3Title =
                currentRank < 2
                  ? "Pelamar harus melalui tahap Interview 2 terlebih dahulu"
                  : currentRank > 3
                  ? "Status tidak dapat dikembalikan ke Interview 3"
                  : isWaitingConfirmation
                  ? waitingTitle
                  : "";

              return (
                <>
                  <button
                    disabled={updating || isWaitingConfirmation || currentRank > 0 || application.status === "REJECTED"}
                    title={
                      currentRank > 0
                        ? "Status tidak dapat dikembalikan ke tahap Review"
                        : isWaitingConfirmation
                        ? waitingTitle
                        : ""
                    }
                    onClick={() => handleUpdateStatus("REVIEW")}
                    className={`group relative flex items-center justify-center rounded-2xl p-4 text-center transition-all border shadow-2xs ${
                      application.status === "REVIEW"
                        ? "bg-blue-600 text-white border-blue-700 shadow-md shadow-blue-500/20 ring-2 ring-blue-300"
                        : isWaitingConfirmation || currentRank > 0 || application.status === "REJECTED"
                        ? "bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed opacity-60"
                        : "bg-white text-slate-800 border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 hover:shadow-xs"
                    }`}
                  >
                    <span className="text-sm font-extrabold">Review</span>
                  </button>

                  <button
                    disabled={interview1Disabled}
                    title={
                      currentRank > 1
                        ? "Status tidak dapat dikembalikan ke Interview 1"
                        : isWaitingConfirmation
                        ? waitingTitle
                        : ""
                    }
                    onClick={() => handleUpdateStatus("INTERVIEW_1")}
                    className={`group relative flex items-center justify-center rounded-2xl p-4 text-center transition-all border shadow-2xs ${
                      application.status === "INTERVIEW_1" || application.status === "INTERVIEW"
                        ? "bg-blue-600 text-white border-blue-700 shadow-md shadow-blue-500/20 ring-2 ring-blue-300"
                        : application.status === "WAITING_CONFIRMATION_1"
                        ? "bg-blue-500 text-white border-blue-600 shadow-md ring-2 ring-blue-300 cursor-not-allowed"
                        : interview1Disabled
                        ? "bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed opacity-60"
                        : "bg-white text-slate-800 border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 hover:shadow-xs"
                    }`}
                  >
                    <span className="text-sm font-extrabold">Interview 1</span>
                  </button>

                  <button
                    disabled={interview2Disabled}
                    title={interview2Title}
                    onClick={() => handleUpdateStatus("INTERVIEW_2")}
                    className={`group relative flex items-center justify-center rounded-2xl p-4 text-center transition-all border shadow-2xs ${
                      application.status === "INTERVIEW_2"
                        ? "bg-blue-600 text-white border-blue-700 shadow-md shadow-blue-500/20 ring-2 ring-blue-300"
                        : application.status === "WAITING_CONFIRMATION_2"
                        ? "bg-blue-500 text-white border-blue-600 shadow-md ring-2 ring-blue-300 cursor-not-allowed"
                        : interview2Disabled
                        ? "bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed opacity-60"
                        : "bg-white text-slate-800 border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 hover:shadow-xs"
                    }`}
                  >
                    <span className="text-sm font-extrabold">Interview 2</span>
                  </button>

                  <button
                    disabled={interview3Disabled}
                    title={interview3Title}
                    onClick={() => handleUpdateStatus("INTERVIEW_3")}
                    className={`group relative flex items-center justify-center rounded-2xl p-4 text-center transition-all border shadow-2xs ${
                      application.status === "INTERVIEW_3"
                        ? "bg-blue-600 text-white border-blue-700 shadow-md shadow-blue-500/20 ring-2 ring-blue-300"
                        : application.status === "WAITING_CONFIRMATION_3"
                        ? "bg-blue-500 text-white border-blue-600 shadow-md ring-2 ring-blue-300 cursor-not-allowed"
                        : interview3Disabled
                        ? "bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed opacity-60"
                        : "bg-white text-slate-800 border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 hover:shadow-xs"
                    }`}
                  >
                    <span className="text-sm font-extrabold">Interview 3</span>
                  </button>

                  <button
                    disabled={updating || currentRank < 2 || application.status === "ACCEPTED" || application.status === "REJECTED" || application.status === "NOT_CONTINUING"}
                    title={currentRank < 2 ? "Pelamar harus melalui tahap Interview terlebih dahulu" : application.status === "ACCEPTED" ? "Pelamar sudah Diterima" : ""}
                    onClick={() => handleUpdateStatus("ACCEPTED")}
                    className={`group relative flex items-center justify-center rounded-2xl p-4 text-center transition-all border shadow-2xs ${
                      application.status === "ACCEPTED"
                        ? "bg-emerald-600 text-white border-emerald-700 shadow-md shadow-emerald-500/20 ring-2 ring-emerald-300"
                        : currentRank < 2 || application.status === "ACCEPTED" || application.status === "REJECTED" || application.status === "NOT_CONTINUING"
                        ? "bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed opacity-60"
                        : "bg-white text-slate-800 border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 hover:shadow-xs"
                    }`}
                  >
                    <span className="text-sm font-extrabold">Accepted</span>
                  </button>

                  <button
                    disabled={updating || application.status === "REJECTED"}
                    title={application.status === "REJECTED" ? "Pelamar sudah Ditolak" : ""}
                    onClick={() => handleUpdateStatus("REJECTED")}
                    className={`group relative flex items-center justify-center rounded-2xl p-4 text-center transition-all border shadow-2xs ${
                      application.status === "REJECTED"
                        ? "bg-rose-600 text-white border-rose-700 shadow-md shadow-rose-500/20 ring-2 ring-rose-300"
                        : "bg-white text-slate-800 border-slate-200 hover:border-rose-400 hover:bg-rose-50/40 hover:shadow-xs"
                    }`}
                  >
                    <span className="text-sm font-extrabold">Rejected</span>
                  </button>
                </>
              );
            })()}
          </div>
        </div>

        {interview && new Date(interview.interviewDate).getTime() > now && (
          <div className="rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50/90 via-indigo-50/70 to-slate-50 p-5 text-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <p className="font-extrabold text-sm text-slate-900">
                  Jadwal Interview Terkonfirmasi
                </p>
              </div>
              <p className="text-xs font-medium text-slate-700">
                Waktu Pelaksanaan:{" "}
                <span className="font-bold text-blue-700">
                  {new Date(interview.interviewDate).toLocaleString("id-ID", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}{" "}
                  WIB
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setSelectedInterviewStage(interview.stage || "INTERVIEW_1");
                  setShowInterviewModal(true);
                }}
                className="inline-flex items-center justify-center rounded-xl border border-blue-200 bg-white px-3.5 py-2 text-xs font-bold text-blue-700 hover:bg-blue-50 transition"
              >
                Ubah / Reschedule
              </button>

              {interview.meetLink && (
                <a
                  href={interview.meetLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-blue-700 transition"
                >
                  Buka Link Google Meet
                </a>
              )}
            </div>
          </div>
        )}

        {application.interviewResult && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-emerald-200/60 pb-3">
              <div className="flex items-center gap-2">
                <span className="flex h-3 w-3 rounded-full bg-emerald-600" />
                <h3 className="font-extrabold text-sm text-slate-900">
                  Hasil Assessment Interview (HR / Reviewer)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowResultModal(true)}
                className="text-xs font-bold text-blue-700 hover:text-blue-900 bg-white border border-blue-200 px-3 py-1 rounded-lg shadow-2xs hover:bg-blue-50 transition cursor-pointer"
              >
                Edit Assessment
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="bg-white p-3.5 rounded-xl border border-emerald-100 space-y-1">
                <span className="text-[11px] font-bold text-slate-400 block uppercase">Skill Bahasa Inggris</span>
                <p className="text-base font-extrabold text-emerald-700">
                  {application.interviewResult.englishSkill ? `${application.interviewResult.englishSkill} / 10` : "Belum Diisi"}
                </p>
              </div>

              <div className="bg-white p-3.5 rounded-xl border border-emerald-100 space-y-1">
                <span className="text-[11px] font-bold text-slate-400 block uppercase">Komunikasi &amp; Speaking</span>
                <p className="text-base font-extrabold text-emerald-700">
                  {application.interviewResult.speakingSkill ? `${application.interviewResult.speakingSkill} / 10` : "Belum Diisi"}
                </p>
              </div>

              <div className="bg-white p-3.5 rounded-xl border border-emerald-100 space-y-1">
                <span className="text-[11px] font-bold text-slate-400 block uppercase">Skill Teknis</span>
                <p className="text-base font-extrabold text-emerald-700">
                  {application.interviewResult.technicalSkill ? `${application.interviewResult.technicalSkill} / 10` : "Belum Diisi"}
                </p>
              </div>
            </div>

            {application.interviewResult.notes && (
              <div className="bg-white p-4 rounded-xl border border-emerald-100 text-xs leading-relaxed text-slate-700">
                <span className="font-bold text-slate-900 block mb-1">Catatan HR / Interviewer:</span>
                <p className="whitespace-pre-line text-slate-600">{application.interviewResult.notes}</p>
              </div>
            )}
          </div>
        )}

        <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/50 via-white to-blue-50/50 p-5 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-indigo-100 pb-5">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                Perbandingan Kualifikasi &amp; Skor Kecocokan
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Evaluasi otomatis kesesuaian antara posisi lowongan dengan skill &amp; pengalaman kandidat
              </p>
            </div>

            <div className="flex items-center justify-between sm:flex-col sm:items-end shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-indigo-100">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl sm:text-4xl font-black text-indigo-700">{matchScore}</span>
                <span className="text-lg sm:text-xl font-bold text-indigo-500">%</span>
              </div>
              <span className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-[11px] font-bold ${badgeStyle}`}>
                {matchScore >= 80 ? "Sangat Sesuai" : matchScore >= 65 ? "Sesuai" : matchScore >= 50 ? "Cukup Sesuai" : "Kurang Sesuai"}
              </span>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1.5">
              <span>Tingkat Kesesuaian Lowongan</span>
              <span>{matchScore}%</span>
            </div>
            <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${matchScore >= 80
                    ? "bg-emerald-500"
                    : matchScore >= 65
                      ? "bg-blue-600"
                      : matchScore >= 50
                        ? "bg-amber-500"
                        : "bg-rose-500"
                  }`}
                style={{ width: `${matchScore}%` }}
              />
            </div>
          </div>

          {cv?.matchAnalysis && (
            <div className="rounded-xl border border-indigo-100 bg-white p-4 text-xs leading-relaxed text-slate-700 shadow-2xs">
              <span className="font-bold text-slate-900 block mb-1">
                Ringkasan
              </span>
              <p className="whitespace-pre-line text-slate-600">{cv.matchAnalysis}</p>
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4 pt-1">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-2">
              <h4 className="text-xs font-extrabold text-emerald-900 flex items-center gap-1.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-white text-[10px]">✓</span>
                Skill Sesuai Lowongan ({matchingSkillsList.length})
              </h4>
              {matchingSkillsList.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {matchingSkillsList.map((skill: string, idx: number) => (
                    <span
                      key={idx}
                      className="inline-flex items-center rounded-md border border-emerald-200 bg-white px-2.5 py-1 text-xs font-semibold text-emerald-800 shadow-2xs"
                    >
                      ✓ {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">
                  Tidak ada skill khusus yang secara persis cocok
                </p>
              )}
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 space-y-2">
              <h4 className="text-xs font-extrabold text-amber-900 flex items-center gap-1.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-600 text-white text-[10px]">!</span>
                Skill yang Diperlukan ({missingSkillsList.length})
              </h4>
              {missingSkillsList.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {missingSkillsList.map((skill: string, idx: number) => (
                    <span
                      key={idx}
                      className="inline-flex items-center rounded-md border border-amber-200 bg-white px-2.5 py-1 text-xs font-semibold text-amber-800 shadow-2xs"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">
                  Kandidat memenuhi hampir seluruh kualifikasi utama
                </p>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 space-y-3">
            <h4 className="text-xs font-extrabold text-blue-900 uppercase tracking-wider flex items-center gap-1.5">
              Pengalaman & Status Pendidikan
            </h4>
            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-white p-3 rounded-lg border border-blue-100 space-y-1">
                <span className="text-[11px] font-bold text-slate-400 block uppercase">Pengalaman Kerja Terakhir</span>
                <p className="font-extrabold text-slate-800">
                  {cv?.lastRelevantJob || "Belum ada posisi serupa"}
                </p>
                <p className="text-slate-500 font-medium">
                  Pengalaman: <span className="font-bold text-blue-700">{cv?.relevantExperienceYears ? `${cv.relevantExperienceYears} Tahun` : "Tanpa pengalaman / < 1 tahun"}</span>
                </p>
              </div>

              <div className="bg-white p-3 rounded-lg border border-blue-100 space-y-1">
                <span className="text-[11px] font-bold text-slate-400 block uppercase">Status Pendidikan</span>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center rounded-md bg-blue-100 text-blue-800 px-2 py-0.5 font-bold text-[11px]">
                    {cv?.educationLevel || "Pendidikan N/A"}
                  </span>
                  <span className={`inline-flex items-center rounded-md px-2 py-0.5 font-bold text-[11px] ${cv?.educationStatus === "Fresh Graduate"
                      ? "bg-emerald-100 text-emerald-800"
                      : cv?.educationStatus === "Masih Kuliah"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-purple-100 text-purple-800"
                    }`}>
                    {cv?.educationStatus || "Status N/A"}
                  </span>
                </div>
                <p className="text-slate-600 font-medium text-[11px] truncate" title={cv?.educationInstitution || ""}>
                  {cv?.educationInstitution || "Institusi tidak dicantumkan"}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {cv?.summary && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900 mb-2">
                Ringkasan Profil
              </h3>
              <p className="text-xs leading-relaxed text-slate-600 whitespace-pre-line bg-slate-50 p-4 rounded-xl border border-slate-100">
                {cv.summary}
              </p>
            </div>
          )}

          {skillsList.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900 mb-3">
                Keahlian / Skills ({skillsList.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {skillsList.map((skill: string, idx: number) => (
                  <span
                    key={idx}
                    className="inline-flex items-center rounded-lg border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-800"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {experienceList.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900 mb-3">
                Pengalaman Kerja
              </h3>
              <ul className="space-y-2 text-xs text-slate-600">
                {experienceList.map((exp: string, idx: number) => (
                  <li key={idx} className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                    {exp}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            {educationList.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <h3 className="text-sm font-bold text-slate-900 mb-3">
                  Pendidikan
                </h3>
                <ul className="space-y-2 text-xs text-slate-600">
                  {educationList.map((edu: string, idx: number) => (
                    <li key={idx} className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                      {edu}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {certificationsList.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <h3 className="text-sm font-bold text-slate-900 mb-3">
                  Sertifikasi
                </h3>
                <ul className="space-y-2 text-xs text-slate-600">
                  {certificationsList.map((cert: string, idx: number) => (
                    <li key={idx} className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                      {cert}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </main>

      <InterviewModal
        show={showInterviewModal}
        onClose={() => setShowInterviewModal(false)}
        applicationId={application.id}
        candidateName={candidateName}
        candidateEmail={candidateEmail}
        stage={selectedInterviewStage}
        onSuccess={handleInterviewSuccess}
      />

      <InterviewResultModal
        isOpen={showResultModal}
        onClose={() => setShowResultModal(false)}
        applicationId={application.id}
        candidateName={candidateName}
        currentResult={application.interviewResult}
        onSuccess={() => {
          setSuccessMsg("Penilaian interview berhasil disimpan & status pipeline diperbarui!");
          setTimeout(() => setSuccessMsg(""), 5000);
          fetchCandidateDetail();
        }}
      />

      <CandidateFormResponseModal
        isOpen={showFormResponseModal}
        onClose={() => setShowFormResponseModal(false)}
        candidateName={candidateName}
        form={application.candidateForm || null}
      />
    </div>
  );
}
