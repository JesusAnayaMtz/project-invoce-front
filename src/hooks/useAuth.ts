import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import {
  clearSession,
  setSession,
  setUser,
  type AuthUser,
} from '@/lib/auth';
import type {
  ChangePasswordInput,
  LoginInput,
  RegisterInput,
  UpdateProfileInput,
} from '@/schemas/auth';

type AuthResponse = { access_token: string; user: AuthUser };

export function useLogin() {
  const navigate = useNavigate();
  return useMutation({
    mutationFn: (input: LoginInput) =>
      api<AuthResponse>('/auth/login', { method: 'POST', body: input }),
    onSuccess: (data) => {
      setSession(data.access_token, data.user);
      toast.success(`Bienvenido, ${data.user.name}`);
      navigate('/dashboard', { replace: true });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useRegister() {
  const navigate = useNavigate();
  return useMutation({
    mutationFn: (input: RegisterInput) =>
      api<AuthResponse>('/auth/register', { method: 'POST', body: input }),
    onSuccess: (data) => {
      setSession(data.access_token, data.user);
      toast.success('Cuenta creada');
      navigate('/dashboard', { replace: true });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

type Me = AuthUser & { createdAt: string };

const meKey = ['auth', 'me'] as const;

export function useMe() {
  return useQuery({
    queryKey: meKey,
    queryFn: () => api<Me>('/auth/me'),
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateProfileInput) =>
      api<Me>('/auth/me', {
        method: 'PUT',
        body: {
          name: input.name,
          title: input.title?.trim() || undefined,
          address: input.address?.trim() || undefined,
          phone: input.phone?.trim() || undefined,
          invoiceTemplate: input.invoiceTemplate || undefined,
        },
      }),
    onSuccess: (data) => {
      setUser({
        id: data.id,
        email: data.email,
        name: data.name,
        title: data.title,
        address: data.address,
        phone: data.phone,
        invoiceTemplate: data.invoiceTemplate,
      });
      qc.setQueryData(meKey, data);
      toast.success('Perfil actualizado');
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (input: ChangePasswordInput) =>
      api<{ ok: true }>('/auth/me/password', {
        method: 'PUT',
        body: {
          currentPassword: input.currentPassword,
          newPassword: input.newPassword,
        },
      }),
    onSuccess: () => toast.success('Contraseña actualizada'),
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useLogout() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  return () => {
    clearSession();
    qc.clear();
    navigate('/login', { replace: true });
  };
}
