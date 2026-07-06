import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { interviewsApi } from '../../api/interviewsApi';
import { Button, ErrorState, Input, LoadingState, Lozenge, Pagination, Table } from '../../components';
import { useAuth } from '../../features/auth/useAuth';
import { PageHeader } from '../../layout/PageHeader';
import type { InterviewResponse, InterviewStatus } from '../../types/interview';
import { formatDateTime, getErrorMessage } from '../../utils/format';
import { interviewStatuses } from '../../utils/options';

export function InterviewsPage() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<InterviewStatus | ''>('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ['interviews', { page, status, from, to }], queryFn: () => interviewsApi.getAll({ page, pageSize: 10, status, from, to }) });
  const cancelMutation = useMutation({ mutationFn: interviewsApi.cancel, onSuccess: () => queryClient.invalidateQueries({ queryKey: ['interviews'] }) });
  const canSchedule = user?.role === 'Admin' || user?.role === 'Recruiter';

  return (
    <div className="rf-page">
      <PageHeader title="Interviews" description="Review, schedule, cancel, and submit feedback." actions={canSchedule ? <Link to="/interviews/schedule"><Button appearance="primary"><Plus size={15} /> Schedule interview</Button></Link> : null} />
      <div className="rf-filter-bar">
        <select className="rf-select" value={status} onChange={(e) => { setStatus(e.target.value as InterviewStatus | ''); setPage(1); }}><option value="">All statuses</option>{interviewStatuses.map((item) => <option key={item} value={item}>{item}</option>)}</select>
        <Input type="datetime-local" value={from} onChange={(e) => setFrom(e.target.value)} />
        <Input type="datetime-local" value={to} onChange={(e) => setTo(e.target.value)} />
      </div>
      {query.isLoading ? <LoadingState message="Loading interviews..." /> : query.isError ? <ErrorState message={getErrorMessage(query.error)} onRetry={() => query.refetch()} /> : (
        <>
          <Table<InterviewResponse>
            data={query.data?.items ?? []}
            getKey={(item) => item.id}
            columns={[
              { key: 'candidateName', title: 'Candidate', render: (item) => <strong>{item.candidateName}</strong> },
              { key: 'jobTitle', title: 'Job' },
              { key: 'interviewerName', title: 'Interviewer' },
              { key: 'scheduledAt', title: 'Scheduled', render: (item) => formatDateTime(item.scheduledAt) },
              { key: 'interviewType', title: 'Type', render: (item) => <Lozenge>{item.interviewType}</Lozenge> },
              { key: 'status', title: 'Status', render: (item) => <Lozenge>{item.status}</Lozenge> },
              { key: 'result', title: 'Result', render: (item) => item.result ? <Lozenge>{item.result}</Lozenge> : '—' },
              { key: 'actions', title: '', render: (item) => <div className="rf-action-row"><Link to={`/interviews/${item.id}/feedback`}><Button appearance="subtle">Feedback</Button></Link><Button appearance="subtle" disabled={cancelMutation.isPending || item.status === 'Cancelled'} onClick={() => cancelMutation.mutate(item.id)}>Cancel</Button></div> }
            ]}
          />
          <Pagination page={query.data?.page ?? page} totalPages={query.data?.totalPages ?? 1} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
