# Tienda Virtual — versión GitHub Pages

Catálogo online **estático**: los visitantes ven los productos con fotos, filtran por tipo, buscan, guardan favoritos y concretan la compra por **WhatsApp** con el vendedor. No necesita servidor ni base de datos, así que se publica gratis en **GitHub Pages**.


## Inicio rápido

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # genera dist/
```

## Cómo se cargan los productos

Los datos están en `public/data/tienda.json`. Al subir una nueva versión de ese archivo a `main`, GitHub Actions vuelve a publicar el sitio.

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
│   ├── pages/                     Pantallas
│   └── main.tsx                   Entrada de la tienda
```
