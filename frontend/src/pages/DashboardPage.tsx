import { useQuery } from '@tanstack/react-query';
import { Briefcase, CalendarDays, GitBranch, Users } from 'lucide-react';
import { dashboardApi } from '../api/dashboardApi';
import { ErrorState, LoadingState, Lozenge, Panel, Table } from '../components';
import { PageHeader } from '../layout/PageHeader';
import type { UpcomingInterviewDto } from '../types/dashboard';
import { formatDateTime, getErrorMessage } from '../utils/format';

export function DashboardPage() {
  const summaryQuery = useQuery({ queryKey: ['dashboard-summary'], queryFn: dashboardApi.getSummary });

  if (summaryQuery.isLoading) return <LoadingState message="Loading dashboard..." />;
  if (summaryQuery.isError) return <ErrorState message={getErrorMessage(summaryQuery.error)} onRetry={() => summaryQuery.refetch()} />;

  const summary = summaryQuery.data!;
  const metrics = [
    { label: 'Open jobs', value: summary.openJobs, icon: <Briefcase size={18} /> },
    { label: 'Active candidates', value: summary.activeCandidates, icon: <Users size={18} /> },
    { label: 'Active applications', value: summary.activeApplications, icon: <GitBranch size={18} /> },
    { label: 'Interviews this week', value: summary.interviewsThisWeek, icon: <CalendarDays size={18} /> }
  ];

  return (
    <div className="rf-page">
      <PageHeader title="Dashboard" description="Overview of recruiting operations and upcoming interview activity." />
      <div className="rf-metric-grid">
        {metrics.map((metric) => (
          <div className="rf-metric-card" key={metric.label}>
            <span className="rf-metric-icon">{metric.icon}</span>
            <div><strong>{metric.value}</strong><span>{metric.label}</span></div>
          </div>
        ))}
      </div>

      <div className="rf-two-col">
        <Panel title="Applications by stage">
          <div className="rf-stage-list">
            {summary.applicationsByStage.map((stage) => (
              <div className="rf-stage-row" key={stage.stage}><Lozenge>{stage.stage}</Lozenge><strong>{stage.count}</strong></div>
            ))}
          </div>
        </Panel>
        <Panel title="Upcoming interviews">
          <Table<UpcomingInterviewDto>
            data={summary.upcomingInterviews}
            getKey={(item) => item.id}
            columns={[
              { key: 'candidateName', title: 'Candidate', render: (item) => item.candidateName ?? '—' },
              { key: 'jobTitle', title: 'Job', render: (item) => item.jobTitle ?? '—' },
              { key: 'scheduledAt', title: 'Time', render: (item) => formatDateTime(item.scheduledAt) },
              { key: 'status', title: 'Status', render: (item) => <Lozenge>{item.status}</Lozenge> }
            ]}
          />
        </Panel>
      </div>
    </div>
  );
}
