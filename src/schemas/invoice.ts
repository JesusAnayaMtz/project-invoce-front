import { z } from 'zod';

export const invoiceStatusSchema = z.enum(['DUE', 'PAID', 'OVERDUE']);

export const invoiceItemSchema = z.object({
  description: z.string().min(1, 'Requerido'),
  quantity: z.number().min(0),
  rate: z.number().min(0),
  amount: z.number().min(0),
});

export const invoiceSchema = z.object({
  number: z.string().optional(),
  status: invoiceStatusSchema.optional(),
  issueDate: z.string().min(1, 'Requerido'),
  dueDate: z.string().optional().or(z.literal('')),
  currency: z.string().optional().or(z.literal('')),
  clientId: z.number().int().positive('Selecciona un cliente'),
  subtotal: z.number().min(0),
  discountPct: z.number().min(0).optional(),
  discountAmt: z.number().min(0).optional(),
  taxPct: z.number().min(0).optional(),
  taxAmt: z.number().min(0).optional(),
  total: z.number().min(0),
  paymentInfo: z.string().optional().or(z.literal('')),
  paymentTerms: z.string().optional().or(z.literal('')),
  notes: z.string().optional().or(z.literal('')),
  items: z.array(invoiceItemSchema).min(1, 'Agrega al menos un ítem'),
});

export type InvoiceInput = z.infer<typeof invoiceSchema>;
export type InvoiceItemInput = z.infer<typeof invoiceItemSchema>;
export type InvoiceStatus = z.infer<typeof invoiceStatusSchema>;
