import { useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import { ScrollToTop } from '../../App';
import { ErrorMessage, Spinner } from '../../components/Feedback';
import { StoreIcon } from '../../components/Icons';
import { ThemeSelector } from '../../components/ThemeSelector';
import { useCatalog } from '../../context/CatalogContext';
import { NotFoundPage } from '../NotFoundPage';
import { EditorPage } from './EditorPage';
import { EditorProductFormPage } from './EditorProductFormPage';

/**
 * Aplicación del editor (donVivAdmin/). Rutas internas (con hash):
 *   donVivAdmin/#/                  pestañas: productos, tipos, configuración
 *   donVivAdmin/#/producto/nuevo    alta de producto
 *   donVivAdmin/#/producto/:id      edición de producto
 */
export function AdminApp() {
  const { catalog, loading, error } = useCatalog();

  // El título de la pestaña lo pone CatalogContext con el nombre de la tienda;
  // aquí se le agrega el prefijo para distinguir la pestaña del editor.
  const nombre = catalog?.config.nombreTienda;
  useEffect(() => {
    if (nombre) document.title = `Editor · ${nombre}`;
  }, [nombre]);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-line/50 bg-surface/70 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4">
          <span className="rounded-lg bg-gradient-to-br from-primary to-accent p-1.5 text-primary-contrast">
            <StoreIcon size={18} />
          </span>
          <span className="truncate font-bold">{nombre ?? 'Tienda'} · Editor</span>
          <div className="ml-auto flex items-center gap-1">
            <ThemeSelector />
            {/* "../" = la tienda pública (carpeta padre de donVivAdmin/). Se abre en otra pestaña para previsualizar. */}
            <a href="../" target="_blank" rel="noopener" className="btn-ghost">
              Ver tienda
            </a>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">
        {loading ? (
          <Spinner />
        ) : error ? (
          <ErrorMessage message={error} />
        ) : (
          <>
            <ScrollToTop />
            <Routes>
              <Route index element={<EditorPage />} />
              <Route path="producto/:id" element={<EditorProductFormPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </>
        )}
      </main>
    </div>
  );
}
