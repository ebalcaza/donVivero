/*
 * Tipos compartidos.
 *
 * El "modelo de datos" completo de la tienda es el archivo
 * public/data/tienda.json, que tiene la forma de `Catalog`.
 * Si se agrega un campo nuevo, hay que:
 *   1. Declararlo aquí.
 *   2. Darle un valor por defecto en data/catalogRepository.ts (normalize).
 *   3. (opcional) Agregarlo al formulario del editor (pages/editor/).
 */

/** Configuración general de la tienda. */
export interface StoreConfig {
  nombreTienda: string;
  /** Número del único vendedor, solo dígitos con código de país (ej: 5491112345678). */
  whatsappNumero: string;
  /** Imagen del sitio (logo y favicon). null = ícono por defecto. */
  logoUrl: string | null;
  /** Texto corto que se muestra bajo el título en la página principal. */
  bienvenida: string;
}

/** Categoría (tipo/subtipo). Se guarda en forma de lista plana con parentId. */
export interface Category {
  id: number;
  nombre: string;
  /** null = categoría raíz (tipo). */
  parentId: number | null;
}

/** Categoría con sus hijos: se arma en memoria a partir de la lista plana. */
export interface CategoryNode extends Category {
  children: CategoryNode[];
}

export interface Product {
  id: number;
  titulo: string;
  descripcion: string;
  precio: number;
  /** false = se muestra con la marca "No disponible" y no se puede comprar. */
  disponible: boolean;
  categoriaId: number | null;
  /** Rutas relativas (img/foto.jpg) o URLs absolutas (https://...). Vacío = imagen genérica. */
  imagenes: string[];
  /** Fecha de alta en formato AAAA-MM-DD; se usa para ordenar por "más recientes". */
  fecha: string;
}

/** Contenido completo de public/data/tienda.json. */
export interface Catalog {
  version: number;
  config: StoreConfig;
  categorias: Category[];
  productos: Product[];
}

/** Resultado de una consulta paginada. */
export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
