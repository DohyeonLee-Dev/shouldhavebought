import type { APIRoute } from 'astro';
import { ASSETS } from '../../../data/assets';

export const GET: APIRoute = async ({ url }) => {
  const assetKey = url.searchParams.get('a') || 'bitcoin';
  const value = url.searchParams.get('v') || '0';
  const gain = url.searchParams.get('g') || '0';

  const asset = ASSETS[assetKey];
  const assetName = asset?.name || 'Unknown';
  const badge = asset?.badge || '???';
  const gainNum = parseFloat(gain);
  const isUp = gainNum >= 0;
  const gainColor = isUp ? '#00ff41' : '#ff3344';

  // Generate SVG-based OG image (1200x630)
  const svg = `
<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#030a03"/>
      <stop offset="100%" stop-color="#0a1a0a"/>
    </linearGradient>
    <linearGradient id="glow" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${gainColor}" stop-opacity="0.15"/>
      <stop offset="100%" stop-color="${gainColor}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect x="0" y="0" width="1200" height="630" fill="url(#glow)"/>

  <!-- Border -->
  <rect x="20" y="20" width="1160" height="590" rx="12" fill="none" stroke="rgba(0,255,65,0.15)" stroke-width="1"/>

  <!-- Title -->
  <text x="600" y="120" text-anchor="middle" fill="#00ff41" font-family="monospace" font-size="48" font-weight="bold" letter-spacing="4">SHOULD HAVE BOUGHT</text>

  <!-- Asset badge -->
  <text x="600" y="190" text-anchor="middle" fill="rgba(0,255,65,0.5)" font-family="monospace" font-size="28">${badge} · ${assetName}</text>

  <!-- Value -->
  <text x="600" y="330" text-anchor="middle" fill="${gainColor}" font-family="monospace" font-size="96" font-weight="bold">$${parseInt(value).toLocaleString('en-US')}</text>

  <!-- Gain -->
  <text x="600" y="410" text-anchor="middle" fill="${gainColor}" font-family="monospace" font-size="42">${isUp ? '+' : ''}${gain}% from $1,000</text>

  <!-- CTA -->
  <rect x="350" y="470" width="500" height="60" rx="6" fill="none" stroke="rgba(0,255,65,0.3)" stroke-width="1.5"/>
  <text x="600" y="510" text-anchor="middle" fill="rgba(0,255,65,0.7)" font-family="monospace" font-size="24">Calculate your regret →</text>

  <!-- URL -->
  <text x="600" y="590" text-anchor="middle" fill="rgba(0,255,65,0.3)" font-family="monospace" font-size="18">shouldhavebought.com</text>

  <!-- Scanlines overlay -->
  <pattern id="scanlines" patternUnits="userSpaceOnUse" width="1200" height="4">
    <rect width="1200" height="1" fill="rgba(0,0,0,0.08)"/>
  </pattern>
  <rect width="1200" height="630" fill="url(#scanlines)"/>
</svg>`;

  // Return SVG as image
  return new Response(svg, {
    headers: {
      'Content-Type': 'image/svg+xml',
      'Cache-Control': 'public, max-age=86400',
    },
  });
};
