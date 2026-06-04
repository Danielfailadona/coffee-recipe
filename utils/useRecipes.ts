import { DEFAULT_RECIPES, Recipe } from "@/data/recipes";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "@maison_brew_recipes";
const KEY_COUNTER = "@maison_brew_next_id";

export function useRecipes() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [nextId, setNextId] = useState(4);

  // Load from storage on mount
  useEffect(() => {
    (async () => {
      try {
        const [stored, storedId] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY),
          AsyncStorage.getItem(KEY_COUNTER),
        ]);
        setRecipes(stored ? JSON.parse(stored) : DEFAULT_RECIPES);
        setNextId(storedId ? parseInt(storedId) : 4);
      } catch (e) {
        setRecipes(DEFAULT_RECIPES);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const persist = useCallback(async (list: Recipe[], id: number) => {
    await Promise.all([
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(list)),
      AsyncStorage.setItem(KEY_COUNTER, String(id)),
    ]);
  }, []);

  const addRecipe = useCallback(
    async (data: Omit<Recipe, "id">) => {
      const recipe: Recipe = { id: nextId, ...data };
      const updated = [recipe, ...recipes];
      setRecipes(updated);
      setNextId(nextId + 1);
      await persist(updated, nextId + 1);
      return recipe;
    },
    [recipes, nextId, persist],
  );

  const updateRecipe = useCallback(
    async (id: number, data: Partial<Recipe>) => {
      const updated = recipes.map((r) => (r.id === id ? { ...r, ...data } : r));
      setRecipes(updated);
      await persist(updated, nextId);
    },
    [recipes, nextId, persist],
  );

  const deleteRecipe = useCallback(
    async (id: number) => {
      const updated = recipes.filter((r) => r.id !== id);
      setRecipes(updated);
      await persist(updated, nextId);
    },
    [recipes, nextId, persist],
  );

  return { recipes, loading, addRecipe, updateRecipe, deleteRecipe };
}
