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
 *
 * Celular (fix4): se ven 2 columnas, por eso textos y espacios son más chicos
 * (text-[13px], p-2) y crecen desde `sm:`. El degradé inferior es más alto
 * para que el título siga legible sobre cualquier foto.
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
        <div className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/75 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-2 text-white sm:p-3">
          <h3 className="line-clamp-2 break-words text-[13px] font-semibold leading-tight drop-shadow sm:text-base">
            {product.titulo}
          </h3>
          <p className="text-base font-bold drop-shadow sm:text-lg">{formatPrice(product.precio)}</p>
        </div>
        {!product.disponible && (
          <span className="badge absolute left-2 top-2 bg-black/70 text-white">No disponible</span>
        )}
      </Link>
      {/* Fuera del <Link> para que el clic no navegue al detalle. p-2 = zona táctil cómoda. */}
      <button
        className={`absolute right-1.5 top-1.5 rounded-full bg-black/50 p-2 transition hover:bg-black/70 sm:right-2 sm:top-2 ${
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

/** Grilla de cards: 2 columnas en celular, 3 en tablet y 4 en pantallas grandes. */
export function ProductGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">{children}</div>;
}
