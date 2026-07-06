import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { candidatesApi } from '../../api/candidatesApi';
import { Button, ErrorState, Input, LoadingState, Lozenge, Pagination, Table } from '../../components';
import { PageHeader } from '../../layout/PageHeader';
import type { CandidateResponse, CandidateSource, CandidateStatus } from '../../types/candidate';
import { candidateSources, candidateStatuses } from '../../utils/options';
import { formatDate, getErrorMessage } from '../../utils/format';

export function CandidatesPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<CandidateStatus | ''>('');
  const [source, setSource] = useState<CandidateSource | ''>('');
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ['candidates', { page, search, status, source }], queryFn: () => candidatesApi.getAll({ page, pageSize: 10, search, status, source }) });
  const archiveMutation = useMutation({ mutationFn: candidatesApi.archive, onSuccess: () => queryClient.invalidateQueries({ queryKey: ['candidates'] }) });

  return (
    <div className="rf-page">
      <PageHeader title="Candidates" description="Search, create, and archive candidate profiles." actions={<Link to="/candidates/create"><Button appearance="primary"><Plus size={15} /> Create candidate</Button></Link>} />
      <div className="rf-filter-bar">
        <Input placeholder="Search candidates..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        <select className="rf-select" value={status} onChange={(e) => { setStatus(e.target.value as CandidateStatus | ''); setPage(1); }}><option value="">All statuses</option>{candidateStatuses.map((item) => <option key={item} value={item}>{item}</option>)}</select>
        <select className="rf-select" value={source} onChange={(e) => { setSource(e.target.value as CandidateSource | ''); setPage(1); }}><option value="">All sources</option>{candidateSources.map((item) => <option key={item} value={item}>{item}</option>)}</select>
      </div>

      {query.isLoading ? <LoadingState message="Loading candidates..." /> : query.isError ? <ErrorState message={getErrorMessage(query.error)} onRetry={() => query.refetch()} /> : (
        <>
          <Table<CandidateResponse>
            data={query.data?.items ?? []}
            getKey={(item) => item.id}
            columns={[
              { key: 'fullName', title: 'Candidate', render: (item) => <Link className="rf-table-link" to={`/candidates/${item.id}`}><strong>{item.fullName}</strong><span>{item.email}</span></Link> },
              { key: 'currentTitle', title: 'Title', render: (item) => item.currentTitle ?? '—' },
              { key: 'skills', title: 'Skills', render: (item) => <div className="rf-chip-row">{item.skills.slice(0, 4).map((skill) => <span className="rf-chip" key={skill}>{skill}</span>)}</div> },
              { key: 'source', title: 'Source', render: (item) => <Lozenge>{item.source}</Lozenge> },
              { key: 'status', title: 'Status', render: (item) => <Lozenge>{item.status}</Lozenge> },
              { key: 'createdAt', title: 'Created', render: (item) => formatDate(item.createdAt) },
              { key: 'actions', title: '', render: (item) => <Button appearance="subtle" disabled={archiveMutation.isPending} onClick={() => archiveMutation.mutate(item.id)}>Archive</Button> }
            ]}
          />
          <Pagination page={query.data?.page ?? page} totalPages={query.data?.totalPages ?? 1} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
