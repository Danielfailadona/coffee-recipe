import { useState, useEffect, useCallback } from "react";
import { supabase } from "../lib/supabase";

export interface OrderItem {
  id?: string;
  order_id?: string;
  menu_item_id: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  menu_items?: { name: string; price: number; category: string };
}

export interface Order {
  id: string;
  user_id: string;
  status: "pending" | "preparing" | "ready" | "completed" | "cancelled";
  total_amount: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
  profiles?: { full_name: string; email: string };
}

export function useOrders(userId: string | null = null) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    let query = supabase
      .from("orders")
      .select(`
        *,
        order_items (
          *,
          menu_items ( name, price, category )
        ),
        profiles ( full_name, email )
      `)
      .order("created_at", { ascending: false });

    if (userId) query = query.eq("user_id", userId);

    const { data, error } = await query;
    if (error) setError(error.message);
    else setOrders(data || []);
    setLoading(false);
  }, [userId]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  async function placeOrder({
    userId, items, notes, totalAmount,
  }: {
    userId: string;
    items: Array<{ id: string; price: number; quantity: number }>;
    notes?: string;
    totalAmount: number;
  }) {
    const { data: order, error: orderErr } = await supabase
      .from("orders")
      .insert({ user_id: userId, total_amount: totalAmount, notes, status: "pending" })
      .select()
      .single();
    if (orderErr) throw orderErr;

    const orderItems = items.map((item) => ({
      order_id: order.id,
      menu_item_id: item.id,
      quantity: item.quantity,
      unit_price: item.price,
      subtotal: item.price * item.quantity,
    }));
    const { error: itemsErr } = await supabase.from("order_items").insert(orderItems);
    if (itemsErr) throw itemsErr;

    await fetchOrders();
    return order;
  }

  async function updateOrderStatus(orderId: string, status: string) {
    const { error } = await supabase
      .from("orders")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", orderId);
    if (error) throw error;
    await fetchOrders();
  }

  async function cancelOrder(orderId: string) {
    const { error } = await supabase
      .from("orders")
      .update({ status: "cancelled" })
      .eq("id", orderId);
    if (error) throw error;
    await fetchOrders();
  }

  async function fetchOrderById(orderId: string) {
    const { data, error } = await supabase
      .from("orders")
      .select(`
        *,
        order_items (
          *,
          menu_items ( name, price, category )
        ),
        profiles ( full_name, email )
      `)
      .eq("id", orderId)
      .single();
    if (error) throw error;
    return data as Order;
  }

  return { orders, loading, error, placeOrder, updateOrderStatus, cancelOrder, refetch: fetchOrders, fetchOrderById };
}
