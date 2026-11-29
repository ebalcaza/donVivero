import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/Feedback';
import { TrashIcon } from '../components/Icons';
import { Pagination } from '../components/Pagination';
import { ProductCard, ProductGrid } from '../components/ProductCard';
import { useCatalog } from '../context/CatalogContext';
import { useFavorites } from '../context/FavoritesContext';
import { useModal } from '../context/ModalContext';
import { usePagination } from '../hooks/usePagination';
import type { Product } from '../types';

/** Favoritos del visitante (guardados en su navegador): visualizar y quitar. */
export function FavoritesPage() {
  const { catalog } = useCatalog();
  const { ids, remove } = useFavorites();
  const { confirm, notify } = useModal();

  // Se respeta el orden en que se agregaron; los productos que ya no existen se ignoran.
  const products = useMemo(() => {
    const byId = new Map(catalog!.productos.map((p) => [p.id, p]));
    return ids.map((id) => byId.get(id)).filter((p): p is Product => !!p);
  }, [catalog, ids]);
  const list = usePagination(products);

  const onRemove = async (p: Product) => {
    const ok = await confirm({
      title: '¿Quitar de favoritos?',
      message: `"${p.titulo}" ya no aparecerá en tu lista.`,
      confirmText: 'Quitar',
      danger: true,
    });
    if (!ok) return;
    remove(p.id);
    void notify({ title: 'Quitado de favoritos', variant: 'success' });
  };

  return (
    <div>
      <h1 className="page-title">Mis favoritos</h1>
      <p className="-mt-2 mb-4 text-sm text-muted">Se guardan en este navegador, sin necesidad de crear una cuenta.</p>
      {list.data.length === 0 ? (
        <EmptyState title="Todavía no tenés favoritos">
          Tocá el corazón de cualquier producto para guardarlo.{' '}
          <Link to="/" className="text-primary underline">
            Ver productos
          </Link>
        </EmptyState>
      ) : (
        <ProductGrid>
          {list.data.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              actions={
                <button className="btn-ghost px-3 py-1 text-danger" onClick={() => onRemove(p)}>
                  <TrashIcon size={16} /> Quitar
                </button>
              }
            />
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
