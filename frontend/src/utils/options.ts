import type { ApplicationStage, ApplicationStatus } from '../types/application';
import type { CandidateSource, CandidateStatus } from '../types/candidate';
import type { InterviewResult, InterviewStatus, InterviewType, Recommendation } from '../types/interview';
import type { JobLevel, JobStatus, WorkingModel } from '../types/job';

export const candidateStatuses: CandidateStatus[] = ['New', 'Active', 'Hired', 'Rejected', 'Archived'];
export const candidateSources: CandidateSource[] = ['LinkedIn', 'Referral', 'JobBoard', 'CareerPage', 'Agency', 'Other'];
export const jobLevels: JobLevel[] = ['Intern', 'Fresher', 'Junior', 'Midlevel', 'Senior', 'Lead'];
export const workingModels: WorkingModel[] = ['Onsite', 'Hybrid', 'Remote'];
export const jobStatuses: JobStatus[] = ['Draft', 'Open', 'Paused', 'Closed'];
export const applicationStages: ApplicationStage[] = ['Applied', 'Screening', 'TechnicalInterview', 'FinalInterview', 'Offer', 'Hired', 'Rejected'];
export const applicationStatuses: ApplicationStatus[] = ['Active', 'Withdrawn', 'Rejected', 'Hired'];
export const interviewTypes: InterviewType[] = ['HRScreening', 'Technical', 'Final', 'CultureFit'];
export const interviewStatuses: InterviewStatus[] = ['Scheduled', 'Completed', 'Cancelled', 'NoShow'];
export const interviewResults: InterviewResult[] = ['Passed', 'Failed', 'NeedsDiscussion'];
export const recommendations: Recommendation[] = ['StrongHire', 'Hire', 'LeanHire', 'LeanNoHire', 'NoHire'];

export function optionsFrom<T extends string>(items: T[]) {
  return items.map((item) => ({ label: item, value: item }));
}
