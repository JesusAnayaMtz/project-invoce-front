import {
  Document,
  Page,
  StyleSheet,
  Text,
  View,
} from '@react-pdf/renderer';
import { fmtCurrency, fmtDate, statusLabelEn, type TemplateProps } from './shared';

const COLORS = {
  text: '#111111',
  muted: '#555555',
  border: '#111111',
  soft: '#bbbbbb',
  bg: '#f5f5f0',
};

const styles = StyleSheet.create({
  page: {
    padding: 50,
    paddingBottom: 70,
    fontSize: 10,
    fontFamily: 'Times-Roman',
    color: COLORS.text,
    lineHeight: 1.4,
  },
  topBar: {
    borderTopWidth: 3,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 10,
    marginBottom: 16,
  },
  invoiceWord: {
    textAlign: 'center',
    fontSize: 22,
    fontFamily: 'Times-Bold',
    letterSpacing: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  col: { flex: 1 },
  colRight: { flex: 1, alignItems: 'flex-end' },
  issuerName: { fontSize: 13, fontFamily: 'Times-Bold', marginBottom: 3 },
  line: { marginBottom: 1 },
  metaBox: {
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 10,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  metaLabel: { fontFamily: 'Times-Bold' },
  divider: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
    height: 3,
    marginVertical: 16,
  },
  billTo: { marginBottom: 14 },
  sectionLabel: {
    fontSize: 9,
    fontFamily: 'Times-Bold',
    letterSpacing: 2,
    marginBottom: 4,
    color: COLORS.muted,
  },
  clientName: { fontSize: 12, fontFamily: 'Times-Bold', marginBottom: 2 },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: COLORS.text,
    color: '#fff',
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  th: {
    fontFamily: 'Times-Bold',
    fontSize: 9,
    letterSpacing: 1,
    color: '#fff',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.soft,
  },
  tableRowAlt: { backgroundColor: COLORS.bg },
  colDesc: { flex: 4 },
  colNum: { flex: 1, textAlign: 'right' },
  totals: { alignSelf: 'flex-end', width: 250, marginTop: 14 },
  totalsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  totalsFinal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderColor: COLORS.border,
    marginTop: 6,
  },
  totalsFinalLabel: { fontSize: 11, fontFamily: 'Times-Bold' },
  totalsFinalValue: { fontSize: 13, fontFamily: 'Times-Bold' },
  paymentBox: {
    marginTop: 20,
    padding: 12,
    backgroundColor: COLORS.bg,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.border,
  },
  notesBlock: { marginTop: 16 },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 50,
    right: 50,
    textAlign: 'center',
    fontSize: 9,
    fontFamily: 'Times-Italic',
    color: COLORS.muted,
    borderTopWidth: 1,
    borderTopColor: COLORS.soft,
    paddingTop: 8,
  },
});

export function ClassicTemplate({ invoice, issuer }: TemplateProps) {
  const currency = invoice.currency || 'USD';
  const isPaid = invoice.status === 'PAID';

  return (
    <Document title={`Invoice ${invoice.number}`} author={issuer?.name ?? 'InvoiceKit'}>
      <Page size="LETTER" style={styles.page}>
        <View style={styles.topBar}>
          <Text style={styles.invoiceWord}>INVOICE</Text>
        </View>

        <View style={styles.header}>
          <View style={styles.col}>
            <Text style={styles.issuerName}>{issuer?.name ?? ''}</Text>
            {issuer?.title && <Text style={styles.line}>{issuer.title}</Text>}
            {issuer?.address && <Text style={styles.line}>{issuer.address}</Text>}
            {issuer?.email && <Text style={styles.line}>{issuer.email}</Text>}
            {issuer?.phone && <Text style={styles.line}>{issuer.phone}</Text>}
          </View>
          <View style={styles.colRight}>
            <View style={styles.metaBox}>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>INVOICE # </Text>
                <Text>{invoice.number}</Text>
              </View>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>DATE </Text>
                <Text>{fmtDate(invoice.issueDate)}</Text>
              </View>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>{isPaid ? 'PAID ' : 'DUE '}</Text>
                <Text>{fmtDate(invoice.dueDate)}</Text>
              </View>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>STATUS </Text>
                <Text style={{ fontFamily: 'Times-Bold' }}>
                  {statusLabelEn[invoice.status].toUpperCase()}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.billTo}>
          <Text style={styles.sectionLabel}>BILL TO</Text>
          <Text style={styles.clientName}>{invoice.client.name}</Text>
          {invoice.client.contact && <Text style={styles.line}>{invoice.client.contact}</Text>}
          {invoice.client.address && <Text style={styles.line}>{invoice.client.address}</Text>}
          {invoice.client.email && <Text style={styles.line}>{invoice.client.email}</Text>}
          {invoice.client.phone && <Text style={styles.line}>{invoice.client.phone}</Text>}
          {invoice.client.ein && <Text style={styles.line}>EIN: {invoice.client.ein}</Text>}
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
              <Text style={[styles.colNum, { fontFamily: 'Times-Bold' }]}>
                {fmtCurrency(item.amount, currency)}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.totals}>
          <View style={styles.totalsRow}>
            <Text>Subtotal</Text>
            <Text>{fmtCurrency(invoice.subtotal, currency)}</Text>
          </View>
          {invoice.discountAmt > 0 && (
            <View style={styles.totalsRow}>
              <Text>
                Discount{invoice.discountPct ? ` (${invoice.discountPct}%)` : ''}
              </Text>
              <Text>-{fmtCurrency(invoice.discountAmt, currency)}</Text>
            </View>
          )}
          {invoice.taxAmt > 0 && (
            <View style={styles.totalsRow}>
              <Text>Tax{invoice.taxPct ? ` (${invoice.taxPct}%)` : ''}</Text>
              <Text>{fmtCurrency(invoice.taxAmt, currency)}</Text>
            </View>
          )}
          <View style={styles.totalsFinal}>
            <Text style={styles.totalsFinalLabel}>
              {isPaid ? 'TOTAL PAID' : 'TOTAL DUE'}
            </Text>
            <Text style={styles.totalsFinalValue}>
              {fmtCurrency(invoice.total, currency)}
            </Text>
          </View>
        </View>

        {invoice.paymentInfo && (
          <View style={styles.paymentBox}>
            <Text style={[styles.sectionLabel, { color: COLORS.text }]}>
              PAYMENT INSTRUCTIONS
            </Text>
            <Text>{invoice.paymentInfo}</Text>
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

        <Text style={styles.footer} fixed>
          Thank you for your business — {invoice.number}
        </Text>
      </Page>
    </Document>
  );
}
