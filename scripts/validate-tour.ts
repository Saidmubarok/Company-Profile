import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const tourDir = path.join(root, 'src', 'data', 'tour');
const publicDir = path.join(root, 'public');

function readJson<T>(filename: string): T {
  const raw = fs.readFileSync(path.join(tourDir, filename), 'utf-8');
  return JSON.parse(raw) as T;
}

function isSafeUrl(url: string): boolean {
  if (url.startsWith('/') && !url.startsWith('//')) return true;
  try {
    return new URL(url).protocol === 'https:';
  } catch {
    return false;
  }
}

function assertFileExists(publicPath: string, label: string, errors: string[]): void {
  if (!publicPath.startsWith('/')) return;
  const full = path.join(publicDir, publicPath.slice(1));
  if (!fs.existsSync(full)) {
    errors.push(`Missing public asset for ${label}: ${publicPath}`);
  }
}

const errors: string[] = [];

const nodes = readJson<Array<{
  id: string;
  order: number;
  assets: {
    panoramaUrl: string;
    mobilePanoramaUrl: string;
    thumbnailUrl: string;
    creditId: string;
  };
  floorPlan: { x: number; y: number };
}>>('nodes.json');

const links = readJson<Array<{
  id: string;
  fromNodeId: string;
  toNodeId: string;
  yaw: string;
  pitch: string;
}>>('links.json');

const hotspots = readJson<Array<{
  id: string;
  nodeId: string;
  isSimulation: boolean;
}>>('hotspots.json');

const floorplan = readJson<{
  imageUrl: string;
  width: number;
  height: number;
}>('floorplan.json');

const credits = readJson<Array<{
  id: string;
  sourceUrl: string;
  licenseUrl: string;
}>>('credits.json');

const nodeIds = new Set<string>();
const creditIds = new Set(credits.map((c) => c.id));

if (!isSafeUrl(floorplan.imageUrl)) {
  errors.push(`Unsafe floorplan URL: ${floorplan.imageUrl}`);
}
assertFileExists(floorplan.imageUrl, 'floorplan', errors);

for (const c of credits) {
  if (!isSafeUrl(c.sourceUrl) || !isSafeUrl(c.licenseUrl)) {
    errors.push(`Unsafe credit URL in ${c.id}`);
  }
}

for (const n of nodes) {
  if (nodeIds.has(n.id)) errors.push(`Duplicate node id: ${n.id}`);
  nodeIds.add(n.id);

  if (!creditIds.has(n.assets.creditId)) {
    errors.push(`Node ${n.id} references unknown creditId: ${n.assets.creditId}`);
  }

  for (const [k, u] of [
    ['panoramaUrl', n.assets.panoramaUrl],
    ['mobilePanoramaUrl', n.assets.mobilePanoramaUrl],
    ['thumbnailUrl', n.assets.thumbnailUrl],
  ]) {
    if (!isSafeUrl(u)) errors.push(`Unsafe ${k} in node ${n.id}: ${u}`);
    assertFileExists(u, `${n.id}.${k}`, errors);
  }

  if (n.floorPlan.x < 0 || n.floorPlan.x > floorplan.width || n.floorPlan.y < 0 || n.floorPlan.y > floorplan.height) {
    errors.push(`Node ${n.id} floorPlan coordinate (${n.floorPlan.x}, ${n.floorPlan.y}) out of bounds`);
  }
}

const edgeSet = new Set<string>();
for (const l of links) {
  if (!nodeIds.has(l.fromNodeId)) errors.push(`Link ${l.id} has unknown fromNodeId: ${l.fromNodeId}`);
  if (!nodeIds.has(l.toNodeId)) errors.push(`Link ${l.id} has unknown toNodeId: ${l.toNodeId}`);
  if (l.fromNodeId === l.toNodeId) errors.push(`Link ${l.id} is a self-loop`);
  edgeSet.add(`${l.fromNodeId}->${l.toNodeId}`);
}

for (const l of links) {
  if (!edgeSet.has(`${l.toNodeId}->${l.fromNodeId}`)) {
    errors.push(`Link ${l.id} (${l.fromNodeId} -> ${l.toNodeId}) is missing reverse link for two-way navigation`);
  }
}

for (const n of nodes) {
  const outgoing = links.filter((l) => l.fromNodeId === n.id).length;
  if (outgoing === 0) errors.push(`Node ${n.id} has no outgoing links`);
}

const hsIds = new Set<string>();
for (const hs of hotspots) {
  if (hsIds.has(hs.id)) errors.push(`Duplicate hotspot id: ${hs.id}`);
  hsIds.add(hs.id);
  if (!nodeIds.has(hs.nodeId)) errors.push(`Hotspot ${hs.id} references unknown nodeId: ${hs.nodeId}`);
}

if (errors.length > 0) {
  console.error('Tour validation FAILED:\n- ' + errors.join('\n- '));
  process.exit(1);
}

console.log(
  `Tour validation PASSED: ${nodes.length} nodes, ${links.length} links (all bidirectional), ${hotspots.length} info hotspots, ${credits.length} verified credits.`
);
