# Superteam Earn Submission Pack — SSR.FUN Beta Launch Challenge

> **Listing URL:** https://superteam.fun/earn/listing/ssrfun-beta-launch-challenge/  
> **Deadline:** November 30, 2026 at 23:59 UTC  
> **Winner Announcement:** December 8, 2026  
> **Tracks Targeted:** Best Beta Contributor (\$50) + Highest PnL (\$100) + Highest Volume (\$150) — *one participant can win multiple tracks!*

---

## 1. 5-Minute Pre-Submission Manual Checklist (Do This Before Clicking "Submit Now")

1. **Get BETA Key & Sign Up:**
   - Visit https://ssr.fun/beta?next=%2F%23%2Fcampaign and claim your free BETA key with the **exact same X handle** linked to your Superteam Earn profile.
   - Enter the key at https://ssr.fun/#/campaign, connect your Solana wallet, and sign the free campaign message with your X handle.
2. **Follow Official X Account:**
   - Follow https://x.com/strategicsuperr (`@strategicsuperr`).
3. **Launch Your Reserve (or Trade):**
   - On `ssr.fun`, launch **`Solana AI Equity Barbell` (`$SOLAI`)**: `35% SOL · 25% NVDAx · 20% QQQx · 10% JUP · 10% USDC` (Mint fee `0.5%`, Redeem fee `0%`, Ongoing `0.5%/yr`, seed `>= $1 USDC` — recommended `$10–$25 USDC` for clean PnL tracking).
   - *(Tip: If any xStock route has wide weekend spreads, use the pure-crypto **`Solana Core Infra` (`$INFRA`)** preset: `40% SOL · 25% JUP · 20% JTO · 15% PYTH`.)*
