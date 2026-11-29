/*
 * Subida de imágenes a Cloudinary desde el Editor del catálogo.
 *
 * Se usa un "upload preset" SIN FIRMA (unsigned), que se crea en
 * Cloudinary → Settings → Upload → Upload presets → Add upload preset →
 * Signing mode: Unsigned. Así no hace falta ningún servidor ni clave secreta.
 *
 * El nombre de la cuenta (cloud name) y del preset se guardan SOLO en el
 * localStorage del navegador del dueño; NO se publican en tienda.json, para
 * que ningún visitante pueda usar el preset para subir archivos a la cuenta.
 * (Igual se recomienda limitar el preset a una carpeta y a formatos de imagen.)
 */

const STORAGE_KEY = 'tienda.cloudinary';

export interface CloudinarySettings {
  cloudName: string;
  uploadPreset: string;
  /** Carpeta opcional dentro de Cloudinary (ej: "tienda"). */
  folder: string;
}

export function loadCloudinarySettings(): CloudinarySettings {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
    return { cloudName: raw.cloudName ?? '', uploadPreset: raw.uploadPreset ?? '', folder: raw.folder ?? '' };
  } catch {
    return { cloudName: '', uploadPreset: '', folder: '' };
  }
}

export function saveCloudinarySettings(s: CloudinarySettings): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
}

export const isCloudinaryConfigured = (s: CloudinarySettings) => !!(s.cloudName.trim() && s.uploadPreset.trim());

/** Sube un archivo y devuelve su URL pública (https://res.cloudinary.com/...). */
export async function uploadToCloudinary(file: File, s: CloudinarySettings): Promise<string> {
  const form = new FormData();
  form.append('file', file);
  form.append('upload_preset', s.uploadPreset.trim());
  if (s.folder.trim()) form.append('folder', s.folder.trim());

  const res = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(s.cloudName.trim())}/image/upload`, {
    method: 'POST',
    body: form,
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body?.error?.message ?? `Cloudinary respondió ${res.status}`);
  return body.secure_url as string;
}
