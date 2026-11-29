import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { EditorPage } from './pages/editor/EditorPage';
import { EditorProductFormPage } from './pages/editor/EditorProductFormPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProductDetailPage } from './pages/ProductDetailPage';

/** Al cambiar de página (no de filtros), volver arriba como en un sitio normal. */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => window.scrollTo(0, 0), [pathname]);
  return null;
}

/**
 * Mapa de rutas (todas públicas: la versión estática no tiene usuarios).
 *   #/                      catálogo (?categoria=&q=&orden=)
 *   #/productos/:id         detalle + compra por WhatsApp
 *   #/favoritos             favoritos guardados en el navegador
 *   #/editor                editor del catálogo (para el dueño)
 *   #/editor/producto/:id   alta ("nuevo") o edición de un producto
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
          <Route path="editor" element={<EditorPage />} />
          <Route path="editor/producto/:id" element={<EditorProductFormPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  );
}
