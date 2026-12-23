import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Viewer, Cache, events as coreEvents } from '@photo-sphere-viewer/core';
import {
  VirtualTourPlugin,
  type VirtualTourLink,
  type VirtualTourNode,
} from '@photo-sphere-viewer/virtual-tour-plugin';
import { MarkersPlugin } from '@photo-sphere-viewer/markers-plugin';
import { MapPlugin } from '@photo-sphere-viewer/map-plugin';
import { CompassPlugin } from '@photo-sphere-viewer/compass-plugin';
import { AutorotatePlugin } from '@photo-sphere-viewer/autorotate-plugin';

import '@photo-sphere-viewer/core/index.css';
import '@photo-sphere-viewer/virtual-tour-plugin/index.css';
import '@photo-sphere-viewer/markers-plugin/index.css';
import '@photo-sphere-viewer/map-plugin/index.css';
import '@photo-sphere-viewer/compass-plugin/index.css';

import {
  tourManifest,
  nodeById,
  resolvePanoramaUrl,
  shouldUseMobilePanorama,
  prefersReducedMotion,
} from '../../data/tour/manifest';
import type { Locale, TourHotspotData } from '../../data/tour/schema';
import { useLocale } from '../../context/LocaleContext';

export interface VirtualTourViewerHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
  toggleFullscreen: () => void;
  toggleAutoRotate: () => boolean;
  toggleMap: () => void;
  goToNode: (nodeId: string) => void;
}

interface VirtualTourViewerProps {
  activeNodeId: string;
  onNodeChanged: (nodeId: string, fromNodeId?: string) => void;
  onSelectHotspot: (hotspot: TourHotspotData) => void;
  onFullscreenChange: (isFullscreen: boolean) => void;
  onQualityResolved: (quality: '2k' | '4k') => void;
  onAutoRotateChange: (running: boolean) => void;
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function probeMaxTextureSize(): number | undefined {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return undefined;
    const size = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return size;
  } catch {
    return undefined;
  }
}

function buildMarkersForNode(nodeId: string, locale: Locale) {
  return tourManifest.hotspots
    .filter((hs) => hs.nodeId === nodeId)
    .map((hs) => {
      const title = escapeHtml(hs.title[locale]);
      const badge = locale === 'id' ? 'Info Simulasi' : 'Simulated Info';
      return {
        id: hs.id,
        position: { yaw: hs.yaw, pitch: hs.pitch },
        html: `<button type="button" class="tour-info-marker" aria-label="${title}" title="${title}">i</button>`,
        size: { width: 34, height: 34 },
        anchor: 'center center',
        tooltip: {
          content: `<strong>${title}</strong><br><span style="opacity:.78;font-size:11px">${escapeHtml(badge)}</span>`,
          position: 'top center',
        },
        data: { hotspot: hs },
      };
    });
}

function buildTourNodes(locale: Locale, useMobile: boolean) {
  return tourManifest.nodes.map((node) => {
    const links = tourManifest.links
      .filter((l) => l.fromNodeId === node.id)
      .map((l) => ({
        nodeId: l.toNodeId,
        position: { yaw: l.yaw, pitch: l.pitch },
      }));

    return {
      id: node.id,
      panorama: resolvePanoramaUrl(node, useMobile),
      thumbnail: node.assets.thumbnailUrl,
      name: escapeHtml(node.name[locale]),
      caption: escapeHtml(
        `${String(node.order).padStart(2, '0')} · ${node.name[locale]} — ${node.simulationNote[locale]}`
      ),
      links,
      markers: buildMarkersForNode(node.id, locale),
      map: {
        x: node.floorPlan.x,
        y: node.floorPlan.y,
        tooltip: escapeHtml(`${String(node.order).padStart(2, '0')} · ${node.name[locale]}`),
      },
      defaultYaw: node.defaultView.yaw,
      defaultPitch: node.defaultView.pitch,
      defaultZoomLvl: node.defaultView.zoom,
    };
  });
}

