import {
  Document,
  Page,
  StyleSheet,
  Text,
  View,
} from '@react-pdf/renderer';
import { fmtCurrency, fmtDate, type TemplateProps } from './shared';

const COLORS = {
  text: '#1f2937',
  muted: '#6b7280',
  border: '#e5e7eb',
  primary: '#0d8a7a',
  primaryLight: '#ecfdf5',
  primaryBorder: '#a7f3d0',
};

const styles = StyleSheet.create({
  page: {
    padding: 48,
    paddingBottom: 64,
    fontSize: 10,
    fontFamily: 'Helvetica',
    color: COLORS.text,
    lineHeight: 1.4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 28,
  },
  issuerName: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.primary,
    lineHeight: 1.2,
    marginBottom: 8,
  },
  line: { marginBottom: 2 },
  emailLine: { color: COLORS.primary, marginBottom: 2 },
  headerRight: { alignItems: 'flex-end' },
  invoiceTitle: {
    fontSize: 26,
    color: COLORS.text,
    letterSpacing: 2,
    lineHeight: 1.2,
    marginBottom: 10,
  },
  invoiceNumber: { fontSize: 10, color: COLORS.muted, marginBottom: 8 },
  status: { fontSize: 10, fontFamily: 'Helvetica-Bold', color: COLORS.primary },
  twoCols: { flexDirection: 'row', gap: 24, marginBottom: 18 },
  col: { flex: 1 },
  sectionLabel: {
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.muted,
    letterSpacing: 1,
    marginBottom: 6,
  },
  strong: {
    fontFamily: 'Helvetica-Bold',
    color: COLORS.text,
    marginBottom: 3,
  },
  hr: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginVertical: 12,
  },
  meta: { flexDirection: 'row', marginBottom: 24, gap: 16 },
  metaItem: { flex: 1 },
  metaLabel: {
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.muted,
    letterSpacing: 1,
    marginBottom: 2,
  },
  metaValue: { fontFamily: 'Helvetica-Bold' },
  tableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: 6,
    marginBottom: 6,
  },
  th: {
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.muted,
    letterSpacing: 1,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  colDesc: { flex: 4 },
  colNum: { flex: 1, textAlign: 'right' },
  totals: { alignSelf: 'flex-end', width: 240, marginTop: 10 },
  totalsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  totalsFinal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: 4,
  },
  totalsFinalLabel: {
    fontSize: 13,
    fontFamily: 'Helvetica-Bold',
  },
  totalsFinalValue: {
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.primary,
  },
  paymentBox: {
    marginTop: 20,
    padding: 14,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    backgroundColor: COLORS.primaryLight,
  },
  paymentTitle: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.primary,
    letterSpacing: 1,
    marginBottom: 6,
  },
  paymentText: { color: COLORS.primary, lineHeight: 1.5 },
  notesBlock: { marginTop: 20 },
  footer: {
    position: 'absolute',
    bottom: 28,
    left: 48,
    right: 48,
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 10,
    fontSize: 9,
    color: COLORS.muted,
  },
});

