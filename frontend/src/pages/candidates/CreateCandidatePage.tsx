import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { candidatesApi } from '../../api/candidatesApi';
import { Button, FormField, Input, Panel, Textarea } from '../../components';
import { Breadcrumbs, PageHeader } from '../../layout';
import type { CandidateSource } from '../../types/candidate';
import { splitCsv } from '../../utils/format';
import { candidateSources } from '../../utils/options';

const schema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  location: z.string().optional(),
  currentTitle: z.string().optional(),
  yearsOfExperience: z.coerce.number().min(0).max(60).optional(),
  source: z.custom<CandidateSource>(),
  skillsCsv: z.string().optional(),
  cvUrl: z.string().url().optional().or(z.literal('')),
  linkedInUrl: z.string().url().optional().or(z.literal('')),
  portfolioUrl: z.string().url().optional().or(z.literal(''))
});
type FormValues = z.infer<typeof schema>;

export function CreateCandidatePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { source: 'LinkedIn', skillsCsv: '' } });
  const mutation = useMutation({ mutationFn: candidatesApi.create, onSuccess: (candidate) => { queryClient.invalidateQueries({ queryKey: ['candidates'] }); navigate(`/candidates/${candidate.id}`); } });

  return (
    <div className="rf-page rf-narrow-page">
      <PageHeader title="Create candidate" breadcrumbs={<Breadcrumbs items={[{ label: 'Candidates', href: '/candidates' }, { label: 'Create' }]} />} />
      <Panel>
        {mutation.isError && <div className="rf-alert rf-alert-danger">{mutation.error.message}</div>}
        <form className="rf-form-grid" onSubmit={form.handleSubmit((values) => mutation.mutate({
          fullName: values.fullName,
          email: values.email,
          phone: values.phone || null,
          location: values.location || null,
          currentTitle: values.currentTitle || null,
          yearsOfExperience: values.yearsOfExperience ?? null,
          source: values.source,
          skills: splitCsv(values.skillsCsv),
          cvUrl: values.cvUrl || null,
          linkedInUrl: values.linkedInUrl || null,
          portfolioUrl: values.portfolioUrl || null
        }))}>
          <FormField label="Full name" error={form.formState.errors.fullName?.message} required><Input {...form.register('fullName')} /></FormField>
          <FormField label="Email" error={form.formState.errors.email?.message} required><Input {...form.register('email')} /></FormField>
          <FormField label="Phone"><Input {...form.register('phone')} /></FormField>
          <FormField label="Location"><Input {...form.register('location')} /></FormField>
          <FormField label="Current title"><Input {...form.register('currentTitle')} /></FormField>
          <FormField label="Years of experience"><Input type="number" step="0.5" {...form.register('yearsOfExperience')} /></FormField>
          <FormField label="Source"><select className="rf-select" {...form.register('source')}>{candidateSources.map((s) => <option key={s} value={s}>{s}</option>)}</select></FormField>
          <FormField label="Skills" helpText="Comma separated"><Textarea rows={3} {...form.register('skillsCsv')} /></FormField>
          <FormField label="CV URL"><Input {...form.register('cvUrl')} /></FormField>
          <FormField label="LinkedIn URL"><Input {...form.register('linkedInUrl')} /></FormField>
          <FormField label="Portfolio URL"><Input {...form.register('portfolioUrl')} /></FormField>
          <div className="rf-form-actions"><Button type="button" appearance="subtle" onClick={() => navigate('/candidates')}>Cancel</Button><Button type="submit" appearance="primary" isLoading={mutation.isPending}>Create candidate</Button></div>
        </form>
      </Panel>
    </div>
  );
}
