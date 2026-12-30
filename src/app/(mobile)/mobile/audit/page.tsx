"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Activity, UserCircle2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiMobile, AuditLogItem } from "@/lib/apiMobile";
import { ATSColors } from "@/constants/atsTheme";
import { AuditSkeleton } from "@/components/mobile/MobileSkeletons";

function getActionTone(action: string) {
  const upper = action.toUpperCase();
  if (upper.includes("DELETE") || upper.includes("REJECT")) {
    return { bg: ATSColors.rose50, text: ATSColors.rose700, dot: ATSColors.rose600 };
  }
  if (upper.includes("CREATE") || upper.includes("INVITE") || upper.includes("ACCEPT")) {
    return { bg: ATSColors.emerald50, text: ATSColors.emerald700, dot: ATSColors.emerald600 };
  }
  if (upper.includes("UPDATE") || upper.includes("EDIT")) {
    return { bg: ATSColors.amber50, text: ATSColors.amber700, dot: ATSColors.amber600 };
  }
  return { bg: ATSColors.blue50, text: ATSColors.blue700, dot: ATSColors.blue600 };
}

export default function MobileAuditPage() {
  const router = useRouter();
  const { token, user, isRestoring } = useAuth();
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!isRestoring && (!token || !user)) {
      router.replace("/mobile/login");
    } else if (!isRestoring && user && user.role !== "SUPER_ADMIN") {
      router.replace("/mobile/dashboard");
    }
  }, [isRestoring, token, user, router]);

  const loadLogs = useCallback(async () => {
    if (!token) return;
    try {
      setLoading(true);
      setErrorMsg("");
      const res = await apiMobile.getSuperAdminDashboard(token);
      setLogs(res.data.auditLogs || []);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal memuat audit log"
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token && user?.role === "SUPER_ADMIN") {
      loadLogs();
    }
  }, [token, user, loadLogs]);

  if (!token || !user || user.role !== "SUPER_ADMIN") return null;

  return (
    <div className="flex flex-col min-h-screen bg-[#F3F6FB] pb-[108px]">
      <header className="flex items-center justify-between px-4 py-3.5 bg-white border-b border-[#F1F5F9]">
        <div>
          <h1 className="text-[19px] font-extrabold text-[#0F172A]">
            Audit Sistem
          </h1>
          <p className="text-[12px] text-[#64748B] mt-0.5">
            Riwayat aktivitas administrator
          </p>
        </div>
        <span className="bg-[#EFF6FF] px-3 py-1 rounded-full text-[11px] font-extrabold text-[#1D4ED8]">
          {logs.length} log
        </span>
      </header>

      {errorMsg ? (
        <div className="mx-4 mt-3 bg-[#FFF1F2] border border-[#FECDD3] rounded-[14px] p-3 text-[12px] font-semibold text-[#BE123C]">
          {errorMsg}
        </div>
      ) : null}

      {loading ? (
        <AuditSkeleton />
      ) : logs.length === 0 ? (
        <div className="flex flex-col items-center py-12 gap-2.5 text-[#94A3B8]">
          <Activity className="w-9 h-9" />
          <p className="text-[14px] text-[#64748B]">
            Belum ada catatan audit.
          </p>
        </div>
      ) : (
        <div className="p-4 flex flex-col">
          {logs.map((item, index) => {
            const tone = getActionTone(item.action);
            const isLast = index === logs.length - 1;
            return (
              <div key={item.id} className="flex gap-2.5">
                <div className="w-4 flex flex-col items-center">
                  <span
                    className="w-2.5 h-2.5 rounded-full mt-4 shrink-0"
                    style={{ backgroundColor: tone.dot }}
                  />
                  {!isLast ? (
                    <span className="flex-1 w-0.5 bg-[#E2E8F0] mt-1" />
                  ) : null}
                </div>
                <div className="flex-1 bg-white rounded-[18px] border border-[#F1F5F9] p-3.5 mb-3 shadow-sm">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className="px-2 py-1 rounded-[8px] text-[10px] font-extrabold"
                      style={{ backgroundColor: tone.bg, color: tone.text }}
                    >
                      {item.action}
                    </span>
                    <span className="text-[11px] text-[#94A3B8]">
                      {new Date(item.createdAt).toLocaleString("id-ID", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <p className="text-[13px] font-semibold text-[#0F172A] leading-5">
                    {item.details}
                  </p>
                  <div className="flex items-center gap-1.5 mt-2">
                    <UserCircle2 className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" />
                    <p className="text-[11px] text-[#64748B] truncate">
                      {item.adminName} ({item.adminRole})
                      {item.targetName ? ` • ${item.targetName}` : ""}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
