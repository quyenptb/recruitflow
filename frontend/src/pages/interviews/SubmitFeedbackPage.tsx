import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';
import { interviewsApi } from '../../api/interviewsApi';
import { Button, ErrorState, FormField, Input, LoadingState, Panel, Textarea } from '../../components';
import { Breadcrumbs, PageHeader } from '../../layout';
import type { InterviewResult, Recommendation } from '../../types/interview';
import { getErrorMessage } from '../../utils/format';
import { interviewResults, recommendations } from '../../utils/options';

const schema = z.object({
  technicalScore: z.coerce.number().min(1).max(5),
  communicationScore: z.coerce.number().min(1).max(5),
  problemSolvingScore: z.coerce.number().min(1).max(5),
  cultureFitScore: z.coerce.number().min(1).max(5),
  overallRecommendation: z.custom<Recommendation>(),
  result: z.custom<InterviewResult>(),
  strengths: z.string().min(2),
  concerns: z.string().optional(),
  detailedNotes: z.string().min(2)
});
type FormValues = z.infer<typeof schema>;

export function SubmitFeedbackPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const interviewsQuery = useQuery({ queryKey: ['interviews-for-feedback'], queryFn: () => interviewsApi.getAll({ page: 1, pageSize: 200 }) });
  const interview = interviewsQuery.data?.items.find((item) => item.id === id);
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { technicalScore: 3, communicationScore: 3, problemSolvingScore: 3, cultureFitScore: 3, overallRecommendation: 'Hire', result: 'Passed' } });
  const mutation = useMutation({ mutationFn: (values: FormValues) => interviewsApi.submitFeedback(id!, { ...values, concerns: values.concerns || null }), onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['interviews'] }); navigate('/interviews'); } });

  if (interviewsQuery.isLoading) return <LoadingState message="Loading interview..." />;
  if (interviewsQuery.isError) return <ErrorState message={getErrorMessage(interviewsQuery.error)} />;
  if (!interview) return <ErrorState message="Interview not found." />;

  return (
    <div className="rf-page rf-narrow-page">
      <PageHeader title="Submit feedback" description={`${interview.candidateName} — ${interview.jobTitle}`} breadcrumbs={<Breadcrumbs items={[{ label: 'Interviews', href: '/interviews' }, { label: 'Feedback' }]} />} />
      <Panel>
        {mutation.isError && <div className="rf-alert rf-alert-danger">{mutation.error.message}</div>}
        <form className="rf-form-grid" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
          <FormField label="Technical score"><Input type="number" min={1} max={5} {...form.register('technicalScore')} /></FormField>
          <FormField label="Communication score"><Input type="number" min={1} max={5} {...form.register('communicationScore')} /></FormField>
          <FormField label="Problem solving score"><Input type="number" min={1} max={5} {...form.register('problemSolvingScore')} /></FormField>
          <FormField label="Culture fit score"><Input type="number" min={1} max={5} {...form.register('cultureFitScore')} /></FormField>
          <FormField label="Recommendation"><select className="rf-select" {...form.register('overallRecommendation')}>{recommendations.map((item) => <option key={item} value={item}>{item}</option>)}</select></FormField>
          <FormField label="Result"><select className="rf-select" {...form.register('result')}>{interviewResults.map((item) => <option key={item} value={item}>{item}</option>)}</select></FormField>
          <FormField label="Strengths" error={form.formState.errors.strengths?.message} required><Textarea rows={3} {...form.register('strengths')} /></FormField>
          <FormField label="Concerns"><Textarea rows={3} {...form.register('concerns')} /></FormField>
          <FormField label="Detailed notes" error={form.formState.errors.detailedNotes?.message} required><Textarea rows={4} {...form.register('detailedNotes')} /></FormField>
          <div className="rf-form-actions"><Button type="button" appearance="subtle" onClick={() => navigate('/interviews')}>Cancel</Button><Button type="submit" appearance="primary" isLoading={mutation.isPending}>Submit feedback</Button></div>
        </form>
      </Panel>
    </div>
  );
}
