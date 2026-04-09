export const MINIMAL_GPX = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="test-creator">
</gpx>`;

export const WAYPOINT_GPX = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="test-creator">
  <wpt lat="47.123" lon="8.456">
    <ele>450</ele>
    <time>2024-01-15T10:30:00Z</time>
    <name>Test Point</name>
    <desc>A test waypoint</desc>
    <sym>Flag</sym>
    <type>user</type>
  </wpt>
</gpx>`;

export const TRACK_GPX = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="test-creator">
  <trk>
    <name>Test Track</name>
    <desc>A test track</desc>
    <type>hiking</type>
    <trkseg>
      <trkpt lat="47.1" lon="8.4">
        <ele>400</ele>
        <time>2024-01-15T10:00:00Z</time>
      </trkpt>
      <trkpt lat="47.2" lon="8.5">
        <ele>420</ele>
        <time>2024-01-15T10:15:00Z</time>
      </trkpt>
    </trkseg>
  </trk>
</gpx>`;

export const ROUTE_GPX = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="test-creator">
  <rte>
    <name>Test Route</name>
    <desc>A test route</desc>
    <type>car</type>
    <rtept lat="47.3" lon="8.6">
      <name>Start</name>
    </rtept>
    <rtept lat="47.4" lon="8.7">
      <name>End</name>
    </rtept>
  </rte>
</gpx>`;

export const MULTI_GPX = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="test-creator">
  <wpt lat="47.0" lon="8.0"><name>WP1</name></wpt>
  <trk>
    <name>Track 1</name>
    <trkseg>
      <trkpt lat="47.1" lon="8.1"><ele>100</ele></trkpt>
    </trkseg>
  </trk>
  <rte>
    <name>Route 1</name>
    <rtept lat="47.2" lon="8.2"/>
  </rte>
</gpx>`;

export const INVALID_XML = `not valid xml <<<<`;

export const MISSING_LAT_GPX = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1">
  <wpt lon="8.456">
    <name>Bad Point</name>
  </wpt>
</gpx>`;

export const BAD_TIME_GPX = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1">
  <wpt lat="47.123" lon="8.456">
    <time>not-a-date</time>
  </wpt>
</gpx>`;

export const BAD_ELE_GPX = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1">
  <wpt lat="47.123" lon="8.456">
    <ele>not-a-number</ele>
  </wpt>
</gpx>`;
