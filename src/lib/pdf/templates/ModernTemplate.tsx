import {
  Document,
  Page,
  StyleSheet,
  Text,
  View,
} from '@react-pdf/renderer';
import { fmtCurrency, fmtDate, statusLabelEn, type TemplateProps } from './shared';

const COLORS = {
  primary: '#6d28d9',
  primaryDark: '#4c1d95',
  primaryLight: '#f5f3ff',
  text: '#1e1b4b',
  muted: '#6b7280',
  border: '#e5e7eb',
  rowAlt: '#faf9ff',
};

const styles = StyleSheet.create({
  page: {
    paddingTop: 0,
    paddingHorizontal: 0,
    paddingBottom: 70,
    fontSize: 10,
    fontFamily: 'Helvetica',
    color: COLORS.text,
    lineHeight: 1.4,
  },
  banner: {
    backgroundColor: COLORS.primary,
    color: '#fff',
    paddingVertical: 28,
    paddingHorizontal: 48,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  bannerLeft: {},
  issuerName: {
    color: '#fff',
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    marginBottom: 3,
  },
  line: { color: '#fff', opacity: 0.9, marginBottom: 1 },
  bannerRight: { alignItems: 'flex-end' },
  invoiceLabel: {
    color: '#fff',
    opacity: 0.7,
    fontSize: 10,
    letterSpacing: 3,
    marginBottom: 4,
  },
  invoiceNumber: {
    color: '#fff',
    fontSize: 22,
    fontFamily: 'Helvetica-Bold',
  },
  statusPill: {
    marginTop: 10,
    backgroundColor: '#fff',
    color: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    letterSpacing: 1,
  },
  statusPillSolid: {
    marginTop: 10,
    backgroundColor: '#10b981',
    color: '#fff',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    letterSpacing: 1,
  },
  content: { padding: 48 },
  twoCols: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 24,
  },
  card: {
    flex: 1,
    padding: 14,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 8,
  },
  cardLabel: {
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.primary,
    letterSpacing: 2,
    marginBottom: 6,
  },
  cardName: { fontFamily: 'Helvetica-Bold', fontSize: 11, marginBottom: 3 },
  meta: { flexDirection: 'row', gap: 16, marginBottom: 24 },
  metaItem: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 10,
    borderRadius: 6,
  },
  metaLabel: {
    fontSize: 8,
    color: COLORS.muted,
    letterSpacing: 1,
    marginBottom: 2,
  },
  metaValue: { fontFamily: 'Helvetica-Bold' },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  th: {
    color: '#fff',
    fontFamily: 'Helvetica-Bold',
    fontSize: 9,
    letterSpacing: 1,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tableRowAlt: { backgroundColor: COLORS.rowAlt },
  colDesc: { flex: 4 },
  colNum: { flex: 1, textAlign: 'right' },
  totalsCard: {
    alignSelf: 'flex-end',
    width: 260,
    marginTop: 14,
    padding: 16,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 8,
  },
  totalsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  totalsFinal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.primary,
  },
  totalsFinalLabel: {
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.primary,
    letterSpacing: 1,
  },
  totalsFinalValue: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.primaryDark,
  },
  paymentBox: {
    marginTop: 22,
    padding: 14,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  paymentTitle: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.primary,
    letterSpacing: 2,
    marginBottom: 4,
  },
  notesBlock: { marginTop: 20 },
  notesLabel: {
    fontSize: 8,
    color: COLORS.muted,
    letterSpacing: 2,
    marginBottom: 4,
  },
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

export function ModernTemplate({ invoice, issuer }: TemplateProps) {
  const currency = invoice.currency || 'USD';
  const isPaid = invoice.status === 'PAID';

  return (
    <Document title={`Invoice ${invoice.number}`} author={issuer?.name ?? 'InvoiceKit'}>
      <Page size="LETTER" style={styles.page}>
        <View style={styles.banner}>
          <View style={styles.bannerLeft}>
            <Text style={styles.issuerName}>{issuer?.name ?? ''}</Text>
            {issuer?.title && <Text style={styles.line}>{issuer.title}</Text>}
            {issuer?.email && <Text style={styles.line}>{issuer.email}</Text>}
            {issuer?.phone && <Text style={styles.line}>{issuer.phone}</Text>}
          </View>
          <View style={styles.bannerRight}>
            <Text style={styles.invoiceLabel}>INVOICE</Text>
            <Text style={styles.invoiceNumber}>{invoice.number}</Text>
            <Text style={isPaid ? styles.statusPillSolid : styles.statusPill}>
              {statusLabelEn[invoice.status].toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.twoCols}>
            <View style={styles.card}>
              <Text style={styles.cardLabel}>FROM</Text>
              <Text style={styles.cardName}>{issuer?.name ?? ''}</Text>
              {issuer?.address && <Text>{issuer.address}</Text>}
              {issuer?.email && <Text>{issuer.email}</Text>}
              {issuer?.phone && <Text>{issuer.phone}</Text>}
            </View>
            <View style={styles.card}>
              <Text style={styles.cardLabel}>BILL TO</Text>
              <Text style={styles.cardName}>{invoice.client.name}</Text>
              {invoice.client.contact && <Text>{invoice.client.contact}</Text>}
              {invoice.client.address && <Text>{invoice.client.address}</Text>}
              {invoice.client.email && <Text>{invoice.client.email}</Text>}
              {invoice.client.phone && <Text>{invoice.client.phone}</Text>}
              {invoice.client.ein && <Text>EIN: {invoice.client.ein}</Text>}
            </View>
          </View>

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
            {invoice.items.map((item, idx) => (
              <View
                key={item.id}
                style={[styles.tableRow, idx % 2 === 1 ? styles.tableRowAlt : {}]}
              >
                <Text style={styles.colDesc}>{item.description}</Text>
                <Text style={styles.colNum}>{item.quantity}</Text>
                <Text style={styles.colNum}>{fmtCurrency(item.rate, currency)}</Text>
                <Text style={[styles.colNum, { fontFamily: 'Helvetica-Bold' }]}>
                  {fmtCurrency(item.amount, currency)}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.totalsCard}>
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
              <Text style={styles.totalsFinalLabel}>
                {isPaid ? 'PAID' : 'TOTAL'}
              </Text>
              <Text style={styles.totalsFinalValue}>
                {fmtCurrency(invoice.total, currency)}
              </Text>
            </View>
          </View>

          {invoice.paymentInfo && (
            <View style={styles.paymentBox}>
              <Text style={styles.paymentTitle}>PAYMENT INSTRUCTIONS</Text>
              <Text>{invoice.paymentInfo}</Text>
            </View>
          )}

          {(invoice.paymentTerms || invoice.notes) && (
            <View style={styles.notesBlock}>
              {invoice.paymentTerms && (
                <>
                  <Text style={styles.notesLabel}>PAYMENT TERMS</Text>
                  <Text style={{ marginBottom: 8 }}>{invoice.paymentTerms}</Text>
                </>
              )}
              {invoice.notes && (
                <>
                  <Text style={styles.notesLabel}>NOTES</Text>
                  <Text>{invoice.notes}</Text>
                </>
              )}
            </View>
          )}
        </View>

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
