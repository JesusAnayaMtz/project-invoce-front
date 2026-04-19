import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  useClient,
  useCreateClient,
  useUpdateClient,
} from '@/hooks/useClients';
import { clientSchema, type ClientInput } from '@/schemas/client';

const empty: ClientInput = {
  name: '',
  contact: '',
  address: '',
  phone: '',
  email: '',
  ein: '',
  notes: '',
};

export function ClientFormPage() {
  const { id } = useParams();
  const clientId = id ? Number(id) : undefined;
  const isEdit = !!clientId;

  const existing = useClient(clientId);
  const create = useCreateClient();
  const update = useUpdateClient(clientId ?? 0);

  const form = useForm<ClientInput>({
    resolver: zodResolver(clientSchema),
    defaultValues: empty,
  });

  useEffect(() => {
    if (existing.data) {
      form.reset({
        name: existing.data.name,
        contact: existing.data.contact ?? '',
        address: existing.data.address ?? '',
        phone: existing.data.phone ?? '',
        email: existing.data.email ?? '',
        ein: existing.data.ein ?? '',
        notes: existing.data.notes ?? '',
      });
    }
  }, [existing.data, form]);

  const onSubmit = (values: ClientInput) => {
    const payload = Object.fromEntries(
      Object.entries(values).map(([k, v]) => [
        k,
        typeof v === 'string' && v.trim() === '' ? undefined : v,
      ]),
    ) as ClientInput;
    if (isEdit) update.mutate(payload);
    else create.mutate(payload);
  };

  const pending = create.isPending || update.isPending;

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild>
        <Link to="/clients">
          <ArrowLeft className="size-4" />
          Volver
        </Link>
      </Button>
      <Card>
        <CardHeader>
          <CardTitle>{isEdit ? 'Editar cliente' : 'Nuevo cliente'}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Nombre *" error={form.formState.errors.name?.message}>
                <Input {...form.register('name')} />
              </Field>
              <Field label="Contacto" error={form.formState.errors.contact?.message}>
                <Input {...form.register('contact')} />
              </Field>
              <Field label="Email" error={form.formState.errors.email?.message}>
                <Input type="email" {...form.register('email')} />
              </Field>
              <Field label="Teléfono" error={form.formState.errors.phone?.message}>
                <Input {...form.register('phone')} />
              </Field>
              <Field label="EIN" error={form.formState.errors.ein?.message}>
                <Input {...form.register('ein')} />
              </Field>
              <Field label="Dirección" error={form.formState.errors.address?.message}>
                <Input {...form.register('address')} />
              </Field>
            </div>
            <Field label="Notas" error={form.formState.errors.notes?.message}>
              <Textarea rows={3} {...form.register('notes')} />
            </Field>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" asChild>
                <Link to="/clients">Cancelar</Link>
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? 'Guardando...' : 'Guardar'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
