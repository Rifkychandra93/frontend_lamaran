"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertCircle,
  Briefcase,
  ChevronRight,
  LogOut,
  RefreshCw,
  Users,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  apiMobile,
  AuditLogItem,
  DashboardStats,
  TopJob,
  WeeklyDataPoint,
} from "@/lib/apiMobile";
import { MobileWeeklyChart } from "@/components/mobile/MobileWeeklyChart";
import { MobileStatusBadge } from "@/components/mobile/MobileStatusBadge";
import { DashboardSkeleton } from "@/components/mobile/MobileSkeletons";
import { MobileConfirmModal } from "@/components/mobile/MobileConfirmModal";

export default function MobileDashboardPage() {
  const router = useRouter();
  const { token, user, isRestoring, signOut } = useAuth();
  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  const [stats, setStats] = useState<DashboardStats>({
    totalActiveJobs: 0,
    totalApplicants: 0,
    totalInterviewStage: 0,
    totalAccepted: 0,
  });
  const [weekly, setWeekly] = useState<WeeklyDataPoint[]>([]);
  const [topJobs, setTopJobs] = useState<TopJob[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [logoutOpen, setLogoutOpen] = useState(false);

  useEffect(() => {
    if (!isRestoring && (!token || !user)) {
      router.replace("/mobile/login");
    }
  }, [isRestoring, token, user, router]);

  const loadDashboard = useCallback(
    async (isRefresh = false) => {
      if (!token) return;
      try {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        setError("");

        if (isSuperAdmin) {
          const res = await apiMobile.getSuperAdminDashboard(token);
          setStats(res.data.stats);
          setWeekly(res.data.weeklyApplicants || []);
          setTopJobs(res.data.topJobs || []);
          setAuditLogs(res.data.auditLogs || []);
        } else {
          const res = await apiMobile.getAdminDashboard(token);
          setStats(res.data.stats);
          setWeekly(res.data.weeklyApplicants || []);
          setTopJobs(res.data.topJobs || []);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal memuat dashboard");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token, isSuperAdmin]
  );

  useEffect(() => {
    if (token && user) {
      loadDashboard();
    }
  }, [token, user, loadDashboard]);

  const acceptanceRate =
    stats.totalApplicants > 0
      ? Math.round((stats.totalAccepted / stats.totalApplicants) * 100)
      : 0;

  const remainingReview = Math.max(
    0,
    stats.totalApplicants - stats.totalInterviewStage - stats.totalAccepted
  );

  const maxTopApplicants = useMemo(() => {
    return Math.max(1, ...topJobs.map((j) => j.applicantCount));
  }, [topJobs]);

  const todayLabel = useMemo(() => {
    return new Date().toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "short",
    });
  }, []);

  if (!token || !user) return null;

  return (
    <div className="flex flex-col min-h-screen bg-[#F3F6FB] pb-[108px]">
      <header className="flex items-center justify-between px-4 pt-3 pb-3 bg-[#F3F6FB] sticky top-0 z-20">
        <div className="flex items-center gap-2.5 flex-1 min-w-0">
          <div className="w-[42px] h-[42px] rounded-[13px] bg-white border border-[#E2E8F0] p-1.5 flex items-center justify-center shadow-sm shrink-0">
            <img
              src="/mobile/logo-fps.png"
              alt="FPS"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <p className="text-[15px] font-extrabold text-[#0F172A] truncate">
                Halo, {user?.name || "Admin"}
              </p>
              <span
                className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold tracking-wide shrink-0 ${
                  isSuperAdmin
                    ? "bg-[#FAF5FF] text-[#7E22CE]"
                    : "bg-[#EFF6FF] text-[#1D4ED8]"
                }`}
              >
                {isSuperAdmin ? "SUPER ADMIN" : "ADMIN"}
              </span>
            </div>
            <p className="text-[11px] text-[#64748B] truncate mt-0.5">
              {todayLabel} • PT 4net Prima Solusi
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 ml-2">
          <button
            type="button"
            onClick={() => loadDashboard(true)}
            title="Muat ulang"
            className="w-[38px] h-[38px] rounded-[12px] bg-white border border-[#E2E8F0] flex items-center justify-center shadow-sm text-[#334155] cursor-pointer"
          >
            <RefreshCw
              className={`w-[17px] h-[17px] ${refreshing ? "animate-spin text-[#2563EB]" : ""}`}
            />
          </button>
          <button
            type="button"
            onClick={() => setLogoutOpen(true)}
            title="Keluar"
            className="w-[38px] h-[38px] rounded-[12px] bg-[#FFF1F2] border border-[#FECDD3] flex items-center justify-center shadow-sm text-[#E11D48] cursor-pointer"
          >
            <LogOut className="w-[17px] h-[17px]" />
          </button>
        </div>
      </header>

      {loading ? (
        <DashboardSkeleton />
      ) : (
        <div className="px-4 pt-1 flex flex-col gap-3.5">
          {error ? (
            <div className="flex items-center gap-2 bg-[#FFF1F2] border border-[#FECDD3] rounded-[14px] p-3">
              <AlertCircle className="w-[18px] h-[18px] text-[#E11D48] shrink-0" />
              <p className="text-[13px] font-semibold text-[#BE123C]">{error}</p>
            </div>
          ) : null}

          <div
            className="rounded-[24px] p-[18px] relative overflow-hidden shadow-[0_8px_24px_rgba(37,99,235,0.28)]"
            style={{
              background: "linear-gradient(135deg, #09142B 0%, #142F68 50%, #2563EB 100%)",
            }}
          >
            <div className="absolute -top-11 -right-9 w-40 h-40 rounded-full bg-white/8 pointer-events-none" />
            <div className="absolute -bottom-11 -left-6 w-28 h-28 rounded-full bg-[#60A5FA]/15 pointer-events-none" />

            <div className="flex items-center justify-between gap-2 relative z-10">
              <div className="inline-flex items-center gap-1.5 bg-white/12 border border-white/20 px-2.5 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-[#34D399]" />
                <span className="text-[10px] font-extrabold text-[#DBEAFE] tracking-[0.8px]">
                  PIPELINE REKRUTMEN
                </span>
              </div>

              <Link
                href="/mobile/jobs"
                className="inline-flex items-center gap-1.5 bg-white/16 border border-white/25 px-2.5 py-1 rounded-full text-white text-[11px] font-bold"
              >
                <Briefcase className="w-3 h-3" />
                <span>{stats.totalActiveJobs} Lowongan Aktif</span>
                <ChevronRight className="w-3 h-3 text-[#DBEAFE]" />
              </Link>
            </div>

            <div className="flex items-center justify-between mt-4 gap-3 relative z-10">
              <div>
                <p className="text-[12px] font-semibold text-[#DBEAFE]/90">
                  Total Pelamar Masuk
                </p>
                <p className="text-[38px] font-extrabold text-white tracking-tight leading-none mt-1">
                  {stats.totalApplicants}
                </p>
              </div>
              <div className="bg-white/14 border border-white/22 rounded-[16px] px-3.5 py-2.5 text-center">
                <p className="text-[20px] font-extrabold text-white leading-tight">
                  {acceptanceRate}%
                </p>
                <p className="text-[10px] font-semibold text-[#DBEAFE]">
                  Tingkat Lolos
                </p>
              </div>
            </div>

            <div className="flex h-[7px] rounded-full overflow-hidden bg-white/14 mt-4 gap-0.5 relative z-10">
              <div
                className="bg-[#93C5FD] rounded-full"
                style={{
                  flex: Math.max(remainingReview, stats.totalApplicants === 0 ? 1 : 0),
                }}
              />
              <div
                className="bg-[#FBBF24] rounded-full"
                style={{ flex: stats.totalInterviewStage }}
              />
              <div
                className="bg-[#34D399] rounded-full"
                style={{ flex: stats.totalAccepted }}
              />
            </div>

            <div className="grid grid-cols-3 gap-2 mt-3.5 relative z-10">
              <Link
                href="/mobile/jobs"
                className="bg-white/11 border border-white/16 rounded-[13px] px-2.5 py-2"
              >
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#93C5FD]" />
                  <span className="text-[11px] font-semibold text-[#DBEAFE]/90">
                    Review
                  </span>
                </div>
                <p className="text-[18px] font-extrabold text-white mt-0.5">
                  {remainingReview}
                </p>
              </Link>

              <Link
                href="/mobile/interviews"
                className="bg-white/11 border border-white/16 rounded-[13px] px-2.5 py-2"
              >
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FBBF24]" />
                  <span className="text-[11px] font-semibold text-[#DBEAFE]/90">
                    Interview
                  </span>
                </div>
                <p className="text-[18px] font-extrabold text-white mt-0.5">
                  {stats.totalInterviewStage}
                </p>
              </Link>

              <Link
                href="/mobile/jobs"
                className="bg-white/11 border border-white/16 rounded-[13px] px-2.5 py-2"
              >
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#34D399]" />
                  <span className="text-[11px] font-semibold text-[#DBEAFE]/90">
                    Diterima
                  </span>
                </div>
                <p className="text-[18px] font-extrabold text-white mt-0.5">
                  {stats.totalAccepted}
                </p>
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto py-0.5 no-scrollbar">
            <Link
              href="/mobile/jobs"
              className="shrink-0 bg-white border border-[#F1F5F9] rounded-full px-3.5 py-2.5 text-[12px] font-bold text-[#0F172A] shadow-sm"
            >
              Kelola Lowongan
            </Link>
            <Link
              href="/mobile/interviews"
              className="shrink-0 bg-white border border-[#F1F5F9] rounded-full px-3.5 py-2.5 text-[12px] font-bold text-[#0F172A] shadow-sm"
            >
              Jadwal Interview
            </Link>
            {isSuperAdmin ? (
              <>
                <Link
                  href="/mobile/users"
                  className="shrink-0 inline-flex items-center gap-1.5 bg-white border border-[#F1F5F9] rounded-full px-3.5 py-2.5 text-[12px] font-bold text-[#0F172A] shadow-sm"
                >
                  <Users className="w-4 h-4 text-[#4F46E5]" />
                  <span>Admin</span>
                </Link>
                <Link
                  href="/mobile/audit"
                  className="shrink-0 inline-flex items-center gap-1.5 bg-white border border-[#F1F5F9] rounded-full px-3.5 py-2.5 text-[12px] font-bold text-[#0F172A] shadow-sm"
                >
                  <Activity className="w-4 h-4 text-[#9333EA]" />
                  <span>Audit Log</span>
                </Link>
              </>
            ) : null}
          </div>

          {weekly.length > 0 ? <MobileWeeklyChart data={weekly} /> : null}

          <div className="bg-white rounded-[22px] border border-[#F1F5F9] p-4 shadow-sm">
            <div className="flex items-center justify-between mb-2.5">
              <div>
                <h3 className="text-[15px] font-extrabold text-[#0F172A]">
                  Lowongan Terpopuler
                </h3>
                <p className="text-[12px] text-[#64748B] mt-0.5">
                  Ketuk posisi untuk kelola pelamar
                </p>
              </div>
              <Link
                href="/mobile/jobs"
                className="inline-flex items-center gap-0.5 bg-[#EFF6FF] px-2.5 py-1 rounded-full text-[11px] font-bold text-[#2563EB]"
              >
                <span>Semua</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {topJobs.length === 0 ? (
              <div className="flex flex-col items-center py-5 gap-1.5 text-[#94A3B8]">
                <Briefcase className="w-6 h-6" />
                <p className="text-[13px] text-[#64748B]">
                  Belum ada lowongan tersedia.
                </p>
              </div>
            ) : (
              <div className="flex flex-col divide-y divide-[#F1F5F9]">
                {topJobs.map((job, idx) => {
                  const ratio = Math.max(
                    0.08,
                    Math.min(1, job.applicantCount / maxTopApplicants)
                  );
                  return (
                    <Link
                      key={job.id}
                      href={`/mobile/job-applications/${job.id}?title=${encodeURIComponent(
                        job.title
                      )}`}
                      className="flex items-center gap-3 py-3 first:pt-1 last:pb-0"
                    >
                      <div className="w-7 h-7 rounded-[10px] bg-[#EFF6FF] flex items-center justify-center shrink-0">
                        <span className="text-[12px] font-extrabold text-[#2563EB]">
                          {idx + 1}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[13.5px] font-bold text-[#0F172A] truncate">
                            {job.title}
                          </p>
                          <MobileStatusBadge
                            status={job.isActive ? "active" : "inactive"}
                          />
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-[#EEF2F7] mt-2 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#2563EB]"
                            style={{ width: `${ratio * 100}%` }}
                          />
                        </div>
                        <p className="text-[11px] text-[#64748B] mt-1">
                          {job.applicantCount} pelamar terdaftar
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {isSuperAdmin ? (
            <div className="bg-white rounded-[22px] border border-[#F1F5F9] p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2.5">
                <div>
                  <h3 className="text-[15px] font-extrabold text-[#0F172A]">
                    Aktivitas Terbaru
                  </h3>
                  <p className="text-[12px] text-[#64748B] mt-0.5">
                    Catatan audit administrator
                  </p>
                </div>
                <Link
                  href="/mobile/audit"
                  className="inline-flex items-center gap-0.5 bg-[#EFF6FF] px-2.5 py-1 rounded-full text-[11px] font-bold text-[#2563EB]"
                >
                  <span>Detail</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {auditLogs.length === 0 ? (
                <p className="text-[13px] text-[#64748B]">
                  Belum ada aktivitas tercatat.
                </p>
              ) : (
                <div className="flex flex-col">
                  {auditLogs.slice(0, 4).map((log, idx) => {
                    const timeStr = new Date(log.createdAt).toLocaleTimeString(
                      "id-ID",
                      {
                        hour: "2-digit",
                        minute: "2-digit",
                      }
                    );
                    const isLast =
                      idx === Math.min(3, auditLogs.length - 1);
                    return (
                      <div key={log.id} className="flex gap-2.5 py-2">
                        <div className="flex flex-col items-center w-3 pt-1.5">
                          <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
                          {!isLast ? (
                            <span className="flex-1 w-0.5 bg-[#E2E8F0] mt-1" />
                          ) : null}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-[12px] font-bold text-[#0F172A] truncate">
                              {log.adminName} • {log.action}
                            </p>
                            <span className="text-[11px] text-[#94A3B8] shrink-0">
                              {timeStr}
                            </span>
                          </div>
                          <p className="text-[12px] text-[#64748B] line-clamp-2 mt-0.5">
                            {log.details}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : null}

          <div className="text-center pt-1 pb-2">
            <Link
              href={isSuperAdmin ? "/superadmin/dashboard" : "/admin/dashboard"}
              className="text-[12px] font-semibold text-[#64748B] hover:text-[#2563EB]"
            >
              Buka versi desktop
            </Link>
          </div>
        </div>
      )}

      <MobileConfirmModal
        visible={logoutOpen}
        title="Keluar Akun"
        message="Yakin ingin keluar dari aplikasi?"
        confirmText="Keluar"
        destructive
        onCancel={() => setLogoutOpen(false)}
        onConfirm={() => {
          setLogoutOpen(false);
          signOut();
          router.replace("/mobile/login");
        }}
      />
    </div>
  );
}
