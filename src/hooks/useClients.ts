import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import type { ClientInput } from '@/schemas/client';

export type Client = {
  id: number;
  name: string;
  contact: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  ein: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  invoices?: Array<{ id: number; number: string; total: number; status: string; issueDate: string }>;
};

const clientsKey = ['clients'] as const;
const clientKey = (id: number) => ['clients', id] as const;

export function useClients() {
  return useQuery({
    queryKey: clientsKey,
    queryFn: () => api<Client[]>('/clients'),
  });
}

export function useClient(id: number | undefined) {
  return useQuery({
    queryKey: id ? clientKey(id) : ['clients', 'noop'],
    queryFn: () => api<Client>(`/clients/${id}`),
    enabled: !!id,
  });
}

export function useCreateClient() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: (input: ClientInput) =>
      api<Client>('/clients', { method: 'POST', body: input }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: clientsKey });
      toast.success('Cliente creado');
      navigate('/clients');
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUpdateClient(id: number) {
  const qc = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: (input: ClientInput) =>
      api<Client>(`/clients/${id}`, { method: 'PUT', body: input }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: clientsKey });
      qc.invalidateQueries({ queryKey: clientKey(id) });
      toast.success('Cliente actualizado');
      navigate('/clients');
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteClient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) =>
      api<Client>(`/clients/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: clientsKey });
      toast.success('Cliente eliminado');
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
