import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App';
import { CatalogProvider } from './context/CatalogContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { ModalProvider } from './context/ModalContext';
import { ThemeProvider } from './context/ThemeContext';
import './index.css';

/*
 * Punto de entrada. Los providers envuelven la app para que cualquier
 * componente acceda al tema, las ventanas modales, el catálogo y los favoritos.
 *
 * HashRouter (URLs con #/...) en lugar de BrowserRouter: GitHub Pages es un
 * hosting estático y respondería 404 al recargar /productos/3. Con el hash,
 * el servidor siempre entrega index.html y React resuelve la ruta.
 */
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <ThemeProvider>
        <ModalProvider>
          <CatalogProvider>
            <FavoritesProvider>
              <App />
            </FavoritesProvider>
          </CatalogProvider>
        </ModalProvider>
      </ThemeProvider>
    </HashRouter>
  </StrictMode>,
);
