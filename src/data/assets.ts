export interface AssetDef {
  key: string;
  name: string;
  badge: string;
  type: 'crypto' | 'stock' | 'index' | 'commodity';
  symbol: string;        // Twelve Data symbol
  minDate: string;       // earliest valid date (YYYY-MM-DD)
  affiliateUrl?: string; // brokerage affiliate link
  affiliateLabel?: string;
}

export const ASSETS: Record<string, AssetDef> = {
  bitcoin: {
    key: 'bitcoin', name: 'Bitcoin', badge: 'BTC', type: 'crypto',
    symbol: 'BTC/USD', minDate: '2015-01-01',
    affiliateUrl: 'https://www.coinbase.com/join/', affiliateLabel: 'Buy on Coinbase',
  },
  ethereum: {
    key: 'ethereum', name: 'Ethereum', badge: 'ETH', type: 'crypto',
    symbol: 'ETH/USD', minDate: '2015-08-01',
    affiliateUrl: 'https://www.coinbase.com/join/', affiliateLabel: 'Buy on Coinbase',
  },
  apple: {
    key: 'apple', name: 'Apple', badge: 'AAPL', type: 'stock',
    symbol: 'AAPL', minDate: '2015-01-01',
    affiliateUrl: 'https://robinhood.com/', affiliateLabel: 'Trade on Robinhood',
  },
  nvidia: {
    key: 'nvidia', name: 'NVIDIA', badge: 'NVDA', type: 'stock',
    symbol: 'NVDA', minDate: '2015-01-01',
    affiliateUrl: 'https://robinhood.com/', affiliateLabel: 'Trade on Robinhood',
  },
  tesla: {
    key: 'tesla', name: 'Tesla', badge: 'TSLA', type: 'stock',
    symbol: 'TSLA', minDate: '2015-01-01',
    affiliateUrl: 'https://robinhood.com/', affiliateLabel: 'Trade on Robinhood',
  },
  amazon: {
    key: 'amazon', name: 'Amazon', badge: 'AMZN', type: 'stock',
    symbol: 'AMZN', minDate: '2015-01-01',
    affiliateUrl: 'https://robinhood.com/', affiliateLabel: 'Trade on Robinhood',
  },
  sp500: {
    key: 'sp500', name: 'S&P 500', badge: 'SPY', type: 'index',
    symbol: 'SPY', minDate: '2015-01-01',
    affiliateUrl: 'https://robinhood.com/', affiliateLabel: 'Trade on Robinhood',
  },
  gold: {
    key: 'gold', name: 'Gold', badge: 'XAU', type: 'commodity',
    symbol: 'XAU/USD', minDate: '2015-01-01',
    affiliateUrl: 'https://robinhood.com/', affiliateLabel: 'Trade on Robinhood',
  },
};

export const ASSET_KEYS = Object.keys(ASSETS);

export const PAIN_QUOTES: [number, string][] = [
  [0, "You actually lost money. That's... a different kind of pain."],
  [30, "Could have been worse. You just missed a modest bump."],
  [100, "A decent meal at a nice restaurant. One you'll never have."],
  [300, "That's a vacation you opted out of. Hope work was fun."],
  [700, "A used car. Just sitting there in an alternate timeline, waiting for you."],
  [1500, "Down payment on an apartment. In the universe where you clicked 'buy.'"],
  [3000, "This would have meaningfully changed your financial trajectory."],
  [8000, "We're now in 'quit your job' territory. You didn't quit your job."],
  [20000, "Financial independence was one click away. You chose to scroll Twitter."],
  [60000, "Generational wealth. You had the chance. You chose sleep."],
  [150000, "This calculator was not engineered for this magnitude of regret."],
  [Infinity, "Error: regret overflow. Please touch grass immediately."],
];

export const WALL_EXAMPLES = [
  { asset: 'bitcoin', date: '2015-01-01', label: 'Bitcoin', dateLabel: 'Jan 2015' },
  { asset: 'nvidia', date: '2016-01-01', label: 'NVIDIA', dateLabel: 'Jan 2016' },
  { asset: 'ethereum', date: '2016-01-01', label: 'Ethereum', dateLabel: 'Jan 2016' },
  { asset: 'tesla', date: '2020-01-01', label: 'Tesla', dateLabel: 'Jan 2020' },
  { asset: 'amazon', date: '2015-01-01', label: 'Amazon', dateLabel: 'Jan 2015' },
  { asset: 'apple', date: '2015-01-01', label: 'Apple', dateLabel: 'Jan 2015' },
];
