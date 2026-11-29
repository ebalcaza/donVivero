import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { THEMES } from '../themes/themes';
import { PaletteIcon } from './Icons';

/** Botón del navbar que despliega los modos de color disponibles. */
export function ThemeSelector() {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Cerrar al hacer clic fuera.
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        className="btn-icon"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        title="Cambiar modo de color"
      >
        <PaletteIcon />
      </button>
      {open && (
        <div className="card absolute right-0 z-50 mt-2 w-44 p-2" role="menu">
          {THEMES.map((t) => (
            <button
              key={t.id}
              role="menuitemradio"
              aria-checked={theme === t.id}
              className={`flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-surface-alt ${
                theme === t.id ? 'font-semibold text-primary' : ''
              }`}
              onClick={() => {
                setTheme(t.id);
                setOpen(false);
              }}
            >
              <span
                className="h-5 w-5 rounded-full border border-line"
                style={{ backgroundImage: `linear-gradient(135deg, ${t.swatch[0]}, ${t.swatch[1]})` }}
              />
              {t.nombre}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
