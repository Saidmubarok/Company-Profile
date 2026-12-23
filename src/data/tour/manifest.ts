import type { TourNodeData, TourAssetCredit } from './schema';
import nodesRaw from './nodes.json';
import linksRaw from './links.json';
import hotspotsRaw from './hotspots.json';
import floorPlanRaw from './floorplan.json';
import creditsRaw from './credits.json';
import type { TourLinkData, TourHotspotData, TourFloorPlanConfig, TourManifest } from './schema';

export const tourManifest: TourManifest = {
  mode: 'demo',
  startNodeId: 'factory-entrance',
  floorPlan: floorPlanRaw as TourFloorPlanConfig,
  nodes: (nodesRaw as TourNodeData[]).slice().sort((a, b) => a.order - b.order),
  links: linksRaw as TourLinkData[],
  hotspots: hotspotsRaw as TourHotspotData[],
  credits: creditsRaw as TourAssetCredit[],
};

export const nodeById = new Map<string, TourNodeData>(
  tourManifest.nodes.map((node) => [node.id, node])
);

export const creditById = new Map<string, TourAssetCredit>(
  tourManifest.credits.map((credit) => [credit.id, credit])
);

/**
 * Only allow relative local paths or explicit https:// URLs for asset references
 * so accidental javascript:/data: URLs cannot sneak in through JSON edits.
 */
export function isSafeAssetUrl(url: string): boolean {
  if (url.startsWith('/') && !url.startsWith('//')) {
    return true;
  }
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function resolvePanoramaUrl(node: TourNodeData, preferMobile: boolean): string {
  const candidate = preferMobile ? node.assets.mobilePanoramaUrl : node.assets.panoramaUrl;
  return isSafeAssetUrl(candidate) ? candidate : node.assets.panoramaUrl;
}

export function shouldUseMobilePanorama(maxTextureSize?: number): boolean {
  if (typeof window === 'undefined') return false;
  const isSmallViewport = window.matchMedia('(max-width: 820px)').matches;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  const saveData = Boolean(conn?.saveData);
  const slowNet = conn?.effectiveType === '2g' || conn?.effectiveType === 'slow-2g' || conn?.effectiveType === '3g';
  const lowGpu = typeof maxTextureSize === 'number' && maxTextureSize > 0 && maxTextureSize < 4096;
  return isSmallViewport || saveData || slowNet || lowGpu;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