export function EmeraldTemplate({ invoice, issuer }: TemplateProps) {
  const currency = invoice.currency || 'USD';
  const isPaid = invoice.status === 'PAID';
  const statusText =
    invoice.status === 'PAID' ? '✓ Paid' : invoice.status === 'OVERDUE' ? 'Overdue' : 'Due';

  return (
    <Document title={`Invoice ${invoice.number}`} author={issuer?.name ?? 'InvoiceKit'}>
      <Page size="LETTER" style={styles.page}>
        <View style={styles.header}>
          <View style={{ maxWidth: '60%' }}>
            <Text style={styles.issuerName}>{issuer?.name ?? ''}</Text>
            {issuer?.title && <Text style={styles.line}>{issuer.title}</Text>}
            {issuer?.address && <Text style={styles.line}>{issuer.address}</Text>}
            {issuer?.email && <Text style={styles.emailLine}>{issuer.email}</Text>}
            {issuer?.phone && <Text style={styles.line}>{issuer.phone}</Text>}
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.invoiceTitle}>INVOICE</Text>
            <Text style={styles.invoiceNumber}>{invoice.number}</Text>
            <Text style={styles.status}>{statusText}</Text>
          </View>
        </View>

        <View style={styles.twoCols}>
          <View style={styles.col}>
            <Text style={styles.sectionLabel}>FROM</Text>
            <Text style={styles.strong}>{issuer?.name ?? ''}</Text>
            {issuer?.address && <Text style={styles.line}>{issuer.address}</Text>}
            {issuer?.email && <Text style={styles.line}>{issuer.email}</Text>}
            {issuer?.phone && <Text style={styles.line}>{issuer.phone}</Text>}
          </View>
          <View style={styles.col}>
            <Text style={styles.sectionLabel}>BILL TO</Text>
            <Text style={styles.strong}>{invoice.client.name}</Text>
            {invoice.client.contact && <Text style={styles.line}>{invoice.client.contact}</Text>}
            {invoice.client.address && <Text style={styles.line}>{invoice.client.address}</Text>}
            {invoice.client.email && <Text style={styles.line}>{invoice.client.email}</Text>}
            {invoice.client.phone && <Text style={styles.line}>{invoice.client.phone}</Text>}
            {invoice.client.ein && <Text style={styles.line}>EIN: {invoice.client.ein}</Text>}
          </View>
        </View>

        <View style={styles.hr} />

        <View style={styles.meta}>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>INVOICE DATE</Text>
            <Text style={styles.metaValue}>{fmtDate(invoice.issueDate)}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>{isPaid ? 'PAID DATE' : 'DUE DATE'}</Text>
            <Text style={styles.metaValue}>{fmtDate(invoice.dueDate)}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>CURRENCY</Text>
            <Text style={styles.metaValue}>{currency}</Text>
          </View>
        </View>

        <View>
          <View style={styles.tableHeader}>
            <Text style={[styles.th, styles.colDesc]}>DESCRIPTION</Text>
            <Text style={[styles.th, styles.colNum]}>QTY</Text>
            <Text style={[styles.th, styles.colNum]}>RATE</Text>
            <Text style={[styles.th, styles.colNum]}>AMOUNT</Text>
          </View>
          {invoice.items.map((item) => (
            <View key={item.id} style={styles.tableRow}>
              <Text style={styles.colDesc}>{item.description}</Text>
              <Text style={styles.colNum}>{item.quantity}</Text>
              <Text style={styles.colNum}>{fmtCurrency(item.rate, currency)}</Text>
              <Text style={[styles.colNum, { fontFamily: 'Helvetica-Bold' }]}>
                {fmtCurrency(item.amount, currency)}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.totals}>
          <View style={styles.totalsRow}>
            <Text style={{ color: COLORS.muted }}>Subtotal</Text>
            <Text>{fmtCurrency(invoice.subtotal, currency)}</Text>
          </View>
          {invoice.discountAmt > 0 && (
            <View style={styles.totalsRow}>
              <Text style={{ color: COLORS.muted }}>
                Discount{invoice.discountPct ? ` (${invoice.discountPct}%)` : ''}
              </Text>
              <Text>-{fmtCurrency(invoice.discountAmt, currency)}</Text>
            </View>
          )}
          {invoice.taxAmt > 0 && (
            <View style={styles.totalsRow}>
              <Text style={{ color: COLORS.muted }}>
                Tax{invoice.taxPct ? ` (${invoice.taxPct}%)` : ''}
              </Text>
              <Text>{fmtCurrency(invoice.taxAmt, currency)}</Text>
            </View>
          )}
          <View style={styles.totalsFinal}>
            <Text style={styles.totalsFinalLabel}>{isPaid ? 'Total Paid' : 'Total Due'}</Text>
            <Text style={styles.totalsFinalValue}>
              {fmtCurrency(invoice.total, currency)}
            </Text>
          </View>
        </View>

        {invoice.paymentInfo && (
          <View style={styles.paymentBox}>
            <Text style={styles.paymentTitle}>PAYMENT INSTRUCTIONS</Text>
            <Text style={styles.paymentText}>{invoice.paymentInfo}</Text>
          </View>
        )}

        {(invoice.paymentTerms || invoice.notes) && (
          <View style={styles.notesBlock}>
            {invoice.paymentTerms && (
              <>
                <Text style={styles.sectionLabel}>PAYMENT TERMS</Text>
                <Text style={{ marginBottom: 8 }}>{invoice.paymentTerms}</Text>
              </>
            )}
            {invoice.notes && (
              <>
                <Text style={styles.sectionLabel}>NOTES</Text>
                <Text>{invoice.notes}</Text>
              </>
            )}
          </View>
        )}

        <View style={styles.footer} fixed>
          <Text>Thank you for your business!</Text>
          <Text>
            {invoice.number} · {fmtDate(invoice.issueDate)}
          </Text>
        </View>
      </Page>
    </Document>
  );
}
