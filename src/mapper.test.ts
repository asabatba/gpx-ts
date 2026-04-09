import { describe, expect, it } from 'vitest';
import { mapRawGpx, type RawGpx } from './mapper.ts';

const BASE: RawGpx = {
  version: '1.1',
  creator: 'test',
  waypoints: [],
  tracks: [],
  routes: [],
};

describe('mapRawGpx', () => {
  it('maps a minimal RawGpx to Gpx', () => {
    const result = mapRawGpx(BASE);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.version).toBe('1.1');
    expect(result.data.creator).toBe('test');
    expect(result.data.waypoints).toEqual([]);
    expect(result.data.tracks).toEqual([]);
    expect(result.data.routes).toEqual([]);
  });

  it('maps a waypoint with all fields', () => {
    const raw: RawGpx = {
      ...BASE,
      waypoints: [{
        lat: '47.123', lon: '8.456',
        ele: '450',
        time: '2024-01-15T10:30:00Z',
        name: 'Test Point',
        desc: 'A waypoint',
        sym: 'Flag',
        type: 'user',
      }],
    };
    const result = mapRawGpx(raw);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const wpt = result.data.waypoints[0];
    expect(wpt.lat).toBe(47.123);
    expect(wpt.lon).toBe(8.456);
    expect(wpt.ele).toBe(450);
    expect(wpt.time).toEqual(new Date('2024-01-15T10:30:00Z'));
    expect(wpt.name).toBe('Test Point');
    expect(wpt.desc).toBe('A waypoint');
    expect(wpt.sym).toBe('Flag');
    expect(wpt.type).toBe('user');
  });

  it('returns error when lat is missing', () => {
    const raw: RawGpx = {
      ...BASE,
      waypoints: [{ lat: '', lon: '8.456' }],
    };
    const result = mapRawGpx(raw);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.message).toMatch(/wpt\[0\]/);
  });

  it('returns error when lon is missing', () => {
    const raw: RawGpx = {
      ...BASE,
      waypoints: [{ lat: '47.1', lon: '' }],
    };
    const result = mapRawGpx(raw);
    expect(result.ok).toBe(false);
  });

  it('omits ele when value is not a number', () => {
    const raw: RawGpx = {
      ...BASE,
      waypoints: [{ lat: '47.1', lon: '8.4', ele: 'nope' }],
    };
    const result = mapRawGpx(raw);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.waypoints[0].ele).toBeUndefined();
  });

  it('omits time when value is not a valid date', () => {
    const raw: RawGpx = {
      ...BASE,
      waypoints: [{ lat: '47.1', lon: '8.4', time: 'not-a-date' }],
    };
    const result = mapRawGpx(raw);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.waypoints[0].time).toBeUndefined();
  });

  it('maps a track with segments and points', () => {
    const raw: RawGpx = {
      ...BASE,
      tracks: [{
        name: 'My Track',
        desc: 'desc',
        type: 'hiking',
        segments: [{
          points: [
            { lat: '47.1', lon: '8.4', ele: '400' },
            { lat: '47.2', lon: '8.5' },
          ],
        }],
      }],
    };
    const result = mapRawGpx(raw);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const trk = result.data.tracks[0];
    expect(trk.name).toBe('My Track');
    expect(trk.segments).toHaveLength(1);
    expect(trk.segments[0].points).toHaveLength(2);
    expect(trk.segments[0].points[0].lat).toBe(47.1);
    expect(trk.segments[0].points[0].ele).toBe(400);
    expect(trk.segments[0].points[1].ele).toBeUndefined();
  });

  it('returns error when a trkpt has invalid lat', () => {
    const raw: RawGpx = {
      ...BASE,
      tracks: [{
        segments: [{ points: [{ lat: 'bad', lon: '8.4' }] }],
      }],
    };
    const result = mapRawGpx(raw);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.message).toMatch(/trk\[0\]/);
  });

  it('maps a route with points', () => {
    const raw: RawGpx = {
      ...BASE,
      routes: [{
        name: 'My Route',
        type: 'car',
        points: [
          { lat: '47.3', lon: '8.6', name: 'Start' },
          { lat: '47.4', lon: '8.7', name: 'End' },
        ],
      }],
    };
    const result = mapRawGpx(raw);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const rte = result.data.routes[0];
    expect(rte.name).toBe('My Route');
    expect(rte.points).toHaveLength(2);
    expect(rte.points[0].name).toBe('Start');
  });

  it('omits creator when undefined', () => {
    const raw: RawGpx = { ...BASE, creator: undefined };
    const result = mapRawGpx(raw);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect('creator' in result.data).toBe(false);
  });
});
