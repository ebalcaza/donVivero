import { useCallback, useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { EDITOR_ENABLED } from '../../config';
import { useCatalog } from '../../context/CatalogContext';
import { useModal } from '../../context/ModalContext';
import { ErrorMessage, Spinner } from '../Feedback';
import { Sidebar } from './Sidebar';
import { TopNavbar } from './TopNavbar';

/**
 * Estructura común de todas las páginas: navbar superior + lateral + contenido.
 * Mientras el catálogo se descarga muestra un spinner, y si falla, el error;
 * así las páginas hijas pueden asumir que `catalog` ya existe.
 */
export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);
  const { catalog, loading, error } = useCatalog();

  return (
    <div className="flex min-h-screen flex-col">
      <TopNavbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar open={sidebarOpen} onClose={closeSidebar} />
      <DraftBanner />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">
        {loading ? <Spinner /> : error ? <ErrorMessage message={error} /> : <Outlet />}
      </main>
      <footer className="py-6 text-center text-xs text-muted">
        {catalog?.config.nombreTienda} · {new Date().getFullYear()}
        {/* Enlace al editor: solo en la computadora del dueño (npm run dev), nunca en el sitio publicado. */}
        {EDITOR_ENABLED && (
          <>
            <span className="mx-2">·</span>
            <Link to="/editor" className="hover:text-primary">
              Editor del catálogo
            </Link>
          </>
        )}
      </footer>
    </div>
  );
}

/**
 * Aviso visible solo en el navegador del dueño cuando hay un borrador del
 * editor sin publicar (los visitantes nunca lo ven).
 */
function DraftBanner() {
  const { isDraft, discardDraft } = useCatalog();
  const { confirm, notify } = useModal();
  if (!isDraft) return null;

  const onDiscard = async () => {
    const ok = await confirm({
      title: '¿Descartar el borrador?',
      message: 'Se perderán los cambios hechos en el editor que no hayas exportado.',
      confirmText: 'Descartar',
      danger: true,
    });
    if (!ok) return;
    discardDraft();
    void notify({ title: 'Borrador descartado', message: 'Ahora ves el catálogo publicado.', variant: 'success' });
  };

  return (
    <div className="border-b border-accent/40 bg-accent/15 px-4 py-2 text-center text-sm">
      Estás viendo un <strong>borrador local</strong> (solo en este navegador).{' '}
      <Link to="/editor" className="font-semibold text-primary underline">
        Ir al editor
      </Link>{' '}
      ·{' '}
      <button className="font-semibold text-danger underline" onClick={onDiscard}>
        Descartar
      </button>
    </div>
  );
}
