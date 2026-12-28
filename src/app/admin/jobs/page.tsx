"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AdminJobsPageSkeleton } from "@/components/shared/Skeleton";

export default function AdminJobsRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/admin/lowongan");
  }, [router]);

  return <AdminJobsPageSkeleton />;
}
