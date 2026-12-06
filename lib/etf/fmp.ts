import { unstable_cache } from "next/cache";
import {
  decodeSource, etfScore, finiteNumber, isRecord, nonNegativeNumber, rankEtfRows, upcomingWindow,
  unavailable, usefulText, validDateOnly, validEtfSymbol, type Source,
} from "./integrity";
import { ETF_SYMBOLS, getUniverseItem } from "./universe";

const BASE_URL = "https://financialmodelingprep.com/stable";
const CACHE_WINDOW_SECONDS = 60 * 60 * 6;

type EtfQuote = {
  name?: string;
  price?: number;
  changesPercentage?: number;
  dividendYield?: number;
};

type EtfInfo = {
  name?: string;
  expenseRatio?: number;
  assetsUnderManagement?: number;
  avgVolume?: number;
  description?: string;
  inceptionDate?: string;
  dividendYield?: number;
};

type EtfHolding = {
  asset?: string;
  name?: string;
  weightPercentage: number;
};

type DividendEvent = {
  symbol: string;
  date: string;
  recordDate?: string;
  paymentDate?: string;
  dividend?: number;
  yield?: number;
  frequency?: string;
};

type EtfRankingRow = {
  symbol: string;
  displayName: string;
  category: string;
  price: number | null;
  changePercent: number | null;
  dividendYieldPercent: number | null;
  expenseRatioPercent: number | null;
  assetsUnderManagement: number | null;
  score: number | null;
};

export function isFmpConfigured() {
  return Boolean(process.env.FMP_API_KEY?.trim());
}

