import { FormEvent, useState } from 'react';
import { EmptyState } from '../../components/Feedback';
import { EditIcon, PlusIcon, TrashIcon } from '../../components/Icons';
import { useCatalog } from '../../context/CatalogContext';
import { useModal } from '../../context/ModalContext';
import { categoryOptions, descendantIds, nextId } from '../../data/queries';
import type { CategoryNode } from '../../types';

/**
 * Pestaña "Tipos y subtipos": árbol de categorías con profundidad libre
 * (ej: Plantas › Cactus › Echinopsis).
 */
export function EditorCategories() {
  const { catalog, tree, saveDraft } = useCatalog();
  const { notify, notifyError, confirm } = useModal();
  const [nombre, setNombre] = useState('');
  const [parentId, setParentId] = useState<number | null>(null);
  const options = categoryOptions(catalog!.categorias);

  const onAdd = (e: FormEvent) => {
    e.preventDefault();
    const clean = nombre.trim();
    if (!clean) return;
    const categorias = [...catalog!.categorias, { id: nextId(catalog!.categorias), nombre: clean, parentId }];
    saveDraft({ ...catalog!, categorias });
    setNombre('');
    void notify({ title: 'Tipo agregado', message: `"${clean}" ya está disponible.`, variant: 'success' });
  };

  const onRename = (node: CategoryNode) => {
    // prompt() es suficiente para un dato de una sola línea en una herramienta interna.
    const value = window.prompt('Nuevo nombre:', node.nombre)?.trim();
    if (!value || value === node.nombre) return;
    saveDraft({
      ...catalog!,
      categorias: catalog!.categorias.map((c) => (c.id === node.id ? { ...c, nombre: value } : c)),
    });
  };

  /**
   * Regla de integridad (igual que en tiendaVirtual): no se borra una
   * categoría que tenga subtipos o productos, para no dejar datos huérfanos.
   */
  const onDelete = async (node: CategoryNode) => {
    if (node.children.length > 0) {
      return notifyError(new Error('Primero eliminá o mové sus subtipos.'), `"${node.nombre}" tiene subtipos`);
    }
    const ids = descendantIds(catalog!.categorias, node.id);
    const used = catalog!.productos.filter((p) => p.categoriaId != null && ids.has(p.categoriaId)).length;
    if (used > 0) {
      return notifyError(
        new Error(`Hay ${used} producto(s) con este tipo. Cambiales el tipo antes de eliminarlo.`),
        `"${node.nombre}" está en uso`,
      );
    }
    const ok = await confirm({ title: `¿Eliminar "${node.nombre}"?`, confirmText: 'Eliminar', danger: true });
    if (!ok) return;
    saveDraft({ ...catalog!, categorias: catalog!.categorias.filter((c) => c.id !== node.id) });
    void notify({ title: 'Tipo eliminado', variant: 'success' });
  };

  const renderNode = (node: CategoryNode, depth: number) => (
    <div key={node.id}>
      <div className="flex items-center gap-1 rounded-lg py-1 pr-1 hover:bg-surface-alt" style={{ paddingLeft: 8 + depth * 20 }}>
        <span className="flex-1 text-sm">
          {depth > 0 && <span className="text-muted">└ </span>}
          {node.nombre}
        </span>
        <button className="btn-icon h-8 w-8" onClick={() => onRename(node)} title="Renombrar" aria-label={`Renombrar ${node.nombre}`}>
          <EditIcon size={16} />
        </button>
        <button
          className="btn-icon h-8 w-8 text-danger"
          onClick={() => onDelete(node)}
          title="Eliminar"
          aria-label={`Eliminar ${node.nombre}`}
        >
          <TrashIcon size={16} />
        </button>
      </div>
      {node.children.map((c) => renderNode(c, depth + 1))}
    </div>
  );

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
      <div className="card p-3">
        {tree.length === 0 ? <EmptyState title="Todavía no hay tipos" /> : tree.map((n) => renderNode(n, 0))}
      </div>

      <form onSubmit={onAdd} className="card h-fit space-y-3 p-4">
        <h2 className="font-semibold">Agregar tipo o subtipo</h2>
        <div>
          <label className="label" htmlFor="cat-nombre">
            Nombre
          </label>
          <input id="cat-nombre" className="input" value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={60} />
        </div>
        <div>
          <label className="label" htmlFor="cat-padre">
            Dentro de
          </label>
          <select
            id="cat-padre"
            className="input"
            value={parentId ?? ''}
            onChange={(e) => setParentId(e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">(Ninguno: es un tipo principal)</option>
            {options.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <button className="btn-primary w-full" disabled={!nombre.trim()}>
          <PlusIcon size={16} /> Agregar
        </button>
      </form>
    </div>
  );
}
