import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Spinner } from './components/Feedback';
import { Layout } from './components/layout/Layout';
import { EDITOR_ENABLED } from './config';
import { FavoritesPage } from './pages/FavoritesPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProductDetailPage } from './pages/ProductDetailPage';

/*
 * El editor se carga con import() dinámico y SOLO si EDITOR_ENABLED. En el
 * build publicado la condición es `false` literal y Vite descarta estos
 * import(), así el código del editor no llega a GitHub Pages (ver config.ts).
 */
const EditorPage = EDITOR_ENABLED
  ? lazy(() => import('./pages/editor/EditorPage').then((m) => ({ default: m.EditorPage })))
  : null;
const EditorProductFormPage = EDITOR_ENABLED
  ? lazy(() => import('./pages/editor/EditorProductFormPage').then((m) => ({ default: m.EditorProductFormPage })))
  : null;

/** Al cambiar de página (no de filtros), volver arriba como en un sitio normal. */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => window.scrollTo(0, 0), [pathname]);
  return null;
}

/**
 * Mapa de rutas.
 *   #/                      catálogo (?categoria=&q=&orden=)
 *   #/productos/:id         detalle + compra por WhatsApp
 *   #/favoritos             favoritos guardados en el navegador
 * Solo con `npm run dev` (dueño, en su computadora):
 *   #/editor                editor del catálogo
 *   #/editor/producto/:id   alta ("nuevo") o edición de un producto
 * En el sitio publicado #/editor cae en "Página no encontrada".
 */
export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="productos/:id" element={<ProductDetailPage />} />
          <Route path="favoritos" element={<FavoritesPage />} />
          {EditorPage && EditorProductFormPage && (
            <>
              <Route path="editor" element={<Suspense fallback={<Spinner />}><EditorPage /></Suspense>} />
              <Route
                path="editor/producto/:id"
                element={<Suspense fallback={<Spinner />}><EditorProductFormPage /></Suspense>}
              />
            </>
          )}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  );
}
