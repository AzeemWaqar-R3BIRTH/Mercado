import type { GrowthServiceNode, ServicePresetId } from '../data/proposalData';

export interface ConduitPair {
  fromId: string;
  toId: string;
  key: string;
}

export function filterServiceNodes(
  services: GrowthServiceNode[],
  preset: ServicePresetId,
): GrowthServiceNode[] {
  if (preset === 'all') return services;
  return services.filter((service) => service.category === preset);
}

export function buildUniqueConduitPairs(services: GrowthServiceNode[]): ConduitPair[] {
  const knownIds = new Set(services.map((s) => s.id));
  const seen = new Set<string>();
  const pairs: ConduitPair[] = [];

  for (const service of services) {
    for (const targetId of service.connections) {
      if (!knownIds.has(targetId) || targetId === service.id) continue;
      const ordered = service.id < targetId
        ? [service.id, targetId]
        : [targetId, service.id];
      const key = `${ordered[0]}::${ordered[1]}`;
      if (!seen.has(key)) {
        seen.add(key);
        pairs.push({ fromId: ordered[0], toId: ordered[1], key });
      }
    }
  }
  return pairs;
}

export function isConduitActive(
  pair: ConduitPair,
  visibleIds: Set<string>,
  selectedId: string | null,
): boolean {
  if (!visibleIds.has(pair.fromId) || !visibleIds.has(pair.toId)) {
    return false;
  }
  if (!selectedId) return true;
  return pair.fromId === selectedId || pair.toId === selectedId;
}

export function computeNodeWorldPosition(
  service: GrowthServiceNode,
  explodeFactor: number,
): { x: number; y: number; z: number } {
  const clampedExplode = Math.max(0, Math.min(1, Number.isFinite(explodeFactor) ? explodeFactor : 0));
  const rad = (service.orbitAngleDeg * Math.PI) / 180;
  const radius = service.orbitRadius + clampedExplode * 1.9;
  const y = service.heightOffset * (1 + clampedExplode * 1.15) + 0.95;
  return {
    x: Math.cos(rad) * radius,
    y,
    z: Math.sin(rad) * radius,
  };
}
