import { cacheGet, cacheSet } from './cache';
import { FALLBACK } from '../data/fallback-prices';
import type { PriceTriple } from '../data/fallback-prices';

export interface PricePoint {
  date: string; // YYYY-MM-DD
  price: number;
}

// Fetch price history from our API proxy, with cache + fallback
export async function fetchPrices(assetKey: string, symbol: string): Promise<{
  points: PricePoint[];
  source: 'api' | 'cache' | 'fallback';
}> {
  // 1. Check client cache
  const cacheKey = `prices_${assetKey}`;
  const cached = cacheGet<PricePoint[]>(cacheKey);
  if (cached) return { points: cached, source: 'cache' };

  // 2. Try API
  try {
    const res = await fetch(`/api/price?symbol=${encodeURIComponent(symbol)}&asset=${assetKey}`);
    if (res.ok) {
      const data: PricePoint[] = await res.json();
      if (data.length > 0) {
        cacheSet(cacheKey, data);
        return { points: data, source: 'api' };
      }
    }
  } catch {
    // API failed — fall through to fallback
  }

  // 3. Fallback to static data
  const fb = FALLBACK[assetKey];
  if (!fb) return { points: [], source: 'fallback' };

  const points: PricePoint[] = fb.map(([y, m, p]: PriceTriple) => ({
    date: `${y}-${String(m + 1).padStart(2, '0')}-01`,
    price: p,
  }));
  return { points, source: 'fallback' };
}

// Interpolate price at a specific date from a sorted PricePoint array
export function interpolatePrice(points: PricePoint[], date: Date): number | null {
  if (!points.length) return null;
  const target = date.getTime();

  for (let i = 0; i < points.length - 1; i++) {
    const t1 = new Date(points[i].date).getTime();
    const t2 = new Date(points[i + 1].date).getTime();
    if (target >= t1 && target <= t2) {
      const ratio = (target - t1) / (t2 - t1);
      return points[i].price + ratio * (points[i + 1].price - points[i].price);
    }
  }

  const first = new Date(points[0].date).getTime();
  const last = new Date(points[points.length - 1].date).getTime();
  if (target <= first) return points[0].price;
  if (target >= last) return points[points.length - 1].price;
  return null;
}

// Get monthly price series between two dates
export function sliceSeries(points: PricePoint[], start: Date, end: Date): PricePoint[] {
  const result: PricePoint[] = [];
  const sMonth = start.getFullYear() * 12 + start.getMonth();
  const eMonth = end.getFullYear() * 12 + end.getMonth();

  for (let m = sMonth; m <= eMonth; m++) {
    const yr = Math.floor(m / 12);
    const mo = m % 12;
    const dt = new Date(yr, mo, 1);
    const price = interpolatePrice(points, dt);
    if (price !== null) {
      result.push({ date: dt.toISOString().split('T')[0], price });
    }
  }
  return result;
}

// Format helpers
export function fmt(n: number): string {
  if (n >= 1e9) return '$' + (n / 1e9).toFixed(1) + 'B';
  if (n >= 1e6) return '$' + (n / 1e6).toFixed(1) + 'M';
  return '$' + Math.round(n).toLocaleString('en-US');
}

export function fmtFull(n: number): string {
  return '$' + Math.round(n).toLocaleString('en-US');
}
