import { Link, NavLink } from 'react-router-dom';
import { useCatalog } from '../../context/CatalogContext';
import { useFavorites } from '../../context/FavoritesContext';
import { assetUrl } from '../../utils/format';
import { HeartIcon, MenuIcon, StoreIcon } from '../Icons';
import { ThemeSelector } from '../ThemeSelector';

const linkCls = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-surface/70 ${isActive ? 'text-primary' : ''}`;

/**
 * Navbar superior: logo/nombre, navegación principal, favoritos y selector de
 * modos de color. (Sin inicio de sesión: la versión estática no tiene usuarios.)
 * En celulares los enlaces de texto se ocultan y quedan en el menú lateral.
 */
export function TopNavbar({ onMenuClick }: { onMenuClick: () => void }) {
  const { catalog } = useCatalog();
  const { ids } = useFavorites();
  const config = catalog?.config;

  return (
    <header className="sticky top-0 z-30 border-b border-line/50 bg-surface/70 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4">
        <button className="btn-icon" onClick={onMenuClick} aria-label="Abrir menú lateral">
          <MenuIcon />
        </button>

        <Link to="/" className="flex min-w-0 items-center gap-2 font-bold">
          {config?.logoUrl ? (
            <img src={assetUrl(config.logoUrl)} alt="" className="h-9 w-9 shrink-0 rounded-lg object-contain" />
          ) : (
            <span className="rounded-lg bg-gradient-to-br from-primary to-accent p-1.5 text-primary-contrast">
              <StoreIcon size={18} />
            </span>
          )}
          <span className="truncate text-lg">{config?.nombreTienda ?? 'Tienda'}</span>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 md:flex">
          <NavLink to="/" end className={linkCls}>
            Productos
          </NavLink>
          <NavLink to="/favoritos" className={linkCls}>
            Favoritos
          </NavLink>
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <ThemeSelector />
          <Link to="/favoritos" className="btn-icon relative" title="Mis favoritos" aria-label="Mis favoritos">
            <HeartIcon />
            {ids.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 min-w-[18px] rounded-full bg-danger px-1 text-center text-[11px] font-bold leading-[18px] text-white">
                {ids.length > 99 ? '99+' : ids.length}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
