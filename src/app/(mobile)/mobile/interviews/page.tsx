"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Calendar, Clock, Trash2, Video } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiMobile, InterviewListItem } from "@/lib/apiMobile";
import { MobileStatusBadge } from "@/components/mobile/MobileStatusBadge";
import { InterviewsSkeleton } from "@/components/mobile/MobileSkeletons";
import { MobileSuccessModal } from "@/components/mobile/MobileSuccessModal";
import { MobileConfirmModal } from "@/components/mobile/MobileConfirmModal";

const FILTERS = [
  { key: "ALL", label: "Semua" },
  { key: "SCHEDULED", label: "Dijadwalkan" },
  { key: "CONFIRMED", label: "Terkonfirmasi" },
  { key: "RESCHEDULE_REQUESTED", label: "Reschedule" },
];

export default function MobileInterviewsPage() {
  const router = useRouter();
  const { token, user, isRestoring } = useAuth();
  const [interviews, setInterviews] = useState<InterviewListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [errorMsg, setErrorMsg] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<InterviewListItem | null>(null);
  const [deleting, setDeleting] = useState(false);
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

  const loadInterviews = useCallback(
    async (silent = false) => {
      if (!token) return;
      try {
        if (!silent) setLoading(true);
        setErrorMsg("");
        const res = await apiMobile.getInterviews(token);
        setInterviews(res.data || []);
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : "Gagal memuat jadwal interview"
        );
      } finally {
        setLoading(false);
      }
    },
    [token]
  );

  useEffect(() => {
    if (token && user) {
      loadInterviews();
    }
  }, [token, user, loadInterviews]);

  const activeInterviews = useMemo(() => {
    const now = Date.now();
    return interviews
      .filter((i) => {
        const t = new Date(i.interviewDate).getTime();
        return !isNaN(t) && t >= now;
      })
      .sort(
        (a, b) =>
          new Date(a.interviewDate).getTime() - new Date(b.interviewDate).getTime()
      );
  }, [interviews]);

  const filterCounts = useMemo(() => {
    return {
      ALL: activeInterviews.length,
      SCHEDULED: activeInterviews.filter((i) => i.status === "SCHEDULED").length,
      CONFIRMED: activeInterviews.filter((i) => i.status === "CONFIRMED").length,
      RESCHEDULE_REQUESTED: activeInterviews.filter(
        (i) => i.status === "RESCHEDULE_REQUESTED"
      ).length,
    } as Record<string, number>;
  }, [activeInterviews]);

  const filtered = useMemo(() => {
    if (filter === "ALL") return activeInterviews;
    return activeInterviews.filter((i) => i.status === filter);
  }, [activeInterviews, filter]);

  async function executeDelete() {
    if (!token || !deleteTarget) return;
    setDeleting(true);
    try {
      await apiMobile.deleteInterview(token, deleteTarget.id);
      const name = deleteTarget.application.cv?.name || "kandidat";
      setDeleteTarget(null);
      setSuccessInfo({
        visible: true,
        title: "Jadwal Dihapus",
        message: `Jadwal interview untuk ${name} berhasil dihapus.`,
      });
      await loadInterviews(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal menghapus");
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  if (!token || !user) return null;

  return (
    <div className="flex flex-col min-h-screen bg-[#F3F6FB] pb-[108px]">
      <header className="flex items-center justify-between px-4 py-3.5 bg-white border-b border-[#F1F5F9]">
        <div>
          <h1 className="text-[19px] font-extrabold text-[#0F172A]">
            Kalender Interview
          </h1>
          <p className="text-[12px] text-[#64748B] mt-0.5">
            {activeInterviews.length} jadwal mendatang
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 bg-[#EFF6FF] px-3 py-1.5 rounded-full">
          <Video className="w-4 h-4 text-[#2563EB]" />
          <span className="text-[12px] font-bold text-[#1D4ED8]">Meet</span>
        </div>
      </header>

      <div className="bg-white py-2.5 border-b border-[#F1F5F9]">
        <div className="flex gap-2 px-4 overflow-x-auto no-scrollbar">
          {FILTERS.map((f) => {
            const active = filter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilter(f.key)}
                className={`shrink-0 px-3.5 py-1.5 rounded-full border text-[12px] font-bold cursor-pointer ${
                  active
                    ? "bg-[#2563EB] border-[#2563EB] text-white"
                    : "bg-[#F3F6FB] border-[#E2E8F0] text-[#64748B]"
                }`}
              >
                {f.label} ({filterCounts[f.key] ?? 0})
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
        <InterviewsSkeleton />
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center py-14 px-6 gap-2 text-center">
          <div className="w-[60px] h-[60px] rounded-[20px] bg-[#EFF6FF] flex items-center justify-center mb-1">
            <Calendar className="w-7 h-7 text-[#2563EB]" />
          </div>
          <p className="text-[15px] font-extrabold text-[#0F172A]">
            Tidak ada jadwal mendatang
          </p>
          <p className="text-[13px] text-[#64748B]">
            Jadwal interview baru akan muncul otomatis di sini.
          </p>
        </div>
      ) : (
        <div className="p-4 flex flex-col gap-3">
          {filtered.map((item) => {
            const dt = new Date(item.interviewDate);
            const dayNum = dt.toLocaleDateString("id-ID", { day: "2-digit" });
            const monthShort = dt
              .toLocaleDateString("id-ID", { month: "short" })
              .toUpperCase();
            const weekdayStr = dt.toLocaleDateString("id-ID", { weekday: "short" });
            const timeStr = dt.toLocaleTimeString("id-ID", {
              hour: "2-digit",
              minute: "2-digit",
            });
            const detailHref = `/mobile/candidate-detail/${item.application.job.id}/${item.application.id}`;

            return (
              <div
                key={item.id}
                className="bg-white rounded-[22px] border border-[#F1F5F9] p-4 shadow-sm"
              >
                <Link href={detailHref} className="block">
                  <div className="flex items-start gap-3">
                    <div className="w-[52px] h-[56px] rounded-[15px] bg-[#EFF6FF] border border-[#BFDBFE] flex flex-col items-center justify-center shrink-0">
                      <span className="text-[19px] font-extrabold text-[#1D4ED8] leading-tight">
                        {dayNum}
                      </span>
                      <span className="text-[10px] font-extrabold text-[#2563EB] tracking-wider">
                        {monthShort}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[15px] font-extrabold text-[#0F172A] truncate">
                        {item.application.cv?.name || "Kandidat"}
                      </p>
                      <p className="text-[12px] text-[#64748B] truncate mt-0.5">
                        {item.application.job.title}
                      </p>
                      <div className="mt-1.5">
                        <MobileStatusBadge status={item.status} />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 mt-3 bg-[#F3F6FB] px-3 py-2 rounded-[12px]">
                    <Clock className="w-4 h-4 text-[#2563EB] shrink-0" />
                    <span className="flex-1 text-[12px] font-bold text-[#0F172A]">
                      {weekdayStr}, {timeStr} WIB
                    </span>
                    <span className="bg-[#EFF6FF] px-2 py-0.5 rounded-[8px] text-[10px] font-extrabold text-[#1D4ED8]">
                      {item.stage.replace("_", " ")}
                    </span>
                  </div>
                </Link>

                <div className="flex items-center gap-2 mt-3">
                  {item.meetLink ? (
                    <a
                      href={item.meetLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 h-[41px] rounded-[12px] bg-[#2563EB] text-white text-[12px] font-bold flex items-center justify-center gap-1.5"
                    >
                      <Video className="w-4 h-4" />
                      <span>Buka Meet</span>
                    </a>
                  ) : (
                    <div className="flex-1 h-[41px] flex items-center">
                      <span className="text-[12px] text-[#94A3B8]">
                        Tanpa link Meet
                      </span>
                    </div>
                  )}

                  <Link
                    href={detailHref}
                    className="px-3.5 h-[41px] rounded-[12px] bg-[#F3F6FB] border border-[#E2E8F0] text-[12px] font-bold text-[#334155] flex items-center justify-center"
                  >
                    Pipeline
                  </Link>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="w-[41px] h-[41px] rounded-[12px] bg-[#FFF1F2] border border-[#FECDD3] text-[#E11D48] flex items-center justify-center cursor-pointer"
                    title="Hapus jadwal"
                  >
                    <Trash2 className="w-[17px] h-[17px]" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <MobileConfirmModal
        visible={Boolean(deleteTarget)}
        title="Hapus Jadwal"
        message={`Hapus jadwal interview untuk ${
          deleteTarget?.application.cv?.name || "Kandidat"
        }?`}
        confirmText="Hapus"
        destructive
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={executeDelete}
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
