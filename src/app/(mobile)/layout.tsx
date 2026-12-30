"use client";

import { AuthProvider } from "@/context/AuthContext";
import { MobileBottomNav } from "@/components/mobile/MobileBottomNav";

export default function MobileGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <div className="min-h-dvh bg-[#F3F6FB] sm:bg-[#E2E8F0]/60 flex justify-center">
        <div className="w-full max-w-[480px] min-h-dvh bg-[#F3F6FB] relative sm:shadow-[0_0_40px_rgba(15,23,42,0.08)] flex flex-col">
          <div className="flex-1 flex flex-col">{children}</div>
          <MobileBottomNav />
        </div>
      </div>
    </AuthProvider>
  );
}
