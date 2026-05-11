/**
 * Map Tile Proxy API Route
 * 
 * Proxies tile requests to CARTO/OSM CDN to bypass CORS issues.
 * MapLibre GL JS v5+ uses fetch() for tile loading, which requires
 * CORS headers. Some CDN providers don't send proper CORS headers,
 * causing "Failed to fetch" errors in the browser.
 * 
 * This route fetches tiles server-side and returns them with proper
 * headers, completely avoiding CORS issues.
 * 
 * Usage: /api/map-tiles?style=dark&z=16&x=34695&y=25773
 * 
 * Supported styles:
 * - dark: CARTO dark_all (dark theme basemap)
 * - light: CARTO light_all (light theme basemap)
 * - voyager: CARTO rastertiles/voyager (colorful basemap)
 * - osm: OpenStreetMap standard tiles
 */

import { NextRequest, NextResponse } from 'next/server';

// Tile server URL templates
const TILE_SERVERS: Record<string, string[]> = {
  dark: [
    'https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png',
    'https://b.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png',
    'https://c.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png',
    'https://d.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png',
  ],
  light: [
    'https://a.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png',
    'https://b.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png',
    'https://c.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png',
    'https://d.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png',
  ],
  voyager: [
    'https://a.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png',
    'https://b.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png',
    'https://c.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png',
    'https://d.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png',
  ],
  osm: [
    'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  ],
};

// Cache tile responses for 24 hours (tiles don't change)
const MAX_AGE = 24 * 60 * 60;

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  
  const style = searchParams.get('style') || 'dark';
  const z = searchParams.get('z');
  const x = searchParams.get('x');
  const y = searchParams.get('y');

  // Validate parameters
  if (!z || !x || !y) {
    return NextResponse.json(
      { error: 'Missing required parameters: z, x, y' },
      { status: 400 }
    );
  }

  const zoom = parseInt(z, 10);
  const tileX = parseInt(x, 10);
  const tileY = parseInt(y, 10);

  if (isNaN(zoom) || isNaN(tileX) || isNaN(tileY)) {
    return NextResponse.json(
      { error: 'Invalid tile coordinates' },
      { status: 400 }
    );
  }

  // Validate zoom range
  if (zoom < 0 || zoom > 19) {
    return NextResponse.json(
      { error: 'Zoom level out of range (0-19)' },
      { status: 400 }
    );
  }

  const servers = TILE_SERVERS[style] || TILE_SERVERS.dark;

  // Try each server in the list until one succeeds
  for (const serverUrl of servers) {
    const tileUrl = serverUrl
      .replace('{z}', z)
      .replace('{x}', x)
      .replace('{y}', y);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5s timeout

      const response = await fetch(tileUrl, {
        signal: controller.signal,
        headers: {
          'Accept': 'image/png,image/*',
          'User-Agent': 'ProgressCompanion-MapProxy/1.0',
        },
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        continue; // Try next server
      }

      const imageBuffer = await response.arrayBuffer();

      return new NextResponse(imageBuffer, {
        status: 200,
        headers: {
          'Content-Type': 'image/png',
          'Cache-Control': `public, max-age=${MAX_AGE}, immutable`,
          'Access-Control-Allow-Origin': '*',
          'X-Map-Tile-Proxy': 'true',
        },
      });
    } catch {
      continue; // Try next server
    }
  }

  // All servers failed — return a 1x1 transparent PNG as fallback
  // This prevents MapLibre from showing error overlays while keeping the map usable
  const transparentPng = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'base64'
  );

  return new NextResponse(transparentPng, {
    status: 200,
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=300', // Short cache for failures
      'Access-Control-Allow-Origin': '*',
      'X-Map-Tile-Proxy': 'fallback',
    },
  });
}
