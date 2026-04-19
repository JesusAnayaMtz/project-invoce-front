import { useEffect, useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useClients } from '@/hooks/useClients';
import {
  useCreateInvoice,
  useInvoice,
  useNextInvoiceNumber,
  useUpdateInvoice,
} from '@/hooks/useInvoices';
import { invoiceSchema, type InvoiceInput } from '@/schemas/invoice';

const todayIso = () => new Date().toISOString().slice(0, 10);
const fmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

const emptyInvoice: InvoiceInput = {
  number: '',
  status: 'DUE',
  issueDate: todayIso(),
  dueDate: '',
  currency: 'USD',
  clientId: 0,
  subtotal: 0,
  discountPct: 0,
  discountAmt: 0,
  taxPct: 0,
  taxAmt: 0,
  total: 0,
  paymentInfo: '',
  paymentTerms: '',
  notes: '',
  items: [{ description: '', quantity: 1, rate: 0, amount: 0 }],
};

export function InvoiceFormPage() {
  const { id } = useParams();
  const invoiceId = id ? Number(id) : undefined;
  const isEdit = !!invoiceId;

  const clients = useClients();
  const existing = useInvoice(invoiceId);
  const nextNumber = useNextInvoiceNumber(!isEdit);
  const create = useCreateInvoice();
  const update = useUpdateInvoice(invoiceId ?? 0);

  const form = useForm<InvoiceInput>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: emptyInvoice,
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'items',
  });

  useEffect(() => {
    if (existing.data) {
      form.reset({
        number: existing.data.number,
        status: existing.data.status,
        issueDate: existing.data.issueDate.slice(0, 10),
        dueDate: existing.data.dueDate ? existing.data.dueDate.slice(0, 10) : '',
        currency: existing.data.currency,
        clientId: existing.data.clientId,
        subtotal: existing.data.subtotal,
        discountPct: existing.data.discountPct,
        discountAmt: existing.data.discountAmt,
        taxPct: existing.data.taxPct,
        taxAmt: existing.data.taxAmt,
        total: existing.data.total,
        paymentInfo: existing.data.paymentInfo ?? '',
        paymentTerms: existing.data.paymentTerms ?? '',
        notes: existing.data.notes ?? '',
        items: existing.data.items.map((i) => ({
          description: i.description,
          quantity: i.quantity,
          rate: i.rate,
          amount: i.amount,
        })),
      });
    }
  }, [existing.data, form]);

  const items = useWatch({ control: form.control, name: 'items' }) ?? [];
  const discountPct = useWatch({ control: form.control, name: 'discountPct' }) ?? 0;
  const taxPct = useWatch({ control: form.control, name: 'taxPct' }) ?? 0;
  const clientIdValue = useWatch({ control: form.control, name: 'clientId' });
  const statusValue = useWatch({ control: form.control, name: 'status' }) ?? 'DUE';

  const computed = useMemo(() => {
    const lines = items.map((it) => {
      const qty = Number(it?.quantity ?? 0);
      const rate = Number(it?.rate ?? 0);
      return round2(qty * rate);
    });
    const subtotal = lines.reduce((a, b) => a + b, 0);
    const discountAmt = subtotal * (Number(discountPct) / 100);
    const afterDiscount = subtotal - discountAmt;
    const taxAmt = afterDiscount * (Number(taxPct) / 100);
    const total = afterDiscount + taxAmt;
    return {
      lines,
      subtotal: round2(subtotal),
      discountAmt: round2(discountAmt),
      taxAmt: round2(taxAmt),
      total: round2(total),
    };
  }, [items, discountPct, taxPct]);

  const onSubmit = (values: InvoiceInput) => {
    const payload: InvoiceInput = {
      ...values,
      items: values.items.map((it, i) => ({
        ...it,
        amount: computed.lines[i] ?? round2(it.quantity * it.rate),
      })),
      subtotal: computed.subtotal,
      discountAmt: computed.discountAmt,
      taxAmt: computed.taxAmt,
      total: computed.total,
    };
    if (isEdit) update.mutate(payload);
    else create.mutate(payload);
  };

  const pending = create.isPending || update.isPending;
  const hasClient = typeof clientIdValue === 'number' && clientIdValue > 0;

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild>
        <Link to="/invoices">
          <ArrowLeft className="size-4" />
          Volver
        </Link>
      </Button>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>{isEdit ? 'Editar factura' : 'Nueva factura'}</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field
              label="Número"
              hint={isEdit ? 'Folio asignado' : 'Se asigna automáticamente'}
            >
              <Input
                readOnly
                tabIndex={-1}
                className="bg-muted/50 font-mono"
                value={
                  isEdit
                    ? existing.data?.number ?? ''
                    : nextNumber.data?.number ?? 'FT-...'
                }
              />
            </Field>
            <Field label="Cliente *" error={form.formState.errors.clientId?.message}>
              <Select
                value={hasClient ? String(clientIdValue) : undefined}
                onValueChange={(v) =>
                  form.setValue('clientId', Number(v), {
                    shouldValidate: true,
                    shouldDirty: true,
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona un cliente" />
                </SelectTrigger>
                <SelectContent>
                  {clients.isLoading && (
                    <SelectItem value="loading" disabled>
                      Cargando...
                    </SelectItem>
                  )}
                  {!clients.isLoading &&
                    (clients.data?.length ?? 0) === 0 && (
                      <SelectItem value="empty" disabled>
                        No tienes clientes. Crea uno primero.
                      </SelectItem>
                    )}
                  {clients.data?.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Estado">
              <Select
                value={statusValue}
                onValueChange={(v) =>
                  form.setValue('status', v as InvoiceInput['status'], {
                    shouldDirty: true,
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DUE">Pendiente</SelectItem>
                  <SelectItem value="PAID">Pagada</SelectItem>
                  <SelectItem value="OVERDUE">Vencida</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Fecha de emisión *" error={form.formState.errors.issueDate?.message}>
              <Input type="date" {...form.register('issueDate')} />
            </Field>
            <Field
              label={statusValue === 'PAID' ? 'Fecha de pago' : 'Fecha de vencimiento'}
              hint={
                statusValue === 'PAID'
                  ? 'Día en que se recibió el pago'
                  : undefined
              }
            >
              <Input type="date" {...form.register('dueDate')} />
            </Field>
            <Field label="Moneda">
              <Input {...form.register('currency')} placeholder="USD" />
            </Field>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Ítems</CardTitle>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() =>
                append({ description: '', quantity: 1, rate: 0, amount: 0 })
              }
            >
              <Plus className="size-4" />
              Agregar ítem
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="hidden md:grid grid-cols-12 gap-2 text-xs font-medium text-muted-foreground px-1">
              <div className="col-span-5">Descripción</div>
              <div className="col-span-2">Cantidad</div>
              <div className="col-span-2">Tarifa</div>
              <div className="col-span-2 text-right">Importe</div>
              <div className="col-span-1" />
            </div>
            {fields.map((f, i) => (
              <div key={f.id} className="grid grid-cols-12 gap-2 items-start">
                <div className="col-span-12 md:col-span-5">
                  <Input
                    placeholder="Descripción"
                    {...form.register(`items.${i}.description`)}
                  />
                </div>
                <div className="col-span-4 md:col-span-2">
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="Qty"
                    {...form.register(`items.${i}.quantity`, { valueAsNumber: true })}
                  />
                </div>
                <div className="col-span-4 md:col-span-2">
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="Tarifa"
                    {...form.register(`items.${i}.rate`, { valueAsNumber: true })}
                  />
                </div>
                <div className="col-span-3 md:col-span-2 text-right pt-2 font-medium tabular-nums">
                  {fmt.format(computed.lines[i] ?? 0)}
                </div>
                <div className="col-span-1 flex justify-end">
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    disabled={fields.length === 1}
                    onClick={() => remove(i)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            ))}
            {form.formState.errors.items && (
              <p className="text-sm text-destructive">
                {form.formState.errors.items.message || 'Revisa los ítems'}
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Totales</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <Field label="Descuento %">
                  <Input
                    type="number"
                    step="0.01"
                    {...form.register('discountPct', { valueAsNumber: true })}
                  />
                </Field>
                <Field label="Impuesto %">
                  <Input
                    type="number"
                    step="0.01"
                    {...form.register('taxPct', { valueAsNumber: true })}
                  />
                </Field>
              </div>
              <div className="space-y-2 rounded-md border p-4 bg-muted/20">
                <TotalRow label="Subtotal" value={computed.subtotal} />
                <TotalRow label="Descuento" value={-computed.discountAmt} />
                <TotalRow label="Impuesto" value={computed.taxAmt} />
                <div className="border-t pt-2 mt-2">
                  <TotalRow label="Total" value={computed.total} big />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Información adicional</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Field label="Información de pago">
              <Textarea rows={2} {...form.register('paymentInfo')} />
            </Field>
            <Field label="Términos de pago">
              <Textarea rows={2} {...form.register('paymentTerms')} />
            </Field>
            <Field label="Notas">
              <Textarea rows={2} {...form.register('notes')} />
            </Field>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" asChild>
            <Link to="/invoices">Cancelar</Link>
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? 'Guardando...' : 'Guardar factura'}
          </Button>
        </div>
      </form>
    </div>
  );
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-sm text-destructive">{error}</p>}
      {!error && hint && (
        <p className="text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}

function TotalRow({
  label,
  value,
  big,
}: {
  label: string;
  value: number;
  big?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className={big ? 'font-semibold' : 'text-sm text-muted-foreground'}>
        {label}
      </span>
      <span
        className={`tabular-nums ${big ? 'text-lg font-bold' : 'font-medium'}`}
      >
        {fmt.format(value)}
      </span>
    </div>
  );
}
