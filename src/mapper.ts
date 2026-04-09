import type { Gpx, GpxParseError, GpxPoint, GpxRoute, GpxTrack, GpxTrackSegment, ParseResult } from './types.ts';

export interface RawPoint {
  lat: string;
  lon: string;
  ele?: string;
  time?: string;
  name?: string;
  desc?: string;
  sym?: string;
  type?: string;
}

export interface RawTrackSegment {
  points: RawPoint[];
}

export interface RawTrack {
  name?: string;
  desc?: string;
  type?: string;
  segments: RawTrackSegment[];
}

export interface RawRoute {
  name?: string;
  desc?: string;
  type?: string;
  points: RawPoint[];
}

export interface RawGpx {
  version: string;
  creator?: string;
  waypoints: RawPoint[];
  tracks: RawTrack[];
  routes: RawRoute[];
}

function mapPoint(
  raw: RawPoint,
  label: string,
): { ok: true; data: GpxPoint } | { ok: false; error: GpxParseError } {
  const lat = raw.lat.trim() === '' ? NaN : Number(raw.lat);
  const lon = raw.lon.trim() === '' ? NaN : Number(raw.lon);

  if (isNaN(lat) || isNaN(lon)) {
    return {
      ok: false,
      error: { message: `Invalid lat/lon on ${label}: lat="${raw.lat}" lon="${raw.lon}"` },
    };
  }

  const point: GpxPoint = { lat, lon };

  if (raw.ele !== undefined) {
    const ele = parseFloat(raw.ele);
    if (!isNaN(ele)) point.ele = ele;
  }

  if (raw.time !== undefined) {
    const d = new Date(raw.time);
    if (!isNaN(d.getTime())) point.time = d;
  }

  if (raw.name !== undefined) point.name = raw.name;
  if (raw.desc !== undefined) point.desc = raw.desc;
  if (raw.sym !== undefined) point.sym = raw.sym;
  if (raw.type !== undefined) point.type = raw.type;

  return { ok: true, data: point };
}

export function mapRawGpx(raw: RawGpx): ParseResult<Gpx> {
  const waypoints: GpxPoint[] = [];
  for (let i = 0; i < raw.waypoints.length; i++) {
    const r = mapPoint(raw.waypoints[i], `wpt[${i}]`);
    if (!r.ok) return r;
    waypoints.push(r.data);
  }

  const tracks: GpxTrack[] = [];
  for (let i = 0; i < raw.tracks.length; i++) {
    const rawTrack = raw.tracks[i];
    const segments: GpxTrackSegment[] = [];
    for (let j = 0; j < rawTrack.segments.length; j++) {
      const points: GpxPoint[] = [];
      for (let k = 0; k < rawTrack.segments[j].points.length; k++) {
        const r = mapPoint(
          rawTrack.segments[j].points[k],
          `trk[${i}]/trkseg[${j}]/trkpt[${k}]`,
        );
        if (!r.ok) return r;
        points.push(r.data);
      }
      segments.push({ points });
    }
    const track: GpxTrack = { segments };
    if (rawTrack.name !== undefined) track.name = rawTrack.name;
    if (rawTrack.desc !== undefined) track.desc = rawTrack.desc;
    if (rawTrack.type !== undefined) track.type = rawTrack.type;
    tracks.push(track);
  }

  const routes: GpxRoute[] = [];
  for (let i = 0; i < raw.routes.length; i++) {
    const rawRoute = raw.routes[i];
    const points: GpxPoint[] = [];
    for (let j = 0; j < rawRoute.points.length; j++) {
      const r = mapPoint(rawRoute.points[j], `rte[${i}]/rtept[${j}]`);
      if (!r.ok) return r;
      points.push(r.data);
    }
    const route: GpxRoute = { points };
    if (rawRoute.name !== undefined) route.name = rawRoute.name;
    if (rawRoute.desc !== undefined) route.desc = rawRoute.desc;
    if (rawRoute.type !== undefined) route.type = rawRoute.type;
    routes.push(route);
  }

  const gpx: Gpx = { version: raw.version, waypoints, tracks, routes };
  if (raw.creator !== undefined) gpx.creator = raw.creator;
  return { ok: true, data: gpx };
}
