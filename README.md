# Rose

A warm, private period tracker. Everything is stored on your device and nothing is sent to a server.

## Features

- Log periods and daily check-ins
- Calendar with predictions and the fertile window
- Cycle insights and wellness tips
- PIN lock
- No account and no backend

## Built with

Next.js 16, React 19, TypeScript, Tailwind CSS

## Getting started

```bash
git clone https://github.com/kunal-shetty/rose.git
cd rose
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project structure

| Path | Contents |
| --- | --- |
| `components/dashboard` | Dashboard, calendar, insights and settings |
| `components/onboarding` | First-run setup |
| `components/auth` | PIN lock |
| `lib/cycle.ts` | Cycle calculations |
| `hooks/use-bloom-storage.ts` | On-device storage |

## Good to know

- Predictions are estimates. Do not use them as contraception or medical advice.
- The PIN cannot be reset remotely. Clearing the app data removes both the PIN and your logs.
