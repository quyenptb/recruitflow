import type { PageQuery } from './api';

export type InterviewType = 'HRScreening' | 'Technical' | 'Final' | 'CultureFit';
export type InterviewStatus = 'Scheduled' | 'Completed' | 'Cancelled' | 'NoShow';
export type InterviewResult = 'Passed' | 'Failed' | 'NeedsDiscussion';
export type Recommendation = 'StrongHire' | 'Hire' | 'LeanHire' | 'LeanNoHire' | 'NoHire';

export type InterviewResponse = {
  id: string;
  applicationId: string;
  candidateName: string;
  jobTitle: string;
  interviewerId: string;
  interviewerName: string;
  scheduledAt: string;
  durationMinutes: number;
  interviewType: InterviewType;
  locationOrMeetingLink?: string | null;
  status: InterviewStatus;
  result?: InterviewResult | null;
};

export type ScheduleInterviewRequest = {
  applicationId: string;
  interviewerId: string;
  scheduledAt: string;
  durationMinutes: number;
  interviewType: InterviewType;
  locationOrMeetingLink?: string | null;
};

export type SubmitFeedbackRequest = {
  technicalScore: number;
  communicationScore: number;
  problemSolvingScore: number;
  cultureFitScore: number;
  overallRecommendation: Recommendation;
  strengths: string;
  concerns?: string | null;
  detailedNotes: string;
  result: InterviewResult;
};

export type InterviewQuery = PageQuery & {
  interviewerId?: string;
  status?: InterviewStatus | '';
  from?: string;
  to?: string;
};
