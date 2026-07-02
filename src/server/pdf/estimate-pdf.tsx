import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import { LTR_FONT_FAMILY, RTL_FONT_FAMILY } from "@/server/pdf/fonts";

const LABELS = {
  fr: {
    estimate: "DEVIS",
    draft: "BROUILLON",
    preparedFor: "Préparé pour",
    issueDate: "Date d'émission",
    expiryDate: "Date d'expiration",
    description: "Description",
    quantity: "Qté",
    unitPrice: "Prix unitaire",
    tax: "TVA",
    lineTotal: "Total",
    subtotal: "Sous-total",
    total: "Total",
    ice: "ICE",
    rc: "RC",
    if: "IF",
    patente: "Patente",
    cnss: "CNSS",
  },
  ar: {
    estimate: "عرض سعر",
    draft: "مسودة",
    preparedFor: "أُعد من أجل",
    issueDate: "تاريخ الإصدار",
    expiryDate: "تاريخ انتهاء الصلاحية",
    description: "الوصف",
    quantity: "الكمية",
    unitPrice: "سعر الوحدة",
    tax: "الضريبة",
    lineTotal: "المجموع",
    subtotal: "المجموع الفرعي",
    total: "المجموع",
    ice: "ICE",
    rc: "RC",
    if: "IF",
    patente: "الباتنتا",
    cnss: "CNSS",
  },
} as const;

export type EstimatePdfLine = {
  description: string;
  quantity: string;
  unitPrice: string;
  taxLabel: string | null;
  lineTotal: string;
};

export type EstimatePdfData = {
  estimateNumber: string | null;
  currency: string;
  issueDate: string;
  expiryDate: string | null;
  clientName: string;
  clientAddress: string | null;
  clientIce: string | null;
  subtotal: string;
  taxBreakdown: { label: string; amount: string }[];
  total: string;
  notes: string | null;
  lines: EstimatePdfLine[];
  organization: {
    name: string;
    addressLine1: string | null;
    city: string | null;
    ice: string | null;
    rc: string | null;
    ifiscal: string | null;
    patente: string | null;
    cnss: string | null;
  };
};

function createStyles(isRtl: boolean) {
  const fontFamily = isRtl ? RTL_FONT_FAMILY : LTR_FONT_FAMILY;
  const textAlign = isRtl ? "right" : "left";
  const oppositeAlign = isRtl ? "left" : "right";

  return StyleSheet.create({
    page: {
      fontFamily,
      fontSize: 10,
      padding: 32,
      direction: isRtl ? "rtl" : "ltr",
      textAlign,
    },
    headerRow: {
      flexDirection: isRtl ? "row-reverse" : "row",
      justifyContent: "space-between",
      marginBottom: 24,
    },
    orgBlock: { maxWidth: 260 },
    orgName: { fontSize: 14, fontWeight: "bold", marginBottom: 4 },
    legalLine: { fontSize: 8, color: "#555555" },
    estimateTitle: { fontSize: 18, fontWeight: "bold", textAlign: oppositeAlign },
    estimateNumber: { fontSize: 10, textAlign: oppositeAlign, marginTop: 4 },
    metaRow: {
      flexDirection: isRtl ? "row-reverse" : "row",
      justifyContent: "space-between",
      marginBottom: 20,
    },
    metaBlock: { maxWidth: 260 },
    metaLabel: { fontSize: 8, color: "#555555" },
    metaValue: { fontSize: 10, marginBottom: 6 },
    table: { marginTop: 8, borderTopWidth: 1, borderTopColor: "#dddddd" },
    tableRow: {
      flexDirection: isRtl ? "row-reverse" : "row",
      borderBottomWidth: 1,
      borderBottomColor: "#eeeeee",
      paddingVertical: 6,
    },
    tableHeaderRow: {
      flexDirection: isRtl ? "row-reverse" : "row",
      borderBottomWidth: 1,
      borderBottomColor: "#333333",
      paddingVertical: 6,
    },
    th: { fontSize: 8, fontWeight: "bold", color: "#333333" },
    colDescription: { flex: 3 },
    colQty: { flex: 1, textAlign: oppositeAlign },
    colPrice: { flex: 1.2, textAlign: oppositeAlign },
    colTax: { flex: 1, textAlign: oppositeAlign },
    colTotal: { flex: 1.2, textAlign: oppositeAlign },
    totalsBlock: { alignSelf: oppositeAlign === "right" ? "flex-end" : "flex-start", marginTop: 16, minWidth: 200 },
    totalsRow: {
      flexDirection: isRtl ? "row-reverse" : "row",
      justifyContent: "space-between",
      paddingVertical: 2,
    },
    totalsLabel: { fontSize: 9, color: "#555555" },
    totalsValue: { fontSize: 9 },
    grandTotalRow: {
      flexDirection: isRtl ? "row-reverse" : "row",
      justifyContent: "space-between",
      borderTopWidth: 1,
      borderTopColor: "#333333",
      paddingTop: 4,
      marginTop: 4,
    },
    grandTotalLabel: { fontSize: 11, fontWeight: "bold" },
    grandTotalValue: { fontSize: 11, fontWeight: "bold" },
    notes: { marginTop: 24, fontSize: 9, color: "#555555" },
  });
}

