interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  limitOptions?: number[];
  /**
   * Versión discreta para columnas angostas (ej: lista de conversaciones del
   * admin): una sola línea con "‹ 2 / 5 ›" y un selector de cantidad chico.
   */
  compact?: boolean;
}

/** Calcula qué números de página mostrar: 1 … 4 5 [6] 7 8 … 20 */
function pageWindow(page: number, totalPages: number): (number | '…')[] {
  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
  const out: (number | '…')[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push('…');
    out.push(p);
  });
  return out;
}

/**
 * Paginador único usado por todas las listas (requisito: "todas las listas
 * paginadas y con la opción de elegir la cantidad de elementos por página").
 *
 * Celular (fix4): hasta 9 elementos en una fila no entraban y se desordenaba.
 * Ahora en celular se muestra "‹ Anterior · 2 / 5 · Siguiente ›" (botones más
 * grandes) y la ventana de números solo aparece desde `sm:` (tablet en adelante).
 */
export function Pagination({
  page,
  totalPages,
  total,
  limit,
  onPageChange,
  onLimitChange,
  limitOptions = [6, 12, 24, 48],
  compact = false,
}: PaginationProps) {
  const options = limitOptions.includes(limit) ? limitOptions : [...limitOptions, limit].sort((a, b) => a - b);

  if (compact) {
    const pages = Math.max(totalPages, 1);
    const arrowCls = 'btn-icon h-7 w-7 text-base disabled:pointer-events-none disabled:opacity-30';
    return (
      <nav className="mt-2 flex items-center justify-between gap-2 px-1 text-xs text-muted" aria-label="Paginación">
        <label className="flex items-center gap-1">
          <select
            className="rounded-md border border-line/60 bg-transparent px-1 py-0.5 text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            value={limit}
            onChange={(e) => onLimitChange(Number(e.target.value))}
            aria-label="Elementos por página"
          >
            {options.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
          <span>de {total}</span>
        </label>
        <div className="flex items-center gap-1">
          <button className={arrowCls} disabled={page <= 1} onClick={() => onPageChange(page - 1)} aria-label="Página anterior">
            ‹
          </button>
          <span className="min-w-[3rem] text-center tabular-nums" aria-current="page">
            {page} / {pages}
          </span>
          <button className={arrowCls} disabled={page >= pages} onClick={() => onPageChange(page + 1)} aria-label="Página siguiente">
            ›
          </button>
        </div>
      </nav>
    );
  }

  return (
    <nav className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-between" aria-label="Paginación">
      <label className="flex flex-wrap items-center justify-center gap-2 text-sm text-muted">
        Mostrar
        <select
          className="input w-auto py-1"
          value={limit}
          onChange={(e) => onLimitChange(Number(e.target.value))}
        >
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        por página · {total} en total
      </label>

      <div className="flex items-center gap-1">
        <button className="btn-ghost px-4 py-2 sm:px-3 sm:py-1" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          ‹ Anterior
        </button>

        {/* Celular: solo "2 / 5". */}
        <span className="px-3 text-sm tabular-nums sm:hidden" aria-current="page">
          {page} / {Math.max(totalPages, 1)}
        </span>

        {/* Pantallas grandes: ventana de números. */}
        {pageWindow(page, totalPages).map((p, i) =>
          p === '…' ? (
            <span key={`gap-${i}`} className="hidden px-2 text-muted sm:inline">
              …
            </span>
          ) : (
            <button
              key={p}
              className={`hidden px-3 py-1 sm:inline-flex ${p === page ? 'btn-primary' : 'btn-ghost'}`}
              aria-current={p === page ? 'page' : undefined}
              onClick={() => onPageChange(p)}
            >
              {p}
            </button>
          ),
        )}

        <button
          className="btn-ghost px-4 py-2 sm:px-3 sm:py-1"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Siguiente ›
        </button>
      </div>
    </nav>
  );
}
