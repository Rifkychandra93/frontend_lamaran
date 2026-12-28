"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AdminDashboardPageSkeleton } from "@/components/shared/Skeleton";
import { getAdminRole } from "@/lib/auth";

export default function AdminUsersRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    const role = getAdminRole();
    if (role === "SUPER_ADMIN") {
      router.replace("/superadmin/users");
    } else {
      router.replace("/admin/dashboard");
    }
  }, [router]);

  return <AdminDashboardPageSkeleton />;
}
