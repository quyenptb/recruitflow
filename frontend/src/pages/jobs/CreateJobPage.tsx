import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { jobsApi } from '../../api/jobsApi';
import { Button, FormField, Input, Panel, Textarea } from '../../components';
import { Breadcrumbs, PageHeader } from '../../layout';
import type { JobLevel, JobStatus, WorkingModel } from '../../types/job';
import { splitCsv } from '../../utils/format';
import { jobLevels, jobStatuses, workingModels } from '../../utils/options';

const schema = z.object({
  title: z.string().min(2),
  department: z.string().optional(),
  level: z.custom<JobLevel>(),
  location: z.string().min(2),
  workingModel: z.custom<WorkingModel>(),
  description: z.string().min(5),
  requiredSkillsCsv: z.string().min(1, 'Add at least one required skill.'),
  niceToHaveSkillsCsv: z.string().optional(),
  status: z.custom<JobStatus>()
});
type FormValues = z.infer<typeof schema>;

export function CreateJobPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { level: 'Junior', workingModel: 'Hybrid', status: 'Open' } });
  const mutation = useMutation({ mutationFn: jobsApi.create, onSuccess: (job) => { queryClient.invalidateQueries({ queryKey: ['jobs'] }); navigate(`/jobs/${job.id}`); } });

  return (
    <div className="rf-page rf-narrow-page">
      <PageHeader title="Create job" breadcrumbs={<Breadcrumbs items={[{ label: 'Jobs', href: '/jobs' }, { label: 'Create' }]} />} />
      <Panel>
        {mutation.isError && <div className="rf-alert rf-alert-danger">{mutation.error.message}</div>}
        <form className="rf-form-grid" onSubmit={form.handleSubmit((values) => mutation.mutate({
          title: values.title,
          department: values.department || null,
          level: values.level,
          location: values.location,
          workingModel: values.workingModel,
          description: values.description,
          requiredSkills: splitCsv(values.requiredSkillsCsv),
          niceToHaveSkills: splitCsv(values.niceToHaveSkillsCsv),
          status: values.status
        }))}>
          <FormField label="Title" error={form.formState.errors.title?.message} required><Input {...form.register('title')} /></FormField>
          <FormField label="Department"><Input {...form.register('department')} /></FormField>
          <FormField label="Level"><select className="rf-select" {...form.register('level')}>{jobLevels.map((item) => <option key={item} value={item}>{item}</option>)}</select></FormField>
          <FormField label="Location" error={form.formState.errors.location?.message} required><Input {...form.register('location')} /></FormField>
          <FormField label="Working model"><select className="rf-select" {...form.register('workingModel')}>{workingModels.map((item) => <option key={item} value={item}>{item}</option>)}</select></FormField>
          <FormField label="Status"><select className="rf-select" {...form.register('status')}>{jobStatuses.map((item) => <option key={item} value={item}>{item}</option>)}</select></FormField>
          <FormField label="Description" error={form.formState.errors.description?.message} required><Textarea rows={5} {...form.register('description')} /></FormField>
          <FormField label="Required skills" error={form.formState.errors.requiredSkillsCsv?.message} required helpText="Comma separated"><Input {...form.register('requiredSkillsCsv')} /></FormField>
          <FormField label="Nice-to-have skills" helpText="Comma separated"><Input {...form.register('niceToHaveSkillsCsv')} /></FormField>
          <div className="rf-form-actions"><Button type="button" appearance="subtle" onClick={() => navigate('/jobs')}>Cancel</Button><Button type="submit" appearance="primary" isLoading={mutation.isPending}>Create job</Button></div>
        </form>
      </Panel>
    </div>
  );
}
