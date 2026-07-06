import { useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { jobsApi } from '../../api/jobsApi';
import { Button, ErrorState, Input, LoadingState, Lozenge, Pagination, Table } from '../../components';
import { useAuth } from '../../features/auth/useAuth';
import { PageHeader } from '../../layout/PageHeader';
import type { JobLevel, JobOpeningResponse, JobStatus } from '../../types/job';
import { formatDate, getErrorMessage } from '../../utils/format';
import { jobLevels, jobStatuses } from '../../utils/options';

export function JobsPage() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<JobStatus | ''>('');
  const [level, setLevel] = useState<JobLevel | ''>('');
  const query = useQuery({ queryKey: ['jobs', { page, search, status, level }], queryFn: () => jobsApi.getAll({ page, pageSize: 10, search, status, level }) });
  const canCreate = user?.role === 'Admin' || user?.role === 'Recruiter';

  return (
    <div className="rf-page">
      <PageHeader title="Jobs" description="Open and historical requisitions." actions={canCreate ? <Link to="/jobs/create"><Button appearance="primary"><Plus size={15} /> Create job</Button></Link> : null} />
      <div className="rf-filter-bar">
        <Input placeholder="Search jobs..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        <select className="rf-select" value={status} onChange={(e) => { setStatus(e.target.value as JobStatus | ''); setPage(1); }}><option value="">All statuses</option>{jobStatuses.map((item) => <option key={item} value={item}>{item}</option>)}</select>
        <select className="rf-select" value={level} onChange={(e) => { setLevel(e.target.value as JobLevel | ''); setPage(1); }}><option value="">All levels</option>{jobLevels.map((item) => <option key={item} value={item}>{item}</option>)}</select>
      </div>
      {query.isLoading ? <LoadingState message="Loading jobs..." /> : query.isError ? <ErrorState message={getErrorMessage(query.error)} onRetry={() => query.refetch()} /> : (
        <>
          <Table<JobOpeningResponse>
            data={query.data?.items ?? []}
            getKey={(item) => item.id}
            columns={[
              { key: 'title', title: 'Job', render: (item) => <Link className="rf-table-link" to={`/jobs/${item.id}`}><strong>{item.title}</strong><span>{item.department ?? 'General'}</span></Link> },
              { key: 'level', title: 'Level', render: (item) => <Lozenge>{item.level}</Lozenge> },
              { key: 'location', title: 'Location' },
              { key: 'workingModel', title: 'Model', render: (item) => <Lozenge>{item.workingModel}</Lozenge> },
              { key: 'status', title: 'Status', render: (item) => <Lozenge>{item.status}</Lozenge> },
              { key: 'createdAt', title: 'Created', render: (item) => formatDate(item.createdAt) }
            ]}
          />
          <Pagination page={query.data?.page ?? page} totalPages={query.data?.totalPages ?? 1} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
