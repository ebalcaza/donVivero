import { useEffect, useState } from 'react';
import { Link, NavLink, useSearchParams } from 'react-router-dom';
import { useCatalog } from '../../context/CatalogContext';
import type { CategoryNode } from '../../types';
import { ChevronIcon, CloseIcon } from '../Icons';

const itemCls = ({ isActive }: { isActive: boolean }) =>
  `block rounded-lg px-3 py-2 text-sm hover:bg-surface-alt ${isActive ? 'font-semibold text-primary' : ''}`;

/**
 * Navbar lateral desplegable: navegación por secciones y filtro de productos
 * por tipo/subtipo. El árbol de categorías se dibuja de forma recursiva
 * (patrón COMPOSITE: cada nodo se renderiza con el mismo componente que sus hijos).
 */
export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { tree } = useCatalog();

  // Cerrar con la tecla Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <>
      {/* Fondo oscuro detrás del panel */}
      <div
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
        onClick={onClose}
        aria-hidden
      />
      <aside
        className={`card fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col rounded-none rounded-r-2xl transition-transform ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Menú lateral"
        aria-hidden={!open}
      >
        <div className="flex items-center justify-between border-b border-line/60 p-4">
          <span className="font-semibold">Menú</span>
          <button className="btn-icon" onClick={onClose} aria-label="Cerrar menú">
            <CloseIcon />
          </button>
        </div>

        {/* Cualquier clic en un enlace cierra el panel. */}
        <div className="flex-1 overflow-y-auto p-3" onClick={(e) => (e.target as HTMLElement).closest('a') && onClose()}>
          <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-muted">Secciones</p>
          <NavLink to="/" end className={itemCls}>
            Productos
          </NavLink>
          <NavLink to="/favoritos" className={itemCls}>
            Mis favoritos
          </NavLink>

          <p className="mt-4 px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-muted">Filtrar por tipo</p>
          <Link to="/" className="block rounded-lg px-3 py-2 text-sm hover:bg-surface-alt">
            Todos los productos
          </Link>
          {tree.map((node) => (
            <CategoryItem key={node.id} node={node} depth={0} />
          ))}
        </div>
      </aside>
    </>
  );
}

/** Nodo recursivo del árbol de categorías. */
function CategoryItem({ node, depth }: { node: CategoryNode; depth: number }) {
  const [params] = useSearchParams();
  const [expanded, setExpanded] = useState(false);
  const active = params.get('categoria') === String(node.id);
  const hasChildren = node.children.length > 0;

  return (
    <div>
      <div className="flex items-center" style={{ paddingLeft: depth * 12 }}>
        {hasChildren ? (
          <button
            className="btn-icon h-7 w-7"
            onClick={() => setExpanded((e) => !e)}
            aria-label={expanded ? `Contraer ${node.nombre}` : `Expandir ${node.nombre}`}
            aria-expanded={expanded}
          >
            <ChevronIcon size={16} open={expanded} />
          </button>
        ) : (
          <span className="w-7" />
        )}
        <Link
          to={`/?categoria=${node.id}`}
          className={`flex-1 rounded-lg px-2 py-1.5 text-sm hover:bg-surface-alt ${active ? 'font-semibold text-primary' : ''}`}
        >
          {node.nombre}
        </Link>
      </div>
      {expanded && node.children.map((child) => <CategoryItem key={child.id} node={child} depth={depth + 1} />)}
    </div>
  );
}
