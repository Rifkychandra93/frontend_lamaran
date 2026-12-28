"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  Users,
  MessageSquare,
  CheckCircle2,
  RefreshCw,
  ArrowRight,
  Calendar,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import AdminSidebar from "@/components/admin/sidebar/AdminSidebar";
import SuperAdminStatCard from "@/components/superadmin/dashboard/SuperAdminStatCard";
import WeeklyApplicantChart from "@/components/superadmin/dashboard/WeeklyApplicantChart";
import TopJobsCard from "@/components/superadmin/dashboard/TopJobsCard";
import Alert from "@/components/shared/Alert";
import { DashboardContentSkeleton } from "@/components/shared/Skeleton";
import { getAuthToken, clearAuthToken, getAdminRole } from "@/lib/auth";
import { fetchWithCache, getCachedData, prefetchWithCache } from "@/lib/dataCache";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface Stats {
  totalActiveJobs: number;
  totalApplicants: number;
  totalInterviewStage: number;
  totalAccepted: number;
}

interface WeeklyDataPoint {
  date: string;
  label: string;
  count: number;
}

interface TopJob {
  id: string;
  title: string;
  slug: string;
  isActive: boolean;
  applicantCount: number;
}

export default function AdminMonitoringDashboard() {
  const router = useRouter();
  const dashboardUrl = `${API_URL}/dashboard/admin`;

  const [stats, setStats] = useState<Stats>(() => {
    const cached = getCachedData<{ data?: { stats?: Stats } }>(
      dashboardUrl,
      getAuthToken()
    );
    return (
      cached?.data?.stats || {
        totalActiveJobs: 0,
        totalApplicants: 0,
        totalInterviewStage: 0,
        totalAccepted: 0,
      }
    );
  });
  const [weekly, setWeekly] = useState<WeeklyDataPoint[]>(() => {
    const cached = getCachedData<{ data?: { weeklyApplicants?: WeeklyDataPoint[] } }>(
      dashboardUrl,
      getAuthToken()
    );
    return cached?.data?.weeklyApplicants || [];
  });
  const [topJobs, setTopJobs] = useState<TopJob[]>(() => {
    const cached = getCachedData<{ data?: { topJobs?: TopJob[] } }>(
      dashboardUrl,
      getAuthToken()
    );
    return cached?.data?.topJobs || [];
  });
  const [loading, setLoading] = useState<boolean>(() => {
    const token = getAuthToken();
    return !getCachedData(dashboardUrl, token);
  });
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  async function fetchDashboard(forceRefresh = false) {
    try {
      const token = getAuthToken();
      if (!token) {
        router.push("/admin/login");
        return;
      }

      const hasCached = Boolean(getCachedData(dashboardUrl, token));
      if (hasCached) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError("");

      const result = await fetchWithCache<{
        data: {
          stats: Stats;
          weeklyApplicants?: WeeklyDataPoint[];
          topJobs?: TopJob[];
        };
      }>(dashboardUrl, { token, force: forceRefresh });

      setStats(result.data.stats);
      setWeekly(result.data.weeklyApplicants || []);
      setTopJobs(result.data.topJobs || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal mengambil data monitoring"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    const role = getAdminRole();
    if (role === "SUPER_ADMIN") {
      router.replace("/superadmin/dashboard");
      return;
    }
    const token = getAuthToken();
    fetchDashboard(Boolean(getCachedData(dashboardUrl, token)));
  }, [router]);

  function handleLogout() {
    clearAuthToken();
    router.push("/admin/login");
  }

  const acceptanceRate =
    stats.totalApplicants > 0
      ? Math.round((stats.totalAccepted / stats.totalApplicants) * 100)
      : 0;

  const interviewRate =
    stats.totalApplicants > 0
      ? Math.round((stats.totalInterviewStage / stats.totalApplicants) * 100)
      : 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      <AdminSidebar onLogout={handleLogout} />

      <main className="flex-1 min-w-0 w-full overflow-y-auto">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight mt-1">
                Dashboard
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Pantau performa rekrutmen, pelamar masuk, dan status proses seleksi secara realtime.
              </p>
            </div>

            <button
              onClick={() => fetchDashboard(true)}
              disabled={loading || refreshing}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 disabled:opacity-50 transition self-start sm:self-auto cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
              Refresh Data
            </button>
          </div>

          {error && <Alert type="error" message={error} />}

          {loading ? (
            <DashboardContentSkeleton />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
                <SuperAdminStatCard
                  label="Total Lowongan Aktif"
                  value={stats.totalActiveJobs}
                  subtitle="Posisi sedang dibuka"
                  icon={Briefcase}
                  iconBg="bg-blue-50"
                  iconColor="text-blue-600"
                />
                <SuperAdminStatCard
                  label="Total Pelamar Masuk"
                  value={stats.totalApplicants}
                  subtitle="Seluruh berkas pelamar"
                  icon={Users}
                  iconBg="bg-purple-50"
                  iconColor="text-purple-600"
                />
                <SuperAdminStatCard
                  label="Tahap Interview"
                  value={stats.totalInterviewStage}
                  subtitle="Sedang proses seleksi wawancara"
                  icon={MessageSquare}
                  iconBg="bg-amber-50"
                  iconColor="text-amber-600"
                />
                <SuperAdminStatCard
                  label="Pelamar Diterima"
                  value={stats.totalAccepted}
                  subtitle="Lolos ke tahap akhir"
                  icon={CheckCircle2}
                  iconBg="bg-emerald-50"
                  iconColor="text-emerald-600"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
                <div className="lg:col-span-2">
                  <WeeklyApplicantChart data={weekly} />
                </div>
                <div className="lg:col-span-1">
                  <TopJobsCard
                    jobs={topJobs}
                    totalApplicants={stats.totalApplicants}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">
                      Ringkasan Seleksi Rekrutmen
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Persentase konversi tahap wawancara dan penerimaan pelamar
                    </p>

                    <div className="mt-5 space-y-4">
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="font-semibold text-slate-700">Rasio Masuk Wawancara</span>
                          <span className="font-bold text-blue-600">{interviewRate}% ({stats.totalInterviewStage} kandidat)</span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-blue-600 rounded-full transition-all duration-500"
                            style={{ width: `${Math.min(100, interviewRate)}%` }}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="font-semibold text-slate-700">Tingkat Penerimaan (Accepted)</span>
                          <span className="font-bold text-emerald-600">{acceptanceRate}% ({stats.totalAccepted} diterima)</span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                            style={{ width: `${Math.min(100, acceptanceRate)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-5 mt-5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span>Total pelamar dianalisis: {stats.totalApplicants}</span>
                    <span className="font-semibold text-slate-700">{stats.totalActiveJobs} posisi aktif</span>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">
                      Akses Cepat Pengelolaan
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Arahkan langsung ke modul operasional lowongan dan jadwal interview
                    </p>

                    <div className="mt-4 space-y-2.5">
                      <Link
                        href="/admin/lowongan"
                        onMouseEnter={() => {
                          router.prefetch("/admin/lowongan");
                          const token = getAuthToken();
                          if (token) prefetchWithCache(`${API_URL}/jobs`, token);
                        }}
                        className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/40 transition group"
                      >
                        <div className="flex items-center gap-3">
                          <div>
                            <p className="text-xs font-bold text-slate-800 group-hover:text-blue-700 transition">
                              Kelola Daftar Lowongan
                            </p>
                            <p className="text-[11px] text-slate-400">
                              Buat lowongan baru, kelola status, dan buka berkas pelamar
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition" />
                      </Link>

                      <Link
                        href="/admin/calendar"
                        onMouseEnter={() => {
                          router.prefetch("/admin/calendar");
                          const token = getAuthToken();
                          if (token) {
                            prefetchWithCache(`${API_URL}/jobs`, token);
                            prefetchWithCache(`${API_URL}/interviews`, token);
                          }
                        }}
                        className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/40 transition group"
                      >
                        <div className="flex items-center gap-3">
                          <div>
                            <p className="text-xs font-bold text-slate-800 group-hover:text-purple-700 transition">
                              Kalender Jadwal Interview
                            </p>
                            <p className="text-[11px] text-slate-400">
                              Atur agenda dan pantau jadwal wawancara kandidat
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-purple-600 group-hover:translate-x-0.5 transition" />
                      </Link>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 text-[11px] text-slate-400">
                    Admin Panel • Manajemen Rekrutmen & Seleksi
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
