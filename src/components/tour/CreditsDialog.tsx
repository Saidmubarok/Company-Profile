import { useEffect, useRef } from 'react';
import { X, ExternalLink } from 'lucide-react';
import { useLocale } from '../../context/LocaleContext';
import { tourManifest } from '../../data/tour/manifest';

interface CreditsDialogProps {
  open: boolean;
  onClose: () => void;
}

export function CreditsDialog({ open, onClose }: CreditsDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { t, pick } = useLocale();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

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
      aria-labelledby="credits-modal-title"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = '';
        onClose();
      }}
      className="m-auto max-h-[85dvh] w-[min(94dvw,680px)] rounded-2xl border border-white/15 bg-[#101c1f] p-0 text-[var(--glass-ink)] shadow-2xl"
    >
      <div className="flex flex-col max-h-[85dvh]">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-4">
          <div>
            <h1 id="credits-modal-title" className="text-base font-semibold text-white">
              {t.creditsTitle}
            </h1>
            <p className="mt-1 text-xs text-[var(--glass-muted)]">{t.demoModeTag}</p>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label={t.closePanel}
            autoFocus
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 text-[var(--glass-muted)] transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-4">
          <p className="text-xs leading-relaxed text-[#cfdadc]">{t.creditsIntro}</p>

          <div className="mt-4 divide-y divide-white/10 rounded-xl border border-white/10 bg-black/20">
            {tourManifest.credits.map((credit) => (
              <div key={credit.id} className="flex flex-col gap-1 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white">{credit.assetName}</p>
                  <p className="text-xs text-[var(--glass-muted)]">
                    {credit.author} · {credit.source}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#9eb4b7]">{pick(credit.note)}</p>
                </div>
                <div className="mt-2 flex shrink-0 items-center gap-3 sm:mt-0">
                  <a
                    href={credit.licenseUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="rounded-md border border-white/15 px-2 py-0.5 text-[11px] font-medium text-[var(--brand-accent)] hover:bg-white/10"
                  >
                    {credit.license}
                  </a>
                  <a
                    href={credit.sourceUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1 text-xs text-[#d6e1e2] hover:text-white"
                    aria-label={`${credit.assetName} (${credit.source})`}
                  >
                    <span>Source</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </dialog>
  );
}
