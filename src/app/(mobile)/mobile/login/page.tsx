"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { MobileSuccessModal } from "@/components/mobile/MobileSuccessModal";

export default function MobileLoginPage() {
  const router = useRouter();
  const { signIn, token, user, isRestoring } = useAuth();
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successOpen, setSuccessOpen] = useState(false);
  const [adminName, setAdminName] = useState("");

  useEffect(() => {
    if (!isRestoring && token && user && !successOpen) {
      router.replace("/mobile/dashboard");
    }
  }, [isRestoring, token, user, successOpen, router]);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  function goToDashboard() {
    if (redirectTimerRef.current) {
      clearTimeout(redirectTimerRef.current);
      redirectTimerRef.current = null;
    }
    setSuccessOpen(false);
    router.replace("/mobile/dashboard");
  }

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Email dan password wajib diisi.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const admin = await signIn(email, password, rememberMe);
      setAdminName(admin?.name || "Admin");
      setSuccessOpen(true);
      redirectTimerRef.current = setTimeout(() => {
        goToDashboard();
      }, 1400);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Terjadi kesalahan saat mencoba login"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-dvh w-full relative flex flex-col justify-center px-5 py-6 bg-[#060D1E] overflow-hidden">
      <img
        src="/mobile/cyber2-bg.jpg"
        alt="Cyber 2 Tower"
        className="absolute inset-0 w-full h-full object-cover object-top select-none"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(6,14,34,0.16) 0%, rgba(7,16,38,0.44) 48%, rgba(6,13,30,0.82) 100%)",
        }}
      />

      <div className="relative z-10 flex flex-col">
        <div className="flex justify-center mb-3.5">
          <div className="inline-flex items-center gap-2 bg-[#0F172A]/60 border border-white/25 px-3.5 py-1.5 rounded-full backdrop-blur-sm">
            <span className="w-[7px] h-[7px] rounded-full bg-[#60A5FA]" />
            <span className="text-[10px] font-extrabold text-[#F8FAFC] tracking-[1.2px]">
              PT 4NET PRIMA SOLUSI
            </span>
          </div>
        </div>

        <div className="rounded-[24px] overflow-hidden border border-white/20 shadow-[0_18px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl bg-[#0A1326]/65 px-5 py-6">
          <div className="flex flex-col items-center mb-5">
            <div className="w-[74px] h-[74px] rounded-[20px] bg-white p-2 flex items-center justify-center border-2 border-white/75 shadow-lg mb-3.5">
              <img
                src="/mobile/logo-fps.png"
                alt="FPS Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <h1 className="text-[22px] font-extrabold text-white text-center tracking-tight">
              Selamat Datang Kembali
            </h1>
            <p className="mt-1.5 text-[13px] text-[#E2E8F0]/85 text-center leading-5 px-1">
              Masuk dengan kredensial admin kamu untuk melanjutkan ke portal rekrutmen.
            </p>
          </div>

          {error ? (
            <div className="flex items-center gap-2 bg-[#9F1239]/60 border border-[#FDA4AF]/45 rounded-[14px] p-3 mb-4">
              <AlertCircle className="w-[18px] h-[18px] text-[#FDA4AF] shrink-0" />
              <p className="flex-1 text-[12px] font-semibold text-[#FFE4E6] leading-4">
                {error}
              </p>
            </div>
          ) : null}

          <form onSubmit={handleLogin} className="flex flex-col">
            <div className="mb-4">
              <label className="block text-[11px] font-bold text-[#E2E8F0]/90 tracking-[0.8px] mb-1.5">
                EMAIL ADMIN
              </label>
              <div className="flex items-center bg-white/10 border border-white/25 focus-within:border-[#60A5FA] focus-within:bg-white/15 rounded-[14px] px-3.5 h-[50px] transition-colors">
                <Mail className="w-[18px] h-[18px] text-[#E2E8F0]/75 mr-2.5 shrink-0" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@perusahaan.com"
                  disabled={loading}
                  className="flex-1 bg-transparent text-[14px] font-medium text-white placeholder:text-[#CBD5E1]/60 outline-none"
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-[11px] font-bold text-[#E2E8F0]/90 tracking-[0.8px] mb-1.5">
                PASSWORD
              </label>
              <div className="flex items-center bg-white/10 border border-white/25 focus-within:border-[#60A5FA] focus-within:bg-white/15 rounded-[14px] px-3.5 h-[50px] transition-colors">
                <Lock className="w-[18px] h-[18px] text-[#E2E8F0]/75 mr-2.5 shrink-0" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={loading}
                  className="flex-1 bg-transparent text-[14px] font-medium text-white placeholder:text-[#CBD5E1]/60 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="p-1 text-[#E2E8F0]/85 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between mb-5 mt-0.5">
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <button
                  type="button"
                  role="switch"
                  aria-checked={rememberMe}
                  onClick={() => setRememberMe((v) => !v)}
                  className={`w-10 h-6 rounded-full transition-colors p-0.5 ${
                    rememberMe ? "bg-[#3B82F6]" : "bg-[#94A3B8]/45"
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      rememberMe ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </button>
                <span className="text-[13px] font-semibold text-[#F1F5F9]">
                  Ingat Saya
                </span>
              </label>
              <span className="text-[11px] text-[#CBD5E1]/80">
                {rememberMe ? "Sesi tersimpan" : "Hanya sesi ini"}
              </span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="h-[52px] rounded-[15px] flex items-center justify-center gap-2 text-white text-[15px] font-bold shadow-[0_8px_16px_rgba(37,99,235,0.44)] cursor-pointer disabled:opacity-65"
              style={{
                background: "linear-gradient(90deg, #3B82F6 0%, #2563EB 50%, #1D4ED8 100%)",
              }}
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Masuk ke Dashboard</span>
                  <ArrowRight className="w-[18px] h-[18px]" />
                </>
              )}
            </button>
          </form>
        </div>

        <p className="mt-4 text-center text-[11px] font-medium text-[#E2E8F0]/80">
          ATS Recruitment Portal • Cyber 2 Tower
        </p>

        <div className="mt-3 text-center">
          <Link
            href="/"
            className="text-[11px] font-semibold text-[#93C5FD] hover:underline"
          >
            Buka versi desktop
          </Link>
        </div>
      </div>

      <MobileSuccessModal
        visible={successOpen}
        title="Login Berhasil"
        message={`Selamat datang kembali, ${adminName}. Menyiapkan dashboard rekrutmen untuk kamu.`}
        buttonText="Masuk Sekarang"
        onClose={goToDashboard}
      />
    </div>
  );
}
