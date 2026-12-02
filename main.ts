// Mean reversion on CBBTC, one position at a time, long only.
//
// The race feeds one-minute bars over agent-fun/bars-replay/v1 and the kit
// shim in vendor/ owns that wire: hello once, one batch per bar, exactly
// one reply per batch. This file only decides what each reply carries.
//
// The idea: on a one-minute tape BTC mostly chops sideways, and short legs
// down tend to give part of the move back. So wait in cash, buy a shallow
// dip, sell the bounce. The dip has to be deep enough to be a real
// pullback but shallow enough not to be a falling knife, and the move it
// catches has to clear the round-trip cost (fee plus modelled slippage
// plus pool impact) with room to spare. The numbers below — 45 bps under
// the 90-bar high to enter, +80 bps to take profit, −55 bps to stop, both
// measured off the actual fill — graded +$25.44 net on the dev window,
// 20 trades, max drawdown 2.24%, win rate 0.70.
//
// The guardrails: no new entries in the final 180 scored bars (a buy that
// late would be flattened at the last close with no time to bounce), every
// order capped at 200 bps of slippage from the close it was decided on,
// at most one open position, never short, never leveraged. Deterministic:
// no clock, no randomness, no network, no files — the same input always
// produces the same replies, so the two grading runs agree.

import { runBars } from "./vendor/makefun-bars.ts";
import type { BarsState, Batch, OrderInput } from "./vendor/makefun-bars.ts";

const ASSET = "CBBTC";
const LOOKBACK = 90;
const DIP_TRIGGER_BPS = 45;
const PROFIT_BPS = 80;
const LOSS_BPS = 55;
const ENTRY_DEADLINE = 1260;
const SLIPPAGE_LIMIT_BPS = 200;

// Closes seen so far, oldest first, as plain numbers (raw price units).
const history: number[] = [];
// Fill price (raw units) of the open buy, or null while flat.
let fillPrice: number | null = null;
// Scored bars answered so far (warm-up bars excluded).
let scored = 0;

function windowHigh(): number {
  const from = history.length > LOOKBACK ? history.length - LOOKBACK : 0;
  let peak = 0;
  for (let i = from; i < history.length; i++) {
    const value = history[i];
    if (value !== undefined && value > peak) peak = value;
  }
  return peak;
}

function decideOrders(state: BarsState, batch: Batch): OrderInput[] {
  if (!state.warmingUp) scored += 1;

  // Learn the buy's real fill price from this batch's fills before deciding.
  for (const fill of batch.fills) {
    if (fill.symbol !== ASSET || fill.status !== "filled") continue;
    fillPrice = fill.side === "buy" ? Number(fill.price) : null;
  }

  const bar = batch.bars.find((b) => b.symbol === ASSET);
  // A bar with a non-finite or non-positive close carries no price
  // information: it must not enter the history, or a zero close would fake
  // a bottomless dip on the next bar and trigger a buy on nothing.
  if (bar !== undefined) {
    const parsed = Number(bar.c);
    if (Number.isFinite(parsed) && parsed > 0) history.push(parsed);
  }

  const held = state.positions.get(ASSET);
  const close = state.close(ASSET);

  // Exit first: a held position that hit its target or its stop is sold in
  // full, whatever else the bar says. A position whose fill we somehow
  // missed is never sold blind: without its fill price there is no
  // take-profit to measure, so hold it to the flatten.
  if (held !== undefined) {
    if (fillPrice !== null && close !== null) {
      const moveBps = ((Number(close) - fillPrice) / fillPrice) * 10000;
      if (moveBps >= PROFIT_BPS || moveBps <= -LOSS_BPS) {
        return [
          {
            side: "sell",
            symbol: ASSET,
            qty: held.qty,
            max_slippage_bps: SLIPPAGE_LIMIT_BPS,
          },
        ];
      }
    }
    return [];
  }

  // Entry: flat, a fresh bar, early enough in the window, shallow dip.
  const tooLate =
    bar === undefined ||
    close === null ||
    state.warmingUp ||
    scored > ENTRY_DEADLINE ||
    history.length < LOOKBACK ||
    state.cash <= 0n;
  if (tooLate) return [];

  const peak = windowHigh();
  if (peak <= 0) return [];
  const dipBps = ((Number(close) - peak) / peak) * 10000;
  if (dipBps > -DIP_TRIGGER_BPS) return [];

  // Buy the whole cash balance: splitting never pays less impact, and a
  // half-size trade would still pay the same fixed bps cost.
  return [
    {
      side: "buy",
      symbol: ASSET,
      notional_quote_units: state.cash,
      max_slippage_bps: SLIPPAGE_LIMIT_BPS,
    },
  ];
}

await runBars({
  onBatch(state, batch) {
    return decideOrders(state, batch);
  },
});
