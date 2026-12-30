"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  Users,
  XCircle,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiMobile, ApplicationItem } from "@/lib/apiMobile";
import { ATSColors } from "@/constants/atsTheme";
import { MobileStatusBadge } from "@/components/mobile/MobileStatusBadge";
import { ApplicationsSkeleton } from "@/components/mobile/MobileSkeletons";

const STATUS_FILTERS = [
  { key: "ALL", label: "Semua" },
  { key: "REVIEW", label: "Proses" },
  { key: "INTERVIEW", label: "Interview" },
  { key: "ACCEPTED", label: "Diterima" },
  { key: "REJECTED", label: "Ditolak" },
];

function getScoreTone(score: number) {
  if (score >= 75) {
    return {
      bg: ATSColors.emerald50,
      border: ATSColors.emerald200,
      text: ATSColors.emerald700,
    };
  }
  if (score >= 50) {
    return {
      bg: ATSColors.blue50,
      border: ATSColors.blue200,
      text: ATSColors.blue700,
    };
  }
  return {
    bg: ATSColors.amber50,
    border: ATSColors.amber200,
    text: ATSColors.amber700,
  };
}

export default function MobileJobApplicationsPage() {
  const router = useRouter();
  const params = useParams<{ jobId: string }>();
  const searchParams = useSearchParams();
  const jobId = params?.jobId;
  const title = searchParams.get("title") || "Daftar Pelamar";

  const { token, user, isRestoring } = useAuth();
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!isRestoring && (!token || !user)) {
      router.replace("/mobile/login");
    }
  }, [isRestoring, token, user, router]);

  const loadApps = useCallback(async () => {
    if (!token || !jobId) return;
    try {
      setLoading(true);
      setErrorMsg("");
      const res = await apiMobile.getApplicationsByJob(token, String(jobId));
      setApplications(res.data || []);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal memuat pelamar"
      );
    } finally {
      setLoading(false);
    }
  }, [token, jobId]);

  useEffect(() => {
    if (token && user && jobId) {
      loadApps();
    }
  }, [token, user, jobId, loadApps]);

  const filtered = useMemo(() => {
    return applications.filter((app) => {
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        (app.cv?.name || "").toLowerCase().includes(q) ||
        (app.cv?.email || "").toLowerCase().includes(q);

      if (!matchesQuery) return false;
      if (statusFilter === "ALL") return true;
      if (statusFilter === "INTERVIEW") {
        return (
          app.status.includes("INTERVIEW") ||
          app.status.includes("WAITING_CONFIRMATION") ||
          app.status === "RESCHEDULE_REQUESTED"
        );
      }
      if (statusFilter === "REJECTED") {
        return (
          app.status === "REJECTED" ||
          app.status === "INTERVIEW_REJECTED" ||
          app.status === "NOT_CONTINUING"
        );
      }
      return app.status === statusFilter;
    });
  }, [applications, search, statusFilter]);

  if (!token || !user) return null;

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
        <div className="min-w-0 flex-1">
          <h1 className="text-[16px] font-extrabold text-[#0F172A] truncate">
            {title}
          </h1>
          <p className="text-[11px] font-bold text-[#64748B]">
            {filtered.length} dari {applications.length} pelamar
          </p>
        </div>
      </header>

      <div className="bg-white px-4 pt-2.5 pb-3 border-b border-[#F1F5F9] flex flex-col gap-2.5">
        <div className="flex items-center gap-2 bg-[#F3F6FB] border border-[#E2E8F0] rounded-[14px] px-3 h-11">
          <Search className="w-[18px] h-[18px] text-[#94A3B8] shrink-0" />
          <input
            type="text"
            placeholder="Cari nama atau email pelamar..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-transparent text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] outline-none"
          />
          {search ? (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="text-[#94A3B8] cursor-pointer"
            >
              <XCircle className="w-[18px] h-[18px]" />
            </button>
          ) : null}
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {STATUS_FILTERS.map((f) => {
            const active = statusFilter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => setStatusFilter(f.key)}
                className={`shrink-0 px-3.5 py-1.5 rounded-full border text-[12px] font-bold cursor-pointer ${
                  active
                    ? "bg-[#2563EB] border-[#2563EB] text-white"
                    : "bg-[#F3F6FB] border-[#E2E8F0] text-[#64748B]"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {errorMsg ? (
        <div className="mx-4 mt-3 bg-[#FFF1F2] border border-[#FECDD3] rounded-[14px] p-3 text-[12px] font-semibold text-[#BE123C]">
          {errorMsg}
        </div>
      ) : null}

      {loading ? (
        <ApplicationsSkeleton />
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center py-14 px-6 gap-2 text-center">
          <div className="w-[60px] h-[60px] rounded-[20px] bg-[#EFF6FF] flex items-center justify-center mb-1">
            <Users className="w-7 h-7 text-[#2563EB]" />
          </div>
          <p className="text-[15px] font-extrabold text-[#0F172A]">
            Belum ada pelamar
          </p>
          <p className="text-[13px] text-[#64748B]">
            Belum ada pelamar yang sesuai filter atau pencarian.
          </p>
        </div>
      ) : (
        <div className="p-4 flex flex-col gap-3">
          {filtered.map((item) => {
            const score = item.cv?.matchScore;
            const scoreTone = typeof score === "number" ? getScoreTone(score) : null;
            const skills = Array.isArray(item.cv?.skills) ? item.cv.skills : [];

            return (
              <Link
                key={item.id}
                href={`/mobile/candidate-detail/${String(jobId)}/${item.id}`}
                className="bg-white rounded-[22px] border border-[#F1F5F9] p-4 shadow-sm block"
              >
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-[14px] bg-[#EFF6FF] flex items-center justify-center shrink-0">
                    <span className="text-[17px] font-extrabold text-[#2563EB]">
                      {(item.cv?.name || "P").charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[15px] font-extrabold text-[#0F172A] truncate">
                      {item.cv?.name || "Pelamar"}
                    </p>
                    <p className="text-[12px] text-[#64748B] truncate mt-0.5">
                      {item.cv?.email || "-"}
                    </p>
                  </div>
                  {scoreTone && typeof score === "number" ? (
                    <div
                      className="border px-2.5 py-1 rounded-[12px] text-center shrink-0"
                      style={{
                        backgroundColor: scoreTone.bg,
                        borderColor: scoreTone.border,
                      }}
                    >
                      <p
                        className="text-[13px] font-extrabold leading-tight"
                        style={{ color: scoreTone.text }}
                      >
                        {score}%
                      </p>
                      <p
                        className="text-[9px] font-bold"
                        style={{ color: scoreTone.text }}
                      >
                        Match
                      </p>
                    </div>
                  ) : null}
                </div>

                {skills.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {skills.slice(0, 3).map((sk, idx) => (
                      <span
                        key={idx}
                        className="bg-[#F3F6FB] border border-[#F1F5F9] px-2.5 py-1 rounded-full text-[11px] font-semibold text-[#334155] max-w-[120px] truncate"
                      >
                        {sk}
                      </span>
                    ))}
                    {skills.length > 3 ? (
                      <span className="bg-[#EFF6FF] px-2 py-1 rounded-full text-[11px] font-bold text-[#1D4ED8]">
                        +{skills.length - 3}
                      </span>
                    ) : null}
                  </div>
                ) : null}

                <div className="flex items-center justify-between mt-3.5 pt-3 border-t border-[#F1F5F9]">
                  <MobileStatusBadge status={item.status} />
                  <span className="inline-flex items-center gap-0.5 text-[12px] font-bold text-[#2563EB]">
                    <span>Detail & Pipeline</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
