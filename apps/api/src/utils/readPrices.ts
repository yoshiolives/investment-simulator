import { promises as fs } from 'fs';
import path from 'path';

export type PriceBar = { date: string; close: number };

export async function loadSymbolPrices(symbol: string): Promise<PriceBar[]> {
  const file = path.join(__dirname, '..', 'data', 'prices', `${symbol.toUpperCase()}.json`);
  const raw = await fs.readFile(file, 'utf8');
  const rows = JSON.parse(raw) as PriceBar[];
  // ensure sorted ascending by date
  rows.sort((a, b) => a.date.localeCompare(b.date));
  return rows;
}

export function filterRange(rows: PriceBar[], startISO: string, endISO: string): PriceBar[] {
  return rows.filter(r => r.date >= startISO && r.date <= endISO);
}
