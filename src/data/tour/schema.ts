export type Locale = 'id' | 'en';

export interface LocalizedText {
  id: string;
  en: string;
}

export type TourAdapterType = 'equirectangular' | 'equirectangular-tiles';

export interface TourNodeAssets {
  sourceType: 'demo' | 'production';
  adapterType: TourAdapterType;
  panoramaUrl: string;
  mobilePanoramaUrl: string;
  thumbnailUrl: string;
  creditId: string;
  isPlaceholder: boolean;
}

export interface TourDefaultView {
  yaw: string;
  pitch: string;
  zoom: number;
}

export interface TourFloorPlanPoint {
  x: number;
  y: number;
  headingOffsetDeg: number;
}

export interface TourNodeData {
  id: string;
  order: number;
  category: LocalizedText;
  name: LocalizedText;
  summary: LocalizedText;
  simulationNote: LocalizedText;
  highlights: LocalizedText[];
  assets: TourNodeAssets;
  defaultView: TourDefaultView;
  floorPlan: TourFloorPlanPoint;
}

export interface TourLinkData {
  id: string;
  fromNodeId: string;
  toNodeId: string;
  yaw: string;
  pitch: string;
  label?: LocalizedText;
}

export interface TourHotspotData {
  id: string;
  nodeId: string;
  yaw: string;
  pitch: string;
  kind: 'machine' | 'process' | 'safety' | 'quality';
  title: LocalizedText;
  description: LocalizedText;
  details: LocalizedText[];
  isSimulation: boolean;
}

export interface TourFloorPlanConfig {
  id: string;
  imageUrl: string;
  width: number;
  height: number;
  isPlaceholder: boolean;
  label: LocalizedText;
}

export interface TourAssetCredit {
  id: string;
  assetName: string;
  author: string;
  source: string;
  sourceUrl: string;
  license: string;
  licenseUrl: string;
  note: LocalizedText;
}

export interface TourManifest {
  mode: 'demo' | 'production';
  startNodeId: string;
  floorPlan: TourFloorPlanConfig;
  nodes: TourNodeData[];
  links: TourLinkData[];
  hotspots: TourHotspotData[];
  credits: TourAssetCredit[];
}
