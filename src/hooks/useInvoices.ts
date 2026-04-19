import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import type { InvoiceInput, InvoiceStatus } from '@/schemas/invoice';
import type { Client } from './useClients';

export type InvoiceItem = {
  id: number;
  description: string;
  quantity: number;
  rate: number;
  amount: number;
};

export type Invoice = {
  id: number;
  number: string;
  status: InvoiceStatus;
  issueDate: string;
  dueDate: string | null;
  currency: string;
  subtotal: number;
  discountPct: number;
  discountAmt: number;
  taxPct: number;
  taxAmt: number;
  total: number;
  paymentInfo: string | null;
  paymentTerms: string | null;
  notes: string | null;
  clientId: number;
  client: Client;
  items: InvoiceItem[];
};

export type InvoiceStats = {
  total: number;
  paid: number;
  due: number;
  overdue: number;
  count: number;
};

const invoicesKey = ['invoices'] as const;
const invoiceKey = (id: number) => ['invoices', id] as const;
const statsKey = ['invoices', 'stats'] as const;
const nextNumberKey = ['invoices', 'next-number'] as const;

export function useNextInvoiceNumber(enabled = true) {
  return useQuery({
    queryKey: nextNumberKey,
    queryFn: () => api<{ number: string }>('/invoices/next-number'),
    enabled,
    staleTime: 0,
  });
}

export function useInvoices() {
  return useQuery({
    queryKey: invoicesKey,
    queryFn: () => api<Invoice[]>('/invoices'),
  });
}

export function useInvoice(id: number | undefined) {
  return useQuery({
    queryKey: id ? invoiceKey(id) : ['invoices', 'noop'],
    queryFn: () => api<Invoice>(`/invoices/${id}`),
    enabled: !!id,
  });
}

export function useInvoiceStats() {
  return useQuery({
    queryKey: statsKey,
    queryFn: () => api<InvoiceStats>('/invoices/stats'),
  });
}

export function useCreateInvoice() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: (input: InvoiceInput) =>
      api<Invoice>('/invoices', { method: 'POST', body: input }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: invoicesKey });
      qc.invalidateQueries({ queryKey: statsKey });
      qc.invalidateQueries({ queryKey: nextNumberKey });
      toast.success('Factura creada');
      navigate('/invoices');
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUpdateInvoice(id: number) {
  const qc = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: (input: InvoiceInput) =>
      api<Invoice>(`/invoices/${id}`, { method: 'PUT', body: input }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: invoicesKey });
      qc.invalidateQueries({ queryKey: invoiceKey(id) });
      qc.invalidateQueries({ queryKey: statsKey });
      toast.success('Factura actualizada');
      navigate('/invoices');
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteInvoice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) =>
      api<Invoice>(`/invoices/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: invoicesKey });
      qc.invalidateQueries({ queryKey: statsKey });
      toast.success('Factura eliminada');
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
