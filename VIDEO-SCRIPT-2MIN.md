# 2-Minute Demo Video Script — SSR.FUN Reserve Studio & Beta QA Lab

> **Target Length:** 120 seconds (`2:00`)  
> **Format:** 1080p screen recording (live GitHub Pages URL + quick flash of `ssr.fun/leaderboard` + terminal running `npm test`)  
> **Tone:** Crisp, builder-to-builder, zero fluff.

---

## [0:00 – 0:15] Hook & Positioning (15s)
**On screen:** Open the live **SSR.FUN Reserve Studio & Beta QA Lab** (Tab 1: Reserve Architect).  
**Voiceover:**  
> "Hi SSR team — for the SSR.FUN Beta Launch Challenge, I didn't just launch a Reserve and write a generic tweet. I audited the live beta app, `ssr.fun/leaderboard`, and `ssr.fun/docs`, and built an open-source, zero-key **SSR.FUN Reserve Studio & Beta QA Lab** that models your exact mainnet protocol economics and documents 10 reproducible beta bugs."

---

## [0:15 – 0:45] Tab 1: Reserve Architect & Exact Protocol Fee Engine (30s)
**On screen:** Click the **Solana AI Equity Barbell (`$SOLAI`)** preset. Adjust the Mint Fee slider down to `0%` (showing the `0.5%` protocol floor), toggle Raydium Standard CPMM Pool, and move Pool Price Deviation above `1.0%` (showing Holder Share switch from *Locked LP / Backing* to *Backing Only*). Scroll briefly to the 30/90/365-day projection table.  
**Voiceover:**  
> "First, the **Reserve Architect** validates SSR.FUN's exact on-chain rules: up to 10 assets, exact 10,000-bps target weights, 32-byte Metaplex names, and `$1` USDC seed minimums. On the right is your exact documented fee engine: the `max(0.5%, rate/2)` mint and ongoing splits, `0.15%` Token-2022 transfer fee, Raydium CPMM `0.25%` LP and `0.75%` creator splits, and even the 1% pool-deviation rule that routes Holder Share to backing-only when pool price drifts. Creators immediately see 30, 90, and 365-day NAV dilution versus holder burn accretion."

---

## [0:45 – 1:15] Tab 2: Leaderboard War Room & Investment Thesis (30s)
**On screen:** Click **Leaderboard & PnL War Room**. Show the verified Nov 28 snapshot (`9` Reserves, `$BEAGLE` at `$409.62`, `$SAIR` at `+1.86%`). Drag the `SOL` and `NVDAx` sliders to show simulated PnL beating `+1.86%`. Click **Copy X Post**.  
**Voiceover:**  
> "Next, the **Leaderboard War Room** captures the live Nov 28 campaign state: 7 of 9 Reserves are negative and `#1` PnL is just `+1.86%`. My thesis—**Solana AI Equity Barbell (`$SOLAI`)**—pairs 35% SOL and 10% JUP with 25% NVDAx, 20% QQQx, and a 10% USDC buffer at 0.5% mint / 0% redeem fees to control drawdown while capturing upside. You can stress-test 48-hour moves and copy an X-ready thesis post in one click."

---

## [1:15 – 1:45] Tab 3: 10 Reproducible Beta QA Findings (30s)
**On screen:** Click **Beta QA Dossier**. Filter by **High (2)** to highlight `BUG-01` (Legal Disclosures trapped behind BETA gate) and `BUG-02` (promised Trader Leaderboard missing on `/leaderboard`). Switch back to **All (10)**, point to `BUG-03` (duplicate `$SAIR` ticker), `BUG-06` (`?tab=self-pool` mismatch), and click **Copy All for In-App Feedback**.  
**Voiceover:**  
> "For the **Best Beta Contributor** track, here are **10 real, reproducible findings** captured directly on `ssr.fun`: two High-severity blockers—public Legal Disclosures trapped behind the BETA key gate, and the missing Trader Leaderboard promised in the `$150` Volume track—plus duplicate `$SAIR` ticker collisions, loading-state flashes, soft-404 doc routes, and the `?tab=self-pool` query mismatch. Every report has exact repro steps and a 1-click copy payload I also submitted via the in-app feedback button."

---

## [1:45 – 2:00] Proof & Close (15s)
**On screen:** Click **Protocol & PDAs** tab briefly (showing Mainnet Program `8hTW7f...` and 16 PDAs), then show terminal passing `npm test` (10/10 green) and `npm run build` (zero errors).  
**Voiceover:**  
> "Everything is 100% client-side, zero-key, unit-tested with Vitest, and live on GitHub Pages. All links, wallet address, X thesis post, and in-app feedback confirmation are in my Superteam Earn submission. Thanks for building SSR.FUN!"
