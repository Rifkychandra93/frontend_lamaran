"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Lock, Loader2, ArrowRight, CheckCircle2, XCircle } from "lucide-react";
import { Skeleton } from "@/components/shared/Skeleton";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type PageState =
  | "loading"
  | "ready"
  | "submitting"
  | "success"
  | "invalid"
  | "error";

export default function VerifyPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [pageState, setPageState] = useState<PageState>("loading");
  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!token) {
      setPageState("invalid");
      return;
    }

    async function checkToken() {
      try {
        const response = await fetch(`${API_URL}/auth/verify/${token}`);
        const result = await response.json();

        if (!response.ok) {
          setPageState(result.message?.includes("sudah diverifikasi") ? "invalid" : "invalid");
          return;
        }

        setAdminName(result.data.name);
        setAdminEmail(result.data.email);
        setPageState("ready");
      } catch {
        setPageState("error");
      }
    }

    checkToken();
  }, [token]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError("");

    if (password !== confirmPassword) {
      setFormError("Konfirmasi password tidak cocok");
      return;
    }

    if (password.length < 6) {
      setFormError("Password minimal 6 karakter");
      return;
    }

    setPageState("submitting");

    try {
      const response = await fetch(`${API_URL}/auth/verify/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const result = await response.json();

      if (!response.ok) {
        setFormError(result.message || "Gagal mengaktifkan akun");
        setPageState("ready");
        return;
      }

      setPageState("success");

      setTimeout(() => {
        router.push("/admin/login");
      }, 3000);
    } catch {
      setFormError("Terjadi kesalahan, coba lagi");
      setPageState("ready");
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-6 text-slate-900">
      <div className="w-full max-w-md my-auto">

        {pageState === "loading" && (
          <div className="rounded-3xl border border-slate-200 bg-white shadow-xl p-8 sm:p-10 space-y-5">
            <div className="space-y-2">
              <Skeleton className="h-6 w-36 rounded-full" />
              <Skeleton className="h-7 w-56" />
              <Skeleton className="h-3.5 w-full" />
            </div>
            <div className="space-y-3 pt-2">
              <Skeleton className="h-11 w-full rounded-xl" />
              <Skeleton className="h-11 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
          </div>
        )}

        {pageState === "invalid" && (
          <div className="rounded-3xl border border-rose-200 bg-white shadow-xl p-10 text-center space-y-4">
            <XCircle className="mx-auto h-12 w-12 text-rose-500" />
            <h1 className="text-xl font-extrabold text-slate-900">
              Link Tidak Valid
            </h1>
            <p className="text-sm text-slate-500">
              Link aktivasi ini tidak valid, sudah digunakan, atau sudah
              kedaluwarsa. Hubungi admin yang mengundang Anda untuk mendapatkan
              link baru.
            </p>
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition"
            >
              Ke Halaman Login
            </Link>
          </div>
        )}

        {pageState === "error" && (
          <div className="rounded-3xl border border-slate-200 bg-white shadow-xl p-10 text-center space-y-4">
            <XCircle className="mx-auto h-12 w-12 text-slate-400" />
            <h1 className="text-xl font-extrabold text-slate-900">
              Terjadi Kesalahan
            </h1>
            <p className="text-sm text-slate-500">
              Tidak dapat terhubung ke server. Pastikan koneksi internet Anda
              stabil lalu coba muat ulang halaman.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition"
            >
              Muat Ulang
            </button>
          </div>
        )}

        {pageState === "success" && (
          <div className="rounded-3xl border border-emerald-200 bg-white shadow-xl p-10 text-center space-y-4">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
            <h1 className="text-xl font-extrabold text-slate-900">
              Akun Berhasil Diaktifkan!
            </h1>
            <p className="text-sm text-slate-500">
              Akun admin Anda sudah aktif. Mengalihkan ke halaman login dalam
              beberapa detik...
            </p>
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition"
            >
              Login Sekarang
            </Link>
          </div>
        )}

        {(pageState === "ready" || pageState === "submitting") && (
          <div className="rounded-3xl border border-slate-200 bg-white shadow-xl overflow-hidden">
            <div className="bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-800 p-8 text-white text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-white/20">
                <Lock className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-xl font-extrabold">Aktivasi Akun Admin</h1>
              <p className="mt-1 text-sm text-blue-100">
                ATS Recruitment System
              </p>
            </div>

            <div className="p-8">
              <div className="mb-6 rounded-xl bg-blue-50 border border-blue-100 p-4">
                <p className="text-xs text-blue-700 font-medium">
                  Selamat datang,{" "}
                  <span className="font-bold">{adminName}</span>!
                </p>
                <p className="text-xs text-blue-600 mt-0.5">
                  Email: {adminEmail}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Buat password untuk mengaktifkan akun admin Anda.
                </p>
              </div>

              {formError && (
                <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3">
                  <p className="text-xs font-semibold text-rose-700">
                    {formError}
                  </p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="new-password"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700"
                  >
                    Password Baru
                  </label>
                  <div className="relative flex items-center">
                    <Lock className="absolute left-3.5 h-4 w-4 text-slate-400" />
                    <input
                      id="new-password"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimal 6 karakter"
                      className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="confirm-password"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700"
                  >
                    Konfirmasi Password
                  </label>
                  <div className="relative flex items-center">
                    <Lock className="absolute left-3.5 h-4 w-4 text-slate-400" />
                    <input
                      id="confirm-password"
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Ulangi password di atas"
                      className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={pageState === "submitting"}
                  className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-blue-500/20 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-60 transition"
                >
                  {pageState === "submitting" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Mengaktifkan Akun...
                    </>
                  ) : (
                    <>
                      Aktifkan Akun Saya
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
