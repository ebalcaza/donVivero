/**
 * ¿Está disponible el Editor del catálogo?
 *
 * Solo en DESARROLLO (`npm run dev`, en la computadora del dueño). En el build
 * que se publica en GitHub Pages `import.meta.env.DEV` vale `false` de forma
 * literal, así que Vite elimina el código del editor del paquete: los
 * visitantes no pueden abrirlo ni escribiendo #/editor, porque no existe.
 *
 * Si alguna vez se quisiera publicar con editor (no recomendado), se puede
 * construir con la variable VITE_EDITOR=true.
 */
export const EDITOR_ENABLED: boolean = import.meta.env.DEV || import.meta.env.VITE_EDITOR === 'true';