export const VirtualTourViewer = forwardRef<VirtualTourViewerHandle, VirtualTourViewerProps>(
  function VirtualTourViewer(
    {
      activeNodeId,
      onNodeChanged,
      onSelectHotspot,
      onFullscreenChange,
      onQualityResolved,
      onAutoRotateChange,
    },
    ref
  ) {
    const containerRef = useRef<HTMLDivElement>(null);
    const viewerRef = useRef<Viewer | null>(null);
    const vtRef = useRef<VirtualTourPlugin | null>(null);
    const mapRef = useRef<MapPlugin | null>(null);
    const autoRef = useRef<AutorotatePlugin | null>(null);
    const mapOpenRef = useRef(true);
    const useMobileRef = useRef(false);
    const currentNodeIdRef = useRef(activeNodeId);
    const localeRef = useRef<Locale>('id');

    const { locale, t } = useLocale();
    localeRef.current = locale;

    const callbacksRef = useRef({
      onNodeChanged,
      onSelectHotspot,
      onFullscreenChange,
      onQualityResolved,
      onAutoRotateChange,
    });
    callbacksRef.current = {
      onNodeChanged,
      onSelectHotspot,
      onFullscreenChange,
      onQualityResolved,
      onAutoRotateChange,
    };

    const [reloadKey, setReloadKey] = useState(0);
    const [loadError, setLoadError] = useState<'load' | 'webgl' | null>(null);
    const [errorDetail, setErrorDetail] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [devCoords, setDevCoords] = useState<string | null>(null);

    useImperativeHandle(ref, () => ({
      zoomIn: () => {
        const v = viewerRef.current;
        if (v) v.zoom(Math.min(100, v.getZoomLevel() + 14));
      },
      zoomOut: () => {
        const v = viewerRef.current;
        if (v) v.zoom(Math.max(0, v.getZoomLevel() - 14));
      },
      resetView: () => {
        const v = viewerRef.current;
        const node = nodeById.get(currentNodeIdRef.current);
        if (!v || !node) return;
        v.animate({
          yaw: node.defaultView.yaw,
          pitch: node.defaultView.pitch,
          zoom: node.defaultView.zoom,
          speed: prefersReducedMotion() ? 0 : '20rpm',
        });
      },
      toggleFullscreen: () => {
        viewerRef.current?.toggleFullscreen();
      },
      toggleAutoRotate: () => {
        const plugin = autoRef.current;
        if (!plugin) return false;
        plugin.toggle();
        const running = plugin.isEnabled();
        callbacksRef.current.onAutoRotateChange(running);
        return running;
      },
      toggleMap: () => {
        const map = mapRef.current;
        if (!map) return;
        if (mapOpenRef.current) {
          map.close();
          mapOpenRef.current = false;
        } else {
          map.open();
          mapOpenRef.current = true;
        }
      },
      goToNode: (nodeId: string) => {
        if (!nodeById.has(nodeId)) return;
        if (nodeId === currentNodeIdRef.current) return;
        const vt = vtRef.current;
        if (!vt) return;
        setIsLoading(true);
        setLoadError(null);
        vt.setCurrentNode(nodeId);
      },
    }));

    // Initialize Photo Sphere Viewer once (idempotent for React 19 StrictMode).
    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      let disposed = false;
      setLoadError(null);
      setErrorDetail(null);
      setIsLoading(true);

      const maxTex = probeMaxTextureSize();
      const useMobile = shouldUseMobilePanorama(maxTex);
      useMobileRef.current = useMobile;
      callbacksRef.current.onQualityResolved(useMobile ? '2k' : '4k');

      // Tight cache limit prevents excessive GPU/decoded image memory on mid-range devices.
      Cache.enabled = true;
      Cache.ttl = 30;
      Cache.maxItems = useMobile ? 2 : 3;

      const isCompact = window.matchMedia('(max-width: 640px)').matches;
      mapOpenRef.current = !isCompact;
      const startNode = nodeById.get(currentNodeIdRef.current) ?? tourManifest.nodes[0];
      const reduced = prefersReducedMotion();

      let viewer: Viewer;
      try {
        viewer = new Viewer({
          container,
          navbar: false,
          defaultYaw: startNode.defaultView.yaw,
          defaultPitch: startNode.defaultView.pitch,
          defaultZoomLvl: startNode.defaultView.zoom,
          minFov: 32,
          maxFov: 95,
          moveInertia: reduced ? 0 : 0.78,
          mousewheel: true,
          mousemove: true,
          keyboard: 'always',
          loadingTxt: localeRef.current === 'id' ? 'Memuat panorama 360°...' : 'Loading 360° panorama...',
          canvasBackground: '#0d1618',
          rendererParameters: {
            alpha: false,
            antialias: !useMobile,
            powerPreference: 'default',
          },
          plugins: [
            MarkersPlugin,
            [
              AutorotatePlugin,
              {
                autostartDelay: null,
                autorotateSpeed: '0.6rpm',
                autostartOnIdle: false,
              },
            ],
            [
              CompassPlugin,
              {
                size: '72px',
                position: 'top right',
                navigationColor: '#c4834e',
                coneColor: 'rgba(196, 131, 78, 0.35)',
              },
            ],
          [
            MapPlugin,
            {
              imageUrl: tourManifest.floorPlan.imageUrl,
              center: { x: startNode.floorPlan.x, y: startNode.floorPlan.y },
              shape: 'square',
              size: isCompact ? '156px' : '216px',
              position: 'bottom left',
              static: true,
              coneColor: '#c4834e',
              coneSize: isCompact ? 38 : 48,
              pinSize: 28,
              defaultZoom: isCompact ? 26 : 34,
              minZoom: 18,
              maxZoom: 160,
              visibleOnLoad: !isCompact,
              minimizeOnHotspotClick: true,
              buttons: {
                north: false,
                maximize: true,
                close: true,
                reset: true,
              },
            },
          ],
          [
            VirtualTourPlugin,
            {
              dataMode: 'client',
              positionMode: 'manual',
              renderMode: '3d',
              startNodeId: startNode.id,
              nodes: buildTourNodes(localeRef.current, useMobile),
              showLinkTooltip: true,
              linksOnCompass: true,
              map: {
                imageUrl: tourManifest.floorPlan.imageUrl,
                recenter: true,
                size: { width: tourManifest.floorPlan.width, height: tourManifest.floorPlan.height },
              },
              preload: useMobile
                ? false
                : (_node: VirtualTourNode, link: VirtualTourLink) => {
                    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
                    if (conn?.saveData) return false;
                    // Only allow preloading the immediate next area in tour order.
                    const fromNode = nodeById.get(currentNodeIdRef.current);
                    const targetNode = nodeById.get(link.nodeId);
                    return Boolean(fromNode && targetNode && targetNode.order === fromNode.order + 1);
                  },
              transitionOptions: () => ({
                showLoader: true,
                speed: reduced ? 0 : '20rpm',
                effect: 'fade',
                rotation: !reduced,
              }),
              getLinkTooltip: (_content: string, link: VirtualTourLink) => {
                const target = nodeById.get(link.nodeId);
                if (!target) return '';
                const name = escapeHtml(target.name[localeRef.current]);
                const num = String(target.order).padStart(2, '0');
                const thumb = escapeHtml(target.assets.thumbnailUrl);
                return `<div style="display:flex;align-items:center;gap:8px;min-width:140px">
                  <img src="${thumb}" alt="" width="48" height="24" style="border-radius:4px;object-fit:cover;flex-shrink:0" />
                  <div>
                    <div style="font-size:10px;color:#c4834e;font-family:monospace">${num}</div>
                    <div style="font-size:12px;font-weight:600;color:#fff">${name}</div>
                  </div>
                </div>`;
              },
            },
          ],
          ],
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        console.error('[VirtualTourViewer init error]', err);
        setLoadError('webgl');
        setErrorDetail(message);
        setIsLoading(false);
        return () => {
          disposed = true;
        };
      }

      viewerRef.current = viewer;
      const vt = viewer.getPlugin<VirtualTourPlugin>(VirtualTourPlugin);
      const markers = viewer.getPlugin<MarkersPlugin>(MarkersPlugin);
      const map = viewer.getPlugin<MapPlugin>(MapPlugin);
      const auto = viewer.getPlugin<AutorotatePlugin>(AutorotatePlugin);
      vtRef.current = vt;
      mapRef.current = map;
      autoRef.current = auto;

      const onReady = () => {
        if (disposed) return;
        setIsLoading(false);
        const canvas = container.querySelector('canvas');
        if (canvas) {
          canvas.addEventListener('webglcontextlost', onContextLost, false);
        }
      };

      const onContextLost = (ev: Event) => {
        ev.preventDefault();
        if (!disposed) {
          setLoadError('webgl');
          setIsLoading(false);
        }
      };

      const onPanoramaLoaded = () => {
        if (!disposed) {
          setIsLoading(false);
          setLoadError(null);
        }
      };

      const onPanoramaError = () => {
        if (!disposed) {
          setLoadError('load');
          setIsLoading(false);
        }
      };

      const onFullscreen = (e: coreEvents.FullscreenEvent) => {
        if (!disposed) callbacksRef.current.onFullscreenChange(e.fullscreenEnabled);
      };

      const onClick = (e: coreEvents.ClickEvent) => {
        if (
          import.meta.env.DEV &&
          e.data.originalEvent instanceof MouseEvent &&
          e.data.originalEvent.shiftKey
        ) {
          const yawDeg = ((e.data.yaw * 180) / Math.PI).toFixed(1);
          const pitchDeg = ((e.data.pitch * 180) / Math.PI).toFixed(1);
          const text = `"yaw": "${yawDeg}deg", "pitch": "${pitchDeg}deg"`;
          setDevCoords(text);
          navigator.clipboard?.writeText(text).catch(() => {});
          window.setTimeout(() => setDevCoords(null), 4000);
        }
      };

      viewer.addEventListener('ready', onReady, { once: true });
      viewer.addEventListener('panorama-loaded', onPanoramaLoaded);
      viewer.addEventListener('panorama-error', onPanoramaError);
      viewer.addEventListener('fullscreen', onFullscreen);
      viewer.addEventListener('click', onClick);

      vt.addEventListener('node-changed', ({ node, data }) => {
        if (disposed) return;
        setIsLoading(false);
        setLoadError(null);
        currentNodeIdRef.current = node.id;
        const fromId = data.fromNode?.id;
        callbacksRef.current.onNodeChanged(node.id, fromId);
      });

      markers.addEventListener('select-marker', ({ marker }) => {
        if (disposed) return;
        const hotspot = marker.data?.hotspot as TourHotspotData | undefined;
        if (hotspot) callbacksRef.current.onSelectHotspot(hotspot);
      });

      map.addEventListener('view-changed', ({ view }) => {
        if (!disposed) mapOpenRef.current = view !== 'closed';
      });

      auto.addEventListener('autorotate', ({ autorotateEnabled }) => {
        if (!disposed) callbacksRef.current.onAutoRotateChange(autorotateEnabled);
      });

      // Fallback safety timeout if ready event was delayed on slow devices.
      const fallbackTimer = window.setTimeout(() => {
        if (!disposed) setIsLoading(false);
      }, 6000);

      return () => {
        disposed = true;
        window.clearTimeout(fallbackTimer);
        const canvas = container.querySelector('canvas');
        if (canvas) {
          canvas.removeEventListener('webglcontextlost', onContextLost, false);
        }
        try {
          viewer.destroy();
        } catch {
          // Ignore teardown errors during rapid StrictMode remounts.
        }
        viewerRef.current = null;
        vtRef.current = null;
        mapRef.current = null;
        autoRef.current = null;
      };
    }, [reloadKey]);

    // Sync route deep-link changes into VirtualTourPlugin without recreating the viewer.
    useEffect(() => {
      if (activeNodeId === currentNodeIdRef.current) return;
      const vt = vtRef.current;
      if (!vt || !nodeById.has(activeNodeId)) return;
      currentNodeIdRef.current = activeNodeId;
      setIsLoading(true);
      vt.setCurrentNode(activeNodeId);
    }, [activeNodeId]);

    // Refresh node labels/markers in-place when user toggles ID <-> EN.
    useEffect(() => {
      const vt = vtRef.current;
      if (!vt) return;
      for (const node of tourManifest.nodes) {
        try {
          vt.updateNode({
            id: node.id,
            name: escapeHtml(node.name[locale]),
            caption: escapeHtml(
              `${String(node.order).padStart(2, '0')} · ${node.name[locale]} — ${node.simulationNote[locale]}`
            ),
            markers: buildMarkersForNode(node.id, locale),
            map: {
              x: node.floorPlan.x,
              y: node.floorPlan.y,
              tooltip: escapeHtml(`${String(node.order).padStart(2, '0')} · ${node.name[locale]}`),
            },
          });
        } catch {
          // Ignore if viewer is still initializing.
        }
      }
    }, [locale]);

    return (
      <div className="relative h-full w-full overflow-hidden bg-[#0d1618]">
        <div
          ref={containerRef}
          className="h-full w-full"
          aria-label="Interactive 360 degree factory panorama viewer"
        />

        {isLoading && !loadError && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#0d1618]/45 backdrop-blur-[2px]">
            <div className="rounded-xl border border-white/15 bg-[var(--glass-bg)] px-4 py-2.5 text-xs font-medium text-white shadow-lg">
              {t.loadingScene}
            </div>
          </div>
        )}

        {loadError && (
          <div className="absolute inset-0 z-[120] flex items-center justify-center bg-[#0b1315]/92 p-6 text-center backdrop-blur-md">
            <div className="max-w-sm rounded-2xl border border-white/15 bg-[#111e21] p-6 text-white shadow-2xl">
              <h2 className="text-base font-semibold">
                {loadError === 'webgl' ? t.webglLostTitle : t.errorTitle}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--glass-muted)]">
                {loadError === 'webgl' ? t.webglLostDesc : t.errorDesc}
              </p>
              {errorDetail && (
                <pre className="mt-3 max-h-28 overflow-auto rounded-lg bg-black/40 p-2 text-left font-mono-tabular text-[10px] text-amber-300">
                  {errorDetail}
                </pre>
              )}
              <button
                type="button"
                onClick={() => setReloadKey((k) => k + 1)}
                className="mt-5 rounded-full bg-[var(--brand-accent)] px-5 py-2 text-xs font-semibold text-[#111517] transition-colors hover:bg-[var(--brand-accent-hover)] cursor-pointer"
              >
                {t.reloadViewer}
              </button>
            </div>
          </div>
        )}

        {import.meta.env.DEV && devCoords && (
          <div className="pointer-events-none fixed left-1/2 top-20 z-50 -translate-x-1/2 rounded-lg border border-amber-400/40 bg-black/85 px-3 py-1.5 font-mono-tabular text-[11px] text-amber-300">
            Copied: {devCoords}
          </div>
        )}
      </div>
    );
  }
);
