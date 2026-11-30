import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';

/**
 * Solo en desarrollo (npm run dev): si se pide una carpeta SIN barra final
 * (ej: /carpeta) y esa carpeta tiene su propio index.html, redirige a
 * /carpeta/. Sin esto, Vite responde con el index.html de la raíz (la tienda)
 * en lugar del index.html de la subcarpeta.
 * (GitHub Pages ya hace esta redirección por su cuenta.)
 */
function subfolderTrailingSlash(): Plugin {
  return {
    name: 'subfolder-trailing-slash',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const [pathname, query] = (req.url ?? '').split('?');
        if (pathname && pathname !== '/' && !pathname.endsWith('/') && !path.extname(pathname)) {
          const indexFile = path.join(server.config.root, decodeURIComponent(pathname), 'index.html');
          if (fs.existsSync(indexFile)) {
            res.statusCode = 301;
            res.setHeader('Location', `${pathname}/${query ? `?${query}` : ''}`);
            res.end();
            return;
          }
        }
        next();
      });
    },
  };
}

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
  plugins: [react(), subfolderTrailingSlash()],
  server: { port: 5173 },
});
