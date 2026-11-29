import { KeyboardEvent, ReactNode, useEffect, useId, useRef } from 'react';

export type ModalVariant = 'success' | 'error' | 'info' | 'question' | 'danger';

/** Ícono y color de cada tipo de ventana. */
const VARIANTS: Record<ModalVariant, { symbol: string; cls: string }> = {
  success: { symbol: '✓', cls: 'bg-success/15 text-success' },
  error: { symbol: '!', cls: 'bg-danger/15 text-danger' },
  danger: { symbol: '!', cls: 'bg-danger/15 text-danger' },
  info: { symbol: 'i', cls: 'bg-primary/15 text-primary' },
  question: { symbol: '?', cls: 'bg-primary/15 text-primary' },
};

interface ModalProps {
  variant: ModalVariant;
  title: string;
  message?: ReactNode;
  confirmText: string;
  /** Si se indica, se muestra el botón Cancelar (ventana de confirmación). */
  cancelText?: string;
  onConfirm: () => void;
  onCancel?: () => void;
}

/**
 * Ventana modal accesible: role="dialog", foco inicial en el botón principal,
 * Tab no sale de la ventana, Escape o clic en el fondo cancelan (o cierran),
 * y al cerrar el foco vuelve al elemento que estaba activo.
 *
 * No se usa directamente: se abre con useModal() (ver ModalContext).
 */
export function Modal({ variant, title, message, confirmText, cancelText, onConfirm, onCancel }: ModalProps) {
  const titleId = useId();
  const messageId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const dismiss = onCancel ?? onConfirm;

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    confirmRef.current?.focus();
    // Evita que la página de fondo se desplace mientras la ventana está abierta.
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, []);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      dismiss();
      return;
    }
    if (e.key !== 'Tab') return;
    const focusable = dialogRef.current?.querySelectorAll<HTMLElement>('button');
    if (!focusable?.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const { symbol, cls } = VARIANTS[variant];
  const confirmCls = variant === 'danger' ? 'btn-danger' : 'btn-primary';

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" onKeyDown={onKeyDown}>
      <div className="absolute inset-0 animate-fade-in bg-black/50 backdrop-blur-sm" onClick={dismiss} aria-hidden />
      <div
        ref={dialogRef}
        role={cancelText ? 'alertdialog' : 'dialog'}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={message ? messageId : undefined}
        className="card relative w-full max-w-sm animate-pop-in p-6 text-center"
      >
        <span className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full text-xl font-bold ${cls}`} aria-hidden>
          {symbol}
        </span>
        <h2 id={titleId} className="text-lg font-semibold">
          {title}
        </h2>
        {message && (
          <div id={messageId} className="mt-2 whitespace-pre-line text-sm text-muted">
            {message}
          </div>
        )}
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-center">
          {cancelText && (
            <button type="button" className="btn-ghost sm:min-w-[110px]" onClick={onCancel}>
              {cancelText}
            </button>
          )}
          <button ref={confirmRef} type="button" className={`${confirmCls} sm:min-w-[110px]`} onClick={onConfirm}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
