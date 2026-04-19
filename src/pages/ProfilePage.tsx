import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import {
  Briefcase,
  Calendar,
  FileText,
  KeyRound,
  Mail,
  MapPin,
  Phone,
  User as UserIcon,
  UserCog,
} from 'lucide-react';
import { TemplatePicker } from '@/components/TemplatePicker';
import {
  Avatar,
  AvatarFallback,
} from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import {
  useChangePassword,
  useMe,
  useUpdateProfile,
} from '@/hooks/useAuth';
import {
  changePasswordSchema,
  updateProfileSchema,
  type ChangePasswordInput,
  type UpdateProfileInput,
} from '@/schemas/auth';

export function ProfilePage() {
  const me = useMe();
  const update = useUpdateProfile();
  const change = useChangePassword();

  const profileForm = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      name: '',
      title: '',
      address: '',
      phone: '',
      invoiceTemplate: 'emerald',
    },
  });

  const passwordForm = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  useEffect(() => {
    if (me.data) {
      profileForm.reset({
        name: me.data.name ?? '',
        title: me.data.title ?? '',
        address: me.data.address ?? '',
        phone: me.data.phone ?? '',
        invoiceTemplate: me.data.invoiceTemplate ?? 'emerald',
      });
    }
  }, [me.data, profileForm]);

  const onSaveProfile = (values: UpdateProfileInput) => update.mutate(values);

  const onChangePassword = (values: ChangePasswordInput) => {
    change.mutate(values, { onSuccess: () => passwordForm.reset() });
  };

  const initials = me.data?.name
    ? me.data.name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : '?';

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold">Perfil</h1>
        <p className="text-sm text-muted-foreground">
          Esta información aparece en tus facturas como emisor.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Información personal</CardTitle>
          <CardDescription>Datos asociados a tu cuenta</CardDescription>
        </CardHeader>
        <CardContent>
          {me.isLoading ? (
            <div className="flex items-center gap-4">
              <Skeleton className="size-16 rounded-full" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-4 w-56" />
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-5">
              <Avatar className="size-16">
                <AvatarFallback className="text-lg bg-primary/10 text-primary font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="space-y-1.5 flex-1">
                <div className="text-lg font-semibold">{me.data?.name}</div>
                {me.data?.title && (
                  <div className="text-sm text-muted-foreground">
                    {me.data.title}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-sm text-muted-foreground pt-1">
                  <InfoLine icon={Mail}>{me.data?.email}</InfoLine>
                  {me.data?.phone && (
                    <InfoLine icon={Phone}>{me.data.phone}</InfoLine>
                  )}
                  {me.data?.address && (
                    <InfoLine icon={MapPin}>{me.data.address}</InfoLine>
                  )}
                  {me.data?.createdAt && (
                    <InfoLine icon={Calendar}>
                      Miembro desde{' '}
                      {new Date(me.data.createdAt).toLocaleDateString()}
                    </InfoLine>
                  )}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-md bg-primary/10 text-primary">
              <UserCog className="size-5" />
            </div>
            <div>
              <CardTitle>Editar información</CardTitle>
              <CardDescription>
                Estos datos se usarán como encabezado del emisor en tus facturas.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <Separator />
        <CardContent className="pt-6">
          <form
            onSubmit={profileForm.handleSubmit(onSaveProfile)}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FieldWithIcon
                label="Nombre *"
                icon={UserIcon}
                error={profileForm.formState.errors.name?.message}
              >
                <Input {...profileForm.register('name')} />
              </FieldWithIcon>
              <FieldWithIcon
                label="Título / Profesión"
                icon={Briefcase}
                error={profileForm.formState.errors.title?.message}
              >
                <Input
                  placeholder="Ej. Full Stack Developer"
                  {...profileForm.register('title')}
                />
              </FieldWithIcon>
              <FieldWithIcon
                label="Teléfono"
                icon={Phone}
                error={profileForm.formState.errors.phone?.message}
              >
                <Input
                  placeholder="Ej. +52 2712446765"
                  {...profileForm.register('phone')}
                />
              </FieldWithIcon>
              <div className="md:col-span-2">
                <FieldWithIcon
                  label="Dirección"
                  icon={MapPin}
                  error={profileForm.formState.errors.address?.message}
                >
                  <Textarea
                    rows={2}
                    placeholder="Ej. Cordoba, Veracruz, Mexico."
                    {...profileForm.register('address')}
                  />
                </FieldWithIcon>
              </div>
            </div>
            <Separator />

            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-md bg-primary/10 text-primary">
                  <FileText className="size-5" />
                </div>
                <div>
                  <h3 className="font-semibold">Plantilla de factura</h3>
                  <p className="text-sm text-muted-foreground">
                    Se usará al exportar tus facturas a PDF.
                  </p>
                </div>
              </div>
              <TemplatePicker
                value={profileForm.watch('invoiceTemplate') || 'emerald'}
                onChange={(id) =>
                  profileForm.setValue('invoiceTemplate', id, {
                    shouldDirty: true,
                  })
                }
              />
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={update.isPending}>
                {update.isPending ? 'Guardando...' : 'Guardar cambios'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-md bg-primary/10 text-primary">
              <KeyRound className="size-5" />
            </div>
            <div>
              <CardTitle>Cambiar contraseña</CardTitle>
              <CardDescription>
                Mínimo 6 caracteres. Cierra sesión en otros dispositivos si cambias esto.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <Separator />
        <CardContent className="pt-6">
          <form
            onSubmit={passwordForm.handleSubmit(onChangePassword)}
            className="space-y-4 max-w-md"
          >
            <div className="space-y-2">
              <Label htmlFor="currentPassword">Contraseña actual</Label>
              <Input
                id="currentPassword"
                type="password"
                autoComplete="current-password"
                {...passwordForm.register('currentPassword')}
              />
              {passwordForm.formState.errors.currentPassword && (
                <p className="text-sm text-destructive">
                  {passwordForm.formState.errors.currentPassword.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="newPassword">Nueva contraseña</Label>
              <Input
                id="newPassword"
                type="password"
                autoComplete="new-password"
                {...passwordForm.register('newPassword')}
              />
              {passwordForm.formState.errors.newPassword && (
                <p className="text-sm text-destructive">
                  {passwordForm.formState.errors.newPassword.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirmar nueva contraseña</Label>
              <Input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                {...passwordForm.register('confirmPassword')}
              />
              {passwordForm.formState.errors.confirmPassword && (
                <p className="text-sm text-destructive">
                  {passwordForm.formState.errors.confirmPassword.message}
                </p>
              )}
            </div>
            <div className="flex justify-end">
              <Button type="submit" disabled={change.isPending}>
                {change.isPending ? 'Actualizando...' : 'Actualizar contraseña'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function InfoLine({
  icon: Icon,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="size-4" />
      <span>{children}</span>
    </div>
  );
}

function FieldWithIcon({
  label,
  icon: Icon,
  error,
  children,
}: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label className="flex items-center gap-2">
        <Icon className="size-3.5 text-muted-foreground" />
        {label}
      </Label>
      {children}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
