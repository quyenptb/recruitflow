import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { applicationsApi } from '../../api/applicationsApi';
import { interviewsApi } from '../../api/interviewsApi';
import { Button, ErrorState, FormField, Input, LoadingState, Panel } from '../../components';
import { Breadcrumbs, PageHeader } from '../../layout';
import type { InterviewType } from '../../types/interview';
import { getErrorMessage, toLocalDateTimeInput } from '../../utils/format';
import { interviewTypes } from '../../utils/options';

const schema = z.object({
  applicationId: z.string().uuid(),
  interviewerId: z.string().uuid('Paste a valid interviewer user ID.'),
  scheduledAt: z.string().min(1),
  durationMinutes: z.coerce.number().min(15).max(180),
  interviewType: z.custom<InterviewType>(),
  locationOrMeetingLink: z.string().optional()
});
type FormValues = z.infer<typeof schema>;

export function ScheduleInterviewPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const applicationsQuery = useQuery({ queryKey: ['applications-options'], queryFn: () => applicationsApi.getAll({ page: 1, pageSize: 100 }) });
  const interviewsQuery = useQuery({ queryKey: ['interviewers-from-interviews'], queryFn: () => interviewsApi.getAll({ page: 1, pageSize: 100 }) });
  const interviewerOptions = Array.from(new Map((interviewsQuery.data?.items ?? []).map((i) => [i.interviewerId, i.interviewerName])).entries());
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { scheduledAt: toLocalDateTimeInput(), durationMinutes: 60, interviewType: 'Technical' } });
  const mutation = useMutation({ mutationFn: interviewsApi.schedule, onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['interviews'] }); navigate('/interviews'); } });

  if (applicationsQuery.isLoading || interviewsQuery.isLoading) return <LoadingState message="Loading schedule options..." />;
  if (applicationsQuery.error || interviewsQuery.error) return <ErrorState message={getErrorMessage(applicationsQuery.error ?? interviewsQuery.error)} />;

  return (
    <div className="rf-page rf-narrow-page">
      <PageHeader title="Schedule interview" breadcrumbs={<Breadcrumbs items={[{ label: 'Interviews', href: '/interviews' }, { label: 'Schedule' }]} />} />
      <Panel>
        {mutation.isError && <div className="rf-alert rf-alert-danger">{mutation.error.message}</div>}
        <form className="rf-form-stack" onSubmit={form.handleSubmit((values) => mutation.mutate({ ...values, scheduledAt: new Date(values.scheduledAt).toISOString(), locationOrMeetingLink: values.locationOrMeetingLink || null }))}>
          <FormField label="Application" error={form.formState.errors.applicationId?.message} required><select className="rf-select" {...form.register('applicationId')}><option value="">Select application</option>{applicationsQuery.data!.items.map((a) => <option key={a.id} value={a.id}>{a.candidateName} — {a.jobTitle}</option>)}</select></FormField>
          <FormField label="Interviewer" error={form.formState.errors.interviewerId?.message} required helpText="There is no Users endpoint, so this list is inferred from existing interviews."><select className="rf-select" {...form.register('interviewerId')}><option value="">Select interviewer</option>{interviewerOptions.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></FormField>
          <FormField label="Scheduled at" error={form.formState.errors.scheduledAt?.message} required><Input type="datetime-local" {...form.register('scheduledAt')} /></FormField>
          <FormField label="Duration minutes" error={form.formState.errors.durationMinutes?.message} required><Input type="number" min={15} max={180} {...form.register('durationMinutes')} /></FormField>
          <FormField label="Type"><select className="rf-select" {...form.register('interviewType')}>{interviewTypes.map((type) => <option key={type} value={type}>{type}</option>)}</select></FormField>
          <FormField label="Location or meeting link"><Input {...form.register('locationOrMeetingLink')} /></FormField>
          <div className="rf-form-actions"><Button type="button" appearance="subtle" onClick={() => navigate('/interviews')}>Cancel</Button><Button type="submit" appearance="primary" isLoading={mutation.isPending}>Schedule</Button></div>
        </form>
      </Panel>
    </div>
  );
}
