import { FormEvent, useState } from 'react';
import { useCatalog } from '../../context/CatalogContext';
import { useModal } from '../../context/ModalContext';
import { CloudinarySettings, loadCloudinarySettings, saveCloudinarySettings } from '../../data/cloudinary';
import type { StoreConfig } from '../../types';
import { assetUrl } from '../../utils/format';

/**
 * Pestaña "Configuración": datos de la tienda (se publican en tienda.json) y
 * cuenta de Cloudinary para subir fotos (se guarda SOLO en este navegador).
 */
export function EditorConfig() {
  const { catalog, saveDraft } = useCatalog();
  const { notify } = useModal();
  const [form, setForm] = useState<StoreConfig>(catalog!.config);
  const [cloud, setCloud] = useState<CloudinarySettings>(loadCloudinarySettings);

  const set = <K extends keyof StoreConfig>(key: K, value: StoreConfig[K]) => setForm((f) => ({ ...f, [key]: value }));

  const onSaveStore = (e: FormEvent) => {
    e.preventDefault();
    saveDraft({
      ...catalog!,
      config: {
        ...form,
        nombreTienda: form.nombreTienda.trim() || 'Tienda Virtual',
        whatsappNumero: form.whatsappNumero.replace(/\D/g, ''),
        logoUrl: form.logoUrl?.trim() || null,
        bienvenida: form.bienvenida.trim(),
      },
    });
    void notify({ title: 'Configuración guardada', message: 'Quedó en el borrador. Exportá para publicarla.', variant: 'success' });
  };

  const onSaveCloud = (e: FormEvent) => {
    e.preventDefault();
    saveCloudinarySettings(cloud);
    void notify({ title: 'Cloudinary configurado', message: 'Ya podés subir fotos desde el formulario de productos.', variant: 'success' });
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <form onSubmit={onSaveStore} className="card space-y-4 p-5">
        <h2 className="font-semibold">Datos de la tienda</h2>
        <div>
          <label className="label" htmlFor="cfg-nombre">
            Nombre de la tienda
          </label>
          <input id="cfg-nombre" className="input" value={form.nombreTienda} maxLength={60} onChange={(e) => set('nombreTienda', e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="cfg-wa">
            WhatsApp del vendedor
          </label>
          <input
            id="cfg-wa"
            className="input"
            inputMode="numeric"
            placeholder="5491112345678"
            value={form.whatsappNumero}
            onChange={(e) => set('whatsappNumero', e.target.value)}
          />
          <p className="mt-1 text-xs text-muted">Con código de país y de área, sin 0 ni 15. Ej. Argentina: 549 + área + número.</p>
        </div>
        <div>
          <label className="label" htmlFor="cfg-logo">
            Imagen del sitio (logo)
          </label>
          <div className="flex items-center gap-3">
            {form.logoUrl?.trim() && (
              <img src={assetUrl(form.logoUrl.trim())} alt="" className="h-10 w-10 shrink-0 rounded-lg border border-line object-contain" />
            )}
            <input
              id="cfg-logo"
              className="input"
              placeholder="https://res.cloudinary.com/... (vacío = ícono por defecto)"
              value={form.logoUrl ?? ''}
              onChange={(e) => set('logoUrl', e.target.value)}
            />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="cfg-bienvenida">
            Texto de bienvenida
          </label>
          <input id="cfg-bienvenida" className="input" value={form.bienvenida} maxLength={160} onChange={(e) => set('bienvenida', e.target.value)} />
        </div>
        <div className="flex justify-end">
          <button className="btn-primary">Guardar</button>
        </div>
      </form>

      <form onSubmit={onSaveCloud} className="card h-fit space-y-4 p-5">
        <div>
          <h2 className="font-semibold">Cloudinary (subida de fotos)</h2>
          <p className="mt-1 text-xs text-muted">
            Se guarda solo en este navegador, no se publica. Necesitás un <em>upload preset</em> en modo <strong>Unsigned</strong>
            (Cloudinary → Settings → Upload → Upload presets).
          </p>
        </div>
        <div>
          <label className="label" htmlFor="cl-cloud">
            Cloud name
          </label>
          <input id="cl-cloud" className="input" value={cloud.cloudName} onChange={(e) => setCloud({ ...cloud, cloudName: e.target.value })} />
        </div>
        <div>
          <label className="label" htmlFor="cl-preset">
            Upload preset (unsigned)
          </label>
          <input
            id="cl-preset"
            className="input"
            value={cloud.uploadPreset}
            onChange={(e) => setCloud({ ...cloud, uploadPreset: e.target.value })}
          />
        </div>
        <div>
          <label className="label" htmlFor="cl-folder">
            Carpeta (opcional)
          </label>
          <input id="cl-folder" className="input" placeholder="tienda" value={cloud.folder} onChange={(e) => setCloud({ ...cloud, folder: e.target.value })} />
        </div>
        <div className="flex justify-end">
          <button className="btn-primary">Guardar en este navegador</button>
        </div>
      </form>
    </div>
  );
}
