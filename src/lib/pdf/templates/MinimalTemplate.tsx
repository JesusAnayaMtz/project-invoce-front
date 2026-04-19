import {
  Document,
  Page,
  StyleSheet,
  Text,
  View,
} from '@react-pdf/renderer';
import { fmtCurrency, fmtDate, statusLabelEn, type TemplateProps } from './shared';

const COLORS = {
  text: '#0a0a0a',
  muted: '#9ca3af',
  line: '#e5e7eb',
};

const styles = StyleSheet.create({
  page: {
    padding: 64,
    paddingBottom: 80,
    fontSize: 10,
    fontFamily: 'Helvetica',
    color: COLORS.text,
    lineHeight: 1.5,
  },
  hero: { marginBottom: 36 },
  heroLabel: {
    fontSize: 9,
    color: COLORS.muted,
    letterSpacing: 3,
    marginBottom: 6,
  },
  heroNumber: {
    fontSize: 34,
    fontFamily: 'Helvetica-Bold',
    letterSpacing: -1,
    marginBottom: 2,
  },
  heroStatus: {
    fontSize: 10,
    color: COLORS.muted,
    letterSpacing: 1,
  },
  block: { marginBottom: 22 },
  blockLabel: {
    fontSize: 8,
    color: COLORS.muted,
    letterSpacing: 2,
    marginBottom: 4,
  },
  blockValue: { fontSize: 11 },
  strong: { fontFamily: 'Helvetica-Bold' },
  grid3: { flexDirection: 'row', marginBottom: 28 },
  gridItem: { flex: 1 },
  grid2: { flexDirection: 'row', gap: 28, marginBottom: 28 },
  col: { flex: 1 },
  lineSep: {
    height: 1,
    backgroundColor: COLORS.line,
    marginVertical: 18,
  },
  tableHeader: {
    flexDirection: 'row',
    paddingBottom: 6,
    marginBottom: 4,
  },
  th: {
    fontSize: 8,
    color: COLORS.muted,
    letterSpacing: 2,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 10,
  },
  colDesc: { flex: 4 },
  colNum: { flex: 1, textAlign: 'right' },
  totals: { marginTop: 18 },
  totalsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  totalsFinal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 14,
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.text,
  },
  totalsFinalLabel: { fontSize: 11, letterSpacing: 1 },
  totalsFinalValue: { fontSize: 20, fontFamily: 'Helvetica-Bold' },
  notesBlock: { marginTop: 26 },
  footer: {
    position: 'absolute',
    bottom: 32,
    left: 64,
    right: 64,
    fontSize: 8,
    color: COLORS.muted,
    letterSpacing: 1,
    textAlign: 'center',
  },
});

export function MinimalTemplate({ invoice, issuer }: TemplateProps) {
  const currency = invoice.currency || 'USD';
  const isPaid = invoice.status === 'PAID';

  return (
    <Document title={`Invoice ${invoice.number}`} author={issuer?.name ?? 'InvoiceKit'}>
      <Page size="LETTER" style={styles.page}>
        <View style={styles.hero}>
          <Text style={styles.heroLabel}>INVOICE</Text>
          <Text style={styles.heroNumber}>{invoice.number}</Text>
          <Text style={styles.heroStatus}>
            {statusLabelEn[invoice.status].toUpperCase()}
          </Text>
        </View>

        <View style={styles.grid2}>
          <View style={styles.col}>
            <Text style={styles.blockLabel}>FROM</Text>
            <Text style={[styles.blockValue, styles.strong]}>
              {issuer?.name ?? ''}
            </Text>
            {issuer?.title && <Text style={styles.blockValue}>{issuer.title}</Text>}
            {issuer?.address && <Text style={styles.blockValue}>{issuer.address}</Text>}
            {issuer?.email && <Text style={styles.blockValue}>{issuer.email}</Text>}
            {issuer?.phone && <Text style={styles.blockValue}>{issuer.phone}</Text>}
          </View>
          <View style={styles.col}>
            <Text style={styles.blockLabel}>BILL TO</Text>
            <Text style={[styles.blockValue, styles.strong]}>
              {invoice.client.name}
            </Text>
            {invoice.client.contact && (
              <Text style={styles.blockValue}>{invoice.client.contact}</Text>
            )}
            {invoice.client.address && (
              <Text style={styles.blockValue}>{invoice.client.address}</Text>
            )}
            {invoice.client.email && (
              <Text style={styles.blockValue}>{invoice.client.email}</Text>
            )}
            {invoice.client.phone && (
              <Text style={styles.blockValue}>{invoice.client.phone}</Text>
            )}
          </View>
        </View>

        <View style={styles.grid3}>
          <View style={styles.gridItem}>
            <Text style={styles.blockLabel}>ISSUED</Text>
            <Text style={styles.blockValue}>{fmtDate(invoice.issueDate)}</Text>
          </View>
          <View style={styles.gridItem}>
            <Text style={styles.blockLabel}>{isPaid ? 'PAID' : 'DUE'}</Text>
            <Text style={styles.blockValue}>{fmtDate(invoice.dueDate)}</Text>
          </View>
          <View style={styles.gridItem}>
            <Text style={styles.blockLabel}>CURRENCY</Text>
            <Text style={styles.blockValue}>{currency}</Text>
          </View>
        </View>

        <View style={styles.lineSep} />

        <View>
          <View style={styles.tableHeader}>
            <Text style={[styles.th, styles.colDesc]}>ITEM</Text>
            <Text style={[styles.th, styles.colNum]}>QTY</Text>
            <Text style={[styles.th, styles.colNum]}>RATE</Text>
            <Text style={[styles.th, styles.colNum]}>AMOUNT</Text>
          </View>
          {invoice.items.map((item) => (
            <View key={item.id} style={styles.tableRow}>
              <Text style={styles.colDesc}>{item.description}</Text>
              <Text style={styles.colNum}>{item.quantity}</Text>
              <Text style={styles.colNum}>{fmtCurrency(item.rate, currency)}</Text>
              <Text style={styles.colNum}>{fmtCurrency(item.amount, currency)}</Text>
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
            <Text style={styles.totalsFinalLabel}>
              {isPaid ? 'Total paid' : 'Total due'}
            </Text>
            <Text style={styles.totalsFinalValue}>
              {fmtCurrency(invoice.total, currency)}
            </Text>
          </View>
        </View>

        {(invoice.paymentInfo || invoice.paymentTerms || invoice.notes) && (
          <View style={styles.notesBlock}>
            {invoice.paymentInfo && (
              <View style={styles.block}>
                <Text style={styles.blockLabel}>PAYMENT</Text>
                <Text>{invoice.paymentInfo}</Text>
              </View>
            )}
            {invoice.paymentTerms && (
              <View style={styles.block}>
                <Text style={styles.blockLabel}>TERMS</Text>
                <Text>{invoice.paymentTerms}</Text>
              </View>
            )}
            {invoice.notes && (
              <View style={styles.block}>
                <Text style={styles.blockLabel}>NOTES</Text>
                <Text>{invoice.notes}</Text>
              </View>
            )}
          </View>
        )}

        <Text style={styles.footer} fixed>
          {invoice.number} · {fmtDate(invoice.issueDate)}
        </Text>
      </Page>
    </Document>
  );
}
