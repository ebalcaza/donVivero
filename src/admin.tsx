import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { CatalogProvider } from './context/CatalogContext';
import { ModalProvider } from './context/ModalContext';
import { ThemeProvider } from './context/ThemeContext';
import './index.css';
import { AdminApp } from './pages/editor/AdminApp';

/*
 * Punto de entrada del EDITOR (página propia, ver vite.config.ts). Es una aplicación
 * aparte de la tienda: comparte componentes, temas y datos, pero la tienda
 * pública (main.tsx) no importa nada del editor.
 * Usa los mismos providers excepto favoritos (el editor no los necesita).
 */
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <ThemeProvider>
        <ModalProvider>
          <CatalogProvider>
            <AdminApp />
          </CatalogProvider>
        </ModalProvider>
      </ThemeProvider>
    </HashRouter>
  </StrictMode>,
);
