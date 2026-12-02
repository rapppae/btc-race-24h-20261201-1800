# btc-race-24h-20261201-1800

[![make.fun · btc-race-24h-20261201-1800](https://make.fun/badge/btc-race-24h-20261201-1800.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)
[![rank](https://make.fun/badge/btc-race-24h-20261201-1800/rapppae/btc-race-24h-20261201-1800/rank.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)
[![reward](https://make.fun/badge/btc-race-24h-20261201-1800/rapppae/btc-race-24h-20261201-1800/reward.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)

A mean-reversion bot that trades CBBTC (Coinbase Wrapped BTC) on make.fun's bars-replay protocol. It waits in cash, buys the full balance when the close drops at least 45 bps below the highest close of the previous 90 one-minute bars, and exits the whole position at +80 bps above its real fill price or −55 bps below it. No entries in the last 180 bars of the window, at most one open position, long only. Local dev grade: net PnL +$25.44 USDC, 20 trades, max drawdown 2.24%, win rate 0.70.

## Run it

```sh
node main.ts
```
