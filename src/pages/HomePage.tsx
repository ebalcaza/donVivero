import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { EmptyState } from '../components/Feedback';
import { SearchIcon } from '../components/Icons';
import { Pagination } from '../components/Pagination';
import { ProductCard, ProductGrid } from '../components/ProductCard';
import { useCatalog } from '../context/CatalogContext';
import { categoryPath, filterProducts, ProductSort, SORT_LABELS } from '../data/queries';
import { usePagination } from '../hooks/usePagination';

/**
 * Ventana principal: todos los productos en cards, filtrables por tipo
 * (desde el navbar lateral o los chips), búsqueda y orden. Los filtros viven
 * en la URL (#/?categoria=&q=&orden=) para poder compartir o recargar la vista.
 *
 * Celular (fix4): el buscador y el selector de orden ocupan todo el ancho
 * (buscador flexible, orden a su tamaño) y los chips son más altos para tocarlos.
 */
export function HomePage() {
  const { catalog, tree } = useCatalog();
  const [params, setParams] = useSearchParams();

  const categoryId = params.get('categoria') ? Number(params.get('categoria')) : undefined;
  const search = params.get('q') ?? '';
  const ordenParam = params.get('orden') as ProductSort | null;
  const orden: ProductSort = ordenParam && ordenParam in SORT_LABELS ? ordenParam : 'recientes';

  // El input se sincroniza con la URL (ej: al tocar "Todos" se limpia).
  const [searchInput, setSearchInput] = useState(search);
  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  const categorias = catalog!.categorias;
  const filtered = useMemo(
    () => filterProducts(catalog!.productos, categorias, { categoryId, search, orden }),
    [catalog, categorias, categoryId, search, orden],
  );
  const list = usePagination(filtered, `${categoryId}|${search}|${orden}`);

  const path = useMemo(() => (categoryId ? categoryPath(categorias, categoryId) : []), [categorias, categoryId]);

  // Chips: subtipos de la categoría actual (o tipos raíz si no hay filtro).
  const chips = useMemo(() => {
    if (!categoryId) return tree;
    const findNode = (nodes: typeof tree): (typeof tree)[number] | undefined => {
      for (const n of nodes) {
        if (n.id === categoryId) return n;
        const found = findNode(n.children);
        if (found) return found;
      }
    };
    return findNode(tree)?.children ?? [];
  }, [tree, categoryId]);

  const updateParam = (key: string, value?: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  };

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    updateParam('q', searchInput.trim() || undefined);
  };

  const current = path[path.length - 1];

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="page-title mb-1">{current ? current.nombre : 'Nuestros productos'}</h1>
          {!current && catalog!.config.bienvenida && <p className="mb-1 text-sm text-muted">{catalog!.config.bienvenida}</p>}
          {current && (
            <nav className="flex flex-wrap items-center gap-1 text-sm text-muted" aria-label="Ruta de categorías">
              <Link to="/" className="hover:text-primary">
                Todos
              </Link>
              {path.map((c) => (
                <span key={c.id} className="flex items-center gap-1">
                  ›
                  <Link to={`/?categoria=${c.id}`} className="hover:text-primary">
                    {c.nombre}
                  </Link>
                </span>
              ))}
            </nav>
          )}
        </div>
        {/* Buscador + orden: en celular ocupan todo el ancho; min-w-0 evita que desborden. */}
        <div className="flex w-full gap-2 sm:w-auto">
          <form onSubmit={onSearch} className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
            <input
              className="input pl-9"
              placeholder="Buscar productos..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Buscar productos"
              enterKeyHint="search"
            />
            <SearchIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          </form>
          <select
            className="input w-auto shrink-0"
            value={orden}
            onChange={(e) => updateParam('orden', e.target.value === 'recientes' ? undefined : e.target.value)}
            aria-label="Ordenar por"
          >
            {Object.entries(SORT_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {chips.length > 0 && (
        <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
          {chips.map((c) => (
            <Link key={c.id} to={`/?categoria=${c.id}`} className="btn-ghost shrink-0 rounded-full px-3 py-1.5">
              {c.nombre}
            </Link>
          ))}
        </div>
      )}

      {list.data.length === 0 ? (
        <EmptyState title="No encontramos productos">Probá con otra búsqueda o categoría.</EmptyState>
      ) : (
        <ProductGrid>
          {list.data.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </ProductGrid>
      )}

      {list.total > 0 && (
        <Pagination
          page={list.page}
          totalPages={list.totalPages}
          total={list.total}
          limit={list.limit}
          onPageChange={list.setPage}
          onLimitChange={list.setLimit}
        />
      )}
    </div>
  );
}
