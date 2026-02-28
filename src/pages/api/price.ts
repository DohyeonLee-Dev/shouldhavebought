import type { APIRoute } from 'astro';
import { FALLBACK } from '../../data/fallback-prices';
import type { PriceTriple } from '../../data/fallback-prices';

const TWELVE_DATA_KEY = import.meta.env.TWELVE_DATA_API_KEY || '';
const TWELVE_DATA_BASE = 'https://api.twelvedata.com';

// Simple in-memory cache for serverless (survives warm starts)
const memCache = new Map<string, { data: any; ts: number }>();
const CACHE_TTL = 12 * 60 * 60 * 1000; // 12 hours

export const GET: APIRoute = async ({ url }) => {
  const symbol = url.searchParams.get('symbol') || '';
  const assetKey = url.searchParams.get('asset') || '';

  if (!symbol) {
    return new Response(JSON.stringify({ error: 'Missing symbol' }), { status: 400 });
  }

  const cacheKey = `price_${symbol}`;

  // Check memory cache
  const cached = memCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < CACHE_TTL) {
    return jsonResponse(cached.data);
  }

  // Try Twelve Data API
  if (TWELVE_DATA_KEY) {
    try {
      const points = await fetchTwelveData(symbol);
      if (points.length > 0) {
        memCache.set(cacheKey, { data: points, ts: Date.now() });
        return jsonResponse(points);
      }
    } catch (e) {
      console.error('Twelve Data error:', e);
    }
  }

  // Try CoinGecko for crypto
  if (symbol.includes('/USD')) {
    try {
      const coinId = symbol === 'BTC/USD' ? 'bitcoin' : symbol === 'ETH/USD' ? 'ethereum' : '';
      if (coinId) {
        const points = await fetchCoinGecko(coinId);
        if (points.length > 0) {
          memCache.set(cacheKey, { data: points, ts: Date.now() });
          return jsonResponse(points);
        }
      }
    } catch (e) {
      console.error('CoinGecko error:', e);
    }
  }

  // Fallback to static data
  const fb = FALLBACK[assetKey];
  if (fb) {
    const points = fb.map(([y, m, p]: PriceTriple) => ({
      date: `${y}-${String(m + 1).padStart(2, '0')}-01`,
      price: p,
    }));
    return jsonResponse(points);
  }

  return new Response(JSON.stringify({ error: 'No data available' }), { status: 404 });
};

async function fetchTwelveData(symbol: string) {
  const params = new URLSearchParams({
    symbol,
    interval: '1month',
    start_date: '2015-01-01',
    outputsize: '5000',
    apikey: TWELVE_DATA_KEY,
  });

  const res = await fetch(`${TWELVE_DATA_BASE}/time_series?${params}`);
  const data = await res.json();

  if (data.status === 'error' || !data.values) return [];

  return data.values
    .map((v: any) => ({ date: v.datetime, price: parseFloat(v.close) }))
    .reverse(); // Twelve Data returns newest first
}

async function fetchCoinGecko(coinId: string) {
  const from = Math.floor(new Date('2015-01-01').getTime() / 1000);
  const to = Math.floor(Date.now() / 1000);
  const res = await fetch(
    `https://api.coingecko.com/api/v3/coins/${coinId}/market_chart/range?vs_currency=usd&from=${from}&to=${to}`
  );
  const data = await res.json();

  if (!data.prices) return [];

  // CoinGecko returns [timestamp_ms, price] — sample monthly
  const monthly: { date: string; price: number }[] = [];
  let lastMonth = -1;
  for (const [ts, price] of data.prices) {
    const d = new Date(ts);
    const monthKey = d.getFullYear() * 12 + d.getMonth();
    if (monthKey !== lastMonth) {
      monthly.push({
        date: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`,
        price,
      });
      lastMonth = monthKey;
    }
  }
  return monthly;
}

function jsonResponse(data: any) {
  return new Response(JSON.stringify(data), {
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, max-age=43200', // 12h browser cache
    },
  });
}
