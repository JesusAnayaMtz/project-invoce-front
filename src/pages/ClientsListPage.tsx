import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Pencil, Phone, Plus, Search, Trash2, Users } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useClients, useDeleteClient } from '@/hooks/useClients';

export function ClientsListPage() {
  const [q, setQ] = useState('');
  const clients = useClients();
  const del = useDeleteClient();

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    const data = clients.data ?? [];
    if (!query) return data;
    return data.filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        (c.email ?? '').toLowerCase().includes(query),
    );
  }, [clients.data, q]);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold">Clientes</h1>
          <p className="text-sm text-muted-foreground">
            {clients.data?.length ?? 0} clientes registrados
          </p>
        </div>
        <Button asChild size="lg">
          <Link to="/clients/new">
            <Plus className="size-4" />
            Nuevo cliente
          </Link>
        </Button>
      </div>

      <Card className="p-3">
        <div className="relative">
          <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por nombre o email..."
            className="pl-9"
          />
        </div>
      </Card>

      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead>Cliente</TableHead>
              <TableHead>Contacto</TableHead>
              <TableHead className="w-[120px]" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {clients.isLoading &&
              Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={3}>
                    <Skeleton className="h-5 w-full" />
                  </TableCell>
                </TableRow>
              ))}
            {!clients.isLoading && filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={3}>
                  <div className="py-10 text-center space-y-3">
                    <div className="mx-auto size-12 rounded-full bg-muted grid place-items-center">
                      <Users className="size-6 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-medium">
                        {q ? 'Sin resultados' : 'Todavía no tienes clientes'}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {q
                          ? 'Prueba con otra búsqueda.'
                          : 'Agrega tu primer cliente para empezar a facturarle.'}
                      </p>
                    </div>
                    {!q && (
                      <Button asChild size="sm">
                        <Link to="/clients/new">
                          <Plus className="size-4" />
                          Crear cliente
                        </Link>
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            )}
            {filtered.map((c) => {
              const initials = c.name
                .split(' ')
                .map((n) => n[0])
                .slice(0, 2)
                .join('')
                .toUpperCase();
              return (
                <TableRow key={c.id} className="hover:bg-muted/30">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="size-9">
                        <AvatarFallback className="bg-primary/10 text-primary text-sm font-semibold">
                          {initials}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{c.name}</div>
                        {c.contact && (
                          <div className="text-xs text-muted-foreground">
                            {c.contact}
                          </div>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-0.5 text-sm">
                      {c.email && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Mail className="size-3.5" />
                          {c.email}
                        </div>
                      )}
                      {c.phone && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Phone className="size-3.5" />
                          {c.phone}
                        </div>
                      )}
                      {!c.email && !c.phone && (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="flex gap-1 justify-end">
                    <Button asChild size="icon" variant="ghost">
                      <Link to={`/clients/${c.id}/edit`}>
                        <Pencil className="size-4" />
                      </Link>
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      onClick={() => {
                        if (confirm(`¿Eliminar cliente "${c.name}"?`)) {
                          del.mutate(c.id);
                        }
                      }}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
