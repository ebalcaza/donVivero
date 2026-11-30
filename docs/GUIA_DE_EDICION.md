# Guía de edición de la tienda

Cómo cambiar productos, fotos, tipos y datos de la tienda, y cómo publicar esos cambios.

| | Dirección |
|---|---|
| **Tienda (pública)** | https://ebalcaza.github.io/donVivero/ |
| **Editor (solo vos)** | https://ebalcaza.github.io/donVivero/donVivAdmin/ |
| **Repositorio** | https://github.com/ebalcaza/donVivero |
| **Carpeta del archivo de datos** | https://github.com/ebalcaza/donVivero/tree/main/public/data |

> Guardá la dirección del editor en los favoritos del navegador: no aparece en ningún lugar de la tienda.

---

## Cómo funciona, en una línea

**Editás en el editor → exportás `tienda.json` → lo subís a GitHub → la tienda se actualiza sola en 1–2 minutos.**

Los cambios que hacés en el editor **no se publican solos**: quedan guardados como *borrador* en tu navegador hasta que subís el archivo. Eso permite probar tranquilo sin que los clientes vean nada a medio hacer.

```
 Editor (donVivAdmin)          Tu navegador              GitHub                  Tienda pública
┌──────────────────┐ guarda  ┌──────────────┐ exportar ┌──────────────┐ publica ┌──────────────┐
│ cambiar producto │───────► │   borrador   │────────► │ tienda.json  │───────► │ visitantes   │
└──────────────────┘         └──────────────┘  y subir └──────────────┘ (auto)  └──────────────┘
```

---

## 1. Configuración inicial (una sola vez)

### 1.1 Activar la publicación en GitHub

1. Entrar a https://github.com/ebalcaza/donVivero/settings/pages
2. En **Build and deployment → Source** elegir **GitHub Actions**.
3. Ir a la pestaña **Actions** del repositorio. Si la última ejecución de *Publicar en GitHub Pages* aparece en rojo, abrirla y tocar **Re-run all jobs**.

### 1.2 Configurar Cloudinary (para subir fotos desde el editor)

1. Crear una cuenta gratis en https://cloudinary.com
2. En el **Dashboard** copiar el **Cloud name** (ej: `dxyz123ab`).
3. Ir a **Settings** (engranaje) → **Upload** → **Upload presets** → **Add upload preset**:
   - **Signing mode:** `Unsigned` (obligatorio).
   - **Folder:** `donvivero` (opcional, ordena las fotos).
   - Guardar y copiar el **nombre del preset** (ej: `donvivero_fotos`).
4. Abrir el editor → pestaña **Configuración** → bloque **Cloudinary**:
   - *Cloud name*, *Upload preset* y *Carpeta* → **Guardar en este navegador**.

Estos datos se guardan **solo en ese navegador** y no se publican. Si editás desde otro dispositivo (ej: el celular), hay que cargarlos ahí también.

### 1.3 Datos de la tienda

En el editor → **Configuración → Datos de la tienda**:

| Campo | Qué es | Ejemplo |
|---|---|---|
| Nombre de la tienda | Aparece arriba a la izquierda y en la pestaña del navegador | `Don Vivero` |
| WhatsApp del vendedor | Número que recibe los pedidos. Solo números, con código de país y de área, **sin 0 ni 15** | `5493511234567` (Argentina: `549` + área + número) |
| Imagen del sitio (logo) | Link a una imagen. Vacío = ícono por defecto | `https://res.cloudinary.com/...` |
| Texto de bienvenida | Frase bajo el título de la página principal | `Plantas y macetas con envío a domicilio` |

