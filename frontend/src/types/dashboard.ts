export type StageCountDto = {
  stage: string;
  count: number;
};

export type UpcomingInterviewDto = {
  id: string;
  candidateName?: string | null;
  jobTitle?: string | null;
  interviewerName?: string | null;
  scheduledAt: string;
  durationMinutes: number;
  interviewType: string;
  status: string;
};

export type DashboardSummaryResponse = {
  openJobs: number;
  activeCandidates: number;
  activeApplications: number;
  interviewsThisWeek: number;
  applicationsByStage: StageCountDto[];
  recentCandidates: unknown[];
  upcomingInterviews: UpcomingInterviewDto[];
};
