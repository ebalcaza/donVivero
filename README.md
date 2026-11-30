# Tienda Virtual — versión GitHub Pages

Catálogo online **estático**: los visitantes ven los productos con fotos, filtran por tipo, buscan, guardan favoritos y concretan la compra por **WhatsApp** con el vendedor. No necesita servidor ni base de datos, así que se publica gratis en **GitHub Pages**.

Es la versión liviana de `tiendaVirtual` (sin usuarios, foro, chat ni comentarios). Ver [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md) para el detalle de qué se quitó y por qué.

## Inicio rápido

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # genera dist/
```

## Cómo se cargan los productos

El editor **no está en el sitio publicado**: solo existe en tu computadora.

1. Ejecutar `npm run dev` y abrir http://localhost:5173/#/editor (o el enlace al pie de página).
2. Cargar productos, tipos/subtipos y la configuración (nombre, logo, WhatsApp). Las fotos se suben a **Cloudinary** o se pega su link.
3. Tocar **Exportar tienda.json** y copiarlo sobre `public/data/tienda.json`.
4. `git add . && git commit -m "Actualizar catálogo" && git push`: GitHub Actions publica el sitio solo.

Paso a paso completo (incluida la configuración de Cloudinary y de GitHub Pages): [docs/MANUAL_DE_USUARIO.md](docs/MANUAL_DE_USUARIO.md).

## Stack

| Capa | Tecnología |
|---|---|
| Interfaz | React 18 + Vite + TypeScript + Tailwind CSS |
| Datos | `public/data/tienda.json` |
| Imágenes | Cloudinary (o archivos en `public/img/`) |
| Publicación | GitHub Pages vía GitHub Actions |

## Estructura

```
tiendaGITHUB/
├── .github/workflows/deploy.yml   Publicación automática
├── public/
│   ├── data/tienda.json           Todos los datos de la tienda
│   └── img/                       Fotos locales (opcional)
├── src/
│   ├── data/                      Repositorio, consultas y Cloudinary
│   ├── context/                   Catálogo, favoritos, temas, modales
│   ├── components/                Piezas de interfaz reutilizables
│   └── pages/                     Pantallas (y pages/editor/)
├── docs/                          Arquitectura y manual de usuario
└── claude.txt                     Memoria del proyecto para Claude
```
