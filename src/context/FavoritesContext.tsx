import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'tienda.favoritos';

interface FavoritesContextValue {
  ids: number[];
  isFavorite: (id: number) => boolean;
  /** Agrega o quita. Devuelve true si quedó en favoritos. */
  toggle: (id: number) => boolean;
  remove: (id: number) => void;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

function readStored(): number[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.map(Number).filter(Number.isFinite) : [];
  } catch {
    return [];
  }
}

/**
 * Favoritos SIN cuenta de usuario: se guardan en el localStorage del
 * navegador del visitante (en el proyecto original estaban en la base de
 * datos y requerían iniciar sesión). Cada navegador tiene su propia lista.
 */
export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<number[]>(readStored);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      /* almacenamiento no disponible (modo privado estricto) */
    }
  }, [ids]);

  const isFavorite = useCallback((id: number) => ids.includes(id), [ids]);

  const toggle = useCallback(
    (id: number) => {
      const willBeFavorite = !ids.includes(id);
      setIds((list) => (list.includes(id) ? list.filter((x) => x !== id) : [id, ...list]));
      return willBeFavorite;
    },
    [ids],
  );

  const remove = useCallback((id: number) => setIds((list) => list.filter((x) => x !== id)), []);

  const value = useMemo(() => ({ ids, isFavorite, toggle, remove }), [ids, isFavorite, toggle, remove]);
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites(): FavoritesContextValue {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites debe usarse dentro de <FavoritesProvider>');
  return ctx;
}
