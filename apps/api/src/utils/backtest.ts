import { PriceBar } from './readPrices';

export type EquityPoint = { date: string; value: number; shares: number };
export type BacktestResult = {
  initialInvest: number;
  totalInvested: number;
  finalValue: number;
  sharesOwned: number;
  returnsPct: number;
  equityCurve: EquityPoint[];
};

// Lump-sum: invest full "contribution" at start date's close
export function backtestLumpSum(prices: PriceBar[], contribution: number): BacktestResult {
  if (prices.length === 0) {
    return {
      initialInvest: 0, totalInvested: 0, finalValue: 0, sharesOwned: 0, returnsPct: 0, equityCurve: []
    };
  }
  const first = prices[0];
  const shares = contribution / first.close;

  const curve: EquityPoint[] = prices.map(p => ({
    date: p.date,
    value: shares * p.close,
    shares
  }));

  const finalValue = curve[curve.length - 1].value;
  const totalInvested = contribution;
  const returnsPct = totalInvested === 0 ? 0 : (finalValue - totalInvested) / totalInvested * 100;

  return {
    initialInvest: contribution,
    totalInvested,
    finalValue,
    sharesOwned: shares,
    returnsPct,
    equityCurve: curve
  };
}

// DCA: invest "contribution" every period (we’ll assume monthly here using the provided series)
export function backtestDcaMonthly(prices: PriceBar[], contributionEach: number): BacktestResult {
  if (prices.length === 0 || contributionEach <= 0) {
    return {
      initialInvest: 0, totalInvested: 0, finalValue: 0, sharesOwned: 0, returnsPct: 0, equityCurve: []
    };
  }

  let totalInvested = 0;
  let shares = 0;
  const curve: EquityPoint[] = [];

  for (const p of prices) {
    // invest each bar
    totalInvested += contributionEach;
    shares += contributionEach / p.close;
    curve.push({ date: p.date, value: shares * p.close, shares });
  }

  const finalValue = curve[curve.length - 1].value;
  const returnsPct = totalInvested === 0 ? 0 : (finalValue - totalInvested) / totalInvested * 100;

  return {
    initialInvest: contributionEach,
    totalInvested,
    finalValue,
    sharesOwned: shares,
    returnsPct,
    equityCurve: curve
  };
}
