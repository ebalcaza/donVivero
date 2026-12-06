import { ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { PLACEHOLDER_IMAGE } from '../utils/format';
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from './Icons';

/*
 * ============================================================================
 * GALERÍA DE FOTOS (detalle del producto + visor a pantalla completa) — fix4
 * ----------------------------------------------------------------------------
 * - ImageCarousel: tira horizontal con CSS scroll-snap. El deslizamiento con el
 *   dedo lo resuelve el navegador (fluido y nativo); el componente solo
 *   sincroniza el índice actual con la posición del scroll.
 * - PhotoDots / PhotoCounter: indicadores de qué foto se está viendo
 *   (reemplazan a las miniaturas, que se quitaron).
 * - Lightbox: visor a pantalla completa (reutiliza ImageCarousel) que se abre
 *   al tocar la foto del detalle.
 *
 * El índice es "controlado": lo maneja el padre (index / onIndexChange).
 * Se usa en pages/ProductDetailPage.tsx. Para cambiar cuántas fotos admiten
 * puntos (hoy hasta 10) ver PhotoDots; con más fotos queda solo el contador.
 * ============================================================================
 */

interface CarouselProps {
  /** URLs ya resueltas (ver productImages en utils/format.ts). */
  images: string[];
  alt: string;
  index: number;
  onIndexChange: (i: number) => void;
  /** Clases del contenedor de cada foto (ej: "aspect-square"). */
  slideClassName?: string;
  /** Clases de la <img>. */
  imgClassName?: string;
  /** Si se indica, tocar la foto ejecuta esta acción (ej: abrir el visor). */
  onSlideClick?: () => void;
  /** Flechas laterales (solo se ven en pantallas medianas o grandes). */
  showArrows?: boolean;
  /** Superposiciones: indicadores, contador, etc. */
  children?: ReactNode;
}

const ARROW_CLS =
  'absolute top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white transition hover:bg-black/70 sm:flex';

export function ImageCarousel({
  images,
  alt,
  index,
  onIndexChange,
  slideClassName = '',
  imgClassName = '',
  onSlideClick,
  showArrows = true,
  children,
}: CarouselProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const indexRef = useRef(index);
  indexRef.current = index;
  // Mientras el scroll es "programático" (puntos, flechas) se ignoran los eventos
  // intermedios para que el indicador no salte hacia atrás durante la animación.
  const target = useRef<number | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const last = images.length - 1;

  const scrollToIndex = useCallback((i: number, smooth: boolean) => {
    const el = scroller.current;
    if (!el) return;
    if (smooth) {
      target.current = i;
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => (target.current = null), 700);
    }
    el.scrollTo({ left: i * el.clientWidth, behavior: smooth ? 'smooth' : 'auto' });
  }, []);

  // Posición inicial (sin animación) y re-ajuste si cambia el ancho (rotar el celular).
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    scrollToIndex(indexRef.current, false);
    let width = el.clientWidth;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth !== width) {
        width = el.clientWidth;
        scrollToIndex(indexRef.current, false);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [scrollToIndex]);

  // Cambio de índice desde afuera (puntos, flechas, teclado): desplazar hasta esa foto.
  useEffect(() => {
    const el = scroller.current;
    if (el && el.clientWidth && Math.round(el.scrollLeft / el.clientWidth) !== index) {
      scrollToIndex(index, true);
    }
  }, [index, scrollToIndex]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Deslizamiento del usuario: actualizar el índice según la foto que quedó a la vista.
  const onScroll = () => {
    const el = scroller.current;
    if (!el || !el.clientWidth) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (target.current !== null) {
      if (i === target.current) target.current = null;
      return;
    }
    if (i !== indexRef.current) onIndexChange(i);
  };

  return (
    <div className="relative h-full w-full">
      <div
        ref={scroller}
        onScroll={onScroll}
        className="flex h-full w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {images.map((src, i) => {
          const img = (
            <img
              src={src}
              alt={images.length > 1 ? `${alt} (foto ${i + 1} de ${images.length})` : alt}
              draggable={false}
              // La foto actual y sus vecinas se cargan ya; el resto, a medida que se acercan.
              loading={Math.abs(i - index) <= 1 ? 'eager' : 'lazy'}
              className={imgClassName}
              onError={(e) => (e.currentTarget.src = PLACEHOLDER_IMAGE)}
            />
          );
          return (
            <div key={i} className="h-full w-full shrink-0 snap-center snap-always">
              {onSlideClick ? (
                <button
                  type="button"
                  onClick={onSlideClick}
                  aria-label="Ampliar foto"
                  className={`block w-full cursor-zoom-in ${slideClassName}`}
                >
                  {img}
                </button>
              ) : (
                <div className={slideClassName}>{img}</div>
              )}
            </div>
          );
        })}
      </div>

      {showArrows && images.length > 1 && (
        <>
          {index > 0 && (
            <button
              type="button"
              className={`${ARROW_CLS} left-2`}
              onClick={() => onIndexChange(index - 1)}
              aria-label="Foto anterior"
            >
              <ChevronLeftIcon />
            </button>
          )}
          {index < last && (
            <button
              type="button"
              className={`${ARROW_CLS} right-2`}
              onClick={() => onIndexChange(index + 1)}
              aria-label="Foto siguiente"
            >
              <ChevronRightIcon />
            </button>
          )}
        </>
      )}
      {children}
    </div>
  );
}

