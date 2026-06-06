import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  available: boolean;
}

export function useMenu() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);

  async function fetchMenu() {
    setLoading(true);
    const { data } = await supabase
      .from("menu_items")
      .select("*")
      .eq("available", true)
      .order("category");
    setMenuItems(data || []);
    setLoading(false);
  }

  useEffect(() => { fetchMenu(); }, []);

  async function addMenuItem(item: Omit<MenuItem, "id">) {
    const { error } = await supabase.from("menu_items").insert(item);
    if (error) throw error;
    await fetchMenu();
  }

  async function updateMenuItem(id: string, updates: Partial<MenuItem>) {
    const { error } = await supabase.from("menu_items").update(updates).eq("id", id);
    if (error) throw error;
    await fetchMenu();
  }

  async function toggleAvailability(id: string, available: boolean) {
    const { error } = await supabase.from("menu_items").update({ available }).eq("id", id);
    if (error) throw error;
    await fetchMenu();
  }

  return { menuItems, loading, addMenuItem, updateMenuItem, toggleAvailability, refetch: fetchMenu };
}
