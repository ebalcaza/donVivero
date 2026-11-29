import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { DEFAULT_THEME, THEMES } from '../themes/themes';

const STORAGE_KEY = 'tienda.theme';

interface ThemeContextValue {
  theme: string;
  setTheme: (id: string) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readStoredTheme(): string {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && THEMES.some((t) => t.id === stored)) return stored;
  } catch {
    /* almacenamiento no disponible */
  }
  // Primera visita: respeta la preferencia del sistema operativo.
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'oscuro' : DEFAULT_THEME;
}

/**
 * Patrón PROVIDER (Context API): expone el tema activo a toda la app.
 * Aplicar un tema = cambiar el atributo data-theme del <html>; el CSS hace
 * el resto. La elección se recuerda por navegador.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState(readStoredTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      /* noop */
    }
  }, [theme]);

  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme debe usarse dentro de <ThemeProvider>');
  return ctx;
}
