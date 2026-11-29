import { ChangeEvent, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { DownloadIcon, UploadIcon } from '../../components/Icons';
import { useCatalog } from '../../context/CatalogContext';
import { useModal } from '../../context/ModalContext';
import { normalizeCatalog, serializeCatalog } from '../../data/catalogRepository';
import { EditorCategories } from './EditorCategories';
import { EditorConfig } from './EditorConfig';
import { EditorProducts } from './EditorProducts';

/*
 * ============================================================================
 * EDITOR DEL CATÁLOGO
 * ----------------------------------------------------------------------------
 * Reemplaza al panel de administración de tiendaVirtual. Como GitHub Pages no
 * tiene servidor, el editor NO publica nada por sí mismo:
 *   1. Cada cambio se guarda como BORRADOR en el localStorage de este navegador
 *      (y se previsualiza en la tienda, con un aviso arriba).
 *   2. "Exportar tienda.json" descarga el archivo.
 *   3. Ese archivo se sube al repositorio en public/data/tienda.json y GitHub
 *      Actions vuelve a publicar el sitio (ver docs/MANUAL_DE_USUARIO.md).
 *
 * No tiene contraseña a propósito: no hay nada que proteger, ya que lo que un
 * visitante haga acá solo queda en SU navegador y nunca llega al sitio real.
 * ============================================================================
 */

const TABS = [
  { id: 'productos', label: 'Productos' },
  { id: 'categorias', label: 'Tipos y subtipos' },
  { id: 'config', label: 'Configuración' },
] as const;
type TabId = (typeof TABS)[number]['id'];

export function EditorPage() {
  const { catalog, isDraft, saveDraft, discardDraft } = useCatalog();
  const { confirm, notify, notifyError } = useModal();
  const [params, setParams] = useSearchParams();
  const fileRef = useRef<HTMLInputElement>(null);

  const tabParam = params.get('tab') as TabId | null;
  const tab: TabId = TABS.some((t) => t.id === tabParam) ? tabParam! : 'productos';

  /** Descarga el catálogo actual como tienda.json. */
  const onExport = () => {
    const blob = new Blob([serializeCatalog(catalog!)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tienda.json';
    a.click();
    URL.revokeObjectURL(url);
    void notify({
      title: 'Archivo descargado',
      message:
        'Reemplazá public/data/tienda.json en el repositorio con este archivo y subí el cambio. ' +
        'En uno o dos minutos la tienda publicada se actualiza.',
      variant: 'success',
    });
  };

  /** Carga un tienda.json desde la computadora como nuevo borrador. */
  const onImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // permite volver a elegir el mismo archivo
    if (!file) return;
    try {
      const data = normalizeCatalog(JSON.parse(await file.text()));
      const ok = await confirm({
        title: '¿Importar este archivo?',
        message: `${data.productos.length} productos y ${data.categorias.length} categorías. Reemplaza el borrador actual.`,
        confirmText: 'Importar',
      });
      if (!ok) return;
      saveDraft(data);
      void notify({ title: 'Archivo importado', variant: 'success' });
    } catch {
      void notifyError(new Error('El archivo no es un JSON válido.'), 'No se pudo importar');
    }
  };

  const onDiscard = async () => {
    const ok = await confirm({
      title: '¿Descartar el borrador?',
      message: 'Se perderán los cambios no exportados y volverás a ver el catálogo publicado.',
      confirmText: 'Descartar',
      danger: true,
    });
    if (!ok) return;
    discardDraft();
    void notify({ title: 'Borrador descartado', variant: 'success' });
  };

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="page-title mb-1">Editor del catálogo</h1>
          <p className="text-sm text-muted">
            Los cambios se guardan solo en este navegador.{' '}
            {isDraft ? (
              <span className="font-semibold text-accent">Hay un borrador sin publicar.</span>
            ) : (
              'Estás viendo lo publicado.'
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-primary" onClick={onExport}>
            <DownloadIcon size={16} /> Exportar tienda.json
          </button>
          <button className="btn-ghost" onClick={() => fileRef.current?.click()}>
            <UploadIcon size={16} /> Importar
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={onImport} />
          {isDraft && (
            <button className="btn-ghost text-danger" onClick={onDiscard}>
              Descartar borrador
            </button>
          )}
        </div>
      </div>

      <div className="mb-4 flex gap-1 overflow-x-auto border-b border-line/60" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            className={`-mb-px shrink-0 border-b-2 px-4 py-2 text-sm font-medium transition ${
              tab === t.id ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-content'
            }`}
            onClick={() => setParams(t.id === 'productos' ? {} : { tab: t.id })}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'productos' && <EditorProducts />}
      {tab === 'categorias' && <EditorCategories />}
      {tab === 'config' && <EditorConfig />}
    </div>
  );
}
