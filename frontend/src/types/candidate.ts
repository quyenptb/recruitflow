import type { PageQuery } from './api';

export type CandidateStatus = 'New' | 'Active' | 'Hired' | 'Rejected' | 'Archived';
export type CandidateSource = 'LinkedIn' | 'Referral' | 'JobBoard' | 'CareerPage' | 'Agency' | 'Other';

export type CandidateResponse = {
  id: string;
  fullName: string;
  email: string;
  phone?: string | null;
  location?: string | null;
  currentTitle?: string | null;
  yearsOfExperience?: number | null;
  skills: string[];
  cvUrl?: string | null;
  linkedInUrl?: string | null;
  portfolioUrl?: string | null;
  source: CandidateSource;
  status: CandidateStatus;
  ownerRecruiterId?: string | null;
  createdAt: string;
  updatedAt?: string | null;
};

export type CreateCandidateRequest = {
  fullName: string;
  email: string;
  phone?: string | null;
  location?: string | null;
  currentTitle?: string | null;
  yearsOfExperience?: number | null;
  skills?: string[] | null;
  cvUrl?: string | null;
  linkedInUrl?: string | null;
  portfolioUrl?: string | null;
  source: CandidateSource;
};

export type CandidateQuery = PageQuery & {
  search?: string;
  status?: CandidateStatus | '';
  source?: CandidateSource | '';
};
