"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import CalendarPageContent from "@/components/calendar/CalendarPageContent";
import { CalendarPageSkeleton } from "@/components/shared/Skeleton";
import { getAdminRole, getAuthToken } from "@/lib/auth";

export default function AdminCalendarPage() {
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
      router.replace("/superadmin/calendar");
      return;
    }

    setReady(true);
  }, [router]);

  if (!ready) {
    return <CalendarPageSkeleton />;
  }

  return <CalendarPageContent />;
}
