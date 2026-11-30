import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { FavoritesPage } from './pages/FavoritesPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProductDetailPage } from './pages/ProductDetailPage';

/** Al cambiar de página (no de filtros), volver arriba como en un sitio normal. */
export function ScrollToTop() {
  const { pathname } = useLocation();
  // OJO: llaves obligatorias. En navegadores nuevos window.scrollTo() devuelve
  // una Promise; si el efecto la retorna, React la toma como "función de
  // limpieza", falla al cambiar de página y la pantalla queda en blanco.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

/**
 * Rutas de la TIENDA PÚBLICA (index.html).
 *   #/                catálogo (?categoria=&q=&orden=)
 *   #/productos/:id   detalle + compra por WhatsApp
 *   #/favoritos       favoritos guardados en el navegador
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
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  );
}
