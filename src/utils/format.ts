/** Utilidades de formato y de rutas de archivos. */

const priceFormatter = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' });
const dateFormatter = new Intl.DateTimeFormat('es-AR', { dateStyle: 'medium' });

export const formatPrice = (value: number) => priceFormatter.format(value);

/** Formatea una fecha AAAA-MM-DD sin que la zona horaria la corra un día. */
export function formatDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  return dateFormatter.format(new Date(y, m - 1, d));
}

/** Fecha de hoy en formato AAAA-MM-DD (para productos nuevos). */
export function today(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/**
 * Raíz del sitio, válida para cualquier página HTML aunque esté en una
 * subcarpeta.
 *  - En producción el JS compilado vive en <raíz>/assets/, así que la raíz es
 *    la carpeta padre del propio archivo JS (import.meta.url).
 *  - En desarrollo (npm run dev) Vite sirve todo desde "/".
 * No se usa BASE_URL ('./') porque es relativo a la PÁGINA y fallaría desde
 * una subcarpeta.
 */
const SITE_ROOT = import.meta.env.DEV ? '/' : new URL(/* @vite-ignore */ '../', import.meta.url).href;

/**
 * Convierte una ruta del catálogo en una URL utilizable.
 *  - URLs absolutas (https://, data:, blob:) se devuelven tal cual.
 *  - Rutas relativas ("img/foto.jpg") se resuelven contra la RAÍZ DEL SITIO
 *    (la carpeta que contiene index.html y public/), ver SITE_ROOT.
 *  - Se quita una "/" inicial por error frecuente: "/img/x.jpg" rompería en
 *    https://usuario.github.io/repo/ porque apuntaría a la raíz del dominio.
 */
export function assetUrl(path: string): string {
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  return SITE_ROOT + path.replace(/^\/+/, '');
}

/**
 * CLOUDINARY (alojamiento de imágenes recomendado).
 * Las fotos se suben a Cloudinary (gratis) y en el catálogo se pega su URL:
 *   https://res.cloudinary.com/<cuenta>/image/upload/v123/carpeta/foto.jpg
 * Si la URL no trae transformaciones propias, se le inserta
 * "f_auto,q_auto,w_<ancho>": Cloudinary entrega la imagen ya achicada y en el
 * mejor formato para cada navegador (webp/avif), así la página carga rápido.
 * Si la URL ya tiene transformaciones (ej: ".../upload/c_fill,w_500/..."),
 * se respeta tal cual.
 */
const CLOUDINARY_RE = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/i;

export function cloudinaryUrl(url: string, width: number): string {
  const m = CLOUDINARY_RE.exec(url);
  if (!m) return url;
  const [, prefix, rest] = m;
  // El primer segmento tras /upload/ es una versión (v123), una carpeta o ya una transformación.
  const firstSegment = rest.split('/')[0];
  const hasTransform = /(^|,)[a-z]{1,3}_[^/]+/.test(firstSegment) && !/^v\d+$/.test(firstSegment);
  return hasTransform ? url : `${prefix}f_auto,q_auto,w_${width}/${rest}`;
}

/**
 * Tamaños pedidos a Cloudinary:
 *  - IMG_THUMB:  miniatura (cards del listado).
 *  - IMG_DETAIL: galería del detalle del producto (fix4: más liviana en celular).
 *  - IMG_FULL:   visor a pantalla completa (Lightbox).
 */
export const IMG_THUMB = 600;
export const IMG_DETAIL = 1000;
export const IMG_FULL = 1400;

/** Imagen genérica para productos sin fotos. */
export const PLACEHOLDER_IMAGE = assetUrl('placeholder.svg');

/** Imagen de un producto (optimizada si es de Cloudinary), o la genérica si no tiene. */
export function productImage(images: string[], index = 0, width = IMG_THUMB): string {
  const img = images[index] ?? images[0];
  return img ? cloudinaryUrl(assetUrl(img), width) : PLACEHOLDER_IMAGE;
}

/**
 * Todas las fotos de un producto ya resueltas (o una sola genérica si no tiene).
 * Las usa la galería (components/ImageGallery.tsx).
 */
export function productImages(images: string[], width = IMG_THUMB): string[] {
  return images.length ? images.map((_, i) => productImage(images, i, width)) : [PLACEHOLDER_IMAGE];
}
