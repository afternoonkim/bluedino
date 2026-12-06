export type SourceState = "available" | "partial" | "unavailable";
export type Source<T> = { state: SourceState; data: T[] };

export function unavailable<T>(): Source<T> {
  return { state: "unavailable", data: [] };
}

export function decodeSource<T>(records: unknown, decode: (value: unknown) => T | undefined): Source<T> {
  if (!Array.isArray(records)) return unavailable();
  const data = records.map(decode).filter((value): value is T => value !== undefined);
  if (!data.length && records.length) return unavailable();
  return { state: records.length === data.length ? "available" : "partial", data };
}


export function finiteNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

export function nonNegativeNumber(value: unknown): number | undefined {
  const n = finiteNumber(value);
  return n !== undefined && n >= 0 ? n : undefined;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function usefulText(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

export function validDateOnly(value: unknown): string | undefined {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return;
  const date = new Date(value + "T00:00:00Z");
  if (Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value) return value;
}

function marketDate(now: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now);
  const value = (name: string) => parts.find((part) => part.type === name)?.value;
  return `${value("year")}-${value("month")}-${value("day")}`;
}

export function upcomingWindow(now = new Date()) {
  const start = marketDate(now);
  const end = new Date(`${start}T00:00:00Z`);
  end.setUTCDate(end.getUTCDate() + 90);
  return { start, end: end.toISOString().slice(0, 10) };
}

export function etfScore(yieldPercent: number | null, aum: number | null, expensePercent: number | null) {
  if (yieldPercent === null || aum === null || expensePercent === null ||
      nonNegativeNumber(yieldPercent) === undefined ||
      nonNegativeNumber(aum) === undefined ||
      nonNegativeNumber(expensePercent) === undefined) return null;
  const score = yieldPercent * 9 + Math.min(aum / 1_000_000_000, 30) - expensePercent * 12;
  return Number.isFinite(score) ? Number(score.toFixed(2)) : null;
}

export function rankEtfRows<T extends { score: number | null }>(rows: T[]) {
  const ranked = rows.filter((row): row is T & { score: number } =>
    row.score !== null && Number.isFinite(row.score)).sort((a, b) => b.score - a.score);
  let previousScore: number | undefined;
  let rank = 0;
  const numbered = ranked.map((row, index) => {
    if (row.score !== previousScore) rank = index + 1;
    previousScore = row.score;
    return { ...row, rank };
  });
  return [
    ...numbered,
    ...rows.filter((row) => row.score === null || !Number.isFinite(row.score)).map((row) => ({ ...row, rank: null })),
  ];
}

export function formatDividendDate(value?: string) {
  const day = validDateOnly(value);
  if (!day) return "-";
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: "UTC", year: "numeric", month: "short", day: "numeric",
  }).format(new Date(`${day}T00:00:00Z`));
}

export function validEtfSymbol(value: unknown): string | undefined {
  const symbol = usefulText(value)?.toUpperCase();
  return symbol && /^[A-Z0-9][A-Z0-9.-]{0,14}$/.test(symbol) ? symbol : undefined;
}