/** Puntos indicadores (tocables). Con más de 10 fotos se omiten y queda solo el contador. */
export function PhotoDots({
  count,
  index,
  onSelect,
  className = 'bottom-3',
}: {
  count: number;
  index: number;
  onSelect: (i: number) => void;
  className?: string;
}) {
  if (count < 2 || count > 10) return null;
  return (
    <div className={`pointer-events-none absolute inset-x-0 flex justify-center ${className}`}>
      <div className="pointer-events-auto flex items-center rounded-full bg-black/45 px-2">
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onSelect(i)}
            aria-label={`Ver foto ${i + 1} de ${count}`}
            aria-current={i === index}
            className="flex h-7 items-center px-[3px]"
          >
            <span
              className={`block h-2 rounded-full transition-all ${i === index ? 'w-4 bg-white' : 'w-2 bg-white/50'}`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

/** Contador "2 / 6" en la esquina (no intercepta toques: la foto sigue siendo tocable). */
export function PhotoCounter({ index, count }: { index: number; count: number }) {
  if (count < 2) return null;
  return (
    <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold tabular-nums text-white">
      {index + 1} / {count}
    </span>
  );
}

/**
 * Visor a pantalla completa. Se cierra con el botón X o la tecla Esc; ← → cambian
 * de foto. Al cerrar devuelve la foto en la que quedó (para que el detalle la muestre).
 * Se dibuja con createPortal en <body> para quedar por encima de todo (z-[70]).
 */
export function Lightbox({
  images,
  alt,
  startIndex,
  onClose,
}: {
  images: string[];
  alt: string;
  startIndex: number;
  onClose: (lastIndex: number) => void;
}) {
  const [index, setIndex] = useState(startIndex);
  const closeRef = useRef<HTMLButtonElement>(null);
  const indexRef = useRef(index);
  indexRef.current = index;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const count = images.length;

  // Foco en el botón de cerrar, bloqueo del scroll de fondo y restauración del foco.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current(indexRef.current);
      else if (e.key === 'ArrowLeft') setIndex((i) => Math.max(0, i - 1));
      else if (e.key === 'ArrowRight') setIndex((i) => Math.min(count - 1, i + 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [count]);

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex animate-fade-in flex-col bg-black/95 text-white"
      role="dialog"
      aria-modal="true"
      aria-label={`Fotos de ${alt}`}
    >
      <div className="flex items-center justify-between gap-3 px-4 py-2">
        <span className="min-w-0 truncate text-sm tabular-nums">{count > 1 ? `${index + 1} / ${count}` : alt}</span>
        <button
          ref={closeRef}
          type="button"
          className="btn-icon text-white hover:bg-white/15"
          onClick={() => onClose(index)}
          aria-label="Cerrar"
        >
          <CloseIcon size={22} />
        </button>
      </div>
      <div className="min-h-0 flex-1">
        <ImageCarousel
          images={images}
          alt={alt}
          index={index}
          onIndexChange={setIndex}
          slideClassName="flex h-full w-full items-center justify-center"
          imgClassName="max-h-full max-w-full select-none object-contain"
        >
          <PhotoDots count={count} index={index} onSelect={setIndex} className="bottom-6" />
        </ImageCarousel>
      </div>
    </div>,
    document.body,
  );
}
