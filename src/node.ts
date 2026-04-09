import { XMLParser } from 'fast-xml-parser';
import { mapRawGpx, type RawGpx, type RawPoint, type RawRoute, type RawTrack } from './mapper.ts';
import type { Gpx, ParseResult } from './types.ts';

const ARRAY_TAGS = new Set(['wpt', 'trk', 'rte', 'trkseg', 'trkpt', 'rtept']);

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  isArray: (name) => ARRAY_TAGS.has(name),
});

function toStr(v: unknown): string | undefined {
  if (v === undefined || v === null) return undefined;
  return String(v);
}

function buildRawPoint(p: Record<string, unknown>): RawPoint {
  return {
    lat: String(p['@_lat'] ?? ''),
    lon: String(p['@_lon'] ?? ''),
    ele: toStr(p['ele']),
    time: toStr(p['time']),
    name: toStr(p['name']),
    desc: toStr(p['desc']),
    sym: toStr(p['sym']),
    type: toStr(p['type']),
  };
}

function buildRawGpx(parsed: Record<string, unknown>): RawGpx {
  const gpx = (parsed['gpx'] ?? {}) as Record<string, unknown>;

  const waypoints: RawPoint[] = ((gpx['wpt'] ?? []) as Record<string, unknown>[]).map(buildRawPoint);

  const tracks: RawTrack[] = ((gpx['trk'] ?? []) as Record<string, unknown>[]).map((t) => ({
    name: toStr(t['name']),
    desc: toStr(t['desc']),
    type: toStr(t['type']),
    segments: ((t['trkseg'] ?? []) as Record<string, unknown>[]).map((seg) => ({
      points: ((seg['trkpt'] ?? []) as Record<string, unknown>[]).map(buildRawPoint),
    })),
  }));

  const routes: RawRoute[] = ((gpx['rte'] ?? []) as Record<string, unknown>[]).map((r) => ({
    name: toStr(r['name']),
    desc: toStr(r['desc']),
    type: toStr(r['type']),
    points: ((r['rtept'] ?? []) as Record<string, unknown>[]).map(buildRawPoint),
  }));

  return {
    version: String(gpx['@_version'] ?? ''),
    creator: toStr(gpx['@_creator']),
    waypoints,
    tracks,
    routes,
  };
}

export function parseSync(xml: string): ParseResult<Gpx> {
  try {
    const parsed = parser.parse(xml) as Record<string, unknown>;
    if (!('gpx' in parsed)) {
      return { ok: false, error: { message: 'No <gpx> root element found' } };
    }
    return mapRawGpx(buildRawGpx(parsed));
  } catch (cause) {
    return { ok: false, error: { message: 'Failed to parse XML', cause } };
  }
}

export async function parse(xml: string): Promise<ParseResult<Gpx>> {
  return parseSync(xml);
}
