import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  subtitle?: ReactNode;
  headerMeta?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  ariaLabel?: string;
}

export function BottomSheet({
  open,
  onClose,
  title,
  subtitle,
  headerMeta,
  footer,
  children,
  ariaLabel,
}: BottomSheetProps) {
  const [rendered, setRendered] = useState(open);
  const [closing, setClosing] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const dragStartY = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }

    if (open) {
      setRendered(true);
      setClosing(false);
      setDragOffset(0);
      return;
    }

    if (rendered) {
      setClosing(true);
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      closeTimerRef.current = window.setTimeout(
        () => {
          setRendered(false);
          setClosing(false);
          setDragOffset(0);
        },
        reduced ? 0 : 220
      );
    }

    return () => {
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    };
  }, [open, rendered]);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!rendered) return null;

  const handleDragStart = (event: PointerEvent<HTMLDivElement>) => {
    if (window.innerWidth >= 768) return;
    if ((event.target as HTMLElement).closest('button, a')) return;
    dragStartY.current = event.clientY;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleDragMove = (event: PointerEvent<HTMLDivElement>) => {
    if (dragStartY.current === null) return;
    const delta = event.clientY - dragStartY.current;
    if (delta > 0) {
      setDragOffset(delta);
    } else {
      setDragOffset(0);
    }
  };

  const handleDragEnd = (event: PointerEvent<HTMLDivElement>) => {
    if (dragStartY.current === null) return;
    const delta = event.clientY - dragStartY.current;
    dragStartY.current = null;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // Ignore if capture was already released
    }
    if (delta > 95) {
      onClose();
    } else {
      setDragOffset(0);
    }
  };

  const sheetStyle =
    dragOffset > 0
      ? {
          transform: `translate3d(0, ${dragOffset}px, 0)`,
          transition: 'none',
        }
      : undefined;

  return createPortal(
    <div
      className={`bottom-sheet-backdrop${closing ? ' is-closing' : ''}`}
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={sheetRef}
        className={`bottom-sheet shiny-surface${closing ? ' is-closing' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        style={sheetStyle}
      >
        <div
          className="bottom-sheet__drag-zone"
          onPointerDown={handleDragStart}
          onPointerMove={handleDragMove}
          onPointerUp={handleDragEnd}
          onPointerCancel={handleDragEnd}
        >
          <span className="bottom-sheet__handle" aria-hidden="true" />
          <div className="bottom-sheet__header">
            <div className="bottom-sheet__title-wrap">
              {title && <div className="bottom-sheet__title">{title}</div>}
              {subtitle && <div className="bottom-sheet__subtitle">{subtitle}</div>}
              {headerMeta && <div className="bottom-sheet__meta">{headerMeta}</div>}
            </div>
            <button
              type="button"
              className="rc-icon-btn bottom-sheet__close"
              onClick={onClose}
              aria-label="Close"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="bottom-sheet__body">{children}</div>

        {footer && <div className="bottom-sheet__footer">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}
