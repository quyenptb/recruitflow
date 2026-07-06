import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '../layout/AppShell';
import { GuestOnly } from '../features/auth/GuestOnly';
import { RequireAuth } from '../features/auth/RequireAuth';
import { RequireRole } from '../features/auth/RequireRole';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { UnauthorizedPage } from '../pages/UnauthorizedPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { CandidatesPage } from '../pages/candidates/CandidatesPage';
import { CandidateDetailPage } from '../pages/candidates/CandidateDetailPage';
import { CreateCandidatePage } from '../pages/candidates/CreateCandidatePage';
import { JobsPage } from '../pages/jobs/JobsPage';
import { JobDetailPage } from '../pages/jobs/JobDetailPage';
import { CreateJobPage } from '../pages/jobs/CreateJobPage';
import { ApplicationsPage } from '../pages/applications/ApplicationsPage';
import { CreateApplicationPage } from '../pages/applications/CreateApplicationPage';
import { MoveStagePage } from '../pages/applications/MoveStagePage';
import { InterviewsPage } from '../pages/interviews/InterviewsPage';
import { ScheduleInterviewPage } from '../pages/interviews/ScheduleInterviewPage';
import { SubmitFeedbackPage } from '../pages/interviews/SubmitFeedbackPage';
import { SkillMatchPage } from '../pages/skill-match/SkillMatchPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<GuestOnly><LoginPage /></GuestOnly>} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route element={<RequireAuth><AppShell /></RequireAuth>}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/candidates" element={<RequireRole allowedRoles={["Admin", "Recruiter"]}><CandidatesPage /></RequireRole>} />
        <Route path="/candidates/create" element={<RequireRole allowedRoles={["Admin", "Recruiter"]}><CreateCandidatePage /></RequireRole>} />
        <Route path="/candidates/:id" element={<RequireRole allowedRoles={["Admin", "Recruiter"]}><CandidateDetailPage /></RequireRole>} />
        <Route path="/jobs" element={<JobsPage />} />
        <Route path="/jobs/create" element={<RequireRole allowedRoles={["Admin", "Recruiter"]}><CreateJobPage /></RequireRole>} />
        <Route path="/jobs/:id" element={<JobDetailPage />} />
        <Route path="/applications" element={<RequireRole allowedRoles={["Admin", "Recruiter"]}><ApplicationsPage /></RequireRole>} />
        <Route path="/applications/create" element={<RequireRole allowedRoles={["Admin", "Recruiter"]}><CreateApplicationPage /></RequireRole>} />
        <Route path="/applications/:id/move-stage" element={<RequireRole allowedRoles={["Admin", "Recruiter"]}><MoveStagePage /></RequireRole>} />
        <Route path="/interviews" element={<InterviewsPage />} />
        <Route path="/interviews/schedule" element={<RequireRole allowedRoles={["Admin", "Recruiter"]}><ScheduleInterviewPage /></RequireRole>} />
        <Route path="/interviews/:id/feedback" element={<SubmitFeedbackPage />} />
        <Route path="/skill-match" element={<SkillMatchPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
