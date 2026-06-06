import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export function useOrders(userId = null) {
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    let query = supabase
      .from('orders')
      .select(`
        *,
        order_items (
          *,
          menu_items ( name, price, category )
        ),
        profiles ( full_name, email )
      `)
      .order('created_at', { ascending: false });

    if (userId) query = query.eq('user_id', userId);

    const { data, error } = await query;
    if (error) setError(error.message);
    else setOrders(data || []);
    setLoading(false);
  }, [userId]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  // CREATE - place a new order
  async function placeOrder({ userId, items, notes, totalAmount }) {
    // 1. Create order header
    const { data: order, error: orderErr } = await supabase
      .from('orders')
      .insert({ user_id: userId, total_amount: totalAmount, notes, status: 'pending' })
      .select()
      .single();
    if (orderErr) throw orderErr;

    // 2. Insert order items
    const orderItems = items.map(item => ({
      order_id:     order.id,
      menu_item_id: item.id,
      quantity:     item.quantity,
      unit_price:   item.price,
      subtotal:     item.price * item.quantity,
    }));
    const { error: itemsErr } = await supabase.from('order_items').insert(orderItems);
    if (itemsErr) throw itemsErr;

    await fetchOrders();
    return order;
  }

  // UPDATE - change order status (staff)
  async function updateOrderStatus(orderId, status) {
    const { error } = await supabase
      .from('orders')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', orderId);
    if (error) throw error;
    await fetchOrders();
  }

  // DELETE - cancel an order (customer, only if pending)
  async function cancelOrder(orderId) {
    const { error } = await supabase
      .from('orders')
      .update({ status: 'cancelled' })
      .eq('id', orderId);
    if (error) throw error;
    await fetchOrders();
  }

  return { orders, loading, error, placeOrder, updateOrderStatus, cancelOrder, refetch: fetchOrders };
}
