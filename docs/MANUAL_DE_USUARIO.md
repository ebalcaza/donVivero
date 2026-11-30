# Manual de usuario

## Para compradores

- **Ver productos:** la página principal muestra todos los productos con foto, título y precio.
- **Filtrar por tipo:** botón ☰ (arriba a la izquierda) → *Filtrar por tipo*, o los botones redondeados bajo el título. Al elegir un tipo se ven también sus subtipos.
- **Buscar y ordenar:** cuadro de búsqueda y selector de orden (recientes, precio, nombre).
- **Cantidad por página:** al pie de la lista, *Mostrar 6 / 12 / 24 / 48*.
- **Detalle:** tocar un producto muestra todas sus fotos y la descripción.
- **Comprar:** *Comprar por WhatsApp* abre un chat con el vendedor con el mensaje ya escrito. Si dice *No disponible*, ese producto no se puede pedir por ahora.
- **Favoritos:** el corazón ♡ guarda el producto; se ven en *Favoritos*. Se guardan en ese navegador (no hace falta cuenta; en otro celular o computadora la lista es otra).
- **Colores:** el ícono de paleta cambia entre los modos Claro, Oscuro, Verde, Azul y Rojo.

## Para el dueño de la tienda

### 1. Publicar la tienda por primera vez (una sola vez)

1. Crear una cuenta en [github.com](https://github.com) y un repositorio nuevo (por ejemplo `mi-tienda`), público.
2. Subir esta carpeta al repositorio, en la rama `main`:
   ```bash
   git init
   git add .
   git commit -m "Primera versión de la tienda"
   git branch -M main
   git remote add origin https://github.com/<usuario>/mi-tienda.git
   git push -u origin main
   ```
3. En el repositorio: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. En la pestaña **Actions** se ve el proceso "Publicar en GitHub Pages". Al terminar (1–2 minutos), la tienda queda en `https://<usuario>.github.io/mi-tienda/`.

Si la Action falla la primera vez porque Pages no estaba activado, activarlo (paso 3) y en *Actions* tocar **Re-run jobs**.

### 2. Configurar Cloudinary para las fotos (una sola vez)

1. Crear una cuenta gratis en [cloudinary.com](https://cloudinary.com). En el *Dashboard* figura el **Cloud name**.
2. **Settings → Upload → Upload presets → Add upload preset**:
   - *Signing mode*: **Unsigned**.
   - *Folder*: por ejemplo `tienda` (opcional, recomendado).
   - Guardar y copiar el **nombre del preset**.
3. En el editor (https://ebalcaza.github.io/donVivero/donVivAdmin/): **Configuración → Cloudinary**, cargar *Cloud name*, *Upload preset* y la carpeta, y guardar.

Estos datos quedan solo en tu navegador; si usás otra computadora, hay que cargarlos de nuevo. Como el preset es *unsigned*, conviene no compartir su nombre y limitarlo a imágenes desde la configuración del preset.

Alternativas: también se puede subir la foto desde la web de Cloudinary y pegar su link en el producto, o guardar la foto en `public/img/` del repositorio y escribir `img/nombre.jpg`.

### 3. Cargar o cambiar productos

El editor está en una dirección que **no aparece en ninguna parte de la tienda**. Guardala en favoritos de tu navegador:

**https://ebalcaza.github.io/donVivero/donVivAdmin/**

1. Abrir esa dirección (funciona también en el celular).
2. Pestañas:
   - **Productos:** *Nuevo producto*, editar (lápiz), eliminar (tacho), y tocar la etiqueta *Disponible / No disponible* para cambiarla. En el formulario, las fotos se suben con *Subir a Cloudinary* o se agregan con *Agregar link*; la primera es la portada y se reordenan con ‹ ›.
   - **Tipos y subtipos:** agregar (eligiendo *Dentro de* para crear un subtipo), renombrar o eliminar. Un tipo con subtipos o productos no se puede borrar.
   - **Configuración:** nombre de la tienda, número de WhatsApp (ej. Argentina `549` + código de área sin 0 + número sin 15), logo y texto de bienvenida.
3. Mientras editás, la tienda muestra un aviso **"Estás viendo un borrador local"**: los cambios se ven solo en tu navegador.
4. Para publicarlos: **Exportar tienda.json**.
5. Subir el archivo descargado al repositorio, de una de estas formas:
   - **Desde la web** (también en el celular): entrar a https://github.com/ebalcaza/donVivero/tree/main/public/data → **Add file → Upload files** → elegir `tienda.json` → **Commit changes**. Reemplaza al anterior.
   - **Desde la computadora:** copiarlo sobre `public/data/tienda.json` y ejecutar `git add public/data/tienda.json`, `git commit -m "Actualizar catálogo"` y `git push`.
6. En 1–2 minutos la tienda publicada se actualiza. Luego podés tocar **Descartar borrador** para volver a ver lo publicado.

**Importar** carga un `tienda.json` guardado (por ejemplo, para seguir editando en otra computadora).

### Preguntas frecuentes

- **¿Alguien puede entrar al editor y cambiar mi tienda?** Entrar, solo si conoce la dirección (no está enlazada, y como el repositorio es público alguien que lea el código podría encontrarla). Cambiar la tienda, **no**: el editor solo modifica una copia en el navegador de quien lo usa. Lo único que cambia la tienda real es subir `tienda.json` al repositorio, y eso requiere tu cuenta de GitHub.
- **¿Puedo editar desde el celular?** Sí: abrí la dirección del editor, exportá y subí el archivo desde la web de GitHub.
- **Quiero cambiar la dirección del editor.** Renombrar la carpeta `donVivAdmin` y actualizar la entrada `admin` en `vite.config.ts`.
- **Publiqué y no veo el cambio.** Revisar que la Action haya terminado en verde y recargar la página. Si tenés un borrador activo, estás viendo el borrador: descartalo.
- **Una foto no aparece.** Revisar el link (abrirlo en otra pestaña). Las rutas locales van sin barra inicial: `img/foto.jpg`, no `/img/foto.jpg`.
