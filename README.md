# SSR.FUN Reserve Studio & Beta QA Lab

> **Built for the [SSR.FUN Beta Launch Challenge](https://superteam.fun/earn/listing/ssrfun-beta-launch-challenge/) (Strategic Super Reserve · Superteam Earn)**  
> **Zero-key 1-click live demo · Protocol-exact Solana Anchor math · 10 Reproducible Beta QA Findings · 100% Automated Test Suite**

---

## Why This Exists

Most Beta Launch submissions stop at a single tweet or generic UI feedback. **SSR.FUN Reserve Studio & Beta QA Lab** is a zero-key, client-side companion tool for SSR.FUN creators, traders, and the Strategic Super Reserve engineering team:

1. **Reserve Architect & Exact Fee Engine** — Design up to 10-asset Solana Reserves (Crypto SPL + Token-2022 + xStocks/ETFs), validate exact `10,000 bps` target weights, 32-byte Metaplex names, and `$1 USDC` seed floors, and simulate SSR.FUN's exact fee splits (`max(0.5%, rate / 2)` mint/ongoing floors, `0.15%` Token-2022 transfer fee, Raydium Standard CPMM `0.25%` LP + `0.75%` creator splits, optional Trade Tax, and Holder Share backing/burn accretion).
2. **Verified `ssr.fun/leaderboard` War Room** — Captures the live `2026-11-28` campaign state (`24` wallets, `9` Reserves, `$409.62` Volume #1, `+1.86%` PnL #1), lets creators stress-test 48h basket PnL moves, and generates a ready-to-post X Investment Thesis + PnL card draft tagging `@strategicsuperr`.
3. **Reproducible Beta QA Dossier (10 Verified Findings)** — Documents 2 High, 5 Medium, and 3 Low issues reproduced directly on `ssr.fun`, `ssr.fun/leaderboard`, and `ssr.fun/docs`—complete with 1-click copy for SSR.FUN's bottom-right in-app feedback widget.
4. **Protocol & 16-PDA Reference** — Quick-copy reference for SSR.FUN's Mainnet (`8hTW7fHwn8t8hcgTVeyAhHMiCTHGUP3783NWUTBBFwH9`) and DevNet (`2dURvmSdHeyaFES5rxaE1zgPSHCBLW5BLNguJ2Tu1mkW`) Anchor programs, all 16 PDAs, and the 6 Reserve lifecycle states.

---

## Architecture

```mermaid
flowchart LR
    U["Creator / Trader / SSR Team"] --> UI["React + TypeScript Studio UI"]
    UI --> M1["Reserve Architect & Validator<br/>(<=10 assets · 10,000 bps · 32B name)"]
    UI --> M2["Protocol Fee & NAV Engine<br/>(Mint/Redeem/Ongoing · Token-2022 · Raydium CPMM)"]
    UI --> M3["Leaderboard & PnL War Room<br/>(2026-11-28 Snapshot · X Thesis Generator)"]
    UI --> M4["Beta QA Dossier<br/>(10 Verified Bugs · 1-Click In-App Copy)"]
    M1 & M2 --> MATH["src/domain/protocol.ts<br/>Pure Deterministic TypeScript"]
    MATH --> TESTS["Vitest Automated Suite<br/>Unit + UI Integration Tests"]
    UI --> GHP["GitHub Pages Workflow<br/>.github/workflows/pages.yml"]
```

---

## Quick Start (Local)

```bash
npm install
npm test          # Run Vitest unit + UI integration suite
npm run typecheck # Strict TypeScript check
npm run build     # Production Vite bundle (dist/)
npm run dev       # Local dev server
```

## 1-Click GitHub Pages Deployment

Push this repository to GitHub (`main` branch) and enable **Settings → Pages → Source: GitHub Actions**.  
[`.github/workflows/pages.yml`](.github/workflows/pages.yml) automatically runs `npm test && npm run typecheck && npm run build` and deploys `dist/` with relative asset paths (`base: './'`).

---

## Submission & Strategy Documents

- [`RIVAL-GAP-ANALYSIS.md`](RIVAL-GAP-ANALYSIS.md) — Live leaderboard breakdown (`9` Reserves, `29` submissions) and systematic edge across all 3 tracks.
- [`VIDEO-SCRIPT-2MIN.md`](VIDEO-SCRIPT-2MIN.md) — Tight 120-second demo walkthrough script with exact timestamps and on-screen cues.
- [`SUBMISSION-FORM-FIELDS.md`](SUBMISSION-FORM-FIELDS.md) — Copy-paste Superteam Earn submission text, X thesis post, in-app feedback payload, and 5-minute mainnet launch checklist.

---

## Verification & Grounding

- **Protocol Spec:** Grounded directly in `https://ssr.fun/docs` (updated 3 Nov 2026).
- **Live QA & Leaderboard Snapshot:** Verified on `https://ssr.fun/`, `https://ssr.fun/#/campaign`, `https://ssr.fun/leaderboard`, and `https://ssr.fun/docs` on `2026-11-28`.
- **Security:** 100% client-side, zero API keys, zero private keys, zero external trackers.
