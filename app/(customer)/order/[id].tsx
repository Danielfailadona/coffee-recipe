import { useOrders, type Order } from "@/src/hooks/useOrders";
import { colors, spacing } from "@/utils/theme";
import { shareReceipt } from "@/utils/receipt";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const STATUS_COLORS: Record<string, string> = {
  pending: "#d4a843",
  preparing: "#c07f3a",
  ready: "#4caf82",
  completed: "#9a7355",
  cancelled: "#c0453a",
};

export default function OrderDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { fetchOrderById, cancelOrder } = useOrders();
  const [order, setOrder] = useState<Order | null>(null);
  const [fetching, setFetching] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!id) return;
    setFetching(true);
    fetchOrderById(id)
      .then(setOrder)
      .catch(() => setOrder(null))
      .finally(() => setFetching(false));
  }, [id]);

  async function handleDownload() {
    setDownloading(true);
    try {
      await shareReceipt(order);
    } catch (e: any) {
      Alert.alert("Error", "Could not generate receipt: " + e.message);
    } finally {
      setDownloading(false);
    }
  }

  function handleCancel() {
    if (order.status !== "pending") {
      Alert.alert("Cannot Cancel", "Only pending orders can be cancelled.");
      return;
    }
    Alert.alert("Cancel Order", "Are you sure you want to cancel this order?", [
      { text: "No", style: "cancel" },
      {
        text: "Yes, Cancel",
        style: "destructive",
        onPress: async () => {
          try {
            await cancelOrder(order.id);
            router.back();
          } catch (e: any) {
            Alert.alert("Error", e.message || "Failed to cancel order");
          }
        },
      },
    ]);
  }

  if (fetching) {
    return (
      <View
        style={[
          styles.container,
          { alignItems: "center", justifyContent: "center" },
        ]}
      >
        <ActivityIndicator color={colors.gold} size="large" />
      </View>
    );
  }

  if (!order) {
    return (
      <View
        style={[
          styles.container,
          { alignItems: "center", justifyContent: "center" },
        ]}
      >
        <Text style={{ color: colors.cream }}>Order not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.navBar}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.navTitle}>Order Detail</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.receiptCard}>
          <View style={styles.receiptHeader}>
            <Text style={styles.shopName}>
              Brew<Text style={{ color: colors.gold }}>Haus</Text>
            </Text>
            <Text style={styles.receiptSub}>Official Receipt</Text>
          </View>

          <View style={styles.goldDivider} />

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Receipt No.</Text>
            <Text style={styles.infoVal}>
              #{String(order.id).slice(0, 8).toUpperCase()}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Customer</Text>
            <Text style={styles.infoVal}>
              {order.profiles?.full_name || "—"}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Date</Text>
            <Text style={styles.infoVal}>
              {new Date(order.created_at).toLocaleDateString("en-PH", {
                dateStyle: "medium",
              } as any)}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Status</Text>
            <View
              style={[
                styles.badge,
                { backgroundColor: STATUS_COLORS[order.status] },
              ]}
            >
              <Text style={styles.badgeText}>{order.status}</Text>
            </View>
          </View>

          <View style={styles.goldDivider} />

          <Text style={styles.sectionTitle}>Items Ordered</Text>
          {order.order_items?.map((item: any, i: number) => (
            <View key={i} style={styles.itemRow}>
              <Text style={styles.itemName}>
                {item.quantity}× {item.menu_items?.name}
              </Text>
              <Text style={styles.itemSubtotal}>
                ₱{Number(item.subtotal).toFixed(2)}
              </Text>
            </View>
          ))}

          <View style={styles.goldDivider} />
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalAmount}>
              ₱{Number(order.total_amount).toFixed(2)}
            </Text>
          </View>

          {order.notes ? (
            <View style={styles.notesBox}>
              <Text style={styles.notesLabel}>Notes</Text>
              <Text style={styles.notesText}>{order.notes}</Text>
            </View>
          ) : null}
        </View>

        <TouchableOpacity
          style={styles.downloadBtn}
          onPress={handleDownload}
          disabled={downloading}
          activeOpacity={0.85}
        >
          {downloading ? (
            <ActivityIndicator color={colors.espresso} />
          ) : (
            <Text style={styles.downloadBtnText}>
              ⬇  Download PDF Receipt
            </Text>
          )}
        </TouchableOpacity>

        {order.status === "pending" && (
          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={handleCancel}
            activeOpacity={0.85}
          >
            <Text style={styles.cancelBtnText}>Cancel Order</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.espresso },
  navBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingTop: 56,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  back: { color: colors.gold, fontSize: 14 },
  navTitle: { color: colors.cream, fontFamily: "serif", fontSize: 18 },
  content: { padding: spacing.lg, paddingBottom: 60 },

  receiptCard: {
    backgroundColor: colors.roast,
    borderWidth: 1,
    borderColor: "rgba(212,168,67,0.2)",
    padding: spacing.xl,
    marginBottom: spacing.lg,
  },
  receiptHeader: { alignItems: "center", marginBottom: spacing.lg },
  shopName: {
    color: colors.cream,
    fontFamily: "serif",
    fontSize: 28,
    letterSpacing: 2,
  },
  receiptSub: {
    color: colors.textLight,
    fontSize: 10,
    letterSpacing: 3,
    textTransform: "uppercase",
    marginTop: 4,
  },

  goldDivider: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: spacing.md,
  },

  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  infoLabel: {
    color: colors.textLight,
    fontSize: 11,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  infoVal: { color: colors.cream, fontSize: 14, fontFamily: "serif" },
  badge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12 },
  badgeText: {
    color: "#fff",
    fontSize: 9,
    letterSpacing: 2,
    textTransform: "uppercase",
    fontWeight: "700",
  },

  sectionTitle: {
    color: colors.gold,
    fontSize: 9,
    letterSpacing: 3,
    textTransform: "uppercase",
    marginBottom: spacing.md,
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(212,168,67,0.08)",
  },
  itemName: { color: colors.cream, fontSize: 14 },
  itemSubtotal: { color: colors.cream, fontSize: 14, fontFamily: "serif" },

  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: {
    color: colors.cream,
    fontSize: 13,
    letterSpacing: 2,
    textTransform: "uppercase",
    fontWeight: "700",
  },
  totalAmount: { color: colors.gold, fontFamily: "serif", fontSize: 26 },

  notesBox: {
    marginTop: spacing.md,
    backgroundColor: "rgba(26,15,7,0.4)",
    padding: spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.gold,
  },
  notesLabel: {
    color: colors.gold,
    fontSize: 9,
    letterSpacing: 2,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  notesText: { color: colors.cream, fontSize: 13, fontStyle: "italic" },

  downloadBtn: {
    backgroundColor: colors.gold,
    paddingVertical: 16,
    alignItems: "center",
    marginBottom: spacing.md,
  },
  downloadBtnText: {
    color: colors.espresso,
    fontSize: 11,
    letterSpacing: 3,
    textTransform: "uppercase",
    fontWeight: "700",
  },
  cancelBtn: {
    borderWidth: 1,
    borderColor: colors.danger,
    paddingVertical: 14,
    alignItems: "center",
  },
  cancelBtnText: {
    color: colors.danger,
    fontSize: 11,
    letterSpacing: 3,
    textTransform: "uppercase",
  },
});
