export interface JobInfo {
  id: string;
  title: string;
  slug?: string;
  department?: string;
  location?: string;
}

export interface CandidateCV {
  id?: string;
  fileName?: string;
  fileUrl?: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  location?: string | null;
  summary?: string | null;
  matchScore?: number | null;
  skills?: any;
  experience?: any;
}

export interface ApplicationInfo {
  id: string;
  status: string;
  appliedAt: string;
  job: JobInfo;
  cv: CandidateCV | null;
}

export interface InterviewEvent {
  id: string;
  interviewDate: string;
  meetLink?: string | null;
  emailSent: boolean;
  stage?: string;
  status?: string;
  createdAt: string;
  applicationId: string;
  application: ApplicationInfo;
}

export type CalendarViewMode = "month" | "week" | "agenda";
