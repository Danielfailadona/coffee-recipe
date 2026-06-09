import { useAuth } from "@/src/hooks/useAuth";
import { useOrders } from "@/src/hooks/useOrders";
import { colors, spacing } from "@/utils/theme";
import { useRouter } from "expo-router";
import {
  ActivityIndicator,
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

export default function CustomerDashboard() {
  const router = useRouter();
  const { profile, signOut } = useAuth();
  const { orders, loading } = useOrders(profile?.id || null);

  const activeOrders = orders.filter((o) =>
    ["pending", "preparing", "ready"].includes(o.status),
  );
  const completedOrders = orders.filter((o) => o.status === "completed");
  const totalSpent = completedOrders.reduce(
    (s, o) => s + Number(o.total_amount),
    0,
  );

  return (
    <ScrollView style={styles.container} className="container" data-testid="container" contentContainerStyle={styles.content}>
      <View style={styles.header} className="header" data-testid="header">
        <View>
          <Text style={styles.greeting} className="greeting" data-testid="greeting">Good day,</Text>
          <Text style={styles.name} className="name" data-testid="name">
            {profile?.full_name?.split(" ")[0] || "Guest"}
          </Text>
        </View>
        <TouchableOpacity onPress={signOut} style={styles.signOutButton} className="signOutButton" data-testid="signOutButton">
          <Text style={styles.signOutButtonText} className="signOutButtonText" data-testid="signOutButtonText">Sign Out</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statisticsRow} className="statisticsRow" data-testid="statisticsRow">
        <View style={styles.statisticCard} className="statisticCard" data-testid="statisticCard">
          <Text style={styles.statisticNumber} className="statisticNumber" data-testid="statisticNumber">{activeOrders.length}</Text>
          <Text style={styles.statisticLabel} className="statisticLabel" data-testid="statisticLabel">Active Orders</Text>
        </View>
        <View style={styles.statisticCard} className="statisticCard" data-testid="statisticCard">
          <Text style={styles.statisticNumber} className="statisticNumber" data-testid="statisticNumber">{completedOrders.length}</Text>
          <Text style={styles.statisticLabel} className="statisticLabel" data-testid="statisticLabel">Completed</Text>
        </View>
        <View style={styles.statisticCard} className="statisticCard" data-testid="statisticCard">
          <Text style={styles.statisticNumber} className="statisticNumber" data-testid="statisticNumber">₱{totalSpent.toFixed(0)}</Text>
          <Text style={styles.statisticLabel} className="statisticLabel" data-testid="statisticLabel">Total Spent</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle} className="sectionTitle" data-testid="sectionTitle">Active Orders</Text>
      {loading ? (
        <ActivityIndicator color={colors.gold} />
      ) : activeOrders.length === 0 ? (
        <View style={styles.emptyBox} className="emptyBox" data-testid="emptyBox">
          <Text style={styles.emptyText} className="emptyText" data-testid="emptyText">No active orders</Text>
          <Text style={styles.emptyHint} className="emptyHint" data-testid="emptyHint">
            Head to the Menu tab to place one ☕
          </Text>
        </View>
      ) : (
        activeOrders.map((order) => (
          <TouchableOpacity
            key={order.id}
            style={styles.orderCard} className="orderCard" data-testid="orderCard"
            onPress={() =>
              router.push({
                pathname: "/(customer)/order/[id]" as any,
                params: { id: order.id },
              })
            }
          >
            <View style={styles.orderTop} className="orderTop" data-testid="orderTop">
              <Text style={styles.orderId} className="orderId" data-testid="orderId">
                #{String(order.id).slice(0, 8).toUpperCase()}
              </Text>
              <View
                style={[
                  styles.badge,
                  {
                    backgroundColor:
                      STATUS_COLORS[order.status] || colors.gold,
                  },
                ]}
              >
                <Text style={styles.badgeText} className="badgeText" data-testid="badgeText">{order.status}</Text>
              </View>
            </View>
            <Text style={styles.orderItems} className="orderItems" data-testid="orderItems">
              {order.order_items
                ?.map((i) => `${i.quantity}× ${i.menu_items?.name}`)
                .join(", ")}
            </Text>
            <Text style={styles.orderTotal} className="orderTotal" data-testid="orderTotal">
              ₱{Number(order.total_amount).toFixed(2)}
            </Text>
          </TouchableOpacity>
        ))
      )}

      {completedOrders.length > 0 && (
        <>
          <Text style={styles.sectionTitle} className="sectionTitle" data-testid="sectionTitle">Recent History</Text>
          {completedOrders.slice(0, 3).map((order) => (
            <TouchableOpacity
              key={order.id}
              style={[styles.orderCard, styles.orderCardMuted]} className="orderCard" data-testid="orderCard"
              onPress={() =>
                router.push({
                  pathname: "/(customer)/order/[id]" as any,
                  params: { id: order.id },
                })
              }
            >
              <View style={styles.orderTop} className="orderTop" data-testid="orderTop">
                <Text style={styles.orderId} className="orderId" data-testid="orderId">
                  #{String(order.id).slice(0, 8).toUpperCase()}
                </Text>
                <Text style={styles.orderTotal} className="orderTotal" data-testid="orderTotal">
                  ₱{Number(order.total_amount).toFixed(2)}
                </Text>
              </View>
              <Text style={styles.orderItems} className="orderItems" data-testid="orderItems">
                {order.order_items
                  ?.map((i) => `${i.quantity}× ${i.menu_items?.name}`)
                  .join(", ")}
              </Text>
            </TouchableOpacity>
          ))}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.espresso },
  content: { padding: spacing.lg, paddingTop: 60, paddingBottom: 80 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: spacing.xl,
  },
  greeting: { color: colors.textLight, fontSize: 13, letterSpacing: 1 },
  name: { color: colors.cream, fontFamily: "serif", fontSize: 28 },
  signOutButton: {
    borderWidth: 1,
    borderColor: "rgba(212,168,67,0.3)",
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  signOutButtonText: {
    color: colors.textLight,
    fontSize: 11,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  statisticsRow: {
    flexDirection: "row",
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  statisticCard: {
    flex: 1,
    backgroundColor: colors.roast,
    minHeight: 16,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderWidth: 1,
    borderColor: "rgba(212,168,67,0.1)",
    alignItems: "center",
  },
  statisticNumber: { color: colors.gold, fontFamily: "serif", fontSize: 24 },
  statisticLabel: {
    color: colors.textLight,
    fontSize: 9,
    letterSpacing: 2,
    textTransform: "uppercase",
    marginTop: 4,
  },
  sectionTitle: {
    color: colors.gold,
    fontSize: 9,
    letterSpacing: 4,
    textTransform: "uppercase",
    marginBottom: spacing.md,
    marginTop: spacing.sm,
  },
  emptyBox: {
    backgroundColor: colors.roast,
    padding: spacing.xl,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(212,168,67,0.1)",
    marginBottom: spacing.lg,
  },
  emptyText: {
    color: colors.cream,
    fontFamily: "serif",
    fontSize: 18,
    marginBottom: spacing.sm,
  },
  emptyHint: { color: colors.textLight, fontSize: 13 },
  orderCard: {
    backgroundColor: colors.roast,
    padding: spacing.lg,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: "rgba(212,168,67,0.15)",
  },
  orderCardMuted: { opacity: 0.7 },
  orderTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  orderId: { color: colors.cream, fontFamily: "serif", fontSize: 16 },
  badge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12 },
  badgeText: {
    color: "#fff",
    fontSize: 9,
    letterSpacing: 2,
    textTransform: "uppercase",
    fontWeight: "700",
  },
  orderItems: { color: colors.textLight, fontSize: 13, marginBottom: 6 },
  orderTotal: { color: colors.gold, fontSize: 15, fontFamily: "serif" },
});
