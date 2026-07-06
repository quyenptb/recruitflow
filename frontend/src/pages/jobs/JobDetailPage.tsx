import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { applicationsApi } from '../../api/applicationsApi';
import { jobsApi } from '../../api/jobsApi';
import { ErrorState, LoadingState, Lozenge, Panel, Table } from '../../components';
import { Breadcrumbs, PageHeader } from '../../layout';
import type { ApplicationResponse } from '../../types/application';
import { formatDate, getErrorMessage } from '../../utils/format';

export function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const jobQuery = useQuery({ queryKey: ['job', id], queryFn: () => jobsApi.getById(id!), enabled: Boolean(id) });
  const applicationsQuery = useQuery({ queryKey: ['job-applications', id], queryFn: () => applicationsApi.getAll({ jobId: id, page: 1, pageSize: 100 }), enabled: Boolean(id) });

  if (jobQuery.isLoading) return <LoadingState message="Loading job..." />;
  if (jobQuery.isError) return <ErrorState message={getErrorMessage(jobQuery.error)} onRetry={() => jobQuery.refetch()} />;

  const job = jobQuery.data!;
  return (
    <div className="rf-page">
      <PageHeader title={job.title} description={`${job.level} · ${job.location} · ${job.workingModel}`} breadcrumbs={<Breadcrumbs items={[{ label: 'Jobs', href: '/jobs' }, { label: job.title }]} />} />
      <div className="rf-two-col-wide">
        <Panel title="Job details">
          <dl className="rf-detail-list">
            <dt>Status</dt><dd><Lozenge>{job.status}</Lozenge></dd>
            <dt>Department</dt><dd>{job.department ?? '—'}</dd>
            <dt>Created</dt><dd>{formatDate(job.createdAt)}</dd>
            <dt>Description</dt><dd className="rf-pre-line">{job.description}</dd>
          </dl>
        </Panel>
        <Panel title="Skills">
          <h3>Required</h3><div className="rf-chip-row rf-chip-row-large">{job.requiredSkills.map((skill) => <span className="rf-chip" key={skill}>{skill}</span>)}</div>
          <h3 className="rf-mt-16">Nice to have</h3><div className="rf-chip-row rf-chip-row-large">{job.niceToHaveSkills.map((skill) => <span className="rf-chip" key={skill}>{skill}</span>)}</div>
        </Panel>
      </div>
      <Panel title="Applications for this job">
        {applicationsQuery.isLoading ? <LoadingState message="Loading applications..." /> : applicationsQuery.isError ? <ErrorState message={getErrorMessage(applicationsQuery.error)} /> : (
          <Table<ApplicationResponse>
            data={applicationsQuery.data?.items ?? []}
            getKey={(item) => item.id}
            columns={[
              { key: 'candidateName', title: 'Candidate', render: (item) => <Link className="rf-inline-link" to={`/candidates/${item.candidateId}`}>{item.candidateName}</Link> },
              { key: 'currentStage', title: 'Stage', render: (item) => <Lozenge>{item.currentStage}</Lozenge> },
              { key: 'status', title: 'Status', render: (item) => <Lozenge>{item.status}</Lozenge> },
              { key: 'appliedAt', title: 'Applied', render: (item) => formatDate(item.appliedAt) }
            ]}
          />
        )}
      </Panel>
    </div>
  );
}
