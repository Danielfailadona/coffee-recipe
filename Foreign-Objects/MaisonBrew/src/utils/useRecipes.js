import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_RECIPES } from '../data/recipes';

const STORAGE_KEY = '@maison_brew_recipes';
const KEY_COUNTER  = '@maison_brew_next_id';

export function useRecipes() {
  const [recipes, setRecipes]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [nextId,  setNextId]    = useState(4);

  // ── Load from storage on mount ──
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

  const persist = useCallback(async (list, id) => {
    await Promise.all([
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(list)),
      AsyncStorage.setItem(KEY_COUNTER, String(id)),
    ]);
  }, []);

  // ── CREATE ──
  const addRecipe = useCallback(async (data) => {
    const recipe = { id: nextId, ...data };
    const updated = [recipe, ...recipes];
    setRecipes(updated);
    setNextId(nextId + 1);
    await persist(updated, nextId + 1);
    return recipe;
  }, [recipes, nextId, persist]);

  // ── UPDATE ──
  const updateRecipe = useCallback(async (id, data) => {
    const updated = recipes.map(r => r.id === id ? { ...r, ...data } : r);
    setRecipes(updated);
    await persist(updated, nextId);
  }, [recipes, nextId, persist]);

  // ── DELETE ──
  const deleteRecipe = useCallback(async (id) => {
    const updated = recipes.filter(r => r.id !== id);
    setRecipes(updated);
    await persist(updated, nextId);
  }, [recipes, nextId, persist]);

  return { recipes, loading, addRecipe, updateRecipe, deleteRecipe };
}
