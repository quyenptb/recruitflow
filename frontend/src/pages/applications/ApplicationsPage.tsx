import { useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { applicationsApi } from '../../api/applicationsApi';
import { Button, ErrorState, Input, LoadingState, Lozenge, Pagination, Table } from '../../components';
import { PageHeader } from '../../layout/PageHeader';
import type { ApplicationResponse, ApplicationStage, ApplicationStatus } from '../../types/application';
import { formatDate, getErrorMessage } from '../../utils/format';
import { applicationStages, applicationStatuses } from '../../utils/options';

export function ApplicationsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [stage, setStage] = useState<ApplicationStage | ''>('');
  const [status, setStatus] = useState<ApplicationStatus | ''>('');
  const query = useQuery({ queryKey: ['applications', { page, search, stage, status }], queryFn: () => applicationsApi.getAll({ page, pageSize: 10, search, stage, status }) });

  return (
    <div className="rf-page">
      <PageHeader title="Applications" description="Track candidate progress across recruitment stages." actions={<Link to="/applications/create"><Button appearance="primary"><Plus size={15} /> Create application</Button></Link>} />
      <div className="rf-filter-bar">
        <Input placeholder="Search applications..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        <select className="rf-select" value={stage} onChange={(e) => { setStage(e.target.value as ApplicationStage | ''); setPage(1); }}><option value="">All stages</option>{applicationStages.map((item) => <option key={item} value={item}>{item}</option>)}</select>
        <select className="rf-select" value={status} onChange={(e) => { setStatus(e.target.value as ApplicationStatus | ''); setPage(1); }}><option value="">All statuses</option>{applicationStatuses.map((item) => <option key={item} value={item}>{item}</option>)}</select>
      </div>
      {query.isLoading ? <LoadingState message="Loading applications..." /> : query.isError ? <ErrorState message={getErrorMessage(query.error)} onRetry={() => query.refetch()} /> : (
        <>
          <Table<ApplicationResponse>
            data={query.data?.items ?? []}
            getKey={(item) => item.id}
            columns={[
              { key: 'candidateName', title: 'Candidate', render: (item) => <Link className="rf-inline-link" to={`/candidates/${item.candidateId}`}>{item.candidateName}</Link> },
              { key: 'jobTitle', title: 'Job', render: (item) => <Link className="rf-inline-link" to={`/jobs/${item.jobOpeningId}`}>{item.jobTitle}</Link> },
              { key: 'currentStage', title: 'Stage', render: (item) => <Lozenge>{item.currentStage}</Lozenge> },
              { key: 'status', title: 'Status', render: (item) => <Lozenge>{item.status}</Lozenge> },
              { key: 'appliedAt', title: 'Applied', render: (item) => formatDate(item.appliedAt) },
              { key: 'actions', title: '', render: (item) => <Link to={`/applications/${item.id}/move-stage`}><Button appearance="subtle">Move stage</Button></Link> }
            ]}
          />
          <Pagination page={query.data?.page ?? page} totalPages={query.data?.totalPages ?? 1} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
