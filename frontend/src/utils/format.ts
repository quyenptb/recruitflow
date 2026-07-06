export function formatDate(value?: string | null): string {
  if (!value) return '—';
  return new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short', day: '2-digit' }).format(new Date(value));
}

export function formatDateTime(value?: string | null): string {
  if (!value) return '—';
  return new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' }).format(new Date(value));
}

export function splitCsv(value: string | undefined | null): string[] {
  return (value ?? '').split(',').map((item) => item.trim()).filter(Boolean);
}

export function toLocalDateTimeInput(value: Date = new Date(Date.now() + 24 * 60 * 60 * 1000)): string {
  const copy = new Date(value.getTime() - value.getTimezoneOffset() * 60_000);
  return copy.toISOString().slice(0, 16);
}

export function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unexpected error.';
}
