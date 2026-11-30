import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { EmptyState } from '../components/Feedback';
import { HeartIcon, WhatsAppIcon } from '../components/Icons';
import { useCatalog } from '../context/CatalogContext';
import { useFavorites } from '../context/FavoritesContext';
import { useModal } from '../context/ModalContext';
import { categoryPath } from '../data/queries';
import type { Product } from '../types';
import { formatPrice, IMG_FULL, IMG_THUMB, PLACEHOLDER_IMAGE, productImage } from '../utils/format';

/** Mensaje pre-cargado que recibe el vendedor (igual que en tiendaVirtual). */
function purchaseMessage(p: Product): string {
  return `Hola! Quiero comprar "${p.titulo}" (código ${p.id}) a ${formatPrice(p.precio)}.\n${window.location.href}`;
}

/** Enlace wa.me (no requiere la API de WhatsApp). null si no hay número configurado. */
function whatsappUrl(numero: string, p: Product): string | null {
  return numero ? `https://wa.me/${numero}?text=${encodeURIComponent(purchaseMessage(p))}` : null;
}

/** Detalle de un producto: galería, datos, favoritos y compra por WhatsApp. */
export function ProductDetailPage() {
  const id = Number(useParams().id);
  const { catalog } = useCatalog();
  const { isFavorite, toggle } = useFavorites();
  const { notify } = useModal();
  const [selected, setSelected] = useState(0);

  const product = catalog!.productos.find((p) => p.id === id);
  const path = useMemo(
    () => (product ? categoryPath(catalog!.categorias, product.categoriaId) : []),
    [catalog, product],
  );

  // Al pasar de un producto a otro, volver a la primera foto.
  useEffect(() => {
    setSelected(0);
  }, [id]);

  if (!product) {
    return (
      <EmptyState title="Producto no encontrado">
        Puede que ya no esté a la venta.{' '}
        <Link to="/" className="text-primary underline">
          Ver productos
        </Link>
      </EmptyState>
    );
  }

  const fav = isFavorite(product.id);
  const waUrl = whatsappUrl(catalog!.config.whatsappNumero, product);

  const onToggleFavorite = () => {
    const nowFav = toggle(product.id);
    void notify(
      nowFav
        ? { title: 'Agregado a favoritos', message: 'Lo encontrás en "Mis favoritos".', variant: 'success' }
        : { title: 'Quitado de favoritos', variant: 'success' },
    );
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Galería */}
      <div>
        <div className="card overflow-hidden">
          <img
            src={productImage(product.imagenes, selected, IMG_FULL)}
            alt={product.titulo}
            className="aspect-square w-full object-cover"
            onError={(e) => (e.currentTarget.src = PLACEHOLDER_IMAGE)}
          />
        </div>
        {product.imagenes.length > 1 && (
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {product.imagenes.map((_, i) => (
              <button
                key={i}
                onClick={() => setSelected(i)}
                className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 sm:h-20 sm:w-20 ${
                  i === selected ? 'border-primary' : 'border-transparent opacity-70 hover:opacity-100'
                }`}
                aria-label={`Ver foto ${i + 1}`}
              >
                <img src={productImage(product.imagenes, i, IMG_THUMB)} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Información */}
      <div className="card flex flex-col gap-4 p-5 sm:p-6">
        {path.length > 0 && (
          <nav className="flex flex-wrap gap-1 text-sm text-muted">
            {path.map((c, i) => (
              <span key={c.id}>
                {i > 0 && '› '}
                <Link to={`/?categoria=${c.id}`} className="hover:text-primary">
                  {c.nombre}
                </Link>
              </span>
            ))}
          </nav>
        )}
        <h1 className="text-2xl font-bold sm:text-3xl">{product.titulo}</h1>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-3xl font-extrabold text-primary">{formatPrice(product.precio)}</span>
          {!product.disponible && <span className="badge bg-danger/15 text-danger">No disponible</span>}
        </div>

        <div>
          <button
            className={`btn border ${fav ? 'border-accent bg-accent/15 text-accent' : 'border-line bg-surface/40'}`}
            onClick={onToggleFavorite}
            aria-pressed={fav}
          >
            <HeartIcon size={18} filled={fav} />
            {fav ? 'En favoritos' : 'Agregar a favoritos'}
          </button>
        </div>

        <p className="whitespace-pre-line leading-relaxed text-content/90">{product.descripcion}</p>

        {/* Compra: WhatsApp con el único vendedor. */}
        <div className="mt-auto border-t border-line/60 pt-4">
          {product.disponible && waUrl ? (
            <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn-primary w-full py-3">
              <WhatsAppIcon size={18} /> Comprar por WhatsApp
            </a>
          ) : (
            <>
              <button className="btn-primary w-full py-3" disabled>
                <WhatsAppIcon size={18} /> Comprar por WhatsApp
              </button>
              <p className="mt-1 text-center text-xs text-muted">
                {!product.disponible
                  ? 'Este producto no está disponible por el momento.'
                  : 'El vendedor aún no configuró su número de WhatsApp.'}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
