import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { Button, FormField, Input } from '../components';
import { useAuth } from '../features/auth/useAuth';
import { getErrorMessage } from '../utils/format';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email.'),
  password: z.string().min(6, 'Password must contain at least 6 characters.')
});

type LoginForm = z.infer<typeof loginSchema>;

const seededCredentials = [
  ['Admin', 'admin@recruitflow.local', 'Admin@12345'],
  ['Recruiter', 'recruiter@recruitflow.local', 'Recruiter@12345'],
  ['Interviewer', 'interviewer@recruitflow.local', 'Interviewer@12345']
] as const;

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState<string | null>(null);
  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? '/dashboard';
  const expired = new URLSearchParams(location.search).get('expired') === 'true';

  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'admin@recruitflow.local',
      password: 'Admin@12345'
    }
  });

  async function onSubmit(values: LoginForm) {
    setServerError(null);
    try {
      await login(values);
      navigate(from, { replace: true });
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  }

  return (
    <main className="rf-login-screen">
      <section className="rf-login-card">
        <div className="rf-login-brand">RecruitFlow</div>
        <h1>Sign in</h1>
        <p>Use a seeded demo account from the local ASP.NET Core backend.</p>
        {expired && <div className="rf-alert rf-alert-warning">Your session expired. Please sign in again.</div>}
        {serverError && <div className="rf-alert rf-alert-danger">{serverError}</div>}

        <form onSubmit={form.handleSubmit(onSubmit)} className="rf-form-stack">
          <FormField label="Email" error={form.formState.errors.email?.message} required>
            <Input hasError={Boolean(form.formState.errors.email)} {...form.register('email')} />
          </FormField>
          <FormField label="Password" error={form.formState.errors.password?.message} required>
            <Input type="password" hasError={Boolean(form.formState.errors.password)} {...form.register('password')} />
          </FormField>
          <Button appearance="primary" type="submit" isLoading={form.formState.isSubmitting}>Sign in</Button>
        </form>

        <div className="rf-login-help">
          <strong>Seeded accounts</strong>
          {seededCredentials.map(([role, email, password]) => (
            <button key={role} type="button" onClick={() => form.reset({ email, password })}>
              <span>{role}</span><code>{email}</code>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
