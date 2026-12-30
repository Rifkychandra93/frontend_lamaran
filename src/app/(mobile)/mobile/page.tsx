"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function MobileSplashPage() {
  const router = useRouter();
  const { token, user, isRestoring } = useAuth();
  const [splashDone, setSplashDone] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSplashDone(true);
    }, 900);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!splashDone || isRestoring) return;

    if (token && user) {
      router.replace("/mobile/dashboard");
    } else {
      router.replace("/mobile/login");
    }
  }, [splashDone, isRestoring, token, user, router]);

  return (
    <div
      className="min-h-screen relative overflow-hidden flex flex-col items-center justify-center p-6"
      style={{
        background: "linear-gradient(155deg, #071124 0%, #0F2650 52%, #1D4ED8 100%)",
      }}
    >
      <div className="absolute -top-20 -right-16 w-[260px] h-[260px] rounded-full bg-[#3B82F6]/20 pointer-events-none" />
      <div className="absolute -bottom-24 -left-16 w-[280px] h-[280px] rounded-full bg-[#6366F1]/20 pointer-events-none" />

      <div className="flex flex-col items-center relative z-10">
        <div className="p-2.5 rounded-[34px] bg-white/15 border border-white/25 mb-5">
          <div className="w-[92px] h-[92px] rounded-[26px] bg-white flex items-center justify-center p-3.5 shadow-2xl">
            <img
              src="/mobile/logo-fps.png"
              alt="FPS Logo"
              className="w-full h-full object-contain"
            />
          </div>
        </div>

        <div className="bg-white/12 border border-white/20 px-3 py-1 rounded-full mb-3">
          <span className="text-[10px] font-extrabold text-[#DBEAFE] tracking-[1.4px]">
            TALENT ACQUISITION
          </span>
        </div>

        <h1 className="text-[27px] font-extrabold text-white tracking-tight">
          FPS Recruitment
        </h1>
        <p className="mt-1.5 text-[13px] font-medium text-[#DBEAFE]/85">
          Portal Admin & Super Admin
        </p>

        <div className="mt-8">
          <div className="w-5 h-5 border-2 border-[#93C5FD]/30 border-t-[#93C5FD] rounded-full animate-spin" />
        </div>
      </div>

      <div className="absolute bottom-9 flex flex-col items-center">
        <p className="text-[13px] font-bold text-white/90">
          PT 4net Prima Solusi
        </p>
        <p className="mt-0.5 text-[11px] text-[#BFDBFE]/65">
          Cyber 2 Tower • Jakarta
        </p>
      </div>
    </div>
  );
}
