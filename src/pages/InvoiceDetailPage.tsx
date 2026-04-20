import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  Landmark,
  Pencil,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  useDeleteInvoice,
  useInvoice,
  type Invoice,
} from '@/hooks/useInvoices';
import { useMe } from '@/hooks/useAuth';
import { downloadInvoicePDF } from '@/lib/pdf/download';

const fmtCurrency = (n: number, currency = 'USD') =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(n);

const fmtDate = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }) : '—';

const statusLabel: Record<Invoice['status'], string> = {
  DUE: 'Due',
  PAID: '✓ Paid',
  OVERDUE: 'Overdue',
};

export function InvoiceDetailPage() {
  const { id } = useParams();
  const invoiceId = id ? Number(id) : undefined;
  const invoice = useInvoice(invoiceId);
  const me = useMe();
  const del = useDeleteInvoice();
  const navigate = useNavigate();

  if (invoice.isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-[600px] w-full" />
      </div>
    );
  }

  if (!invoice.data) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/invoices">
            <ArrowLeft className="size-4" />
            Volver
          </Link>
        </Button>
        <p className="text-muted-foreground">Factura no encontrada.</p>
      </div>
    );
  }

  const inv = invoice.data;
  const issuer = me.data;
  const currency = inv.currency || 'USD';
  const isPaid = inv.status === 'PAID';
  const dueLabel = isPaid ? 'PAID DATE' : 'DUE DATE';

  const handleDelete = () => {
    if (!confirm(`¿Eliminar factura ${inv.number}?`)) return;
    del.mutate(inv.id, {
      onSuccess: () => navigate('/invoices', { replace: true }),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/invoices">
            <ArrowLeft className="size-4" />
            Volver a facturas
          </Link>
        </Button>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => downloadInvoicePDF(inv)}>
            <Download className="size-4" />
            Exportar PDF
          </Button>
          <Button variant="outline" asChild>
            <Link to={`/invoices/${inv.id}/edit`}>
              <Pencil className="size-4" />
              Editar
            </Link>
          </Button>
          <Button
            variant="outline"
            className="text-destructive hover:text-destructive"
            onClick={handleDelete}
          >
            <Trash2 className="size-4" />
            Eliminar
          </Button>
        </div>
      </div>

      <Card className="p-8 md:p-12 space-y-8 max-w-4xl mx-auto">
        <div className="flex items-start justify-between gap-6 flex-wrap">
          <div className="space-y-0.5">
            <h1 className="text-2xl font-bold text-emerald-600">
              {issuer?.name ?? ''}
            </h1>
            {issuer?.title && (
              <p className="text-sm">{issuer.title}</p>
            )}
            {issuer?.address && (
              <p className="text-sm">{issuer.address}</p>
            )}
            {issuer?.email && (
              <p className="text-sm text-emerald-600">{issuer.email}</p>
            )}
            {issuer?.phone && <p className="text-sm">{issuer.phone}</p>}
          </div>
          <div className="text-right space-y-1">
            <h2 className="text-3xl font-light tracking-[0.2em]">INVOICE</h2>
            <p className="text-sm text-muted-foreground font-mono">
              {inv.number}
            </p>
            <p
              className={`text-sm font-semibold ${
                isPaid
                  ? 'text-emerald-600'
                  : inv.status === 'OVERDUE'
                    ? 'text-red-600'
                    : 'text-amber-600'
              }`}
            >
              {statusLabel[inv.status]}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
              FROM
            </p>
            <p className="font-semibold">{issuer?.name ?? ''}</p>
            {issuer?.address && <p className="text-sm">{issuer.address}</p>}
            {issuer?.email && <p className="text-sm">{issuer.email}</p>}
            {issuer?.phone && <p className="text-sm">{issuer.phone}</p>}
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
              BILL TO
            </p>
            <p className="font-semibold">{inv.client.name}</p>
            {inv.client.contact && (
              <p className="text-sm">{inv.client.contact}</p>
            )}
            {inv.client.address && (
              <p className="text-sm">{inv.client.address}</p>
            )}
            {inv.client.email && (
              <p className="text-sm">{inv.client.email}</p>
            )}
            {inv.client.phone && (
              <p className="text-sm">{inv.client.phone}</p>
            )}
            {inv.client.ein && (
              <p className="text-sm">EIN: {inv.client.ein}</p>
            )}
          </div>
        </div>

        <Separator />

        <div className="grid grid-cols-3 gap-4">
          <MetaItem label="INVOICE DATE" value={fmtDate(inv.issueDate)} />
          <MetaItem label={dueLabel} value={fmtDate(inv.dueDate)} />
          <MetaItem label="CURRENCY" value={currency} />
        </div>

        <div className="rounded-md border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="text-xs font-bold uppercase tracking-wider">
                  DESCRIPTION
                </TableHead>
                <TableHead className="text-right text-xs font-bold uppercase tracking-wider">
                  QTY
                </TableHead>
                <TableHead className="text-right text-xs font-bold uppercase tracking-wider">
                  RATE
                </TableHead>
                <TableHead className="text-right text-xs font-bold uppercase tracking-wider">
                  AMOUNT
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inv.items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.description}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {item.quantity}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {fmtCurrency(item.rate, currency)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums font-semibold">
                    {fmtCurrency(item.amount, currency)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="flex justify-end">
          <div className="w-full md:w-80 space-y-1">
            <TotalsRow
              label="Subtotal"
              value={inv.subtotal}
              currency={currency}
            />
            {inv.discountAmt > 0 && (
              <TotalsRow
                label={`Discount${inv.discountPct ? ` (${inv.discountPct}%)` : ''}`}
                value={-inv.discountAmt}
                currency={currency}
              />
            )}
            {inv.taxAmt > 0 && (
              <TotalsRow
                label={`Tax${inv.taxPct ? ` (${inv.taxPct}%)` : ''}`}
                value={inv.taxAmt}
                currency={currency}
              />
            )}
            <div className="border-t pt-3 mt-2 flex items-center justify-between">
              <span className="text-lg font-bold">
                {isPaid ? 'Total Paid' : 'Total Due'}
              </span>
              <span className="text-2xl font-bold text-emerald-600 tabular-nums">
                {fmtCurrency(inv.total, currency)}
              </span>
            </div>
          </div>
        </div>

        {inv.paymentInfo && (
          <div className="rounded-md border border-emerald-200 bg-emerald-50 dark:border-emerald-900/40 dark:bg-emerald-950/30 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Landmark className="size-4 text-emerald-700 dark:text-emerald-400" />
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                PAYMENT INSTRUCTIONS
              </p>
            </div>
            <p className="text-sm text-emerald-900 dark:text-emerald-100 whitespace-pre-wrap">
              {inv.paymentInfo}
            </p>
          </div>
        )}

        {(inv.paymentTerms || inv.notes) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {inv.paymentTerms && (
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  PAYMENT TERMS
                </p>
                <p className="text-sm whitespace-pre-wrap">{inv.paymentTerms}</p>
              </div>
            )}
            {inv.notes && (
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  NOTES
                </p>
                <p className="text-sm whitespace-pre-wrap">{inv.notes}</p>
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t text-xs text-muted-foreground">
          <span>Thank you for your business!</span>
          <span>
            {inv.number} · {fmtDate(inv.issueDate)}
          </span>
        </div>
      </Card>
    </div>
  );
}

function MetaItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
        {label}
      </p>
      <p className="font-semibold">{value}</p>
    </div>
  );
}

function TotalsRow({
  label,
  value,
  currency,
}: {
  label: string;
  value: number;
  currency: string;
}) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="tabular-nums font-medium">
        {fmtCurrency(value, currency)}
      </span>
    </div>
  );
}