Tocar **Guardar** y después publicar (ver [sección 5](#5-publicar-los-cambios)).

> ⚠️ El número que viene de ejemplo (`5491100000000`) no es real: cambialo antes de compartir la tienda.

---

## 2. Productos

Editor → pestaña **Productos**.

### 2.1 Agregar un producto

1. Tocar **Nuevo producto**.
2. Completar:
   - **Título** (obligatorio): lo que se ve en la tarjeta.
   - **Descripción**: se ve en el detalle. Los saltos de línea se respetan.
   - **Precio (ARS)**: solo el número, sin `$` ni puntos (ej: `8500`).
   - **Tipo / subtipo**: dónde aparece al filtrar (ver [sección 3](#3-tipos-y-subtipos)).
   - **Fecha de alta**: se usa para el orden "Más recientes".
   - **Disponible para la venta**: si se destilda, el producto se muestra con la marca *No disponible* y no se puede comprar.
   - **Fotos**: ver [sección 2.4](#24-fotos).
3. Tocar **Crear producto**.

### 2.2 Editar un producto

En la lista, tocar el **lápiz** ✎ del producto, cambiar lo necesario y tocar **Guardar cambios**.

### 2.3 Marcar como no disponible / eliminar

- **No disponible (sin stock):** tocar la etiqueta verde **Disponible** de la lista; pasa a **No disponible**. Tocarla otra vez lo revierte. El producto sigue visible pero no se puede comprar.
- **Eliminar:** tocar el **tacho** 🗑 y confirmar. El producto desaparece de la tienda.

Usá *No disponible* si el producto va a volver; *eliminar* si no se vende más.

### 2.4 Fotos

Cada producto puede tener **una o varias** fotos. La **primera es la portada** (la que se ve en la tarjeta). Sin fotos, se muestra una imagen genérica.

**Opción A — Subir desde el editor (recomendado):** tocar **Subir a Cloudinary** y elegir una o varias imágenes del dispositivo. Requiere haber hecho el [paso 1.2](#12-configurar-cloudinary-para-subir-fotos-desde-el-editor).

**Opción B — Pegar un link:** subir la foto en la web de Cloudinary (*Media Library → Upload*), copiar su link (empieza con `https://res.cloudinary.com/`), pegarlo en el campo de texto y tocar **Agregar link**.

**Ordenar y quitar:**
- Flechas **‹ ›** debajo de cada miniatura: mueven la foto. La que queda primera es la portada.
- **✕** en la esquina: quita la foto del producto (en Cloudinary sigue existiendo).

**Consejos:**
- Fotos **cuadradas** se ven mejor: las tarjetas recortan al centro en formato cuadrado.
- No hace falta achicarlas: la tienda le pide a Cloudinary la versión optimizada para cada pantalla.

---

## 3. Tipos y subtipos

Editor → pestaña **Tipos y subtipos**. Sirven para filtrar el catálogo, con todos los niveles que quieras:

```
Plantas
├── Cactus
│   └── Echinopsis
└── Árboles
    └── Cerezo
Macetas
```

Al filtrar por un tipo se ven también los productos de sus subtipos (filtrar *Plantas* muestra los cactus y los árboles).

- **Agregar:** escribir el **Nombre**, elegir **Dentro de** (o *Ninguno* para un tipo principal) y tocar **Agregar**.
- **Renombrar:** lápiz ✎ junto al nombre.
- **Eliminar:** tacho 🗑. Por seguridad **no se puede** eliminar un tipo que tenga subtipos o productos: primero eliminá los subtipos y cambiá el tipo de esos productos.

---

## 4. Revisar antes de publicar

Mientras tengas cambios sin publicar:

- El editor dice **"Hay un borrador sin publicar"**.
- Si abrís la tienda **en el mismo navegador** (botón **Ver tienda**), la vas a ver con tus cambios y un aviso amarillo **"Estás viendo un borrador local"**. Los demás visitantes siguen viendo la versión publicada.

Recorré la tienda y verificá fotos, precios y el botón de WhatsApp antes de publicar.

---

## 5. Publicar los cambios

### 5.1 Exportar

En el editor, tocar **Exportar tienda.json**. Se descarga un archivo llamado `tienda.json` (en el celular, normalmente queda en *Descargas*).

> Si el navegador lo renombra a `tienda (1).json`, cambiale el nombre a `tienda.json` antes de subirlo, o el sitio no lo va a usar.

### 5.2 Subir a GitHub

**Desde la web (computadora o celular):**

1. Entrar a https://github.com/ebalcaza/donVivero/tree/main/public/data (con tu cuenta iniciada).
2. Tocar **Add file → Upload files**.
   - En el celular, si no aparece el botón, activar *Sitio de escritorio / Versión para computadora* en el menú del navegador.
3. Elegir el `tienda.json` descargado. Reemplaza al anterior.
4. Escribir una descripción corta (ej: *Agrego cactus nuevos*) y tocar **Commit changes**.

**Desde la computadora, con git** (si tenés el proyecto clonado):

```bash
# copiar el archivo descargado sobre public/data/tienda.json, y luego:
git add public/data/tienda.json
git commit -m "Actualizar catálogo"
git push
```

### 5.3 Verificar

1. En el repositorio, pestaña **Actions**: aparece *Publicar en GitHub Pages* en amarillo (trabajando) y luego en **verde** (listo), en 1–2 minutos.
2. Abrir la tienda y recargar la página.
3. Volver al editor y tocar **Descartar borrador**: así tu navegador vuelve a mostrar exactamente lo publicado y empezás limpio la próxima vez.

---

## 6. Editar desde otro dispositivo

El borrador vive en el navegador donde lo hiciste. Para seguir en otro dispositivo:

- **Si ya publicaste:** abrí el editor en el nuevo dispositivo; carga lo publicado automáticamente.
- **Si no publicaste:** en el primero tocá **Exportar**, pasá el archivo al otro dispositivo y ahí tocá **Importar** en el editor.

**Importar** también sirve para recuperar una versión anterior: en GitHub, cada versión de `tienda.json` queda en el historial (*History* del archivo), desde donde se puede descargar.

---

## 7. Editar el archivo a mano (avanzado)

Sin editor, también se puede modificar `public/data/tienda.json` desde GitHub (lápiz ✎ → editar → **Commit changes**). Formato de un producto:

```json
{
  "id": 8,
  "titulo": "Aloe vera",
  "descripcion": "Planta medicinal de 20 cm.",
  "precio": 4500,
  "disponible": true,
  "categoriaId": 1,
  "imagenes": ["https://res.cloudinary.com/tu-cuenta/image/upload/v1/donvivero/aloe.jpg"],
  "fecha": "2026-11-30"
}
```

Reglas: `id` único (no repetir), `precio` sin comillas, `categoriaId` igual al `id` de un tipo de la lista `categorias` (o `null`), y comas entre productos pero no después del último. Si el archivo queda mal escrito, la tienda muestra un error: corregilo o volvé a la versión anterior desde *History*. Por eso se recomienda usar el editor.

---

## 8. Problemas frecuentes

| Problema | Solución |
|---|---|
| Publiqué y la tienda no cambió | Revisar que *Actions* esté en verde y recargar. Si en tu navegador hay un borrador activo, estás viendo el borrador: **Descartar borrador**. Verificar que el archivo subido se llame exactamente `tienda.json` y esté en `public/data/`. |
| *Actions* aparece en rojo | Abrir la ejecución para ver el error. Si es un error del archivo, volver a exportarlo desde el editor y subirlo de nuevo. |
| El botón "Subir a Cloudinary" está gris | Falta configurar Cloudinary en ese navegador ([paso 1.2](#12-configurar-cloudinary-para-subir-fotos-desde-el-editor)). |
| Cloudinary dice "Upload preset must be whitelisted for unsigned uploads" | El preset no está en modo **Unsigned**: cambiarlo en Cloudinary. |
| Una foto no se ve | Abrir su link en otra pestaña para verificar que existe. Las fotos guardadas en el repositorio se escriben `img/foto.jpg` (sin `/` al principio). |
| El botón de WhatsApp está gris | El producto está *No disponible*, o falta el número en **Configuración**. |
| WhatsApp abre un número equivocado | Revisar el número en **Configuración**: con código de país, sin `+`, sin 0 ni 15. |
| Perdí cambios del editor | Los borradores se borran si limpiás los datos del navegador o usás modo incógnito. Exportá seguido si hacés muchos cambios. |

---

## 9. Seguridad: qué puede hacer alguien más

- La dirección del editor no está enlazada en la tienda, pero el repositorio es público: alguien que revise el código podría encontrarla.
- Aun así, **nadie puede cambiar tu tienda** desde el editor: solo modificaría una copia en *su* navegador. Lo único que cambia la tienda es subir `tienda.json` al repositorio, y eso requiere **tu cuenta de GitHub**.
- Cuidá la contraseña de GitHub (y activá la verificación en dos pasos en *Settings → Password and authentication*).
- No compartas el nombre del *upload preset* de Cloudinary: permite subir imágenes a tu cuenta.
