import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useFavorites } from '../context/FavoritesContext';
import type { Product } from '../types';
import { formatPrice, PLACEHOLDER_IMAGE, productImage } from '../utils/format';
import { HeartIcon } from './Icons';

/**
 * Card de la ventana principal: hace hincapié en la fotografía y muestra
 * poca información (título y precio), según los requisitos.
 * El corazón de la esquina agrega/quita de favoritos sin abrir el producto.
 */
export function ProductCard({ product, actions }: { product: Product; actions?: ReactNode }) {
  const { isFavorite, toggle } = useFavorites();
  const fav = isFavorite(product.id);

  return (
    <article className="card group relative flex flex-col overflow-hidden">
      <Link to={`/productos/${product.id}`} className="relative block aspect-square overflow-hidden">
        <img
          src={productImage(product.imagenes)}
          alt={product.titulo}
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          onError={(e) => (e.currentTarget.src = PLACEHOLDER_IMAGE)}
        />
        {/* Degradé inferior para que el texto sobre la foto sea legible. */}
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-3 text-white">
          <h3 className="line-clamp-2 text-sm font-semibold drop-shadow sm:text-base">{product.titulo}</h3>
          <p className="text-lg font-bold drop-shadow">{formatPrice(product.precio)}</p>
        </div>
        {!product.disponible && (
          <span className="badge absolute left-2 top-2 bg-black/70 text-white">No disponible</span>
        )}
      </Link>
      {/* Fuera del <Link> para que el clic no navegue al detalle. */}
      <button
        className={`absolute right-2 top-2 rounded-full bg-black/50 p-1.5 transition hover:bg-black/70 ${
          fav ? 'text-rose-400' : 'text-white'
        }`}
        onClick={() => toggle(product.id)}
        aria-pressed={fav}
        aria-label={fav ? `Quitar ${product.titulo} de favoritos` : `Agregar ${product.titulo} a favoritos`}
        title={fav ? 'Quitar de favoritos' : 'Agregar a favoritos'}
      >
        <HeartIcon size={18} filled={fav} />
      </button>
      {actions && <div className="flex items-center justify-end gap-2 p-2">{actions}</div>}
    </article>
  );
}

export function ProductGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">{children}</div>;
}
