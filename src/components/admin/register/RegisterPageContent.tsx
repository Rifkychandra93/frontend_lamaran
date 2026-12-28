"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Alert from "@/components/shared/Alert";
import { ShieldCheck, Mail, Lock, User, ArrowRight, Loader2, Briefcase } from "lucide-react";

export default function RegisterPageContent() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (password !== confirmPassword) {
      setError("Konfirmasi password tidak cocok dengan password di atas");
      return;
    }

    if (password.length < 6) {
      setError("Password harus berisi minimal 6 karakter");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            email,
            password,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Pendaftaran akun admin gagal");
      }

      setSuccess("Akun admin berhasil didaftarkan! Mengalihkan ke halaman login...");

      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");

      setTimeout(() => {
        router.push("/admin/login");
      }, 1200);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat mendaftarkan akun"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-6 text-slate-900">
      <div className="w-full max-w-4xl grid overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200 bg-white shadow-xl md:grid-cols-2 my-auto">
        <div className="hidden md:flex flex-col justify-between bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-800 p-10 text-white relative overflow-hidden">
          <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl" />

          <div className="relative z-10">
            <Link href="/" className="inline-flex items-center gap-2 rounded-xl bg-white/10 backdrop-blur-md px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20 transition">
              <Briefcase className="h-4 w-4" />
              Kembali ke Portal Karier
            </Link>

            <h1 className="mt-12 text-3xl font-extrabold leading-tight tracking-tight">
              Bergabunglah mengelola sistem rekrutmen perusahaan.
            </h1>

            <p className="mt-4 text-sm leading-relaxed text-blue-100">
              Buat akun administrator baru untuk mengakses panel kelola lowongan, kandidat, dan fitur export data.
            </p>
          </div>

          <div className="relative z-10 pt-8 border-t border-blue-500/30 flex items-center gap-3">
            <img
              src="/logo-fps.png"
              alt="Logo FPS"
              className="h-10 w-10 object-contain rounded-xl bg-white p-1 shrink-0"
            />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-200">
                Registrasi Admin
              </p>
              <p className="text-xs text-blue-100">ATS Recruitment System</p>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-bold text-blue-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              Buat Akun Admin
            </span>
            <h2 className="mt-3 text-2xl font-extrabold text-slate-900">
              Daftar Akun Baru
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Lengkapi formulir di bawah ini untuk membuat akun admin.
            </p>
          </div>

          {error && <Alert type="error" message={error} className="mb-4" />}
          {success && <Alert type="success" message={success} className="mb-4" />}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label
                htmlFor="name"
                className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-700"
              >
                Nama Lengkap
              </label>
              <div className="relative flex items-center">
                <User className="absolute left-3.5 h-4 w-4 text-slate-400" />
                <input
                  id="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama lengkap admin"
                  className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 shadow-2xs outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-700"
              >
                Email
              </label>
              <div className="relative flex items-center">
                <Mail className="absolute left-3.5 h-4 w-4 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@perusahaan.com"
                  className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 shadow-2xs outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-700"
              >
                Password
              </label>
              <div className="relative flex items-center">
                <Lock className="absolute left-3.5 h-4 w-4 text-slate-400" />
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 shadow-2xs outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-700"
              >
                Konfirmasi Password
              </label>
              <div className="relative flex items-center">
                <Lock className="absolute left-3.5 h-4 w-4 text-slate-400" />
                <input
                  id="confirmPassword"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi password di atas"
                  className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 shadow-2xs outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-blue-500/20 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 transition"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Mendaftarkan Akun...
                </>
              ) : (
                <>
                  Daftar Akun Admin
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-500">
            Sudah punya akun admin?{" "}
            <Link
              href="/admin/login"
              className="font-bold text-blue-600 hover:text-blue-700 underline"
            >
              Login di sini
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
