import type { Invoice } from '@/hooks/useInvoices';
import type { AuthUser } from '@/lib/auth';

export type TemplateProps = {
  invoice: Invoice;
  issuer: AuthUser | null;
};

export function fmtCurrency(n: number, currency: string) {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
    }).format(n);
  } catch {
    return `${currency || 'USD'} ${n.toFixed(2)}`;
  }
}

export function fmtDate(iso: string | null | undefined) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    });
  } catch {
    return iso;
  }
}

export const statusLabelEn: Record<Invoice['status'], string> = {
  DUE: 'Due',
  PAID: 'Paid',
  OVERDUE: 'Overdue',
};
