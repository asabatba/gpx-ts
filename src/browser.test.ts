// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { parse, parseSync } from './browser.ts';
import {
  BAD_ELE_GPX,
  BAD_TIME_GPX,
  INVALID_XML,
  MINIMAL_GPX,
  MISSING_LAT_GPX,
  MULTI_GPX,
  ROUTE_GPX,
  TRACK_GPX,
  WAYPOINT_GPX,
} from './__fixtures__/index.ts';

describe('parseSync (browser)', () => {
  it('parses a minimal GPX', () => {
    const result = parseSync(MINIMAL_GPX);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.version).toBe('1.1');
    expect(result.data.creator).toBe('test-creator');
    expect(result.data.waypoints).toEqual([]);
    expect(result.data.tracks).toEqual([]);
    expect(result.data.routes).toEqual([]);
  });

  it('parses a waypoint with all fields', () => {
    const result = parseSync(WAYPOINT_GPX);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const wpt = result.data.waypoints[0];
    expect(wpt.lat).toBe(47.123);
    expect(wpt.lon).toBe(8.456);
    expect(wpt.ele).toBe(450);
    expect(wpt.time).toEqual(new Date('2024-01-15T10:30:00Z'));
    expect(wpt.name).toBe('Test Point');
    expect(wpt.desc).toBe('A test waypoint');
    expect(wpt.sym).toBe('Flag');
    expect(wpt.type).toBe('user');
  });

  it('parses a track', () => {
    const result = parseSync(TRACK_GPX);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const trk = result.data.tracks[0];
    expect(trk.name).toBe('Test Track');
    expect(trk.desc).toBe('A test track');
    expect(trk.type).toBe('hiking');
    expect(trk.segments).toHaveLength(1);
    expect(trk.segments[0].points).toHaveLength(2);
    expect(trk.segments[0].points[0].lat).toBe(47.1);
    expect(trk.segments[0].points[0].ele).toBe(400);
  });

  it('parses a route', () => {
    const result = parseSync(ROUTE_GPX);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const rte = result.data.routes[0];
    expect(rte.name).toBe('Test Route');
    expect(rte.points).toHaveLength(2);
    expect(rte.points[0].lat).toBe(47.3);
    expect(rte.points[1].name).toBe('End');
  });

  it('parses GPX with waypoints, tracks, and routes', () => {
    const result = parseSync(MULTI_GPX);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.waypoints).toHaveLength(1);
    expect(result.data.tracks).toHaveLength(1);
    expect(result.data.routes).toHaveLength(1);
  });

  it('returns error for invalid XML', () => {
    const result = parseSync(INVALID_XML);
    expect(result.ok).toBe(false);
  });

  it('returns error when lat is missing', () => {
    const result = parseSync(MISSING_LAT_GPX);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.message).toMatch(/lat/i);
  });

  it('omits time when value is invalid (parse succeeds)', () => {
    const result = parseSync(BAD_TIME_GPX);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.waypoints[0].time).toBeUndefined();
  });

  it('omits ele when value is invalid (parse succeeds)', () => {
    const result = parseSync(BAD_ELE_GPX);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.waypoints[0].ele).toBeUndefined();
  });
});

describe('parse (browser)', () => {
  it('resolves to same result as parseSync', async () => {
    const sync = parseSync(WAYPOINT_GPX);
    const async_ = await parse(WAYPOINT_GPX);
    expect(async_).toEqual(sync);
  });
});
