import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import { formatCurrencyExact } from "@/lib/format";

const styles = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 11,
    padding: 48,
    color: "#111827",
    backgroundColor: "#FFFFFF",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 32,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  brand: { fontSize: 20, fontFamily: "Helvetica-Bold", color: "#2563EB" },
  brandSub: { fontSize: 10, color: "#6B7280", marginTop: 2 },
  invoiceTitle: {
    fontSize: 24,
    fontFamily: "Helvetica-Bold",
    color: "#111827",
  },
  invoiceId: { fontSize: 10, color: "#6B7280", marginTop: 4 },
  section: { marginBottom: 20 },
  sectionTitle: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    color: "#6B7280",
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
  },
  rowLabel: { color: "#374151" },
  rowValue: { color: "#111827" },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    marginVertical: 8,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
  },
  totalLabel: {
    fontSize: 13,
    fontFamily: "Helvetica-Bold",
    color: "#111827",
  },
  totalValue: {
    fontSize: 13,
    fontFamily: "Helvetica-Bold",
    color: "#2563EB",
  },
  twoCol: { flexDirection: "row", gap: 24 },
  colHalf: { flex: 1 },
  colLabel: { fontSize: 10, color: "#6B7280", marginBottom: 3 },
  colValue: { fontSize: 11, color: "#111827" },
  footer: {
    marginTop: "auto",
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    textAlign: "center",
    fontSize: 9,
    color: "#9CA3AF",
  },
});

interface InvoiceData {
  bookingId: string;
  invoiceDate: string;
  ride: { origin: string; destination: string; departAt: string };
  creator: { name: string };
  passenger: { name: string };
  agreedPrice: number;
  platformFee: number;
  total: number;
  paymentStatus: string;
}

function fmt(isoStr: string) {
  return new Date(isoStr).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function InvoiceDocument({ data }: { data: InvoiceData }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>RideShare</Text>
            <Text style={styles.brandSub}>Bike Ride Sharing Platform</Text>
          </View>
          <View>
            <Text style={styles.invoiceTitle}>INVOICE</Text>
            <Text style={styles.invoiceId}>#{data.bookingId.slice(-8).toUpperCase()}</Text>
          </View>
        </View>

        {/* Date */}
        <View style={styles.section}>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Invoice Date</Text>
            <Text style={styles.rowValue}>{fmt(data.invoiceDate)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Payment Status</Text>
            <Text style={styles.rowValue}>{data.paymentStatus}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Parties */}
        <View style={[styles.section, styles.twoCol]}>
          <View style={styles.colHalf}>
            <Text style={styles.sectionTitle}>From (Rider)</Text>
            <Text style={styles.colValue}>{data.creator.name}</Text>
          </View>
          <View style={styles.colHalf}>
            <Text style={styles.sectionTitle}>To (Passenger)</Text>
            <Text style={styles.colValue}>{data.passenger.name}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Ride Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ride Details</Text>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Route</Text>
            <Text style={styles.rowValue}>
              {data.ride.origin} → {data.ride.destination}
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Departure</Text>
            <Text style={styles.rowValue}>{fmt(data.ride.departAt)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Vehicle</Text>
            <Text style={styles.rowValue}>Bike (1 seat)</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Price Breakdown */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Price Breakdown</Text>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Ride Price</Text>
            <Text style={styles.rowValue}>{formatCurrencyExact(data.agreedPrice)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Platform Fee</Text>
            <Text style={styles.rowValue}>{formatCurrencyExact(data.platformFee)}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Paid</Text>
            <Text style={styles.totalValue}>{formatCurrencyExact(data.total)}</Text>
          </View>
        </View>

        {/* Footer */}
        <Text style={styles.footer}>
          Thank you for riding with RideShare. This is a computer-generated invoice.
        </Text>
      </Page>
    </Document>
  );
}
