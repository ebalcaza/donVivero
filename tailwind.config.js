/**
 * Los colores de Tailwind apuntan a variables CSS (definidas por tema en
 * src/index.css). Cambiar el atributo data-theme del <html> recolorea toda la
 * interfaz sin volver a renderizar componentes.
 *
 * @type {import('tailwindcss').Config}
 */
const v = (name) => `rgb(var(--c-${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        surface: v('surface'),
        'surface-alt': v('surface-alt'),
        content: v('text'),
        muted: v('muted'),
        primary: v('primary'),
        'primary-contrast': v('primary-contrast'),
        accent: v('accent'),
        line: v('border'),
        danger: v('danger'),
        success: v('success'),
      },
      boxShadow: {
        soft: '0 10px 30px -12px rgb(0 0 0 / 0.25)',
      },
      // Animaciones de las ventanas modales (components/Modal.tsx).
      keyframes: {
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'pop-in': {
          from: { opacity: '0', transform: 'translateY(8px) scale(0.97)' },
          to: { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 150ms ease-out',
        'pop-in': 'pop-in 180ms ease-out',
      },
    },
  },
  plugins: [],
};
