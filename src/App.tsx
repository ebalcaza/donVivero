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
  useEffect(() => window.scrollTo(0, 0), [pathname]);
  return null;
}

/**
 * Rutas de la TIENDA PÚBLICA (index.html).
 *   #/                catálogo (?categoria=&q=&orden=)
 *   #/productos/:id   detalle + compra por WhatsApp
 *   #/favoritos       favoritos guardados en el navegador
 *
 * El Editor del catálogo NO está aquí: es otra página (donVivAdmin/index.html,
 * entrada src/admin.tsx) y este paquete no lo importa ni lo enlaza.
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
