"use client";
import { usePathname } from "next/navigation";
import { MobileBottomNav } from "@/components/mobile/MobileBottomNav";
import { AuthProvider } from "@/context/AuthContext";

export default function MobileGroupLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const hideNav = pathname?.startsWith("/mobile/login");

  return (
    <AuthProvider>
      <div className="w-full min-h-dvh bg-[#F3F6FB] sm:bg-[#E2E8F0]/60 flex justify-center">
        <div className="w-full sm:max-w-[480px] min-h-dvh bg-[#F3F6FB] relative sm:shadow-[0_0_40px_rgba(15,23,42,0.08)] flex flex-col">
          <div className="flex-1 flex flex-col">{children}</div>
          {!hideNav && <MobileBottomNav />}
        </div>
      </div>
    </AuthProvider>
  );
}