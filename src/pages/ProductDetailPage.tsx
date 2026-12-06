import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { EmptyState } from '../components/Feedback';
import { HeartIcon, WhatsAppIcon } from '../components/Icons';
import { ImageCarousel, Lightbox, PhotoCounter, PhotoDots } from '../components/ImageGallery';
import { useCatalog } from '../context/CatalogContext';
import { useFavorites } from '../context/FavoritesContext';
import { useModal } from '../context/ModalContext';
import { categoryPath } from '../data/queries';
import type { Product } from '../types';
import { formatPrice, IMG_DETAIL, IMG_FULL, productImages } from '../utils/format';

/** Mensaje pre-cargado que recibe el vendedor (igual que en tiendaVirtual). */
function purchaseMessage(p: Product): string {
  return `Hola! Quiero comprar "${p.titulo}" (código ${p.id}) a ${formatPrice(p.precio)}.\n${window.location.href}`;
}

/** Enlace wa.me (no requiere la API de WhatsApp). null si no hay número configurado. */
function whatsappUrl(numero: string, p: Product): string | null {
  return numero ? `https://wa.me/${numero}?text=${encodeURIComponent(purchaseMessage(p))}` : null;
}

/**
 * Detalle de un producto: galería deslizable con indicadores (sin miniaturas,
 * fix4), visor a pantalla completa al tocar la foto, favoritos y compra por
 * WhatsApp. La galería y el visor están en components/ImageGallery.tsx.
 */
export function ProductDetailPage() {
  const id = Number(useParams().id);
  const { catalog } = useCatalog();
  const { isFavorite, toggle } = useFavorites();
  const { notify } = useModal();
  const [selected, setSelected] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  const product = catalog!.productos.find((p) => p.id === id);
  const path = useMemo(
    () => (product ? categoryPath(catalog!.categorias, product.categoriaId) : []),
    [catalog, product],
  );
  // Fotos en tamaño medio para el detalle y en tamaño grande para el visor.
  const photos = useMemo(() => productImages(product?.imagenes ?? [], IMG_DETAIL), [product]);
  const photosFull = useMemo(() => productImages(product?.imagenes ?? [], IMG_FULL), [product]);

  // Al pasar de un producto a otro, volver a la primera foto y cerrar el visor.
  useEffect(() => {
    setSelected(0);
    setZoomOpen(false);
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
    <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
      {/* Galería: desliza con el dedo; tocar la foto abre el visor. */}
      <div className="card overflow-hidden">
        <ImageCarousel
          key={product.id}
          images={photos}
          alt={product.titulo}
          index={selected}
          onIndexChange={setSelected}
          onSlideClick={() => setZoomOpen(true)}
          slideClassName="aspect-square"
          imgClassName="h-full w-full object-cover"
        >
          <PhotoCounter index={selected} count={photos.length} />
          <PhotoDots count={photos.length} index={selected} onSelect={setSelected} />
        </ImageCarousel>
      </div>

      {/* Información */}
      <div className="card flex flex-col gap-4 p-4 sm:p-6">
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
        <h1 className="break-words text-2xl font-bold sm:text-3xl">{product.titulo}</h1>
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

        <p className="whitespace-pre-line break-words leading-relaxed text-content/90">{product.descripcion}</p>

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

      {zoomOpen && (
        <Lightbox
          images={photosFull}
          alt={product.titulo}
          startIndex={selected}
          onClose={(last) => {
            setSelected(last);
            setZoomOpen(false);
          }}
        />
      )}
    </div>
  );
}
