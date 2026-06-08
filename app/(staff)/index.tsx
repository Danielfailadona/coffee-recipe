import { useAuth } from "@/src/hooks/useAuth";
import { useOrders, type Order } from "@/src/hooks/useOrders";
import { shareReceipt } from "@/utils/receipt";
import { colors, spacing } from "@/utils/theme";
import { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const STATUS_FLOW = ["pending", "preparing", "ready", "completed"];
const STATUS_COLORS: Record<string, string> = {
  pending: "#d4a843",
  preparing: "#c07f3a",
  ready: "#4caf82",
  completed: "#9a7355",
  cancelled: "#c0453a",
};
const STATUS_NEXT: Record<string, string> = {
  pending: "preparing",
  preparing: "ready",
  ready: "completed",
};

export default function StaffDashboard() {
  const { profile, signOut } = useAuth();
  const { orders, loading, updateOrderStatus } = useOrders(null);
  const [filter, setFilter] = useState("pending");
  const [advanceOrder, setAdvanceOrder] = useState<Order | null>(null);
  const [statusMsg, setStatusMsg] = useState("");
  const [showStatusMsg, setShowStatusMsg] = useState(false);

  const filtered = orders.filter((o) => o.status === filter);
  const counts = STATUS_FLOW.reduce(
    (acc, s) => ({ ...acc, [s]: orders.filter((o) => o.status === s).length }),
    {} as Record<string, number>,
  );

  function handleAdvance(order: Order) {
    const next = STATUS_NEXT[order.status];
    if (!next) return;
    setAdvanceOrder(order);
  }

  async function confirmAdvance() {
    if (!advanceOrder) return;
    const next = STATUS_NEXT[advanceOrder.status];
    setAdvanceOrder(null);
    try {
      await updateOrderStatus(advanceOrder.id, next);
    } catch (e: any) {
      setStatusMsg(e.message || "Failed to update status");
      setShowStatusMsg(true);
    }
  }

  async function handleReceipt(order: Order) {
    try {
      await shareReceipt(order);
    } catch (e: any) {
      setStatusMsg(e.message);
      setShowStatusMsg(true);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>Staff Panel</Text>
          <Text style={styles.name}>
            Good day, {profile?.full_name?.split(" ")[0]}
          </Text>
        </View>
        <TouchableOpacity onPress={signOut} style={styles.signOutBtn}>
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabRow}>
        {STATUS_FLOW.map((s) => (
          <TouchableOpacity
            key={s}
            style={[styles.tab, filter === s && styles.tabActive]}
            onPress={() => setFilter(s)}
          >
            <Text
              style={[styles.tabText, filter === s && styles.tabTextActive]}
            >
              {s}
            </Text>
            {counts[s] > 0 && (
              <View style={styles.tabBadge}>
                <Text style={styles.tabBadgeText}>{counts[s]}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator color={colors.gold} style={styles.loader} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(o) => String(o.id)}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No {filter} orders</Text>
            </View>
          }
          renderItem={({ item: order }) => (
            <View style={styles.orderCard}>
              <View style={styles.orderTop}>
                <Text style={styles.orderId}>
                  #{String(order.id).slice(0, 8).toUpperCase()}
                </Text>
                <View
                  style={[
                    styles.badge,
                    { backgroundColor: STATUS_COLORS[order.status] },
                  ]}
                >
                  <Text style={styles.badgeText}>{order.status}</Text>
                </View>
              </View>
              <Text style={styles.customer}>
                👤 {order.profiles?.full_name || "Unknown"}
              </Text>
              <Text style={styles.time}>
                {new Date(order.created_at).toLocaleTimeString("en-PH", {
                  timeStyle: "short",
                } as any)}
              </Text>

              {order.order_items?.map((item, i) => (
                <View key={i} style={styles.itemRow}>
                  <Text style={styles.itemText}>
                    {item.quantity}× {item.menu_items?.name}
                  </Text>
                  <Text style={styles.itemPrice}>
                    ₱{Number(item.subtotal).toFixed(2)}
                  </Text>
                </View>
              ))}

              {order.notes ? (
                <Text style={styles.notes}>📝 {order.notes}</Text>
              ) : null}

              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalAmount}>
                  ₱{Number(order.total_amount).toFixed(2)}
                </Text>
              </View>

              <View style={styles.actions}>
                {STATUS_NEXT[order.status] && (
                  <TouchableOpacity
                    style={styles.advanceBtn}
                    onPress={() => handleAdvance(order)}
                  >
                    <Text style={styles.advanceBtnText}>
                      → Mark as {STATUS_NEXT[order.status]}
                    </Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={styles.receiptBtn}
                  onPress={() => handleReceipt(order)}
                >
                  <Text style={styles.receiptBtnText}>⬇ Receipt</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}

      {/* Confirm advance modal */}
      <Modal visible={!!advanceOrder} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalEyebrow}>Update Status</Text>
            <Text style={styles.modalTitle}>
              Mark as "{advanceOrder ? STATUS_NEXT[advanceOrder.status] : ""}"?
            </Text>
            <Text style={styles.modalDesc}>
              Order #{advanceOrder ? String(advanceOrder.id).slice(0, 8).toUpperCase() : ""}
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalBtnSecondary}
                onPress={() => setAdvanceOrder(null)}
              >
                <Text style={styles.modalBtnSecondaryText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalBtnPrimary}
                onPress={confirmAdvance}
              >
                <Text style={styles.modalBtnPrimaryText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Status message modal */}
      <Modal visible={showStatusMsg} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalEyebrow}>Notice</Text>
            <Text style={styles.modalDesc}>{statusMsg}</Text>
            <TouchableOpacity
              style={styles.modalBtnPrimary}
              onPress={() => setShowStatusMsg(false)}
            >
              <Text style={styles.modalBtnPrimaryText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.espresso },
  loader: { marginTop: 40 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: spacing.lg,
    paddingTop: 60,
    paddingBottom: spacing.md,
  },
  eyebrow: {
    color: colors.gold,
    fontSize: 9,
    letterSpacing: 3,
    textTransform: "uppercase",
  },
  name: {
    color: colors.cream,
    fontFamily: "serif",
    fontSize: 26,
    marginTop: 4,
  },
  signOutBtn: {
    borderWidth: 1,
    borderColor: "rgba(212,168,67,0.3)",
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  signOutText: {
    color: colors.textLight,
    fontSize: 10,
    letterSpacing: 2,
    textTransform: "uppercase",
  },

  tabRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
    marginHorizontal: spacing.lg,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 4,
  },
  tabActive: { borderBottomWidth: 2, borderBottomColor: colors.gold },
  tabText: {
    color: colors.textLight,
    fontSize: 9,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  tabTextActive: { color: colors.gold },
  tabBadge: {
    backgroundColor: colors.gold,
    borderRadius: 10,
    width: 16,
    height: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  tabBadgeText: { color: colors.espresso, fontSize: 9, fontWeight: "700" },

  list: { padding: spacing.lg, paddingBottom: 40 },
  empty: { alignItems: "center", paddingVertical: 60 },
  emptyText: {
    color: colors.textLight,
    fontStyle: "italic",
    fontFamily: "serif",
    fontSize: 18,
  },

  orderCard: {
    backgroundColor: colors.roast,
    padding: spacing.lg,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: "rgba(212,168,67,0.15)",
  },
  orderTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  orderId: { color: colors.cream, fontFamily: "serif", fontSize: 18 },
  badge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12 },
  badgeText: {
    color: "#fff",
    fontSize: 9,
    letterSpacing: 2,
    textTransform: "uppercase",
    fontWeight: "700",
  },
  customer: { color: colors.cream, fontSize: 13, marginBottom: 2 },
  time: { color: colors.textLight, fontSize: 11, marginBottom: spacing.sm },

  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(212,168,67,0.08)",
  },
  itemText: { color: colors.cream, fontSize: 13 },
  itemPrice: { color: colors.textLight, fontSize: 13 },
  notes: {
    color: colors.gold,
    fontSize: 12,
    fontStyle: "italic",
    marginTop: spacing.sm,
  },

  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: spacing.sm,
  },
  totalLabel: {
    color: colors.textLight,
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  totalAmount: { color: colors.gold, fontFamily: "serif", fontSize: 20 },

  actions: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  advanceBtn: {
    flex: 1,
    backgroundColor: colors.gold,
    paddingVertical: 10,
    alignItems: "center",
  },
  advanceBtnText: {
    color: colors.espresso,
    fontSize: 10,
    letterSpacing: 2,
    textTransform: "uppercase",
    fontWeight: "700",
  },
  receiptBtn: {
    borderWidth: 1,
    borderColor: "rgba(212,168,67,0.4)",
    paddingVertical: 10,
    paddingHorizontal: spacing.md,
    alignItems: "center",
  },
  receiptBtnText: {
    color: colors.gold,
    fontSize: 10,
    letterSpacing: 2,
    textTransform: "uppercase",
  },

  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg,
  },
  modal: {
    backgroundColor: colors.roast,
    borderWidth: 1,
    borderColor: "rgba(212,168,67,0.2)",
    padding: spacing.xl,
    width: "100%",
    maxWidth: 360,
  },
  modalEyebrow: {
    color: colors.gold,
    fontSize: 9,
    letterSpacing: 3,
    textTransform: "uppercase",
    marginBottom: spacing.sm,
  },
  modalTitle: {
    color: colors.cream,
    fontFamily: "serif",
    fontSize: 22,
    marginBottom: spacing.sm,
  },
  modalDesc: {
    color: colors.textLight,
    fontSize: 13,
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
  modalActions: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  modalBtnPrimary: {
    flex: 1,
    backgroundColor: colors.gold,
    paddingVertical: 14,
    alignItems: "center",
  },
  modalBtnPrimaryText: {
    color: colors.espresso,
    fontSize: 11,
    letterSpacing: 3,
    textTransform: "uppercase",
    fontWeight: "700",
  },
  modalBtnSecondary: {
    flex: 1,
    borderWidth: 1,
    borderColor: "rgba(212,168,67,0.3)",
    paddingVertical: 14,
    alignItems: "center",
  },
  modalBtnSecondaryText: {
    color: colors.textLight,
    fontSize: 11,
    letterSpacing: 3,
    textTransform: "uppercase",
  },
});
