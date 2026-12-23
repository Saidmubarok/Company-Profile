import { useRef, useState } from 'react';
import { Link } from 'react-router';
import {
  ArrowLeft,
  ChevronLeft,
  Compass,
  Info,
  List,
  Maximize2,
  Minimize2,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Share2,
  Check,
} from 'lucide-react';
import { useLocale } from '../context/LocaleContext';
import { useTourNavigation } from '../hooks/useTourNavigation';
import { VirtualTourViewer, type VirtualTourViewerHandle } from '../components/tour/VirtualTourViewer';
import { TourAreaDrawer } from '../components/tour/TourAreaDrawer';
import { InfoHotspotModal } from '../components/tour/InfoHotspotModal';
import { CreditsDialog } from '../components/tour/CreditsDialog';
import { LocaleToggle } from '../components/common/LocaleToggle';
import type { TourHotspotData } from '../data/tour/schema';
import { tourManifest } from '../data/tour/manifest';

export default function VirtualTourPage() {
  const { t, pick } = useLocale();
  const viewerRef = useRef<VirtualTourViewerHandle>(null);

  const {
    currentNode,
    currentNodeId,
    previousNode,
    canGoBack,
    recordNodeChange,
    navigateToNode,
    goBackArea,
  } = useTourNavigation();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [creditsOpen, setCreditsOpen] = useState(false);
  const [activeHotspot, setActiveHotspot] = useState<TourHotspotData | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isAutoRotating, setIsAutoRotating] = useState(false);
  const [quality, setQuality] = useState<'2k' | '4k'>('4k');
  const [copiedLink, setCopiedLink] = useState(false);
  const [infoVisible, setInfoVisible] = useState(false);

  const handleCopyLink = () => {
    const url = window.location.href;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 1800);
  };

  const handleBackPrevious = () => {
    const prevId = goBackArea();
    if (prevId) {
      viewerRef.current?.goToNode(prevId);
    }
  };

  const handleSelectArea = (nodeId: string) => {
    navigateToNode(nodeId);
    viewerRef.current?.goToNode(nodeId);
  };

  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-[#0d1618] select-none">
      {/* Main 360° Canvas */}
      <VirtualTourViewer
        ref={viewerRef}
        activeNodeId={currentNodeId}
        onNodeChanged={recordNodeChange}
        onSelectHotspot={setActiveHotspot}
        onFullscreenChange={setIsFullscreen}
        onQualityResolved={setQuality}
        onAutoRotateChange={setIsAutoRotating}
      />

      {/* Top Overlay Navigation Bar */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-start justify-between gap-3 p-3 sm:p-4">
        <div className="pointer-events-auto flex min-w-0 items-center gap-2 rounded-2xl border border-white/15 bg-[var(--glass-bg)] p-1.5 pr-3 text-white shadow-xl backdrop-blur-md">
          <Link
            to="/"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium text-[#dce5e6] transition-colors hover:bg-white/10 hover:text-white"
            aria-label={t.backToHome}
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{t.backToHome}</span>
          </Link>

          <span className="h-5 w-px bg-white/15" aria-hidden="true" />

          <div className="min-w-0 py-0.5">
            <div className="flex items-center gap-2">
              <span className="font-mono-tabular text-[11px] font-medium text-[var(--brand-accent)]">
                {String(currentNode.order).padStart(2, '0')}/{String(tourManifest.nodes.length).padStart(2, '0')}
              </span>
              <h1 className="truncate text-xs font-semibold sm:text-sm">{pick(currentNode.name)}</h1>
            </div>
            <p className="hidden truncate text-[11px] text-[var(--glass-muted)] md:block">
              <span>{t.simulationBadge}</span>
              <span className="hidden lg:inline">
                {' '}· {quality === '2k' ? t.adaptiveQuality2k : t.adaptiveQuality4k}
              </span>
            </p>
          </div>
        </div>

        <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">
          <div className="hidden sm:block">
            <LocaleToggle variant="dark" />
          </div>

          <button
            type="button"
            onClick={() => setInfoVisible((v) => !v)}
            aria-pressed={infoVisible}
            aria-label={t.simulationBannerTitle}
            title={t.simulationBannerTitle}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[var(--glass-bg)] text-white shadow-lg backdrop-blur-md transition-colors hover:bg-[var(--glass-bg-hover)] cursor-pointer"
          >
            <Info className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            aria-label={t.copyLink}
            title={copiedLink ? t.linkCopied : t.copyLink}
            className="hidden h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[var(--glass-bg)] text-white shadow-lg backdrop-blur-md transition-colors hover:bg-[var(--glass-bg-hover)] sm:flex cursor-pointer"
          >
            {copiedLink ? (
              <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            ) : (
              <Share2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => viewerRef.current?.toggleFullscreen()}
            aria-label={isFullscreen ? t.exitFullscreen : t.fullscreen}
            title={isFullscreen ? t.exitFullscreen : t.fullscreen}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[var(--glass-bg)] text-white shadow-lg backdrop-blur-md transition-colors hover:bg-[var(--glass-bg-hover)] cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={t.areaList}
            title={t.areaList}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[var(--brand-accent)] px-3 text-xs font-semibold text-[#111517] shadow-lg transition-colors hover:bg-[var(--brand-accent-hover)] cursor-pointer"
          >
            <List className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{t.areaList}</span>
          </button>
        </div>
      </header>

      {/* Collapsible Scene Summary Card */}
      {infoVisible && (
        <section
          aria-label={t.simulationBannerTitle}
          className="fixed left-3 right-3 top-16 z-20 max-w-sm rounded-2xl border border-white/15 bg-[var(--glass-bg)] p-4 text-white shadow-2xl backdrop-blur-xl sm:left-4 sm:right-auto sm:top-[72px]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--brand-accent)]">
              {t.demoModeTag}
            </span>
            <div className="sm:hidden">
              <LocaleToggle variant="dark" />
            </div>
          </div>
          <h2 className="mt-1.5 text-sm font-semibold">{pick(currentNode.name)}</h2>
          <p className="mt-1 text-xs leading-relaxed text-[#cfdadc]">{pick(currentNode.summary)}</p>
          <p className="mt-2 rounded-lg border border-white/10 bg-black/25 px-2.5 py-1.5 text-[11px] text-[var(--glass-muted)]">
            {pick(currentNode.simulationNote)}
          </p>
          <button
            type="button"
            onClick={() => setCreditsOpen(true)}
            className="mt-2.5 text-[11px] font-medium text-[var(--brand-accent)] underline underline-offset-4 hover:text-white cursor-pointer"
          >
            {t.viewCreditsLink}
          </button>
        </section>
      )}

      {/* Subtle Bottom Center Simulation Badge & Back History Button */}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex flex-col items-center gap-2 px-16 sm:bottom-5 sm:px-3">
        {canGoBack && previousNode && (
          <button
            type="button"
            onClick={handleBackPrevious}
            title={`${t.previousAreaTooltip} ${pick(previousNode.name)}`}
            className="pointer-events-auto inline-flex max-w-full items-center gap-1.5 truncate rounded-full border border-white/15 bg-[var(--glass-bg)] px-3.5 py-2 text-xs font-medium text-white shadow-lg backdrop-blur-md transition-colors hover:border-[var(--brand-accent)] hover:bg-[var(--glass-bg-hover)] cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5 shrink-0 text-[var(--brand-accent)]" aria-hidden="true" />
            <span className="truncate">
              {t.backToPrevArea}: {pick(previousNode.name)}
            </span>
          </button>
        )}

        <div className="hidden items-center gap-2 rounded-full border border-white/12 bg-black/50 px-3 py-1 text-[11px] text-[var(--glass-muted)] backdrop-blur-sm lg:flex">
          <Compass className="h-3 w-3 text-[var(--brand-accent)]" aria-hidden="true" />
          <span>{t.keyboardHint}</span>
        </div>
      </div>

      {/* Bottom Right Viewer Controls (Zoom, Reset, Auto-Rotate) */}
      <div
        className="fixed bottom-4 right-3 z-20 flex flex-col gap-1.5 sm:bottom-5 sm:right-5"
        role="toolbar"
        aria-label="Viewer camera controls"
      >
        <button
          type="button"
          onClick={() => viewerRef.current?.zoomIn()}
          aria-label={t.zoomIn}
          title={t.zoomIn}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-[var(--glass-bg)] text-white shadow-lg backdrop-blur-md transition-colors hover:bg-[var(--glass-bg-hover)] sm:h-10 sm:w-10 cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => viewerRef.current?.zoomOut()}
          aria-label={t.zoomOut}
          title={t.zoomOut}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-[var(--glass-bg)] text-white shadow-lg backdrop-blur-md transition-colors hover:bg-[var(--glass-bg-hover)] sm:h-10 sm:w-10 cursor-pointer"
        >
          <Minus className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => viewerRef.current?.resetView()}
          aria-label={t.resetView}
          title={t.resetView}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-[var(--glass-bg)] text-white shadow-lg backdrop-blur-md transition-colors hover:bg-[var(--glass-bg-hover)] sm:h-10 sm:w-10 cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => viewerRef.current?.toggleAutoRotate()}
          aria-label={t.autoRotateStart}
          aria-pressed={isAutoRotating}
          title={isAutoRotating ? t.autoRotateStop : t.autoRotateStart}
          className={`flex h-11 w-11 items-center justify-center rounded-xl border shadow-lg backdrop-blur-md transition-colors sm:h-10 sm:w-10 cursor-pointer ${
            isAutoRotating
              ? 'border-[var(--brand-accent)] bg-[var(--brand-accent)] text-[#111517]'
              : 'border-white/15 bg-[var(--glass-bg)] text-white hover:bg-[var(--glass-bg-hover)]'
          }`}
        >
          {isAutoRotating ? (
            <Pause className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Play className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Drawers & Accessible Native Dialogs */}
      <TourAreaDrawer
        open={drawerOpen}
        currentNodeId={currentNodeId}
        onSelectNode={handleSelectArea}
        onClose={() => setDrawerOpen(false)}
        onOpenCredits={() => setCreditsOpen(true)}
      />

      <InfoHotspotModal hotspot={activeHotspot} onClose={() => setActiveHotspot(null)} />

      <CreditsDialog open={creditsOpen} onClose={() => setCreditsOpen(false)} />
    </main>
  );
}
