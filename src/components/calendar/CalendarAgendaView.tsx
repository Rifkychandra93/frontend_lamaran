"use client";

import React from "react";
import { InterviewEvent } from "./types";
import { formatTime24h } from "@/lib/dateUtils";
import {
  Calendar,
  Clock,
  Video,
  ExternalLink,
  Mail,
  User,
  Briefcase,
} from "lucide-react";

interface CalendarAgendaViewProps {
  events: InterviewEvent[];
  onSelectEvent: (event: InterviewEvent) => void;
}

export default function CalendarAgendaView({
  events,
  onSelectEvent,
}: CalendarAgendaViewProps) {

  const sortedEvents = [...events].sort(
    (a, b) =>
      new Date(a.interviewDate).getTime() -
      new Date(b.interviewDate).getTime()
  );

  const groupedEvents: { [dateKey: string]: InterviewEvent[] } = {};
  sortedEvents.forEach((event) => {
    const d = new Date(event.interviewDate);
    const dateKey = d.toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    if (!groupedEvents[dateKey]) {
      groupedEvents[dateKey] = [];
    }
    groupedEvents[dateKey].push(event);
  });

  if (events.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-12 text-center flex flex-col items-center justify-center">
        <div className="h-16 w-16 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-4">
          <Calendar className="h-8 w-8" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 mb-1">
          Tidak Ada Jadwal Interview
        </h3>
        <p className="text-sm text-slate-500 max-w-sm mb-6">
          Belum ada jadwal wawancara interview yang dibuat untuk periode ini.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {Object.entries(groupedEvents).map(([dateKey, dayEvents]) => (
        <div
          key={dateKey}
          className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden"
        >
          <div className="bg-slate-50 px-5 py-3 border-b border-slate-200/80 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-blue-600" />
              <h3 className="text-sm font-bold text-slate-900 capitalize">
                {dateKey}
              </h3>
            </div>
            <span className="text-xs font-semibold text-slate-500 bg-slate-200/60 px-2.5 py-0.5 rounded-full">
              {dayEvents.length} Wawancara
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {dayEvents.map((event) => {
              const timeString = formatTime24h(event.interviewDate);

              const candidate = event.application?.cv;
              const candidateName = candidate?.name || "Kandidat Tanpa Nama";
              const candidateEmail = candidate?.email || "-";
              const jobTitle = event.application?.job?.title || "Posisi Pekerjaan";
              const initial = candidateName.charAt(0).toUpperCase();

              const stage = (event.stage || "INTERVIEW_1").toUpperCase();
              let stageLabel = "Interview 1";
              let stageBadgeClass = "bg-blue-50 text-blue-700 border-blue-200";
              
              if (stage.includes("3") || stage === "INTERVIEW_3") {
                stageLabel = "Interview 3";
                stageBadgeClass = "bg-emerald-50 text-emerald-700 border-emerald-200";
              } else if (stage.includes("2") || stage === "INTERVIEW_2") {
                stageLabel = "Interview 2";
                stageBadgeClass = "bg-purple-50 text-purple-700 border-purple-200";
              }

              return (
                <div
                  key={event.id}
                  onClick={() => onSelectEvent(event)}
                  className="p-5 hover:bg-slate-50/80 transition cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 group"
                >
                  <div className="flex items-start gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-extrabold text-base flex items-center justify-center shadow-sm shrink-0">
                      {initial}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition">
                          {candidateName}
                        </h4>
                        <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full border ${stageBadgeClass}`}>
                          {stageLabel}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                          <Briefcase className="h-3 w-3" />
                          {jobTitle}
                        </span>
                      </div>

                      <div className="flex items-center gap-4 text-xs text-slate-500 flex-wrap">
                        <span className="flex items-center gap-1 font-semibold text-slate-700">
                          <Clock className="h-3.5 w-3.5 text-blue-600" />
                          {timeString} WIB
                        </span>
                        <span className="flex items-center gap-1">
                          <User className="h-3.5 w-3.5 text-slate-400" />
                          {candidateEmail}
                        </span>
                        {event.emailSent && (
                          <span className="flex items-center gap-1 text-emerald-600 font-medium">
                            <Mail className="h-3.5 w-3.5" />
                            Email terkirim
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div
                    className="flex items-center gap-2 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {event.meetLink ? (
                      <>
                        <a
                          href={event.meetLink}
                          target="_blank"
                          rel="noreferrer"
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-xs shadow-sm hover:shadow transition flex items-center gap-1.5 cursor-pointer"
                        >
                          <Video className="h-3.5 w-3.5" />
                          Join Meet
                          <ExternalLink className="h-3 w-3 ml-0.5 opacity-80" />
                        </a>
                      </>
                    ) : (
                      <button
                        onClick={() => onSelectEvent(event)}
                        className="px-3 py-2 border border-slate-200 bg-slate-50 text-slate-600 rounded-xl text-xs font-semibold hover:bg-slate-100 transition"
                      >
                        Detail Interview
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
