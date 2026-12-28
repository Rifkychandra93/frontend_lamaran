"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  Users,
  MessageSquare,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import SuperAdminSidebar from "./SuperAdminSidebar";
import SuperAdminStatCard from "./SuperAdminStatCard";
import WeeklyApplicantChart from "./WeeklyApplicantChart";
import TopJobsCard from "./TopJobsCard";
import AuditLogCard, { AuditLogItem } from "./AuditLogCard";
import Alert from "@/components/shared/Alert";
import { DashboardContentSkeleton } from "@/components/shared/Skeleton";
import { getAuthToken, clearAuthToken } from "@/lib/auth";
import { fetchWithCache, getCachedData } from "@/lib/dataCache";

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

export default function SuperAdminDashboard() {
  const router = useRouter();
  const dashboardUrl = `${API_URL}/dashboard/super-admin`;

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
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>(() => {
    const cached = getCachedData<{ data?: { auditLogs?: AuditLogItem[] } }>(
      dashboardUrl,
      getAuthToken()
    );
    return cached?.data?.auditLogs || [];
  });
  const [loading, setLoading] = useState<boolean>(() => {
    return !getCachedData(dashboardUrl, getAuthToken());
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
          auditLogs?: AuditLogItem[];
        };
      }>(dashboardUrl, { token, force: forceRefresh });

      setStats(result.data.stats);
      setWeekly(result.data.weeklyApplicants || []);
      setTopJobs(result.data.topJobs || []);
      setAuditLogs(result.data.auditLogs || []);
    } catch (err: unknown) {
      const status = (err as { status?: number })?.status;
      if (status === 403) {
        router.replace("/admin/dashboard");
        return;
      }
      setError(
        err instanceof Error ? err.message : "Gagal mengambil data dashboard"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    const token = getAuthToken();
    fetchDashboard(Boolean(getCachedData(dashboardUrl, token)));
  }, []);

  function handleLogout() {
    clearAuthToken();
    router.push("/admin/login");
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      <SuperAdminSidebar onLogout={handleLogout} />

      <main className="flex-1 min-w-0 w-full overflow-y-auto">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                Dashboard
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Pantau aktivitas rekrutmen dan data pelamar secara realtime.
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
            <DashboardContentSkeleton withAuditTable />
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
                  label="Total Pelamar"
                  value={stats.totalApplicants}
                  subtitle="Seluruh lamaran masuk"
                  icon={Users}
                  iconBg="bg-purple-50"
                  iconColor="text-purple-600"
                />
                <SuperAdminStatCard
                  label="Tahap Interview"
                  value={stats.totalInterviewStage}
                  subtitle="Sedang proses interview"
                  icon={MessageSquare}
                  iconBg="bg-amber-50"
                  iconColor="text-amber-600"
                />
                <SuperAdminStatCard
                  label="Pelamar Diterima"
                  value={stats.totalAccepted}
                  subtitle="Lolos seleksi akhir"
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

              <AuditLogCard logs={auditLogs} limit={5} />
            </>
          )}
        </div>
      </main>
    </div>
  );
}