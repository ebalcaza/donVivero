import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../../components/Feedback';
import { EditIcon, PlusIcon, SearchIcon, TrashIcon } from '../../components/Icons';
import { Pagination } from '../../components/Pagination';
import { useCatalog } from '../../context/CatalogContext';
import { useModal } from '../../context/ModalContext';
import { categoryOptions, filterProducts } from '../../data/queries';
import { usePagination } from '../../hooks/usePagination';
import type { Product } from '../../types';
import { formatPrice, PLACEHOLDER_IMAGE, productImage } from '../../utils/format';

/** Pestaña "Productos" del editor: lista paginada con alta, edición, disponibilidad y baja. */
export function EditorProducts() {
  const { catalog, saveDraft } = useCatalog();
  const { confirm, notify } = useModal();
  const [search, setSearch] = useState('');

  const labels = useMemo(
    () => new Map(categoryOptions(catalog!.categorias).map((o) => [o.id, o.label])),
    [catalog],
  );
  const filtered = useMemo(
    () => filterProducts(catalog!.productos, catalog!.categorias, { search: search.trim(), orden: 'recientes' }),
    [catalog, search],
  );
  const list = usePagination(filtered, search, 12);

  const toggleAvailable = (p: Product) => {
    saveDraft({
      ...catalog!,
      productos: catalog!.productos.map((x) => (x.id === p.id ? { ...x, disponible: !x.disponible } : x)),
    });
  };

  const onDelete = async (p: Product) => {
    const ok = await confirm({
      title: '¿Eliminar este producto?',
      message: `"${p.titulo}" se quitará del catálogo.`,
      confirmText: 'Eliminar',
      danger: true,
    });
    if (!ok) return;
    saveDraft({ ...catalog!, productos: catalog!.productos.filter((x) => x.id !== p.id) });
    void notify({ title: 'Producto eliminado', message: 'Recordá exportar para publicar el cambio.', variant: 'success' });
  };

  return (
    <div>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:justify-between">
        <div className="relative sm:w-72">
          <input
            className="input pl-9"
            placeholder="Buscar..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Buscar productos"
          />
          <SearchIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        </div>
        <Link to="/editor/producto/nuevo" className="btn-primary">
          <PlusIcon size={16} /> Nuevo producto
        </Link>
      </div>

      {list.data.length === 0 ? (
        <EmptyState title="No hay productos" />
      ) : (
        <ul className="space-y-2">
          {list.data.map((p) => (
            <li key={p.id} className="card flex items-center gap-3 p-2 sm:p-3">
              <img
                src={productImage(p.imagenes, 0, 200)}
                alt=""
                className="h-14 w-14 shrink-0 rounded-lg object-cover"
                onError={(e) => (e.currentTarget.src = PLACEHOLDER_IMAGE)}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{p.titulo}</p>
                <p className="truncate text-xs text-muted">
                  {formatPrice(p.precio)} · {p.categoriaId != null ? labels.get(p.categoriaId) ?? 'Sin tipo' : 'Sin tipo'}
                </p>
              </div>
              <button
                className={`badge shrink-0 ${p.disponible ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger'}`}
                onClick={() => toggleAvailable(p)}
                title="Cambiar disponibilidad"
              >
                {p.disponible ? 'Disponible' : 'No disponible'}
              </button>
              <Link to={`/editor/producto/${p.id}`} className="btn-icon shrink-0" title="Editar" aria-label={`Editar ${p.titulo}`}>
                <EditIcon size={18} />
              </Link>
              <button
                className="btn-icon shrink-0 text-danger"
                onClick={() => onDelete(p)}
                title="Eliminar"
                aria-label={`Eliminar ${p.titulo}`}
              >
                <TrashIcon size={18} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {list.total > 0 && (
        <Pagination
          page={list.page}
          totalPages={list.totalPages}
          total={list.total}
          limit={list.limit}
          onPageChange={list.setPage}
          onLimitChange={list.setLimit}
          limitOptions={[12, 24, 48]}
        />
      )}
    </div>
  );
}
