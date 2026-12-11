# Flint's Radar

A Solana token radar for Android. It surfaces tokens whose trading volume is spiking far above their normal hourly average, as swipeable cards: **Skip / Save / Swap on Jupiter**.

Built for the Solana Mobile hackathon (Long Tail track).

## Features

- **Radar**: cards for Solana tokens with unusual volume, showing price, 1h/24h change, volume anomaly (x above hourly average), 24h range, 24h volume and market cap.
- **Saved**: keep tokens and track the price change since you saved them.
- **Wallet**: connect a Solana wallet through Mobile Wallet Adapter; shows address, network and SOL balance.
- **Swap on Jupiter**: opens Jupiter with the token pre-selected.
- **Filters**: anomaly threshold, minimum 24h volume and liquidity, number of cards.

## Data source

All market data comes from the **CoinGecko API** (onchain DEX endpoints: pools, trending pools, tokens, OHLCV). Each card is labelled "Data by CoinGecko".

The CoinGecko API key is **not** stored in the app or in this repository. The app talks to a small Cloudflare Worker proxy that holds the key as a server-side secret and only forwards `/api/v3/onchain/`, `/api/v3/simple/` and `/api/v3/coins/` requests.

## Wallet

Wallet connection uses **Mobile Wallet Adapter** via `@wallet-ui/react-native-kit` and `@solana/kit`. The app runs on Solana mainnet. No private keys are handled by the app.

## Tech stack

Expo (React Native), Expo Router, TypeScript, nanostores, MMKV, `@solana/kit`, Mobile Wallet Adapter.

## Run locally

Mobile Wallet Adapter needs a development build (Expo Go is not supported).

```
npm install
npx eas-cli build --platform android --profile development
npx expo start --dev-client
```

Install the development build on an Android phone, then connect it to the dev server.

## Build a standalone APK

```
npx eas-cli build --platform android --profile preview
```

## Notes

- Radar picks tokens from the most traded and trending Solana pools. Wrapped SOL and stablecoins are excluded.
- If no token passes the strict filters, the radar falls back to the most active tokens so the screen is never empty.
- For small, low-liquidity tokens Jupiter may not pre-fill the token in its swap page.
- This app is informational and is not financial advice.