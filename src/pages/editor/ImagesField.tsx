import { ChangeEvent, useRef, useState } from 'react';
import { CloseIcon, PlusIcon, UploadIcon } from '../../components/Icons';
import { useModal } from '../../context/ModalContext';
import { isCloudinaryConfigured, loadCloudinarySettings, uploadToCloudinary } from '../../data/cloudinary';
import { PLACEHOLDER_IMAGE, productImage } from '../../utils/format';

interface ImagesFieldProps {
  value: string[];
  onChange: (images: string[]) => void;
}

/**
 * Campo de fotos de un producto (una o varias). Cada foto es una URL:
 *  - de Cloudinary (recomendado): se pega el link o se sube con el botón;
 *  - o una ruta relativa a un archivo del repo (ej: img/foto.jpg en public/img).
 * La primera foto es la portada de la card.
 */
export function ImagesField({ value, onChange }: ImagesFieldProps) {
  const { notifyError } = useModal();
  const [url, setUrl] = useState('');
  const [uploading, setUploading] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);
  const cloudinary = loadCloudinarySettings();
  const canUpload = isCloudinaryConfigured(cloudinary);

  const add = () => {
    const clean = url.trim();
    if (!clean) return;
    onChange([...value, clean]);
    setUrl('');
  };

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  /** Sube los archivos elegidos a Cloudinary, de a uno, y agrega sus URLs. */
  const onFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = [...(e.target.files ?? [])];
    e.target.value = '';
    let current = value;
    for (const file of files) {
      setUploading((n) => n + 1);
      try {
        const uploaded = await uploadToCloudinary(file, cloudinary);
        current = [...current, uploaded];
        onChange(current);
      } catch (err) {
        await notifyError(err, `No se pudo subir "${file.name}"`);
      } finally {
        setUploading((n) => n - 1);
      }
    }
  };

  return (
    <div>
      <span className="label">Fotos</span>
      {value.length === 0 && <p className="mb-2 text-xs text-muted">Sin fotos: se mostrará la imagen genérica.</p>}
      <div className="mb-2 flex flex-wrap gap-2">
        {value.map((img, i) => (
          <div key={`${img}-${i}`} className="group relative h-24 w-24 overflow-hidden rounded-xl border border-line">
            <img
              src={productImage(value, i, 200)}
              alt={`Foto ${i + 1}`}
              className="h-full w-full object-cover"
              onError={(e) => (e.currentTarget.src = PLACEHOLDER_IMAGE)}
            />
            {i === 0 && <span className="badge absolute left-1 top-1 bg-black/60 text-white">Portada</span>}
            <button
              type="button"
              className="absolute right-1 top-1 rounded-full bg-black/60 p-0.5 text-white"
              onClick={() => onChange(value.filter((_, k) => k !== i))}
              aria-label={`Quitar foto ${i + 1}`}
            >
              <CloseIcon size={14} />
            </button>
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/50 px-1 text-white">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Mover a la izquierda" className="disabled:opacity-30">
                ‹
              </button>
              <button
                type="button"
                onClick={() => move(i, 1)}
                disabled={i === value.length - 1}
                aria-label="Mover a la derecha"
                className="disabled:opacity-30"
              >
                ›
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          className="input"
          placeholder="https://res.cloudinary.com/... o img/foto.jpg"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add();
            }
          }}
          aria-label="URL de la foto"
        />
        <button type="button" className="btn-ghost shrink-0" onClick={add} disabled={!url.trim()}>
          <PlusIcon size={16} /> Agregar link
        </button>
        <button
          type="button"
          className="btn-ghost shrink-0"
          onClick={() => fileRef.current?.click()}
          disabled={!canUpload || uploading > 0}
          title={canUpload ? 'Subir fotos a Cloudinary' : 'Configurá Cloudinary en la pestaña Configuración'}
        >
          <UploadIcon size={16} /> {uploading > 0 ? `Subiendo (${uploading})...` : 'Subir a Cloudinary'}
        </button>
        <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={onFiles} />
      </div>
      {!canUpload && (
        <p className="mt-1 text-xs text-muted">
          Para subir fotos desde acá, cargá tu cuenta de Cloudinary en <strong>Configuración</strong>. También podés pegar el link de
          una foto ya subida.
        </p>
      )}
    </div>
  );
}
