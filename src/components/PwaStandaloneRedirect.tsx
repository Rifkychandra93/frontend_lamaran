"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function PwaStandaloneRedirect() {
  const router = useRouter();

  useEffect(() => {
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;

    if (isStandalone) {
      router.replace("/mobile");
    }
  }, [router]);

  return null;
}