async function fetchFmp(path: string, params: Record<string, string> = {}): Promise<unknown> {
  const key = process.env.FMP_API_KEY?.trim();
  if (!key) return null;
  try {
    const url = new URL(`${BASE_URL}${path}`);
    Object.entries(params).forEach(([name, value]) => url.searchParams.set(name, value));
    url.searchParams.set("apikey", key);
    const response = await fetch(url, {
      headers: { accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      console.warn(`[FMP] ${path} returned HTTP ${response.status}`);
      return null;
    }
    return (await response.json()) as unknown;
  } catch {
    // Do not log fetch error objects: request URLs may contain the API key.
    console.warn(`[FMP] ${path} request or response failed`);
    return null;
  }
}

const getCachedBatchQuotes = unstable_cache(
  async (symbols: string[]) => {
    const records = await fetchFmp("/batch-quote", { symbols: symbols.join(",") });
    return decodeSource(records, (record): (EtfQuote & { symbol: string }) | undefined => {
      if (!isRecord(record)) return;
      const symbol = validEtfSymbol(record.symbol);
      if (!symbol) return;
      const price = nonNegativeNumber(record.price);
      return {
        symbol, name: usefulText(record.name),
        price: price !== undefined && price > 0 ? price : undefined,
        changesPercentage: finiteNumber(record.changesPercentage),
        dividendYield: nonNegativeNumber(record.dividendYield),
      };
    }).data;
  },
  ["fmp-etf-batch-quotes-v2"],
  { revalidate: CACHE_WINDOW_SECONDS }
);

const getCachedEtfInfo = unstable_cache(
  async (symbol: string): Promise<EtfInfo | null> => {
    const response = await fetchFmp("/etf/info", { symbol });
    const records = Array.isArray(response) ? response : [response];
    const record = records.find((item) =>
      isRecord(item) && usefulText(item.symbol)?.toUpperCase() === symbol);
    if (!isRecord(record)) return null;
    return {
      name: usefulText(record.name),
      // FMP's stable ETF information endpoint supplies percentage points.
      // Example: SPY expenseRatio 0.09 means 0.09%, not 9%.
      expenseRatio: nonNegativeNumber(record.expenseRatio),
      assetsUnderManagement: nonNegativeNumber(record.assetsUnderManagement),
      avgVolume: nonNegativeNumber(record.avgVolume),
      description: usefulText(record.description),
      inceptionDate: validDateOnly(record.inceptionDate),
      dividendYield: nonNegativeNumber(record.dividendYield),
    };
  },
  ["fmp-etf-info-v2"],
  { revalidate: CACHE_WINDOW_SECONDS }
);

const getCachedEtfHoldings = unstable_cache(
  async (symbol: string): Promise<Source<EtfHolding>> => {
    const response = await fetchFmp("/etf/holdings", { symbol });
    const records = isRecord(response) ? response.holdings : response;
    return decodeSource(records, (record): EtfHolding | undefined => {
      if (!isRecord(record)) return;
      const asset = usefulText(record.asset);
      const name = usefulText(record.name);
      const weightPercentage = nonNegativeNumber(record.weightPercentage);
      if (!(asset || name) || weightPercentage === undefined) return;
      return { asset, name, weightPercentage };
    });
  },
  ["fmp-etf-holdings-v2"],
  { revalidate: CACHE_WINDOW_SECONDS }
);

const getCachedDividendsCalendar = unstable_cache(
  async (start: string, end: string): Promise<Source<DividendEvent>> => {
    const records = await fetchFmp("/dividends-calendar", { from: start, to: end });
    return decodeSource(records, (record): DividendEvent | undefined => {
      if (!isRecord(record)) return;
      const symbol = validEtfSymbol(record.symbol);
      const date = validDateOnly(record.date);
      if (!symbol || !date) return;
      return {
        symbol, date,
        recordDate: validDateOnly(record.recordDate),
        paymentDate: validDateOnly(record.paymentDate),
        dividend: nonNegativeNumber(record.dividend),
        yield: nonNegativeNumber(record.yield),
        frequency: usefulText(record.frequency),
      };
    });
  },
  ["fmp-dividends-calendar-v2"],
  { revalidate: CACHE_WINDOW_SECONDS }
);

function getUpcomingEvents(events: DividendEvent[], symbol?: string) {
  const { start, end } = upcomingWindow();
  return events
    .filter((event) => (!symbol || event.symbol === symbol) && event.date >= start && event.date <= end)
    .sort((left, right) => left.date.localeCompare(right.date));
}

export async function getEtfRankings(symbols: string[] = ETF_SYMBOLS) {
  const normalized = [...new Set(symbols.map((item) => item.trim().toUpperCase()))];
  if (!isFmpConfigured()) return { rows: rankEtfRows<EtfRankingRow>([]), trackedCount: normalized.length };

  const [quotes, infos] = await Promise.all([
    getCachedBatchQuotes(normalized),
    Promise.all(normalized.map((symbol) => getCachedEtfInfo(symbol))),
  ]);
  const quoteMap = new Map(quotes.map((quote) => [quote.symbol, quote]));
  const rankingRows: EtfRankingRow[] = [];
  normalized.forEach((symbol, index) => {
    const quote = quoteMap.get(symbol);
    const info = infos[index];
    const fraction = info?.dividendYield ?? quote?.dividendYield;
    const dividendYieldPercent = finiteNumber(fraction !== undefined ? fraction * 100 : undefined) ?? null;
    const expenseRatioPercent = info?.expenseRatio ?? null;
    const assetsUnderManagement = info?.assetsUnderManagement ?? null;
    const price = quote?.price ?? null;
    const changePercent = quote?.changesPercentage ?? null;
    if ([price, changePercent, dividendYieldPercent, expenseRatioPercent, assetsUnderManagement].every((n) => n === null)) return;
    rankingRows.push({
      symbol,
      displayName: info?.name || quote?.name || getUniverseItem(symbol)?.name || symbol,
      category: getUniverseItem(symbol)?.category || "ETF",
      price, changePercent, dividendYieldPercent, expenseRatioPercent, assetsUnderManagement,
      score: etfScore(dividendYieldPercent, assetsUnderManagement, expenseRatioPercent),
    });
  });
  return { rows: rankEtfRows(rankingRows), trackedCount: normalized.length };
}

export async function getEtfCompare(symbolA: string, symbolB: string) {
  const configured = isFmpConfigured();
  const { start, end } = upcomingWindow();
  const symbols = [...new Set([symbolA, symbolB])];
  const [quotes, infos, holdings, calendar] = await Promise.all([
    configured ? getCachedBatchQuotes(symbols) : [],
    Promise.all(symbols.map((symbol) => configured ? getCachedEtfInfo(symbol) : null)),
    Promise.all(symbols.map((symbol) => configured ? getCachedEtfHoldings(symbol) : unavailable<EtfHolding>())),
    configured ? getCachedDividendsCalendar(start, end) : unavailable<DividendEvent>(),
  ]);
  const quoteMap = new Map(quotes.map((quote) => [quote.symbol, quote]));
  const makeResult = (symbol: string) => {
    const index = symbols.indexOf(symbol);
    const info = infos[index] ?? null;
    const quote = quoteMap.get(symbol) ?? null;
    const stockHoldings = holdings[index];
    return {
      symbol,
      displayName: info?.name || quote?.name || getUniverseItem(symbol)?.name || symbol,
      quote,
      info,
      holdingsState: stockHoldings.state,
      topHoldings: [...stockHoldings.data].sort((a, b) => b.weightPercentage - a.weightPercentage).slice(0, 10),
      dividendEvents: getUpcomingEvents(calendar.data, symbol).slice(0, 4),
    };
  };
  return { left: makeResult(symbolA), right: makeResult(symbolB), calendarState: calendar.state };
}

export async function getEtfDividendCalendar(symbols: string[] = ETF_SYMBOLS) {
  const { start, end } = upcomingWindow();
  const calendar = isFmpConfigured() ? await getCachedDividendsCalendar(start, end) : unavailable<DividendEvent>();
  const normalizedSet = new Set(symbols.map((symbol) => symbol.toUpperCase()));
  const events = getUpcomingEvents(calendar.data)
    .filter((event) => normalizedSet.has(event.symbol))
    .map((event) => ({
      ...event,
      displayName: getUniverseItem(event.symbol)?.name || event.symbol,
      category: getUniverseItem(event.symbol)?.category || "ETF",
    }));
  return { state: calendar.state, events };
}
