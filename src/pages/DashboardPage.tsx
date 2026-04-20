import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  DollarSign,
  FileText,
  Plus,
  Users,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { getUser } from '@/lib/auth';
import { useClients } from '@/hooks/useClients';
import { useInvoices, useInvoiceStats } from '@/hooks/useInvoices';
import type { InvoiceStatus } from '@/schemas/invoice';

const fmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

const statusBadge: Record<InvoiceStatus, { label: string; variant: 'default' | 'secondary' | 'destructive' }> = {
  DUE: { label: 'Pendiente', variant: 'secondary' },
  PAID: { label: 'Pagada', variant: 'default' },
  OVERDUE: { label: 'Vencida', variant: 'destructive' },
};

export function DashboardPage() {
  const user = getUser();
  const stats = useInvoiceStats();
  const invoices = useInvoices();
  const clients = useClients();

  const recent = (invoices.data ?? []).slice(0, 5);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Hola, {user?.name?.split(' ')[0] ?? 'bienvenido'} 👋
          </h1>
          <p className="text-muted-foreground">
            Este es el resumen de tu actividad reciente.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total facturado"
          value={stats.data?.total}
          icon={DollarSign}
          color="bg-primary/10 text-primary"
          loading={stats.isLoading}
        />
        <StatCard
          label="Pagadas"
          value={stats.data?.paid}
          icon={CheckCircle2}
          color="bg-emerald-500/10 text-emerald-600"
          loading={stats.isLoading}
        />
        <StatCard
          label="Pendientes"
          value={stats.data?.due}
          icon={Clock}
          color="bg-amber-500/10 text-amber-600"
          loading={stats.isLoading}
        />
        <StatCard
          label="Vencidas"
          value={stats.data?.overdue}
          icon={AlertCircle}
          color="bg-red-500/10 text-red-600"
          loading={stats.isLoading}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Facturas recientes</CardTitle>
              <CardDescription>Últimas 5 facturas creadas</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link to="/invoices">
                Ver todas
                <ArrowUpRight className="size-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {invoices.isLoading && (
              <div className="space-y-3">
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} className="h-14 w-full" />
                ))}
              </div>
            )}
            {!invoices.isLoading && recent.length === 0 && (
              <EmptyState
                icon={FileText}
                title="Todavía no hay facturas"
                description="Crea tu primera factura para verla aquí."
                action={
                  <Button asChild size="sm">
                    <Link to="/invoices/new">
                      <Plus className="size-4" />
                      Crear factura
                    </Link>
                  </Button>
                }
              />
            )}
            {recent.length > 0 && (
              <div className="divide-y">
                {recent.map((inv) => (
                  <Link
                    key={inv.id}
                    to={`/invoices/${inv.id}/edit`}
                    className="flex items-center gap-3 py-3 -mx-1 px-1 rounded hover:bg-muted transition"
                  >
                    <div className="size-10 rounded-md bg-primary/10 text-primary grid place-items-center shrink-0">
                      <FileText className="size-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">
                        #{inv.number}
                        <span className="text-muted-foreground font-normal">
                          {' · '}
                          {inv.client.name}
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(inv.issueDate).toLocaleDateString(undefined, {
                          timeZone: 'UTC',
                        })}
                      </div>
                    </div>
                    <Badge variant={statusBadge[inv.status].variant}>
                      {statusBadge[inv.status].label}
                    </Badge>
                    <div className="font-semibold tabular-nums w-24 text-right">
                      {fmt.format(inv.total)}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Resumen rápido</CardTitle>
            <CardDescription>Estado de tu cuenta</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <QuickRow
              icon={FileText}
              label="Facturas totales"
              value={stats.data?.count ?? 0}
              loading={stats.isLoading}
            />
            <QuickRow
              icon={Users}
              label="Clientes"
              value={clients.data?.length ?? 0}
              loading={clients.isLoading}
            />
            <div className="pt-2 space-y-2">
              <Button asChild variant="outline" className="w-full">
                <Link to="/clients/new">
                  <Plus className="size-4" />
                  Nuevo cliente
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full">
                <Link to="/clients">
                  <Users className="size-4" />
                  Ver clientes
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  color,
  loading,
}: {
  label: string;
  value: number | undefined;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  loading: boolean;
}) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">{label}</p>
            {loading ? (
              <Skeleton className="h-8 w-28" />
            ) : (
              <p className="text-2xl font-bold tabular-nums">
                {fmt.format(value ?? 0)}
              </p>
            )}
          </div>
          <div className={`p-2.5 rounded-lg ${color}`}>
            <Icon className="size-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function QuickRow({
  icon: Icon,
  label,
  value,
  loading,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  loading: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Icon className="size-4" />
        {label}
      </div>
      {loading ? (
        <Skeleton className="h-5 w-10" />
      ) : (
        <span className="font-semibold tabular-nums">{value}</span>
      )}
    </div>
  );
}

function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="py-10 text-center space-y-3">
      <div className="mx-auto size-12 rounded-full bg-muted grid place-items-center">
        <Icon className="size-6 text-muted-foreground" />
      </div>
      <div>
        <p className="font-medium">{title}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}
