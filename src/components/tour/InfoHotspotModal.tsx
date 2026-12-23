import { useEffect, useRef } from 'react';
import { X, Info, ShieldCheck, Cpu, SlidersHorizontal } from 'lucide-react';
import { useLocale } from '../../context/LocaleContext';
import type { TourHotspotData } from '../../data/tour/schema';

interface InfoHotspotModalProps {
  hotspot: TourHotspotData | null;
  onClose: () => void;
}

function kindIcon(kind: TourHotspotData['kind']) {
  switch (kind) {
    case 'machine':
      return <Cpu className="h-4 w-4" aria-hidden="true" />;
    case 'quality':
      return <ShieldCheck className="h-4 w-4" aria-hidden="true" />;
    case 'safety':
      return <Info className="h-4 w-4" aria-hidden="true" />;
    default:
      return <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />;
  }
}

export function InfoHotspotModal({ hotspot, onClose }: InfoHotspotModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { t, pick } = useLocale();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (hotspot) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [hotspot]);

  // Fallback light-dismiss for browsers without native <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if ('closedBy' in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dialog.close();
    };

    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="hotspot-modal-title"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = '';
        onClose();
      }}
      className="m-auto w-[min(92dvw,460px)] rounded-2xl border border-white/15 bg-[#101c1f] p-0 text-[var(--glass-ink)] shadow-2xl"
    >
      {hotspot && (
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-2 text-xs font-medium text-[var(--brand-accent)]">
              {kindIcon(hotspot.kind)}
              <span>{t.hotspotKinds[hotspot.kind]}</span>
            </div>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label={t.closePanel}
              autoFocus
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-[var(--glass-muted)] transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <h1 id="hotspot-modal-title" className="mt-3 text-lg font-semibold leading-snug text-white">
            {pick(hotspot.title)}
          </h1>

          <p className="mt-2.5 text-sm leading-relaxed text-[#cfdadc]">
            {pick(hotspot.description)}
          </p>

          {hotspot.details.length > 0 && (
            <div className="mt-4 rounded-xl border border-white/10 bg-black/25 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--glass-muted)]">
                {t.detailsLabel}
              </p>
              <ul className="mt-2 space-y-1.5 text-xs text-[#d6e1e2]">
                {hotspot.details.map((detail, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand-accent)]" />
                    <span>{pick(detail)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {hotspot.isSimulation && (
            <p className="mt-4 text-[11px] leading-normal text-[var(--glass-muted)]">
              {t.simulationBadge}
            </p>
          )}
        </div>
      )}
    </dialog>
  );
}
