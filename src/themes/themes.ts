/**
 * Registro de temas disponibles. Los colores reales viven en src/index.css
 * bajo [data-theme="<id>"]; aquí solo se declara la lista para el selector.
 */
export interface ThemeDefinition {
  id: string;
  nombre: string;
  /** Colores de la muestra en el selector (degradé). */
  swatch: [string, string];
}

export const THEMES: ThemeDefinition[] = [
  { id: 'claro', nombre: 'Claro', swatch: ['#e0e7ff', '#7c3aed'] },
  { id: 'oscuro', nombre: 'Oscuro', swatch: ['#061a15', '#34d399'] },
  { id: 'verde', nombre: 'Verde', swatch: ['#bbf7d0', '#0d9488'] },
  { id: 'azul', nombre: 'Azul', swatch: ['#0c4a6e', '#a5b4fc'] },
  { id: 'rojo', nombre: 'Rojo', swatch: ['#7f1d1d', '#fb7185'] },
];

export const DEFAULT_THEME = 'claro';