4. **Submit In-App Feedback (Mandatory Requirement #5):**
   - With your **signed-up Solana wallet connected** on `ssr.fun`, click the **feedback button in the bottom-right corner** and paste the payload from **Section 3** below.
5. **Publish Your X Post (Mandatory Requirement #4):**
   - Post the thesis from **Section 2** below (with your live Reserve URL + PnL card screenshot from `ssr.fun`).
6. **Deploy GitHub Pages Live Demo (1-Click):**
   - Push this folder to a public GitHub repo (`main` branch) and enable **Settings → Pages → GitHub Actions**. Copy the resulting `https://<user>.github.io/<repo>/` URL into Section 4.

---

## 2. Copy-Paste X Post (Investment Thesis + PnL Card)

> *(Attach your SSR.FUN Reserve PnL card screenshot before posting!)*

```text
Just launched Solana AI Equity Barbell ($SOLAI) on @strategicsuperr (SSR.FUN) for the Beta Launch Challenge.

Basket (10,000 bps on-chain):
• 35% SOL + 10% JUP (Solana execution & DEX velocity)
• 25% NVDAx + 20% QQQx (AI & Nasdaq tokenized equities)
• 10% USDC (drawdown buffer)

Why? 7 of 9 Beta Reserves are currently negative—combining 0.5% mint / 0% redeem friction with a crypto + xStocks barbell targets steady positive NAV without custodial lockups.

Reserve: https://ssr.fun/r/<PASTE_YOUR_RESERVE_MINT>
Open-source Reserve Studio & 10-Bug Beta QA Lab I built for SSR creators: https://belnadir2005.github.io/ssrfun-reserve-studio/

#SSRFUN #Solana #SuperteamEarn
```

---

## 3. Copy-Paste Payload for SSR.FUN Bottom-Right In-App Feedback Button

> *(Make sure your signed-up Solana wallet is connected when submitting!)*

```text
SSR.FUN Beta Launch QA Dossier — 10 Reproducible Findings (verified 2026-11-28)

[HIGH]
1. BUG-01 (Compliance): Public Legal Disclosures, Terms & Privacy links in /docs (/#/legal/terms, /#/legal/disclosures, /#/legal/privacy) are trapped behind the BETA key gate. Prospective creators/LPs cannot read legal disclosures before onboarding. Fix: allowlist /#/legal/* outside the gate.
2. BUG-02 (Campaign): /leaderboard states "Signed-up traders compete too: the prize goes to the top Reserve or the top trader, whichever is bigger", yet no Trader Leaderboard or trader volume tab exists on /leaderboard.

[MEDIUM]
3. BUG-03 (Data Integrity): Ranks #2 and #3 on /leaderboard share identical Reserve name, ticker ($SAIR), and creator (@MonachusMercati), with #3 having 0 supply (n/a PnL) yet $107.23 volume. Fix: display compact Reserve ID/mint pill + duplicate-ticker warning.
4. BUG-04 (Gate UX): Deep links (/#/dtr/mainnet-beta-97, /#/legal/terms) flash "Private BETA" hiding the CTA before GET /api/site/claim resolves (plus aborted status-0 claim calls), explaining why Earn users thought BETA was closed.
5. BUG-05 (Loading State): /leaderboard flashes "Beta Campaign", hides dates, and shows empty tables with no spinner/skeleton while /api/mainnet/campaign-leaderboard loads.
6. BUG-06 (Docs Routing): /docs/add-liquidity?tab=self-pool fails to select "Pooling it yourself" (actual working param is ?tab=before).
7. BUG-07 (Soft 404): /docs/nonexistent returns HTTP 200 OK instead of 404 while rendering "Page not found".

[LOW]
8. BUG-08 (Landing): / still uses <title>SSR.FUN — Coming Soon</title> while showing "BETA is live", and omits a link to /docs.
9. BUG-09 (Layout): /leaderboard truncates Reserve names and X handles even at 1280x800 desktop without hover tooltips.
10. BUG-10 (Docs): Superteam listing highlights "800+ tokenized stocks and ETFs", but /docs never documents xStocks/ETFs or weekend liquidity spread caveats.

I also built a zero-key open-source SSR.FUN Reserve Studio & Beta QA Lab (exact protocol fee/NAV engine + interactive QA dossier): https://belnadir2005.github.io/ssrfun-reserve-studio/
```

---

## 4. Copy-Paste Superteam Earn Submission Fields

### Submission Link (Primary URL)
`<PASTE_YOUR_X_POST_URL>` *(or GitHub Pages live demo URL if the form has a separate X link field)*

### Tweet / X Post Link
`<PASTE_YOUR_X_POST_URL>`

### Wallet Address (Solana)
`<PASTE_YOUR_SIGNED_UP_SOLANA_WALLET_ADDRESS>`

### Anything Else / Description (Copy-Paste Verbatim)
```markdown
## SSR.FUN Beta Launch Challenge Submission

1. **Signed-up Solana Wallet:** `<PASTE_YOUR_SIGNED_UP_SOLANA_WALLET_ADDRESS>` (signed at `ssr.fun/#/campaign` with matching Superteam Earn X handle `@<YOUR_X_HANDLE>`)
2. **X Investment Thesis & PnL Card:** `<PASTE_YOUR_X_POST_URL>` (following `@strategicsuperr`)
3. **In-App Feedback Confirmation:** Confirmed — submitted all 10 reproducible Beta QA findings directly via the bottom-right feedback button on `ssr.fun` with my signed-up wallet connected.

### Bonus Deliverable for Best Beta Contributor ($50 Track)
To go beyond generic feedback, I built an open-source, zero-key **SSR.FUN Reserve Studio & Beta QA Lab** tailored 100% to SSR.FUN's mainnet Anchor protocol (`8hTW7fHwn8t8hcgTVeyAhHMiCTHGUP3783NWUTBBFwH9`):

- **Live 1-Click Demo (Zero Keys Required):** https://belnadir2005.github.io/ssrfun-reserve-studio/
- **GitHub Repository (100% passing Vitest suite):** https://github.com/belnadir2005/ssrfun-reserve-studio
- **2-Minute Walkthrough Video:** `<PASTE_YOUR_VIDEO_LINK_IF_RECORDED>`

**What's inside:**
- **Protocol-Exact Fee & NAV Engine:** Implements SSR.FUN's documented `max(0.5%, rate/2)` mint/ongoing floors, redemption split, `0.15%` Token-2022 transfer fee, Raydium Standard CPMM `0.25%` LP + `0.75%` creator fee splits, optional Trade Tax, and the `1%` pool-deviation Holder Share rule.
- **Verified Leaderboard War Room:** Models 48h basket PnL against the live Nov 28 `ssr.fun/leaderboard` snapshot and generates X-ready thesis posts.
- **10 Reproducible Beta QA Reports:** 2 High (`/#/legal/*` trapped behind BETA gate; missing Trader Leaderboard), 5 Medium (duplicate `$SAIR` ticker collision, `Private BETA` flash, empty `/leaderboard` flash, `?tab=self-pool` mismatch, `/docs/*` soft-404), and 3 Low issues—all with exact repro steps and concrete fixes.
```
