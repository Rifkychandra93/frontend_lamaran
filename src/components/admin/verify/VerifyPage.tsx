"use client";

import { Suspense } from "react";
import { VerifyCardSkeleton } from "@/components/shared/Skeleton";
import VerifyPageContent from "@/components/admin/verify/VerifyPageContent";

export default function VerifyPage() {
  return (
    <Suspense fallback={<VerifyCardSkeleton />}>
      <VerifyPageContent />
    </Suspense>
  );
}
