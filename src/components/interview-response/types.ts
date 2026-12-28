export interface PublicInterviewData {
  id: string;
  interviewDate: string;
  meetLink?: string | null;
  status: string;
  declineReason?: string | null;
  rescheduleStartDate?: string | null;
  rescheduleEndDate?: string | null;
  reschedulePreferredTime?: string | null;
  rescheduleNote?: string | null;
  candidateName: string;
  candidateEmail: string;
  jobTitle: string;
  applicationStatus: string;
}

export type ResponseTab = "CONFIRM" | "DECLINE" | "RESCHEDULE";
