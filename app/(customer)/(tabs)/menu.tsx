import { useAuth } from "@/src/hooks/useAuth";
import { useMenu, type MenuItem } from "@/src/hooks/useMenu";
import { useOrders } from "@/src/hooks/useOrders";
import { colors, spacing } from "@/utils/theme";
import { useRouter } from "expo-router";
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
  const [showConfirm, setShowConfirm] = useState(false);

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
    if (cartCount === 0) return;
    setShowConfirm(true);
  }

  async function confirmOrder() {
    setShowConfirm(false);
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
      setShowConfirm(false);
      setShowSuccess(true);
      setLastOrderId(order.id);
    } catch (e: any) {
      setOrderError(e.message);
      setShowError(true);
    } finally {
      setOrdering(false);
    }
  }

  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [lastOrderId, setLastOrderId] = useState("");

  return (
    <View style={styles.container}>
      <View style={styles.content}>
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
            contentContainerStyle={[styles.list, cartCount > 0 && { paddingBottom: 100 }]}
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
      </View>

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

      {/* Confirm order modal */}
      <Modal visible={showConfirm} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalEyebrow}>Confirm Order</Text>
            <Text style={styles.modalTitle}>Place your order?</Text>
            <Text style={styles.modalTotal}>₱{cartTotal.toFixed(2)}</Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalBtnSecondary}
                onPress={() => setShowConfirm(false)}
              >
                <Text style={styles.modalBtnSecondaryText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalBtnPrimary}
                onPress={confirmOrder}
              >
                <Text style={styles.modalBtnPrimaryText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Success modal */}
      <Modal visible={showSuccess} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalEyebrow}>Order Placed ☕</Text>
            <Text style={styles.modalTitle}>Thank you!</Text>
            <Text style={styles.modalDesc}>
              Your order #{String(lastOrderId).slice(0, 8).toUpperCase()} is
              being prepared.
            </Text>
            <TouchableOpacity
              style={styles.modalBtnPrimary}
              onPress={() => {
                setShowSuccess(false);
                router.push("/(customer)" as any);
              }}
            >
              <Text style={styles.modalBtnPrimaryText}>View Orders</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Error modal */}
      <Modal visible={showError} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalEyebrow}>Error</Text>
            <Text style={styles.modalTitle}>Order Failed</Text>
            <Text style={styles.modalDesc}>{orderError}</Text>
            <TouchableOpacity
              style={styles.modalBtnPrimary}
              onPress={() => setShowError(false)}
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
  content: { flex: 1 },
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
  list: { paddingHorizontal: spacing.lg, paddingBottom: 20 },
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
    backgroundColor: colors.gold,
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.lg,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    elevation: 8,
    boxShadow: "0px 4px 8px rgba(0,0,0,0.4)",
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
  modalTotal: {
    color: colors.gold,
    fontFamily: "serif",
    fontSize: 32,
    marginBottom: spacing.lg,
    textAlign: "center",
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
