"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AdminMonitoringDashboard from "@/components/admin/dashboard/AdminMonitoringDashboard";
import { AdminDashboardPageSkeleton } from "@/components/shared/Skeleton";
import { getAdminRole, getAuthToken } from "@/lib/auth";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      router.push("/admin/login");
      return;
    }

    const role = getAdminRole();
    if (role === "SUPER_ADMIN") {
      router.replace("/superadmin/dashboard");
      return;
    }

    setReady(true);
  }, [router]);

  if (!ready) {
    return <AdminDashboardPageSkeleton />;
  }

  return <AdminMonitoringDashboard />;
}
