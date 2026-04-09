import { mapRawGpx, type RawGpx, type RawPoint, type RawRoute, type RawTrack } from './mapper.ts';
import type { Gpx, ParseResult } from './types.ts';

function getDirectChild(parent: Element, localName: string): Element | undefined {
  return Array.from(parent.children).find((el) => el.localName === localName);
}

function getDirectText(parent: Element, localName: string): string | undefined {
  const el = getDirectChild(parent, localName);
  if (!el) return undefined;
  return el.textContent ?? undefined;
}

function parsePoint(el: Element): RawPoint {
  return {
    lat: el.getAttribute('lat') ?? '',
    lon: el.getAttribute('lon') ?? '',
    ele: getDirectText(el, 'ele'),
    time: getDirectText(el, 'time'),
    name: getDirectText(el, 'name'),
    desc: getDirectText(el, 'desc'),
    sym: getDirectText(el, 'sym'),
    type: getDirectText(el, 'type'),
  };
}

function buildRawGpx(doc: Document): RawGpx {
  const gpxEl = doc.documentElement;

  const waypoints: RawPoint[] = Array.from(gpxEl.children)
    .filter((el) => el.localName === 'wpt')
    .map(parsePoint);

  const tracks: RawTrack[] = Array.from(gpxEl.children)
    .filter((el) => el.localName === 'trk')
    .map((trkEl) => ({
      name: getDirectText(trkEl, 'name'),
      desc: getDirectText(trkEl, 'desc'),
      type: getDirectText(trkEl, 'type'),
      segments: Array.from(trkEl.children)
        .filter((el) => el.localName === 'trkseg')
        .map((segEl) => ({
          points: Array.from(segEl.children)
            .filter((el) => el.localName === 'trkpt')
            .map(parsePoint),
        })),
    }));

  const routes: RawRoute[] = Array.from(gpxEl.children)
    .filter((el) => el.localName === 'rte')
    .map((rteEl) => ({
      name: getDirectText(rteEl, 'name'),
      desc: getDirectText(rteEl, 'desc'),
      type: getDirectText(rteEl, 'type'),
      points: Array.from(rteEl.children)
        .filter((el) => el.localName === 'rtept')
        .map(parsePoint),
    }));

  return {
    version: gpxEl.getAttribute('version') ?? '',
    creator: gpxEl.getAttribute('creator') ?? undefined,
    waypoints,
    tracks,
    routes,
  };
}

export function parseSync(xml: string): ParseResult<Gpx> {
  try {
    const domParser = new DOMParser();
    const doc = domParser.parseFromString(xml, 'text/xml');
    const parseError = doc.querySelector('parsererror');
    if (parseError) {
      return {
        ok: false,
        error: { message: `XML parse error: ${parseError.textContent?.trim()}` },
      };
    }
    return mapRawGpx(buildRawGpx(doc));
  } catch (cause) {
    return { ok: false, error: { message: 'Failed to parse XML', cause } };
  }
}

export async function parse(xml: string): Promise<ParseResult<Gpx>> {
  return parseSync(xml);
}
