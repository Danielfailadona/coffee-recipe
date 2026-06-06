import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export function useMenu() {
  const [menuItems, setMenuItems] = useState([]);
  const [loading,   setLoading]   = useState(true);

  async function fetchMenu() {
    setLoading(true);
    const { data } = await supabase
      .from('menu_items')
      .select('*')
      .eq('available', true)
      .order('category');
    setMenuItems(data || []);
    setLoading(false);
  }

  useEffect(() => { fetchMenu(); }, []);

  // Staff: add menu item
  async function addMenuItem(item) {
    const { error } = await supabase.from('menu_items').insert(item);
    if (error) throw error;
    await fetchMenu();
  }

  // Staff: update menu item
  async function updateMenuItem(id, updates) {
    const { error } = await supabase.from('menu_items').update(updates).eq('id', id);
    if (error) throw error;
    await fetchMenu();
  }

  // Staff: toggle availability
  async function toggleAvailability(id, available) {
    const { error } = await supabase.from('menu_items').update({ available }).eq('id', id);
    if (error) throw error;
    await fetchMenu();
  }

  return { menuItems, loading, addMenuItem, updateMenuItem, toggleAvailability, refetch: fetchMenu };
}
