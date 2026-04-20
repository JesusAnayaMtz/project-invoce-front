import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Download,
  Eye,
  FileText,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useDeleteInvoice, useInvoices, type Invoice } from '@/hooks/useInvoices';
import { downloadInvoicePDF } from '@/lib/pdf/download';
import type { InvoiceStatus } from '@/schemas/invoice';

const fmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const statusLabel: Record<InvoiceStatus, string> = {
  DUE: 'Pendiente',
  PAID: 'Pagada',
  OVERDUE: 'Vencida',
};
const statusVariant: Record<InvoiceStatus, 'default' | 'secondary' | 'destructive'> = {
  DUE: 'secondary',
  PAID: 'default',
  OVERDUE: 'destructive',
};

export function InvoicesListPage() {
  const [filter, setFilter] = useState<'ALL' | InvoiceStatus>('ALL');
  const [q, setQ] = useState('');
  const invoices = useInvoices();
  const del = useDeleteInvoice();
  const navigate = useNavigate();

  const filtered: Invoice[] = useMemo(() => {
    const data = invoices.data ?? [];
    const byStatus = filter === 'ALL' ? data : data.filter((i) => i.status === filter);
    const query = q.trim().toLowerCase();
    if (!query) return byStatus;
    return byStatus.filter(
      (i) =>
        i.number.toLowerCase().includes(query) ||
        i.client.name.toLowerCase().includes(query),
    );
  }, [invoices.data, filter, q]);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold">Facturas</h1>
          <p className="text-sm text-muted-foreground">
            {invoices.data?.length ?? 0} facturas en total
          </p>
        </div>
        <Button asChild size="lg">
          <Link to="/invoices/new">
            <Plus className="size-4" />
            Nueva factura
          </Link>
        </Button>
      </div>

      <Card className="p-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar por número o cliente..."
              className="pl-9"
            />
          </div>
          <Select value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
            <SelectTrigger className="w-full md:w-48">
              <SelectValue placeholder="Filtrar por estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Todos los estados</SelectItem>
              <SelectItem value="DUE">Pendientes</SelectItem>
              <SelectItem value="PAID">Pagadas</SelectItem>
              <SelectItem value="OVERDUE">Vencidas</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead>Nº</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Emisión</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead className="w-[120px]" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.isLoading &&
              Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={6}>
                    <Skeleton className="h-5 w-full" />
                  </TableCell>
                </TableRow>
              ))}
            {!invoices.isLoading && filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={6}>
                  <div className="py-10 text-center space-y-3">
                    <div className="mx-auto size-12 rounded-full bg-muted grid place-items-center">
                      <FileText className="size-6 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-medium">
                        {q || filter !== 'ALL'
                          ? 'Sin resultados'
                          : 'Todavía no tienes facturas'}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {q || filter !== 'ALL'
                          ? 'Prueba cambiando los filtros.'
                          : 'Crea tu primera factura para comenzar.'}
                      </p>
                    </div>
                    {!q && filter === 'ALL' && (
                      <Button asChild size="sm">
                        <Link to="/invoices/new">
                          <Plus className="size-4" />
                          Crear factura
                        </Link>
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            )}
            {filtered.map((inv) => (
              <TableRow
                key={inv.id}
                className="hover:bg-muted/30 cursor-pointer"
                onClick={() => navigate(`/invoices/${inv.id}`)}
              >
                <TableCell className="font-medium font-mono">#{inv.number}</TableCell>
                <TableCell>{inv.client.name}</TableCell>
                <TableCell className="text-muted-foreground">
                  {new Date(inv.issueDate).toLocaleDateString(undefined, {
                    timeZone: 'UTC',
                  })}
                </TableCell>
                <TableCell>
                  <Badge variant={statusVariant[inv.status]}>
                    {statusLabel[inv.status]}
                  </Badge>
                </TableCell>
                <TableCell className="text-right tabular-nums font-semibold">
                  {fmt.format(inv.total)}
                </TableCell>
                <TableCell
                  className="text-right"
                  onClick={(e) => e.stopPropagation()}
                >
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button size="icon" variant="ghost">
                        <MoreHorizontal className="size-4" />
                        <span className="sr-only">Acciones</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem onClick={() => navigate(`/invoices/${inv.id}`)}>
                        <Eye className="size-4" />
                        Ver detalle
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => navigate(`/invoices/${inv.id}/edit`)}>
                        <Pencil className="size-4" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => downloadInvoicePDF(inv)}>
                        <Download className="size-4" />
                        Exportar PDF
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onClick={() => {
                          if (confirm(`¿Eliminar factura ${inv.number}?`)) {
                            del.mutate(inv.id);
                          }
                        }}
                      >
                        <Trash2 className="size-4" />
                        Eliminar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
