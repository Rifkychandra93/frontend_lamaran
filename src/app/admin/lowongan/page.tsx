"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AdminJobsContent from "@/components/admin/jobs/AdminJobsContent";
import { AdminJobsPageSkeleton } from "@/components/shared/Skeleton";
import { getAdminRole, getAuthToken } from "@/lib/auth";

export default function AdminLowonganPage() {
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
      router.replace("/superadmin/jobs");
      return;
    }

    setReady(true);
  }, [router]);

  if (!ready) {
    return <AdminJobsPageSkeleton />;
  }

  return <AdminJobsContent />;
}
