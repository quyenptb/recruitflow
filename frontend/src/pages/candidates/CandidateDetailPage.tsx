import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { candidatesApi } from '../../api/candidatesApi';
import { ErrorState, LoadingState, Lozenge, Panel } from '../../components';
import { Breadcrumbs, PageHeader } from '../../layout';
import { formatDate, getErrorMessage } from '../../utils/format';

export function CandidateDetailPage() {
  const { id } = useParams<{ id: string }>();
  const query = useQuery({ queryKey: ['candidate', id], queryFn: () => candidatesApi.getById(id!), enabled: Boolean(id) });

  if (query.isLoading) return <LoadingState message="Loading candidate..." />;
  if (query.isError) return <ErrorState message={getErrorMessage(query.error)} onRetry={() => query.refetch()} />;

  const candidate = query.data!;
  return (
    <div className="rf-page">
      <PageHeader title={candidate.fullName} description={candidate.currentTitle ?? 'Candidate profile'} breadcrumbs={<Breadcrumbs items={[{ label: 'Candidates', href: '/candidates' }, { label: candidate.fullName }]} />} />
      <div className="rf-two-col-wide">
        <Panel title="Profile">
          <dl className="rf-detail-list">
            <dt>Email</dt><dd>{candidate.email}</dd>
            <dt>Phone</dt><dd>{candidate.phone ?? '—'}</dd>
            <dt>Location</dt><dd>{candidate.location ?? '—'}</dd>
            <dt>Experience</dt><dd>{candidate.yearsOfExperience ?? '—'} years</dd>
            <dt>Source</dt><dd><Lozenge>{candidate.source}</Lozenge></dd>
            <dt>Status</dt><dd><Lozenge>{candidate.status}</Lozenge></dd>
            <dt>Created</dt><dd>{formatDate(candidate.createdAt)}</dd>
          </dl>
        </Panel>
        <Panel title="Skills and links">
          <div className="rf-chip-row rf-chip-row-large">{candidate.skills.map((skill) => <span className="rf-chip" key={skill}>{skill}</span>)}</div>
          <dl className="rf-detail-list rf-mt-16">
            <dt>CV</dt><dd>{candidate.cvUrl ? <a href={candidate.cvUrl} target="_blank" rel="noreferrer">Open CV</a> : '—'}</dd>
            <dt>LinkedIn</dt><dd>{candidate.linkedInUrl ? <a href={candidate.linkedInUrl} target="_blank" rel="noreferrer">Open LinkedIn</a> : '—'}</dd>
            <dt>Portfolio</dt><dd>{candidate.portfolioUrl ? <a href={candidate.portfolioUrl} target="_blank" rel="noreferrer">Open portfolio</a> : '—'}</dd>
          </dl>
        </Panel>
      </div>
    </div>
  );
}
