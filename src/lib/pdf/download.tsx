import { pdf } from '@react-pdf/renderer';
import { createElement } from 'react';
import { toast } from 'sonner';
import type { Invoice } from '@/hooks/useInvoices';
import { getUser } from '@/lib/auth';
import { getTemplate } from './templates';

export async function downloadInvoicePDF(invoice: Invoice, templateId?: string) {
  try {
    const issuer = getUser();
    const template = getTemplate(templateId ?? issuer?.invoiceTemplate);
    const element = createElement(template.component, { invoice, issuer });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const blob = await pdf(element as any).toBlob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Factura-${invoice.number}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (err) {
    console.error(err);
    toast.error('No se pudo generar el PDF');
  }
}
