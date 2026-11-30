import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/**
 * Configuración de Vite para GitHub Pages.
 *
 * base: './'  → todas las rutas del build son RELATIVAS. Así el sitio funciona
 * igual en https://usuario.github.io/ (sitio de usuario) que en
 * https://usuario.github.io/nombre-repo/ (sitio de proyecto), sin tener que
 * configurar el nombre del repositorio.
 *
 * Importante: por eso mismo la app usa HashRouter (rutas tipo #/productos/3),
 * ya que GitHub Pages no sabe redirigir rutas de una SPA a index.html.
 */
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { port: 5173 },
  build: {
    rollupOptions: {
      /*
       * Dos páginas independientes:
       *  - main:  la tienda pública (index.html → src/main.tsx).
       *  - admin: el Editor del catálogo, solo para el dueño
       *           (donVivAdmin/index.html → src/admin.tsx).
       *           Se publica en <sitio>/donVivAdmin/ y no está enlazado.
       */
      input: {
        main: 'index.html',
        admin: 'donVivAdmin/index.html',
      },
    },
  },
});
