# Arquitectura

## Visión general

La tienda es una **SPA estática**: GitHub Pages solo entrega archivos (HTML, JS, CSS, JSON e imágenes). Toda la lógica que en `tiendaVirtual` hacía el servidor (filtrar, paginar, armar el link de WhatsApp) ahora corre en el navegador sobre un único archivo de datos.

```
 Navegador del visitante                         GitHub Pages
┌───────────────────────────────┐   descarga   ┌──────────────────────┐
│ React (HashRouter)            │◄─────────────│ index.html, assets/  │
│  CatalogContext ── fetch ─────┼─────────────►│ data/tienda.json     │
│  queries.ts (filtrar/paginar) │              │ img/ (opcional)      │
│  localStorage: tema,          │              └──────────────────────┘
│   favoritos, borrador editor  │   imágenes   ┌──────────────────────┐
│  <img> ───────────────────────┼─────────────►│ Cloudinary (CDN)     │
│  "Comprar" ──► wa.me/<número> │              └──────────────────────┘
└───────────────────────────────┘
```

## Qué se quitó de tiendaVirtual y por qué

| Función original | Estado | Motivo |
|---|---|---|
| Login, registro, roles, perfil | Quitado | Sin servidor no hay forma segura de guardar cuentas |
| Foro "Comenta tu experiencia" | Quitado | Necesita guardar datos compartidos entre visitantes |
| Chat con el administrador | Quitado | Ídem; la compra por WhatsApp cubre el contacto |
| Comentarios y votos de productos | Quitado | Ídem (y con ello el orden "Más valorados") |
| Favoritos | **Adaptado** | Se guardan en el navegador del visitante |
| Panel de administración | **Adaptado** | "Editor del catálogo" que exporta `tienda.json` |
| Imágenes en MinIO | **Reemplazado** | Cloudinary o archivos en `public/img` |
| Catálogo, filtros, búsqueda, paginación, detalle, WhatsApp, temas, modales | Igual | — |

## Decisiones para GitHub Pages

- **`base: './'`** en `vite.config.ts`: todo el build usa rutas relativas, así funciona tanto en `usuario.github.io` como en `usuario.github.io/repo/`.
- **HashRouter** (`#/productos/3`): Pages no redirige rutas desconocidas a `index.html`; con el hash el servidor siempre recibe `/`.
- **Rutas de archivos sin `/` inicial** en el JSON (`img/foto.jpg`). `assetUrl()` las resuelve y corrige la barra inicial si alguien la pone.
- **`fetch(..., { cache: 'no-cache' })`** del JSON para que un cambio recién publicado se vea al recargar.

## Flujo de edición

```
donVivAdmin/ (Editor) ──cambio──► borrador en localStorage ──► la tienda lo previsualiza
        │                                                   (aviso "borrador local")
        └── Exportar ──► tienda.json ──► reemplazar en el repo ──► push a main
                                                                       │
                                     GitHub Actions: npm ci + build ◄──┘
                                                │
                                     GitHub Pages publica dist/
```

**El editor es una página separada** (`donVivAdmin/index.html` → `src/admin.tsx`), configurada como segunda entrada en `vite.config.ts`. Se publica en `<sitio>/donVivAdmin/`. La tienda (`src/main.tsx`) no importa ni enlaza nada del editor, y la página lleva `noindex` para los buscadores.

Es **seguridad por oscuridad**: el repositorio es público, así que la dirección se puede descubrir leyendo el código. Es aceptable porque el editor no puede modificar el sitio: solo edita un borrador en el navegador de quien lo usa y exporta un archivo; publicar requiere subirlo al repositorio con la cuenta de GitHub del dueño.

Como la página del editor está un nivel más abajo, las rutas de archivos no usan `BASE_URL` (`'./'`, relativo a la página) sino `SITE_ROOT` (`src/utils/format.ts`), calculado desde la ubicación del JS compilado (`<raíz>/assets/`).

## Patrones de diseño

| Patrón | Dónde | Para qué |
|---|---|---|
| **Repository** | `src/data/catalogRepository.ts` | Único lugar que sabe de dónde vienen los datos (JSON / borrador). Si vuelve a haber API, solo cambia este archivo. |
| **Strategy** | `SORTERS` en `src/data/queries.ts` | Cada orden es un comparador intercambiable. |
| **Provider (Context)** | `src/context/*` | Catálogo, favoritos, tema y modales disponibles en toda la app. |
| **Composite** | `Sidebar` / `EditorCategories` | El árbol de categorías se dibuja con un componente recursivo. |
| **Normalización defensiva** | `normalizeCatalog()` | Un JSON editado a mano con campos faltantes no rompe la página. |

## Modelo de datos (`public/data/tienda.json`)

```jsonc
{
  "version": 1,
  "config": {
    "nombreTienda": "Tienda Virtual",
    "whatsappNumero": "5491100000000",   // solo dígitos, con código de país
    "logoUrl": null,                       // URL o ruta; null = ícono por defecto
    "bienvenida": "Texto bajo el título"
  },
  "categorias": [                          // lista plana; el árbol se arma en memoria
    { "id": 1, "nombre": "Plantas", "parentId": null },
    { "id": 2, "nombre": "Cactus",  "parentId": 1 }
  ],
  "productos": [
    {
      "id": 1, "titulo": "...", "descripcion": "...", "precio": 8500,
      "disponible": true, "categoriaId": 2,
      "imagenes": ["https://res.cloudinary.com/.../foto.jpg", "img/otra.jpg"],
      "fecha": "2026-11-20"                // para "Más recientes"
    }
  ]
}
```

Reglas: los `id` son únicos por lista; filtrar por una categoría incluye sus descendientes; el editor no deja borrar una categoría con subtipos o productos.

## Imágenes con Cloudinary

`cloudinaryUrl()` (`src/utils/format.ts`) detecta URLs `res.cloudinary.com/<cuenta>/image/upload/...` y, si no traen transformación propia, inserta `f_auto,q_auto,w_<ancho>`: Cloudinary entrega la foto achicada y en WebP/AVIF. Anchos: 600 px en cards, 1400 px en el detalle, 200 px en el editor.

La subida desde el editor (`src/data/cloudinary.ts`) usa un *upload preset* **unsigned**. El nombre de la cuenta y del preset se guardan solo en el navegador del dueño, nunca en `tienda.json`.

## Datos guardados en el navegador (localStorage)

| Clave | Contenido |
|---|---|
| `tienda.theme` | Tema elegido |
| `tienda.favoritos` | IDs de productos favoritos |
| `tienda.borrador` | Catálogo en edición (solo el dueño) |
| `tienda.cloudinary` | Cuenta y preset de Cloudinary (solo el dueño) |

## Temas

Los colores son variables CSS por tema en `src/index.css` (`[data-theme="..."]`), registrados en `src/themes/themes.ts`. Tailwind las usa (`bg-primary`, `text-muted`...). Para agregar un tema: copiar un bloque en `index.css` y registrarlo en `themes.ts`.
