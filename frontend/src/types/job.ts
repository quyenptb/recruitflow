import type { PageQuery } from './api';

export type JobLevel = 'Intern' | 'Fresher' | 'Junior' | 'Midlevel' | 'Senior' | 'Lead';
export type WorkingModel = 'Onsite' | 'Hybrid' | 'Remote';
export type JobStatus = 'Draft' | 'Open' | 'Paused' | 'Closed';

export type JobOpeningResponse = {
  id: string;
  title: string;
  department?: string | null;
  level: JobLevel;
  location: string;
  workingModel: WorkingModel;
  description: string;
  requiredSkills: string[];
  niceToHaveSkills: string[];
  status: JobStatus;
  createdById: string;
  createdAt: string;
  closedAt?: string | null;
};

export type CreateJobRequest = {
  title: string;
  department?: string | null;
  level: JobLevel;
  location: string;
  workingModel: WorkingModel;
  description: string;
  requiredSkills?: string[] | null;
  niceToHaveSkills?: string[] | null;
  status: JobStatus;
};

export type JobQuery = PageQuery & {
  search?: string;
  status?: JobStatus | '';
  level?: JobLevel | '';
};
