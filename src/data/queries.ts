import type { Category, CategoryNode, Paginated, Product } from '../types';

/*
 * Consultas sobre el catálogo en memoria: filtrar, buscar, ordenar y paginar.
 * Reemplazan a los endpoints de la API del proyecto original (tiendaVirtual).
 * Son funciones PURAS (no tocan estado ni red), fáciles de probar y reutilizar.
 */

export type ProductSort = 'recientes' | 'precio_asc' | 'precio_desc' | 'nombre';

export const SORT_LABELS: Record<ProductSort, string> = {
  recientes: 'Más recientes',
  precio_asc: 'Menor precio',
  precio_desc: 'Mayor precio',
  nombre: 'Nombre (A-Z)',
};

/*
 * PATRÓN STRATEGY: cada criterio de orden es una función comparadora
 * intercambiable. Para agregar un orden nuevo: sumar una entrada aquí y otra
 * en SORT_LABELS.
 */
const SORTERS: Record<ProductSort, (a: Product, b: Product) => number> = {
  recientes: (a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id,
  precio_asc: (a, b) => a.precio - b.precio,
  precio_desc: (a, b) => b.precio - a.precio,
  nombre: (a, b) => a.titulo.localeCompare(b.titulo, 'es'),
};

/** Arma el árbol (tipos → subtipos) a partir de la lista plana. */
export function buildCategoryTree(categories: Category[]): CategoryNode[] {
  const nodes = new Map<number, CategoryNode>();
  categories.forEach((c) => nodes.set(c.id, { ...c, children: [] }));
  const roots: CategoryNode[] = [];
  nodes.forEach((node) => {
    const parent = node.parentId != null ? nodes.get(node.parentId) : undefined;
    // Si el padre no existe (dato roto), la categoría se muestra como raíz.
    if (parent && parent !== node) parent.children.push(node);
    else roots.push(node);
  });
  const sortRec = (list: CategoryNode[]) => {
    list.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    list.forEach((n) => sortRec(n.children));
  };
  sortRec(roots);
  return roots;
}

/** Ruta desde la raíz hasta una categoría (para las migas de pan). */
export function categoryPath(categories: Category[], id: number | null): Category[] {
  const byId = new Map(categories.map((c) => [c.id, c]));
  const path: Category[] = [];
  const seen = new Set<number>(); // protege de ciclos en datos mal editados
  let current = id != null ? byId.get(id) : undefined;
  while (current && !seen.has(current.id)) {
    seen.add(current.id);
    path.unshift(current);
    current = current.parentId != null ? byId.get(current.parentId) : undefined;
  }
  return path;
}

/** IDs de una categoría y de todos sus descendientes (filtrar "Plantas" incluye "Cactus"). */
export function descendantIds(categories: Category[], id: number): Set<number> {
  const result = new Set<number>([id]);
  let added = true;
  while (added) {
    added = false;
    for (const c of categories) {
      if (c.parentId != null && result.has(c.parentId) && !result.has(c.id)) {
        result.add(c.id);
        added = true;
      }
    }
  }
  return result;
}

/** Lista plana con la ruta completa ("Plantas › Cactus"), para los <select>. */
export function categoryOptions(categories: Category[]): { id: number; label: string }[] {
  const out: { id: number; label: string }[] = [];
  const walk = (nodes: CategoryNode[], prefix: string) => {
    for (const n of nodes) {
      const label = prefix ? `${prefix} › ${n.nombre}` : n.nombre;
      out.push({ id: n.id, label });
      walk(n.children, label);
    }
  };
  walk(buildCategoryTree(categories), '');
  return out;
}

/** Quita acentos y pasa a minúsculas para que "arbol" encuentre "Árbol". */
const normalizeText = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export interface ProductFilters {
  categoryId?: number;
  search?: string;
  orden?: ProductSort;
}

/** Filtra y ordena (sin paginar). */
export function filterProducts(products: Product[], categories: Category[], f: ProductFilters): Product[] {
  let list = products;
  if (f.categoryId != null) {
    const ids = descendantIds(categories, f.categoryId);
    list = list.filter((p) => p.categoriaId != null && ids.has(p.categoriaId));
  }
  if (f.search) {
    const q = normalizeText(f.search);
    list = list.filter((p) => normalizeText(`${p.titulo} ${p.descripcion}`).includes(q));
  }
  return [...list].sort(SORTERS[f.orden ?? 'recientes']);
}

/** Corta una página de una lista. Si la página pedida ya no existe, devuelve la última. */
export function paginate<T>(items: T[], page: number, limit: number): Paginated<T> {
  const totalPages = Math.max(1, Math.ceil(items.length / limit));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * limit;
  return { data: items.slice(start, start + limit), total: items.length, page: safePage, limit, totalPages };
}

/** Próximo id libre (para altas en el editor). */
export const nextId = (items: { id: number }[]) => items.reduce((max, i) => Math.max(max, i.id), 0) + 1;
