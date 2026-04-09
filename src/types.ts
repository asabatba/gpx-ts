export type ParseResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: GpxParseError };

export interface GpxParseError {
  message: string;
  cause?: unknown;
}

export interface GpxPoint {
  lat: number;
  lon: number;
  ele?: number;
  time?: Date;
  name?: string;
  desc?: string;
  sym?: string;
  type?: string;
}

export interface GpxTrackSegment {
  points: GpxPoint[];
}

export interface GpxTrack {
  name?: string;
  desc?: string;
  type?: string;
  segments: GpxTrackSegment[];
}

export interface GpxRoute {
  name?: string;
  desc?: string;
  type?: string;
  points: GpxPoint[];
}

export interface Gpx {
  version: string;
  creator?: string;
  waypoints: GpxPoint[];
  tracks: GpxTrack[];
  routes: GpxRoute[];
}