export function EstimatePdfDocument({
  estimate,
  locale,
}: {
  estimate: EstimatePdfData;
  locale: "fr" | "ar";
}) {
  const isRtl = locale === "ar";
  const styles = createStyles(isRtl);
  const t = LABELS[locale];
  const org = estimate.organization;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.headerRow}>
          <View style={styles.orgBlock}>
            <Text style={styles.orgName}>{org.name}</Text>
            {org.addressLine1 && <Text style={styles.legalLine}>{org.addressLine1}</Text>}
            {org.city && <Text style={styles.legalLine}>{org.city}</Text>}
            {org.ice && <Text style={styles.legalLine}>{t.ice}: {org.ice}</Text>}
            {org.rc && <Text style={styles.legalLine}>{t.rc}: {org.rc}</Text>}
            {org.ifiscal && <Text style={styles.legalLine}>{t.if}: {org.ifiscal}</Text>}
            {org.patente && <Text style={styles.legalLine}>{t.patente}: {org.patente}</Text>}
            {org.cnss && <Text style={styles.legalLine}>{t.cnss}: {org.cnss}</Text>}
          </View>
          <View>
            <Text style={styles.estimateTitle}>
              {estimate.estimateNumber ? t.estimate : t.draft}
            </Text>
            {estimate.estimateNumber && (
              <Text style={styles.estimateNumber}>{estimate.estimateNumber}</Text>
            )}
          </View>
        </View>

        <View style={styles.metaRow}>
          <View style={styles.metaBlock}>
            <Text style={styles.metaLabel}>{t.preparedFor}</Text>
            <Text style={styles.metaValue}>{estimate.clientName}</Text>
            {estimate.clientAddress && (
              <Text style={styles.legalLine}>{estimate.clientAddress}</Text>
            )}
            {estimate.clientIce && (
              <Text style={styles.legalLine}>{t.ice}: {estimate.clientIce}</Text>
            )}
          </View>
          <View style={styles.metaBlock}>
            <Text style={styles.metaLabel}>{t.issueDate}</Text>
            <Text style={styles.metaValue}>{estimate.issueDate}</Text>
            {estimate.expiryDate && (
              <>
                <Text style={styles.metaLabel}>{t.expiryDate}</Text>
                <Text style={styles.metaValue}>{estimate.expiryDate}</Text>
              </>
            )}
          </View>
        </View>

        <View style={styles.table}>
          <View style={styles.tableHeaderRow}>
            <Text style={[styles.th, styles.colDescription]}>{t.description}</Text>
            <Text style={[styles.th, styles.colQty]}>{t.quantity}</Text>
            <Text style={[styles.th, styles.colPrice]}>{t.unitPrice}</Text>
            <Text style={[styles.th, styles.colTax]}>{t.tax}</Text>
            <Text style={[styles.th, styles.colTotal]}>{t.lineTotal}</Text>
          </View>
          {estimate.lines.map((line, index) => (
            <View key={index} style={styles.tableRow}>
              <Text style={styles.colDescription}>{line.description}</Text>
              <Text style={styles.colQty}>{line.quantity}</Text>
              <Text style={styles.colPrice}>{line.unitPrice}</Text>
              <Text style={styles.colTax}>{line.taxLabel ?? "—"}</Text>
              <Text style={styles.colTotal}>{line.lineTotal}</Text>
            </View>
          ))}
        </View>

        <View style={styles.totalsBlock}>
          <View style={styles.totalsRow}>
            <Text style={styles.totalsLabel}>{t.subtotal}</Text>
            <Text style={styles.totalsValue}>
              {estimate.subtotal} {estimate.currency}
            </Text>
          </View>
          {estimate.taxBreakdown.map((tax, index) => (
            <View key={index} style={styles.totalsRow}>
              <Text style={styles.totalsLabel}>{tax.label}</Text>
              <Text style={styles.totalsValue}>
                {tax.amount} {estimate.currency}
              </Text>
            </View>
          ))}
          <View style={styles.grandTotalRow}>
            <Text style={styles.grandTotalLabel}>{t.total}</Text>
            <Text style={styles.grandTotalValue}>
              {estimate.total} {estimate.currency}
            </Text>
          </View>
        </View>

        {estimate.notes && <Text style={styles.notes}>{estimate.notes}</Text>}
      </Page>
    </Document>
  );
}
