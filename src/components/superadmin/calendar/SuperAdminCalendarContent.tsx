"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import SuperAdminSidebar from "@/components/superadmin/dashboard/SuperAdminSidebar";
import CalendarHeader from "@/components/calendar/CalendarHeader";
import CalendarGridView from "@/components/calendar/CalendarGridView";
import CalendarWeekView from "@/components/calendar/CalendarWeekView";
import CalendarAgendaView from "@/components/calendar/CalendarAgendaView";
import InterviewDetailModal from "@/components/calendar/InterviewDetailModal";
import InterviewScheduleModal from "@/components/calendar/InterviewScheduleModal";
import { CalendarGridSkeleton } from "@/components/shared/Skeleton";
import { InterviewEvent, JobInfo, CalendarViewMode } from "@/components/calendar/types";
import { API_URL } from "@/lib/api";
import { getAuthToken, clearAuthToken, getAdminRole } from "@/lib/auth";
import { fetchWithCache, getCachedData, invalidateCache } from "@/lib/dataCache";

export default function SuperAdminCalendarContent() {
  const router = useRouter();
  const jobsUrl = `${API_URL}/jobs`;
  const interviewsUrl = `${API_URL}/interviews`;

  const [events, setEvents] = useState<InterviewEvent[]>(() => {
    const cached = getCachedData<{ data?: InterviewEvent[] }>(interviewsUrl, getAuthToken());
    return cached?.data || [];
  });
  const [jobs, setJobs] = useState<JobInfo[]>(() => {
    const cached = getCachedData<{ data?: JobInfo[] }>(jobsUrl, getAuthToken());
    return cached?.data || [];
  });
  const [loading, setLoading] = useState<boolean>(() => {
    return !getCachedData(interviewsUrl, getAuthToken());
  });

  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [viewMode, setViewMode] = useState<CalendarViewMode>("month");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedJobId, setSelectedJobId] = useState<string>("ALL");
  const [selectedEvent, setSelectedEvent] = useState<InterviewEvent | null>(null);
  const [showDetailModal, setShowDetailModal] = useState<boolean>(false);
  const [showScheduleModal, setShowScheduleModal] = useState<boolean>(false);
  const [scheduleModalDate, setScheduleModalDate] = useState<Date | null>(null);
  const [editingEvent, setEditingEvent] = useState<InterviewEvent | null>(null);

  const handleLogout = () => {
    clearAuthToken();
    router.push("/admin/login");
  };

  const fetchData = useCallback(async (forceRefresh = false) => {
    try {
      const token = getAuthToken();

      if (!token) {
        router.push("/admin/login");
        return;
      }

      if (!getCachedData(interviewsUrl, token)) {
        setLoading(true);
      }

      const [jobsData, interviewsData] = await Promise.all([
        fetchWithCache<{ success?: boolean; data?: JobInfo[] }>(jobsUrl, {
          token,
          force: forceRefresh,
        }).catch(() => null),
        fetchWithCache<{ success?: boolean; data?: InterviewEvent[] }>(interviewsUrl, {
          token,
          force: forceRefresh,
        }),
      ]);

      if (jobsData?.success) {
        setJobs(jobsData.data || []);
      }

      if (interviewsData?.success) {
        setEvents(interviewsData.data || []);
      }
    } catch (err: unknown) {
      const status = (err as { status?: number })?.status;
      if (status === 401) {
        clearAuthToken();
        router.push("/admin/login");
        return;
      }
      console.error("Gagal memuat data kalender:", err);
    } finally {
      setLoading(false);
    }
  }, [router, jobsUrl, interviewsUrl]);

  useEffect(() => {
    const role = getAdminRole();
    if (role && role !== "SUPER_ADMIN") {
      router.replace("/admin/calendar");
      return;
    }
    const token = getAuthToken();
    fetchData(Boolean(getCachedData(interviewsUrl, token)));
  }, [fetchData, router, interviewsUrl]);

  const handlePrevMonth = () => {
    setCurrentDate((prev) => {
      const next = new Date(prev);
      if (viewMode === "month") next.setMonth(next.getMonth() - 1);
      else if (viewMode === "week") next.setDate(next.getDate() - 7);
      return next;
    });
  };

  const handleNextMonth = () => {
    setCurrentDate((prev) => {
      const next = new Date(prev);
      if (viewMode === "month") next.setMonth(next.getMonth() + 1);
      else if (viewMode === "week") next.setDate(next.getDate() + 7);
      return next;
    });
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const filteredEvents = events.filter((ev) => {
    const candidateName = ev.application?.cv?.name?.toLowerCase() || "";
    const jobTitle = ev.application?.job?.title?.toLowerCase() || "";
    const matchesSearch =
      searchQuery === "" ||
      candidateName.includes(searchQuery.toLowerCase()) ||
      jobTitle.includes(searchQuery.toLowerCase());

    const matchesJob =
      selectedJobId === "ALL" || ev.application?.job?.id === selectedJobId;

    return matchesSearch && matchesJob;
  });

  const handleSelectEvent = (event: InterviewEvent) => {
    setSelectedEvent(event);
    setShowDetailModal(true);
  };

  const handleSelectDateCell = (date: Date) => {
    setScheduleModalDate(date);
    setEditingEvent(null);
    setShowScheduleModal(true);
  };

  const handleOpenNewSchedule = () => {
    setScheduleModalDate(new Date());
    setEditingEvent(null);
    setShowScheduleModal(true);
  };

  const handleEditFromDetail = (event: InterviewEvent) => {
    setShowDetailModal(false);
    setEditingEvent(event);
    setScheduleModalDate(new Date(event.interviewDate));
    setShowScheduleModal(true);
  };

  const handleDeleteInterview = async (eventId: string) => {
    const token = getAuthToken();
    const res = await fetch(`${API_URL}/interviews/${eventId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.message || "Gagal menghapus interview");
    }
    invalidateCache("/interviews");
    invalidateCache("/dashboard");
    await fetchData(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      <SuperAdminSidebar onLogout={handleLogout} />

      <main className="flex-1 min-w-0 w-full overflow-y-auto">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          <CalendarHeader
            currentDate={currentDate}
            onPrevMonth={handlePrevMonth}
            onNextMonth={handleNextMonth}
            onToday={handleToday}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedJobId={selectedJobId}
            onJobFilterChange={setSelectedJobId}
            jobs={jobs}
            totalEventsCount={filteredEvents.length}
            onOpenNewSchedule={handleOpenNewSchedule}
          />

          {loading ? (
            <CalendarGridSkeleton />
          ) : (
            <>
              {viewMode === "month" && (
                <CalendarGridView
                  currentDate={currentDate}
                  events={filteredEvents}
                  onSelectEvent={handleSelectEvent}
                  onSelectDate={handleSelectDateCell}
                />
              )}

              {viewMode === "week" && (
                <CalendarWeekView
                  currentDate={currentDate}
                  events={filteredEvents}
                  onSelectEvent={handleSelectEvent}
                  onSelectDate={handleSelectDateCell}
                />
              )}

              {viewMode === "agenda" && (
                <CalendarAgendaView
                  events={filteredEvents}
                  onSelectEvent={handleSelectEvent}
                />
              )}
            </>
          )}
        </div>
      </main>

      <InterviewDetailModal
        show={showDetailModal}
        event={selectedEvent}
        onClose={() => setShowDetailModal(false)}
        onEdit={handleEditFromDetail}
        onDelete={handleDeleteInterview}
      />

      <InterviewScheduleModal
        show={showScheduleModal}
        onClose={() => setShowScheduleModal(false)}
        onSuccess={() => {
          invalidateCache("/interviews");
          invalidateCache("/dashboard");
          fetchData(true);
        }}
        initialDate={scheduleModalDate}
        editingEvent={editingEvent}
        jobs={jobs}
      />
    </div>
  );
}
