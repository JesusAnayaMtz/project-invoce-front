import { CheckCircle2, Receipt, ShieldCheck, Zap } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

const bullets = [
  { icon: Zap, text: 'Genera facturas profesionales en segundos.' },
  { icon: CheckCircle2, text: 'Lleva el control de pagos y vencimientos.' },
  { icon: ShieldCheck, text: 'Tus datos y los de tus clientes, bajo tu control.' },
];

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-muted/30">
      <div className="hidden lg:flex flex-col justify-between p-10 bg-gradient-to-br from-primary to-primary/70 text-primary-foreground relative overflow-hidden">
        <div className="absolute -top-20 -right-20 size-96 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 size-96 rounded-full bg-white/5 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <div className="size-10 rounded-lg bg-white/15 backdrop-blur grid place-items-center">
            <Receipt className="size-6" />
          </div>
          <span className="font-semibold text-lg">InvoiceKit</span>
        </div>

        <div className="relative space-y-6 max-w-md">
          <h2 className="text-3xl font-bold leading-tight">
            La forma más simple de gestionar tus facturas y clientes.
          </h2>
          <ul className="space-y-3">
            {bullets.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3">
                <div className="mt-0.5 size-6 rounded-md bg-white/15 grid place-items-center shrink-0">
                  <Icon className="size-3.5" />
                </div>
                <span className="text-sm opacity-90">{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative text-xs opacity-70">
          © {new Date().getFullYear()} InvoiceKit
        </div>
      </div>

      <div className="relative flex items-center justify-center p-6 lg:p-10">
        <div className="absolute top-4 right-4">
          <ThemeToggle variant="outline" />
        </div>
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </div>
  );
}
