import { useEffect, useRef } from 'react';
import { X, MapPin } from 'lucide-react';
import { useLocale } from '../../context/LocaleContext';
import { tourManifest } from '../../data/tour/manifest';
import type { TourNodeData } from '../../data/tour/schema';

interface TourAreaDrawerProps {
  open: boolean;
  currentNodeId: string;
  onSelectNode: (nodeId: string) => void;
  onClose: () => void;
  onOpenCredits: () => void;
}

export function TourAreaDrawer({
  open,
  currentNodeId,
  onSelectNode,
  onClose,
  onOpenCredits,
}: TourAreaDrawerProps) {
  const { t, pick } = useLocale();
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex justify-end" role="dialog" aria-modal="true" aria-label={t.areaList}>
      <button
        type="button"
        aria-label={t.closePanel}
        onClick={onClose}
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px] cursor-pointer"
      />

      <aside className="relative z-10 flex h-full w-full max-w-[360px] flex-col border-l border-white/15 bg-[#0e191c]/95 text-[var(--glass-ink)] shadow-2xl backdrop-blur-xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-white">{t.areaList}</h2>
            <p className="text-[11px] text-[var(--glass-muted)]">{t.simulationBadge}</p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={t.closePanel}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-[var(--glass-muted)] transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3" aria-label={t.areaList}>
          <ul className="space-y-2">
            {tourManifest.nodes.map((node: TourNodeData) => {
              const active = node.id === currentNodeId;
              return (
                <li key={node.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectNode(node.id);
                      onClose();
                    }}
                    aria-current={active ? 'location' : undefined}
                    className={`flex w-full items-center gap-3 rounded-xl border p-2 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[var(--brand-accent)] bg-[var(--brand-accent)]/15'
                        : 'border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.07]'
                    }`}
                  >
                    <img
                      src={node.assets.thumbnailUrl}
                      alt=""
                      width={88}
                      height={44}
                      loading="lazy"
                      className="h-12 w-20 shrink-0 rounded-lg object-cover bg-black/30 aspect-[2/1]"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono-tabular text-[11px] font-medium text-[var(--brand-accent)]">
                          {String(node.order).padStart(2, '0')}
                        </span>
                        <span className="truncate text-[11px] text-[var(--glass-muted)]">
                          {pick(node.category)}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-sm font-medium text-white">
                        {pick(node.name)}
                      </p>
                    </div>
                    {active && (
                      <MapPin className="h-4 w-4 shrink-0 text-[var(--brand-accent)]" aria-hidden="true" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-white/10 p-4">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenCredits();
            }}
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-[#d9e4e5] transition-colors hover:bg-white/10 cursor-pointer"
          >
            {t.viewCreditsLink}
          </button>
        </div>
      </aside>
    </div>
  );
}
