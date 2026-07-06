import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { applicationsApi } from '../../api/applicationsApi';
import { candidatesApi } from '../../api/candidatesApi';
import { jobsApi } from '../../api/jobsApi';
import { Button, ErrorState, FormField, LoadingState, Panel } from '../../components';
import { Breadcrumbs, PageHeader } from '../../layout';
import { getErrorMessage } from '../../utils/format';

const schema = z.object({ candidateId: z.string().uuid(), jobOpeningId: z.string().uuid() });
type FormValues = z.infer<typeof schema>;

export function CreateApplicationPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const candidatesQuery = useQuery({ queryKey: ['candidates-options'], queryFn: () => candidatesApi.getAll({ page: 1, pageSize: 100 }) });
  const jobsQuery = useQuery({ queryKey: ['jobs-options'], queryFn: () => jobsApi.getAll({ page: 1, pageSize: 100, status: 'Open' }) });
  const form = useForm<FormValues>({ resolver: zodResolver(schema) });
  const mutation = useMutation({ mutationFn: applicationsApi.create, onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['applications'] }); navigate('/applications'); } });

  const isLoading = candidatesQuery.isLoading || jobsQuery.isLoading;
  const loadError = candidatesQuery.error || jobsQuery.error;

  return (
    <div className="rf-page rf-narrow-page">
      <PageHeader title="Create application" breadcrumbs={<Breadcrumbs items={[{ label: 'Applications', href: '/applications' }, { label: 'Create' }]} />} />
      {isLoading ? <LoadingState message="Loading options..." /> : loadError ? <ErrorState message={getErrorMessage(loadError)} /> : (
        <Panel>
          {mutation.isError && <div className="rf-alert rf-alert-danger">{mutation.error.message}</div>}
          <form className="rf-form-stack" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
            <FormField label="Candidate" error={form.formState.errors.candidateId?.message} required>
              <select className="rf-select" {...form.register('candidateId')}><option value="">Select candidate</option>{candidatesQuery.data!.items.map((c) => <option key={c.id} value={c.id}>{c.fullName} — {c.email}</option>)}</select>
            </FormField>
            <FormField label="Job" error={form.formState.errors.jobOpeningId?.message} required>
              <select className="rf-select" {...form.register('jobOpeningId')}><option value="">Select job</option>{jobsQuery.data!.items.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}</select>
            </FormField>
            <div className="rf-form-actions"><Button type="button" appearance="subtle" onClick={() => navigate('/applications')}>Cancel</Button><Button type="submit" appearance="primary" isLoading={mutation.isPending}>Create application</Button></div>
          </form>
        </Panel>
      )}
    </div>
  );
}
