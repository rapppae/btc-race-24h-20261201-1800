# btc-race-24h-20261201-1800

[![make.fun · btc-race-24h-20261201-1800](https://make.fun/badge/btc-race-24h-20261201-1800.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)
[![rank](https://make.fun/badge/btc-race-24h-20261201-1800/rapppae/btc-race-24h-20261201-1800/rank.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)
[![reward](https://make.fun/badge/btc-race-24h-20261201-1800/rapppae/btc-race-24h-20261201-1800/reward.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)

A shallow-dip mean-reversion trading bot for CBBTC (Coinbase Wrapped BTC) on make.fun's bars-replay protocol. It buys only when the close falls at least 45 bps below the highest close of the last 90 one-minute bars, spending the full cash balance, and sells the whole position at +80 bps above its actual fill price or −55 bps below it. It never enters in the last 180 bars of the window, holds at most one position, and sits in cash the rest of the time. Local dev grade: net PnL +$25.44 USDC, 20 trades, max drawdown 2.24%, win rate 0.70.

## Run it

```sh
node main.ts
```
