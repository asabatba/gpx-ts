# gpx-ts

Small TypeScript library for parsing GPX XML into typed JavaScript objects.

It exposes separate Node and browser entrypoints and returns a safe result object instead of throwing for normal parse failures.

## Install

```bash
pnpm add gpx-ts
```

## Usage

### Node

```ts
import { parseSync } from 'gpx-ts';

const xml = `<?xml version="1.0"?>
<gpx version="1.1" creator="example">
  <wpt lat="47.123" lon="8.456">
    <name>Start</name>
  </wpt>
</gpx>`;

const result = parseSync(xml);

if (result.ok) {
  console.log(result.data.waypoints[0].name);
} else {
  console.error(result.error.message);
}
```

### Browser

```ts
import { parse } from 'gpx-ts/browser';

const result = await parse(xmlString);
```

## Output

Parsed data includes:

- GPX metadata (`version`, `creator`)
- Waypoints
- Tracks with segments and points
- Routes with points

Coordinates are converted to numbers, `time` values to `Date`, and invalid `ele` or `time` values are skipped. Invalid or missing coordinates return an error result.

## Development

```bash
pnpm build
pnpm test
```
