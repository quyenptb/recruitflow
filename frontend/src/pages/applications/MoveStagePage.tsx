import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';
import { applicationsApi } from '../../api/applicationsApi';
import { Button, ErrorState, FormField, LoadingState, Panel, Textarea } from '../../components';
import { Breadcrumbs, PageHeader } from '../../layout';
import type { ApplicationStage } from '../../types/application';
import { getErrorMessage } from '../../utils/format';
import { applicationStages } from '../../utils/options';

const schema = z.object({ targetStage: z.custom<ApplicationStage>(), reason: z.string().optional() });
type FormValues = z.infer<typeof schema>;

export function MoveStagePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const appsQuery = useQuery({ queryKey: ['applications-for-move'], queryFn: () => applicationsApi.getAll({ page: 1, pageSize: 200 }) });
  const application = appsQuery.data?.items.find((item) => item.id === id);
  const form = useForm<FormValues>({ resolver: zodResolver(schema), values: { targetStage: application?.currentStage ?? 'Applied', reason: '' } });
  const mutation = useMutation({ mutationFn: (values: FormValues) => applicationsApi.moveStage(id!, { targetStage: values.targetStage, reason: values.reason || null }), onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['applications'] }); navigate('/applications'); } });

  if (appsQuery.isLoading) return <LoadingState message="Loading application..." />;
  if (appsQuery.isError) return <ErrorState message={getErrorMessage(appsQuery.error)} />;
  if (!application) return <ErrorState message="Application not found." />;

  return (
    <div className="rf-page rf-narrow-page">
      <PageHeader title="Move application stage" description={`${application.candidateName} → ${application.jobTitle}`} breadcrumbs={<Breadcrumbs items={[{ label: 'Applications', href: '/applications' }, { label: 'Move stage' }]} />} />
      <Panel>
        {mutation.isError && <div className="rf-alert rf-alert-danger">{mutation.error.message}</div>}
        <form className="rf-form-stack" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
          <FormField label="Target stage" required>
            <select className="rf-select" {...form.register('targetStage')}>{applicationStages.map((stage) => <option key={stage} value={stage}>{stage}</option>)}</select>
          </FormField>
          <FormField label="Reason" helpText="Optional. Backend remains source of truth for transition rules.">
            <Textarea rows={4} {...form.register('reason')} />
          </FormField>
          <div className="rf-form-actions"><Button type="button" appearance="subtle" onClick={() => navigate('/applications')}>Cancel</Button><Button type="submit" appearance="primary" isLoading={mutation.isPending}>Move stage</Button></div>
        </form>
      </Panel>
    </div>
  );
}
