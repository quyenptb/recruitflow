import type { PageQuery } from './api';

export type ApplicationStage = 'Applied' | 'Screening' | 'TechnicalInterview' | 'FinalInterview' | 'Offer' | 'Hired' | 'Rejected';
export type ApplicationStatus = 'Active' | 'Withdrawn' | 'Rejected' | 'Hired';

export type ApplicationResponse = {
  id: string;
  candidateId: string;
  candidateName: string;
  jobOpeningId: string;
  jobTitle: string;
  currentStage: ApplicationStage;
  status: ApplicationStatus;
  appliedAt: string;
  rejectedReason?: string | null;
  lastStageChangedAt: string;
};

export type CreateApplicationRequest = {
  candidateId: string;
  jobOpeningId: string;
};

export type MoveStageRequest = {
  targetStage: ApplicationStage;
  reason?: string | null;
};

export type ApplicationQuery = PageQuery & {
  search?: string;
  stage?: ApplicationStage | '';
  status?: ApplicationStatus | '';
  jobId?: string;
};
