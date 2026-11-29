import type { Catalog, Category, Product, StoreConfig } from '../types';
import { assetUrl } from '../utils/format';

/*
 * ============================================================================
 * PATRÓN REPOSITORY
 * ----------------------------------------------------------------------------
 * Único lugar que sabe DE DÓNDE salen los datos. El resto de la app pide el
 * catálogo y no le importa si viene de un archivo JSON, de localStorage o (en
 * el futuro) de una API real. Si algún día se vuelve a tener backend, solo hay
 * que cambiar este archivo.
 *
 * Fuentes:
 *   1. Publicado: public/data/tienda.json (lo que ven todos los visitantes).
 *   2. Borrador:  localStorage del navegador del dueño, generado por el
 *      Editor del catálogo. Solo existe en SU navegador; para publicarlo hay
 *      que exportar el JSON y subirlo al repositorio.
 * ============================================================================
 */

const DATA_URL = assetUrl('data/tienda.json');
const DRAFT_KEY = 'tienda.borrador';

export const DEFAULT_CONFIG: StoreConfig = {
  nombreTienda: 'Tienda Virtual',
  whatsappNumero: '',
  logoUrl: null,
  bienvenida: '',
};

/**
 * Completa valores faltantes y corrige tipos. Así un JSON editado a mano con
 * algún campo de menos no rompe la página.
 */
export function normalizeCatalog(raw: unknown): Catalog {
  const data = (raw ?? {}) as Partial<Catalog>;
  const config: StoreConfig = { ...DEFAULT_CONFIG, ...(data.config ?? {}) };
  config.whatsappNumero = String(config.whatsappNumero ?? '').replace(/\D/g, '');

  const categorias: Category[] = (Array.isArray(data.categorias) ? data.categorias : []).map((c) => ({
    id: Number(c.id),
    nombre: String(c.nombre ?? ''),
    parentId: c.parentId == null ? null : Number(c.parentId),
  }));

  const productos: Product[] = (Array.isArray(data.productos) ? data.productos : []).map((p) => ({
    id: Number(p.id),
    titulo: String(p.titulo ?? ''),
    descripcion: String(p.descripcion ?? ''),
    precio: Number(p.precio) || 0,
    disponible: p.disponible !== false,
    categoriaId: p.categoriaId == null ? null : Number(p.categoriaId),
    imagenes: Array.isArray(p.imagenes) ? p.imagenes.map(String).filter(Boolean) : [],
    fecha: String(p.fecha ?? ''),
  }));

  return { version: Number(data.version) || 1, config, categorias, productos };
}

/** Descarga el catálogo publicado. `cache: 'no-cache'` evita ver una versión vieja tras publicar. */
export async function fetchPublishedCatalog(): Promise<Catalog> {
  const res = await fetch(DATA_URL, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`No se pudo cargar el catálogo (${res.status}).`);
  return normalizeCatalog(await res.json());
}

/** Borrador local del editor, o null si no hay. */
export function loadDraft(): Catalog | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? normalizeCatalog(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function saveDraft(catalog: Catalog): void {
  localStorage.setItem(DRAFT_KEY, JSON.stringify(catalog));
}

export function clearDraft(): void {
  localStorage.removeItem(DRAFT_KEY);
}

/** Genera el texto de tienda.json (con sangría, para que el diff en GitHub sea legible). */
export function serializeCatalog(catalog: Catalog): string {
  return JSON.stringify(catalog, null, 2) + '\n';
}
