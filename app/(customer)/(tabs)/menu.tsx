import { useAuth } from "@/src/hooks/useAuth";
import { useMenu, type MenuItem } from "@/src/hooks/useMenu";
import { useOrders } from "@/src/hooks/useOrders";
import { colors, spacing } from "@/utils/theme";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const CATEGORIES = [
  "All",
  "Espresso",
  "Filter",
  "Cold Brew",
  "Latte",
  "Specialty",
  "Pastry",
];

export default function MenuScreen() {
  const router = useRouter();
  const { menuItems, loading } = useMenu();
  const { placeOrder } = useOrders();
  const { profile } = useAuth();
  const [cart, setCart] = useState<Record<string, number>>({});
  const [selCat, setSelCat] = useState("All");
  const [ordering, setOrdering] = useState(false);

  const filtered =
    selCat === "All"
      ? menuItems
      : menuItems.filter((i) => i.category === selCat);
  const cartCount = Object.values(cart).reduce((s, q) => s + q, 0);
  const cartTotal = menuItems
    .filter((i) => cart[i.id])
    .reduce((s, i) => s + i.price * cart[i.id], 0);

  function addToCart(id: string) {
    setCart((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  }
  function removeFromCart(id: string) {
    setCart((prev) => {
      const next = { ...prev };
      if (next[id] > 1) next[id]--;
      else delete next[id];
      return next;
    });
  }

  async function handlePlaceOrder() {
    if (cartCount === 0) {
      Alert.alert("Empty Cart", "Add items to your cart first.");
      return;
    }
    Alert.alert("Place Order", `Total: ₱${cartTotal.toFixed(2)}\nConfirm order?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Confirm",
        onPress: async () => {
          setOrdering(true);
          try {
            const items = menuItems
              .filter((i) => cart[i.id])
              .map((i) => ({ ...i, quantity: cart[i.id] }));
            const order = await placeOrder({
              userId: profile!.id,
              items,
              totalAmount: cartTotal,
            });
            setCart({});
            Alert.alert("Order Placed! ☕", `Your order #${String(order.id).slice(0, 8).toUpperCase()} is being prepared.`, [
              { text: "View Order", onPress: () => router.push("/(customer)" as any) },
            ]);
          } catch (e: any) {
            Alert.alert("Error", e.message);
          } finally {
            setOrdering(false);
          }
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Our Menu</Text>
        <Text style={styles.sub}>Artisan selections, crafted daily</Text>
      </View>

      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={CATEGORIES}
        keyExtractor={(i) => i}
        contentContainerStyle={styles.catList}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.catPill, selCat === item && styles.catPillActive]}
            onPress={() => setSelCat(item)}
          >
            <Text
              style={[
                styles.catPillText,
                selCat === item && styles.catPillTextActive,
              ]}
            >
              {item}
            </Text>
          </TouchableOpacity>
        )}
      />

      {loading ? (
        <ActivityIndicator color={colors.gold} style={styles.loader} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(i) => String(i.id)}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={styles.menuCard}>
              <View style={styles.menuCardLeft}>
                <Text style={styles.menuCat}>{item.category}</Text>
                <Text style={styles.menuName}>{item.name}</Text>
                <Text style={styles.menuDesc} numberOfLines={2}>
                  {item.description}
                </Text>
                <Text style={styles.menuPrice}>
                  ₱{Number(item.price).toFixed(2)}
                </Text>
              </View>
              <View style={styles.qtyControl}>
                {cart[item.id] ? (
                  <>
                    <TouchableOpacity
                      style={styles.qtyBtn}
                      onPress={() => removeFromCart(item.id)}
                    >
                      <Text style={styles.qtyBtnText}>−</Text>
                    </TouchableOpacity>
                    <Text style={styles.qtyNum}>{cart[item.id]}</Text>
                  </>
                ) : null}
                <TouchableOpacity
                  style={[styles.qtyBtn, styles.qtyBtnAdd]}
                  onPress={() => addToCart(item.id)}
                >
                  <Text style={[styles.qtyBtnText, { color: colors.espresso }]}>
                    +
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}

      {cartCount > 0 && (
        <TouchableOpacity
          style={styles.cartBar}
          onPress={handlePlaceOrder}
          disabled={ordering}
          activeOpacity={0.9}
        >
          <View style={styles.cartBadge}>
            <Text style={styles.cartBadgeText}>{cartCount}</Text>
          </View>
          <Text style={styles.cartLabel}>
            {ordering ? "Placing Order…" : "Place Order"}
          </Text>
          <Text style={styles.cartTotal}>₱{cartTotal.toFixed(2)}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.espresso },
  loader: { marginTop: 40 },
  header: { paddingHorizontal: spacing.lg, paddingTop: 60, paddingBottom: spacing.md },
  title: { color: colors.cream, fontFamily: "serif", fontSize: 32 },
  sub: { color: colors.textLight, fontSize: 13, fontStyle: "italic", marginTop: 4 },
  catList: { paddingHorizontal: spacing.lg, paddingVertical: spacing.md, gap: spacing.sm },
  catPill: {
    borderWidth: 1,
    borderColor: "rgba(212,168,67,0.3)",
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    marginRight: spacing.sm,
  },
  catPillActive: { backgroundColor: colors.gold, borderColor: colors.gold },
  catPillText: { color: colors.textLight, fontSize: 10, letterSpacing: 2, textTransform: "uppercase" },
  catPillTextActive: { color: colors.espresso, fontWeight: "700" },
  list: { paddingHorizontal: spacing.lg, paddingBottom: 120 },
  menuCard: {
    backgroundColor: colors.roast,
    padding: spacing.lg,
    marginBottom: 2,
    borderWidth: 1,
    borderColor: "rgba(212,168,67,0.1)",
    flexDirection: "row",
    alignItems: "center",
  },
  menuCardLeft: { flex: 1, paddingRight: spacing.md },
  menuCat: { color: colors.gold, fontSize: 8, letterSpacing: 3, textTransform: "uppercase", marginBottom: 4 },
  menuName: { color: colors.cream, fontFamily: "serif", fontSize: 18, marginBottom: 4 },
  menuDesc: { color: colors.textLight, fontSize: 12, lineHeight: 18, marginBottom: 8 },
  menuPrice: { color: colors.gold, fontSize: 16, fontFamily: "serif" },
  qtyControl: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  qtyBtn: {
    width: 32,
    height: 32,
    borderWidth: 1,
    borderColor: "rgba(212,168,67,0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  qtyBtnAdd: { backgroundColor: colors.gold, borderColor: colors.gold },
  qtyBtnText: { color: colors.gold, fontSize: 18, lineHeight: 22 },
  qtyNum: { color: colors.cream, fontSize: 16, minWidth: 20, textAlign: "center" },
  cartBar: {
    position: "absolute",
    bottom: 16,
    left: spacing.lg,
    right: spacing.lg,
    backgroundColor: colors.gold,
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.lg,
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  cartBadge: {
    backgroundColor: colors.espresso,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
  },
  cartBadgeText: { color: colors.gold, fontSize: 11, fontWeight: "700" },
  cartLabel: {
    flex: 1,
    color: colors.espresso,
    fontSize: 11,
    letterSpacing: 3,
    textTransform: "uppercase",
    fontWeight: "700",
  },
  cartTotal: { color: colors.espresso, fontFamily: "serif", fontSize: 18, fontWeight: "700" },
});
