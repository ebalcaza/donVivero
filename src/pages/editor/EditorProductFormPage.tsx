import { FormEvent, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { EmptyState, ErrorMessage } from '../../components/Feedback';
import { useCatalog } from '../../context/CatalogContext';
import { useModal } from '../../context/ModalContext';
import { categoryOptions, nextId } from '../../data/queries';
import type { Product } from '../../types';
import { today } from '../../utils/format';
import { ImagesField } from './ImagesField';

/** Alta (/editor/producto/nuevo) y edición (/editor/producto/:id) de un producto. */
export function EditorProductFormPage() {
  const params = useParams();
  const isNew = params.id === 'nuevo';
  const { catalog, saveDraft } = useCatalog();
  const { notify } = useModal();
  const navigate = useNavigate();

  const existing = isNew ? undefined : catalog!.productos.find((p) => p.id === Number(params.id));
  const [form, setForm] = useState<Product>(
    () =>
      existing ?? {
        id: 0, // se asigna al guardar
        titulo: '',
        descripcion: '',
        precio: 0,
        disponible: true,
        categoriaId: null,
        imagenes: [],
        fecha: today(),
      },
  );
  const [error, setError] = useState<string | null>(null);
  const options = useMemo(() => categoryOptions(catalog!.categorias), [catalog]);

  if (!isNew && !existing) {
    return (
      <EmptyState title="Producto no encontrado">
        <Link to="/editor" className="text-primary underline">
          Volver al editor
        </Link>
      </EmptyState>
    );
  }

  const set = <K extends keyof Product>(key: K, value: Product[K]) => setForm((f) => ({ ...f, [key]: value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    // Validación mínima: lo demás tiene valores por defecto.
    if (!form.titulo.trim()) return setError('El título es obligatorio.');
    if (!(form.precio >= 0)) return setError('El precio no puede ser negativo.');

    const product: Product = { ...form, titulo: form.titulo.trim(), descripcion: form.descripcion.trim() };
    const productos = isNew
      ? [...catalog!.productos, { ...product, id: nextId(catalog!.productos) }]
      : catalog!.productos.map((p) => (p.id === product.id ? product : p));
    saveDraft({ ...catalog!, productos });

    await notify({
      title: isNew ? 'Producto creado' : 'Cambios guardados',
      message: 'Quedó en el borrador. Exportá tienda.json para publicarlo.',
      variant: 'success',
    });
    navigate('/editor');
  };

  return (
    <div className="mx-auto max-w-2xl">
      <Link to="/editor" className="text-sm text-muted hover:text-primary">
        ‹ Volver al editor
      </Link>
      <h1 className="page-title mt-2">{isNew ? 'Nuevo producto' : 'Editar producto'}</h1>

      <form onSubmit={onSubmit} className="card space-y-4 p-5 sm:p-6">
        <div>
          <label className="label" htmlFor="titulo">
            Título *
          </label>
          <input id="titulo" className="input" value={form.titulo} maxLength={120} onChange={(e) => set('titulo', e.target.value)} />
        </div>

        <div>
          <label className="label" htmlFor="descripcion">
            Descripción
          </label>
          <textarea
            id="descripcion"
            className="input min-h-[110px]"
            value={form.descripcion}
            onChange={(e) => set('descripcion', e.target.value)}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="precio">
              Precio (ARS)
            </label>
            <input
              id="precio"
              type="number"
              min={0}
              step="any"
              className="input"
              value={Number.isFinite(form.precio) ? form.precio : ''}
              onChange={(e) => set('precio', e.target.value === '' ? 0 : Number(e.target.value))}
            />
          </div>
          <div>
            <label className="label" htmlFor="categoria">
              Tipo / subtipo
            </label>
            <select
              id="categoria"
              className="input"
              value={form.categoriaId ?? ''}
              onChange={(e) => set('categoriaId', e.target.value ? Number(e.target.value) : null)}
            >
              <option value="">Sin tipo</option>
              {options.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="fecha">
              Fecha de alta
            </label>
            <input id="fecha" type="date" className="input" value={form.fecha} onChange={(e) => set('fecha', e.target.value)} />
          </div>
          <label className="flex items-center gap-2 self-end pb-2 text-sm font-medium">
            <input
              type="checkbox"
              className="h-4 w-4 accent-[rgb(var(--c-primary))]"
              checked={form.disponible}
              onChange={(e) => set('disponible', e.target.checked)}
            />
            Disponible para la venta
          </label>
        </div>

        <ImagesField value={form.imagenes} onChange={(imgs) => set('imagenes', imgs)} />

        {error && <ErrorMessage message={error} />}

        <div className="flex justify-end gap-2 border-t border-line/60 pt-4">
          <Link to="/editor" className="btn-ghost">
            Cancelar
          </Link>
          <button className="btn-primary">{isNew ? 'Crear producto' : 'Guardar cambios'}</button>
        </div>
      </form>
    </div>
  );
}
