import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as repo from '../data/catalogRepository';
import { buildCategoryTree } from '../data/queries';
import type { Catalog, CategoryNode } from '../types';
import { assetUrl } from '../utils/format';

interface CatalogContextValue {
  /** Catálogo que se está mostrando: el borrador local si existe, si no el publicado. */
  catalog: Catalog | null;
  /** Catálogo publicado (tienda.json), para comparar o descartar el borrador. */
  published: Catalog | null;
  tree: CategoryNode[];
  loading: boolean;
  error: string | null;
  /** true si se está viendo un borrador local del editor (no publicado). */
  isDraft: boolean;
  /** Guarda un borrador (lo usa el editor). */
  saveDraft: (c: Catalog) => void;
  /** Descarta el borrador y vuelve a mostrar lo publicado. */
  discardDraft: () => void;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);
const DEFAULT_FAVICON = assetUrl('favicon.svg');

/**
 * Patrón PROVIDER: carga el catálogo UNA vez al abrir la página y lo comparte
 * con todas las pantallas. Como los datos están en memoria, filtrar y paginar
 * es instantáneo (ver data/queries.ts).
 */
export function CatalogProvider({ children }: { children: ReactNode }) {
  const [published, setPublished] = useState<Catalog | null>(null);
  // El borrador solo existe en el navegador del dueño (lo crea el editor). Como
  // tienda y editor comparten dominio, el dueño puede previsualizarlo en la tienda.
  const [draft, setDraft] = useState<Catalog | null>(() => repo.loadDraft());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    repo
      .fetchPublishedCatalog()
      .then(setPublished)
      .catch((e: Error) => setError(e.message));
  }, []);

  const saveDraft = useCallback((c: Catalog) => {
    repo.saveDraft(c);
    setDraft(c);
  }, []);

  const discardDraft = useCallback(() => {
    repo.clearDraft();
    setDraft(null);
  }, []);

  const catalog = draft ?? published;
  const tree = useMemo(() => buildCategoryTree(catalog?.categorias ?? []), [catalog]);

  // Nombre de la tienda en la pestaña y logo como favicon.
  const nombre = catalog?.config.nombreTienda;
  const logo = catalog?.config.logoUrl;
  useEffect(() => {
    if (nombre) document.title = nombre;
  }, [nombre]);
  useEffect(() => {
    const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!link) return;
    link.removeAttribute('type'); // el navegador deduce el tipo (png, jpg, svg...)
    link.href = logo ? assetUrl(logo) : DEFAULT_FAVICON;
  }, [logo]);

  const value: CatalogContextValue = {
    catalog,
    published,
    tree,
    // Si hay borrador se puede mostrar aunque el JSON publicado no haya llegado.
    loading: !catalog && !error,
    error: catalog ? null : error,
    isDraft: draft != null,
    saveDraft,
    discardDraft,
  };

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogContextValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog debe usarse dentro de <CatalogProvider>');
  return ctx;
}
