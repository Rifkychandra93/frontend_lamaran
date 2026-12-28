"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Clock, Building2 } from "lucide-react";
import { API_URL } from "@/lib/api";
import { prefetchWithCache } from "@/lib/dataCache";

export interface Job {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  requirements: string | null;
  isActive: boolean;
  createdAt: string;
}

interface JobCardProps {
  job: Job;
}

export default function JobCard({ job }: JobCardProps) {
  const router = useRouter();
  const formattedDate = new Date(job.createdAt).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  function handlePrefetch() {
    router.prefetch(`/jobs/${job.slug}`);
    prefetchWithCache(`${API_URL}/jobs/${job.slug}`);
  }

  return (
    <article
      onMouseEnter={handlePrefetch}
      className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs hover:shadow-lg hover:border-blue-300 transition-all duration-200 group"
    >
      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 border border-blue-100">
              <Building2 className="h-4 w-4" />
            </div>
          </div>
        </div>

        <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition">
          {job.title}
        </h3>

        <div className="mt-2 flex items-center gap-4 text-xs font-medium text-slate-500">
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            {formattedDate}
          </span>
        </div>

        <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-slate-600">
          {job.description || "Tidak ada deskripsi pekerjaan khusus."}
        </p>
      </div>

      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400">
          CV di Scan secara Otomatis
        </span>
        <Link
          href={`/jobs/${job.slug}`}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-700 active:bg-blue-800 transition"
        >
          Lihat Detail
          <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </article>
  );
}
