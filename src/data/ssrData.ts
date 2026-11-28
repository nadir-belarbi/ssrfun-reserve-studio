import type { FeeConfig, ReserveAssetInput } from '../domain/protocol';

export interface StrategyPreset {
  id: string;
  name: string;
  symbol: string;
  tagline: string;
  thesisSummary: string;
  assets: ReserveAssetInput[];
  recommendedFees: FeeConfig;
  defaultPriceMoves: Record<string, number>;
}

export interface LeaderboardEntry {
  rankVolume: number;
  rankPnl: number | null;
  name: string;
  symbol: string;
  creator: string;
  volumeUsdc: number;
  pnlPct: number | null;
  reservePath: string;
  note?: string;
}

export type BugSeverity = 'High' | 'Medium' | 'Low';

export interface BetaBugReport {
  id: string;
  severity: BugSeverity;
  category: 'Compliance' | 'Campaign' | 'Data Integrity' | 'Routing & UX' | 'Docs & SEO';
  route: string;
  title: string;
  reproSteps: string[];
  expected: string;
  actual: string;
  impact: string;
  suggestedFix: string;
}

export interface PdaReference {
  account: string;
  seeds: string;
  purpose: string;
}

export const ASSET_CATALOG: ReserveAssetInput[] = [
  { symbol: 'SOL', name: 'Solana (Wrapped SOL in vault)', category: 'crypto', weightPct: 0, jupiterRoutable: true },
  { symbol: 'NVDAx', name: 'NVIDIA Tokenized Stock (xStocks)', category: 'rwa-stock', weightPct: 0, jupiterRoutable: true },
  { symbol: 'QQQx', name: 'Invesco QQQ Tokenized ETF (xStocks)', category: 'rwa-etf', weightPct: 0, jupiterRoutable: true },
  { symbol: 'SPYx', name: 'SPDR S&P 500 Tokenized ETF (xStocks)', category: 'rwa-etf', weightPct: 0, jupiterRoutable: true },
  { symbol: 'TSLAx', name: 'Tesla Tokenized Stock (xStocks)', category: 'rwa-stock', weightPct: 0, jupiterRoutable: true },
  { symbol: 'JUP', name: 'Jupiter', category: 'crypto', weightPct: 0, jupiterRoutable: true },
  { symbol: 'JTO', name: 'Jito', category: 'crypto', weightPct: 0, jupiterRoutable: true },
  { symbol: 'PYTH', name: 'Pyth Network', category: 'crypto', weightPct: 0, jupiterRoutable: true },
  { symbol: 'USDC', name: 'USD Coin', category: 'stablecoin', weightPct: 0, jupiterRoutable: true },
  { symbol: 'AAPLx', name: 'Apple Tokenized Stock (xStocks)', category: 'rwa-stock', weightPct: 0, jupiterRoutable: true },
];

export const STRATEGY_PRESETS: StrategyPreset[] = [
  {
    id: 'solai-barbell',
    name: 'Solana AI Equity Barbell',
    symbol: 'SOLAI',
    tagline: 'Hybrid Crypto × xStocks Barbell built to beat +1.86% PnL with controlled volatility',
    thesisSummary:
      'Pairs high-beta Solana execution rails (35% SOL, 10% JUP) with AI semiconductor & Nasdaq leadership (25% NVDAx, 20% QQQx) and a 10% USDC dry-powder buffer. Low 0.5% mint / 0% redeem fees eliminate friction for organic minters.',
    assets: [
      { symbol: 'SOL', name: 'Solana (Wrapped SOL in vault)', category: 'crypto', weightPct: 35, jupiterRoutable: true },
      { symbol: 'NVDAx', name: 'NVIDIA Tokenized Stock (xStocks)', category: 'rwa-stock', weightPct: 25, jupiterRoutable: true },
      { symbol: 'QQQx', name: 'Invesco QQQ Tokenized ETF (xStocks)', category: 'rwa-etf', weightPct: 20, jupiterRoutable: true },
      { symbol: 'JUP', name: 'Jupiter', category: 'crypto', weightPct: 10, jupiterRoutable: true },
      { symbol: 'USDC', name: 'USD Coin', category: 'stablecoin', weightPct: 10, jupiterRoutable: true },
    ],
    recommendedFees: {
      tokenStandard: 'token-2022',
      mintFeePct: 0.5,
      redeemFeePct: 0,
      ongoingAnnualFeePct: 0.5,
      raydiumPoolEnabled: true,
      tradeTaxPct: 0.25,
      holderSharePct: 50,
      poolPriceDeviationPct: 0.4,
    },
    defaultPriceMoves: { SOL: 4.2, NVDAx: 3.1, QQQx: 1.4, JUP: 5.0, USDC: 0 },
  },
  {
    id: 'rwa-shield',
    name: 'DeFi & RWA Shield',
    symbol: 'SHIELD',
    tagline: 'Capital-preservation Reserve combining S&P 500 xStocks, USDC, and Solana staking beta',
    thesisSummary:
      'Designed for choppy weekend crypto markets: 40% USDC + 25% SPYx dampens drawdowns (7 of 9 current Beta Reserves are negative), while 20% SOL + 15% JTO captures upside momentum.',
    assets: [
      { symbol: 'USDC', name: 'USD Coin', category: 'stablecoin', weightPct: 40, jupiterRoutable: true },
      { symbol: 'SPYx', name: 'SPDR S&P 500 Tokenized ETF (xStocks)', category: 'rwa-etf', weightPct: 25, jupiterRoutable: true },
      { symbol: 'SOL', name: 'Solana (Wrapped SOL in vault)', category: 'crypto', weightPct: 20, jupiterRoutable: true },
      { symbol: 'JTO', name: 'Jito', category: 'crypto', weightPct: 15, jupiterRoutable: true },
    ],
    recommendedFees: {
      tokenStandard: 'token-2022',
      mintFeePct: 0.5,
      redeemFeePct: 0,
      ongoingAnnualFeePct: 0.5,
      raydiumPoolEnabled: false,
      tradeTaxPct: 0,
      holderSharePct: 0,
      poolPriceDeviationPct: 0.2,
    },
    defaultPriceMoves: { USDC: 0, SPYx: 1.2, SOL: 4.0, JTO: 6.5 },
  },
  {
    id: 'solana-infra',
    name: 'Solana Core Infra',
    symbol: 'INFRA',
    tagline: 'Pure-play Solana execution, liquidity, MEV, and oracle stack',
    thesisSummary:
      'Concentrated exposure to Solana fee-generating primitives: SOL (40%), JUP (25%), JTO (20%), and PYTH (15%) with 100% deep 24/7 Jupiter liquidity and zero equity market-hours spread risk.',
    assets: [
      { symbol: 'SOL', name: 'Solana (Wrapped SOL in vault)', category: 'crypto', weightPct: 40, jupiterRoutable: true },
      { symbol: 'JUP', name: 'Jupiter', category: 'crypto', weightPct: 25, jupiterRoutable: true },
      { symbol: 'JTO', name: 'Jito', category: 'crypto', weightPct: 20, jupiterRoutable: true },
      { symbol: 'PYTH', name: 'Pyth Network', category: 'crypto', weightPct: 15, jupiterRoutable: true },
    ],
    recommendedFees: {
      tokenStandard: 'token-2022',
      mintFeePct: 1.0,
      redeemFeePct: 0.5,
      ongoingAnnualFeePct: 1.0,
      raydiumPoolEnabled: true,
      tradeTaxPct: 0.5,
      holderSharePct: 40,
      poolPriceDeviationPct: 0.6,
    },
    defaultPriceMoves: { SOL: 3.8, JUP: 5.2, JTO: 4.5, PYTH: 2.0 },
  },
];

export const LEADERBOARD_SNAPSHOT_META = {
  capturedAtUtc: '2026-11-28T20:27:00Z',
  campaignWindow: '10 Nov, 14:00 UTC – 30 Nov, 23:59 UTC',
  walletsSignedUp: 24,
  reservesEntered: 9,
  superteamSubmissions: 29,
  refreshIntervalMinutes: 30,
};

export const LEADERBOARD_SNAPSHOT: LeaderboardEntry[] = [
  {
    rankVolume: 1,
    rankPnl: 3,
    name: 'BaldEagle',
    symbol: '$BEAGLE',
    creator: '@mel_sol1',
    volumeUsdc: 409.62,
    pnlPct: -1.0,
    reservePath: '/r/9Zgbd6Rc77Jb8LPGAYXYYFXqLJy2pTQNk6JePe6RfrUj',
  },
  {
    rankVolume: 2,
    rankPnl: 1,
    name: 'SOLANA AI INFRASTRUCTURE RESERVE',
    symbol: '$SAIR',
    creator: '@MonachusMercati',
    volumeUsdc: 316.51,
    pnlPct: 1.86,
    reservePath: '/r/78w4wPwyxJuZD6wzmVdnTw4WrfdZcimFLwhfUsK9ASLH',
    note: 'Current PnL #1 (+1.86%)',
  },
  {
    rankVolume: 3,
    rankPnl: null,
    name: 'SOLANA AI INFRASTRUCTURE RESERVE',
    symbol: '$SAIR',
    creator: '@MonachusMercati',
    volumeUsdc: 107.23,
    pnlPct: null,
    reservePath: '/r/CxyKqN43oP5qpDam2WVfNkakESDis44cTTNdVo1Qgprf',
    note: 'BUG-03: Duplicate name/ticker; 0 circulating supply (n/a PnL)',
  },
  {
    rankVolume: 4,
    rankPnl: 7,
    name: 'KingintheNorth Reserve',
    symbol: '$KING',
    creator: '@daniel10124861',
    volumeUsdc: 18.0,
    pnlPct: -14.19,
    reservePath: '/r/kinginthenorth',
  },
  {
    rankVolume: 5,
    rankPnl: 2,
    name: 'Voldemort Reserve',
    symbol: '$VOLDEMORT',
    creator: '@voldemorttt11',
    volumeUsdc: 5.74,
    pnlPct: -0.02,
    reservePath: '/r/voldemort',
  },
  {
    rankVolume: 6,
    rankPnl: 5,
    name: 'Vasyl Solana Beta',
    symbol: '$VSB',
    creator: '@vasylpetrovych2',
    volumeUsdc: 1.5,
    pnlPct: -7.14,
    reservePath: '/r/vsb',
  },
  {
    rankVolume: 7,
    rankPnl: 4,
    name: "Volde's",
    symbol: '$MORT',
    creator: '@volde421829',
    volumeUsdc: 1.0,
    pnlPct: -1.11,
    reservePath: '/r/mort',
  },
  {
    rankVolume: 8,
    rankPnl: 6,
    name: 'Solana Core',
    symbol: '$CORE',
    creator: '@0xdeadbeaf__',
    volumeUsdc: 1.0,
    pnlPct: -12.05,
    reservePath: '/r/core',
  },
  {
    rankVolume: 9,
    rankPnl: 8,
    name: 'Upnorthgamer',
    symbol: '$GAME',
    creator: '@upnorthgamers',
    volumeUsdc: 1.0,
    pnlPct: -32.13,
    reservePath: '/r/game',
  },
];

export const BETA_QA_FINDINGS: BetaBugReport[] = [
  {
    id: 'BUG-01',
    severity: 'High',
    category: 'Compliance',
    route: '/docs -> /#/legal/terms, /#/legal/disclosures, /#/legal/privacy',
    title: 'Public Legal Disclosures, Terms & Privacy Policy are trapped behind the BETA key gate',
    reproSteps: [
      'Open https://ssr.fun/docs in an incognito browser (no BETA key session).',
      'Click Terms, Disclosures, or Privacy in the documentation header/footer or liquidity guide.',
      'Observe the browser navigating to /#/legal/disclosures and rendering the BETA key login wall.',
    ],
    expected: 'Legal Terms, Risk Disclosures, and Privacy Policy must be publicly readable without authentication or a BETA key.',
    actual: 'All /#/legal/* routes are intercepted by the BETA key gate, blocking prospective creators and LPs from reviewing legal terms before onboarding.',
    impact: 'Compliance risk and user trust friction; prospective LPs cannot read risk disclosures before committing capital.',
    suggestedFix: 'Allowlist /#/legal/* (or serve static /legal/terms, /legal/disclosures, /legal/privacy routes) outside the BETA key auth middleware.',
  },
  {
    id: 'BUG-02',
    severity: 'High',
    category: 'Campaign',
    route: '/leaderboard',
    title: 'Highest Volume track promises a Trader Leaderboard, but no Trader rankings exist on /leaderboard',
    reproSteps: [
      'Open https://ssr.fun/leaderboard.',
      'Read the Highest Volume ($150) track description: "Signed-up traders compete too: the prize goes to the top Reserve or the top trader, whichever is bigger."',
      'Inspect all tables and tabs on /leaderboard.',
    ],
    expected: 'A Trader Volume leaderboard (or Reserve vs Trader toggle) showing top signed-up trader volumes so participants can track the $150 prize.',
    actual: 'Only Reserve Volume and Reserve PnL tables are rendered. Signed-up traders have zero visibility into their rank or volume.',
    impact: 'Reduces trader participation and creates ambiguity around who is winning the $150 Highest Volume track.',
    suggestedFix: 'Expose top trader wallet/handle volumes from /api/mainnet/campaign-leaderboard and render a "Top Traders" tab alongside "Top Reserves".',
  },
  {
    id: 'BUG-03',
    severity: 'Medium',
    category: 'Data Integrity',
    route: '/leaderboard',
    title: 'Duplicate Reserve name & ticker ($SAIR) by the same creator with 0 circulating supply',
    reproSteps: [
      'Open https://ssr.fun/leaderboard and inspect Ranks #2 and #3 on the Volume table.',
      'Compare /r/78w4wPwyxJuZD6wzmVdnTw4WrfdZcimFLwhfUsK9ASLH ($316.51, +1.86% PnL) and /r/CxyKqN43oP5qpDam2WVfNkakESDis44cTTNdVo1Qgprf ($107.23, n/a PnL).',
    ],
    expected: 'Clear visual disambiguation (short mint address or Reserve ID badge) and optional duplicate-ticker warning during creation.',
    actual: 'Both rows display identical name ("SOLANA AI INFRASTRUCTURE RESERVE"), ticker ($SAIR), and creator (@MonachusMercati), confusing users.',
    impact: 'Users can accidentally trade or click the wound-down/0-supply duplicate Reserve instead of the active one.',
    suggestedFix: 'Append a compact Reserve ID/mint pill (e.g. #97 · 78w4...ASLH) in leaderboard rows and warn creators when launching a duplicate symbol.',
  },
  {
    id: 'BUG-04',
    severity: 'Medium',
    category: 'Routing & UX',
    route: '/#/dtr/mainnet-beta-97, /#/legal/terms',
    title: 'Flash of "Private BETA" state (hiding CTA) + cancelled /api/site/claim requests on deep links',
    reproSteps: [
      'Open https://ssr.fun/#/dtr/mainnet-beta-97 in a fresh session with DevTools Network open.',
      'Watch the initial paint before GET /api/site/claim resolves.',
    ],
    expected: 'Render a neutral skeleton or server-injected gate config so the "BETA is live" CTA does not jump/flash.',
    actual: 'Page initially renders "Private BETA" with no "Get your BETA key" button, then shifts to "BETA is live" once /api/site/claim returns (with intermittent aborted status-0 claim calls during hash transitions).',
    impact: 'Explains why multiple Superteam Earn commenters believed the BETA was closed and could not find how to get a key.',
    suggestedFix: 'Inject the public beta-open flag in the HTML shell (or hold CTA rendering behind a brief skeleton) and use AbortController cleanly on route changes.',
  },
  {
    id: 'BUG-05',
    severity: 'Medium',
    category: 'Routing & UX',
    route: '/leaderboard',
    title: 'No loading skeleton on /leaderboard — flashes empty tables and wrong header badge',
    reproSteps: [
      'Throttle network to Slow 3G in DevTools and load https://ssr.fun/leaderboard.',
      'Observe the header pill, campaign dates, and both tables while GET /api/mainnet/campaign-leaderboard is pending.',
    ],
    expected: 'Display accessible loading skeletons (aria-busy="true") until leaderboard JSON arrives.',
    actual: 'Displays "Beta Campaign" instead of "Live now", hides campaign dates, and renders empty table headers with zero rows and no loading/empty-state text.',
    impact: 'Makes the campaign look inactive or broken on slower mobile connections.',
    suggestedFix: 'Add an explicit loading skeleton state and error retry banner tied to the /api/mainnet/campaign-leaderboard fetch lifecycle.',
  },
  {
    id: 'BUG-06',
    severity: 'Medium',
    category: 'Docs & SEO',
    route: '/docs/add-liquidity?tab=self-pool',
    title: 'Docs tab query parameter ?tab=self-pool fails to select the "Pooling it yourself" tab',
    reproSteps: [
      'Navigate directly to https://ssr.fun/docs/add-liquidity?tab=self-pool.',
      'Compare with https://ssr.fun/docs/add-liquidity?tab=before.',
    ],
    expected: 'Query parameter ?tab=self-pool should either activate the self-pool tab or redirect to the canonical tab slug.',
    actual: '?tab=self-pool silently falls back to the default tab; only ?tab=before activates the "Pooling it yourself" view.',
    impact: 'Deep links shared in support/community threads land users on the wrong liquidity instructions.',
    suggestedFix: 'Normalize tab query slugs (accept self-pool as an alias or update internal links to ?tab=self-pool) and sync URL searchParams on tab click.',
  },
  {
    id: 'BUG-07',
    severity: 'Medium',
    category: 'Docs & SEO',
    route: '/docs/nonexistent',
    title: 'Invalid /docs/* routes return HTTP 200 OK (Soft 404) while rendering "Page not found"',
    reproSteps: [
      'Open https://ssr.fun/docs/nonexistent and inspect the document HTTP status in DevTools Network.',
    ],
    expected: 'Return HTTP 404 Not Found status code alongside the not-found view.',
    actual: 'Server responds with HTTP 200 OK while rendering "Page not found" in the DOM.',
    impact: 'Hurts search engine indexing (soft-404 penalties) and breaks automated link-checkers.',
    suggestedFix: 'Configure the server/edge router to return status 404 for unmatched /docs/* paths.',
  },
  {
    id: 'BUG-08',
    severity: 'Low',
    category: 'Routing & UX',
    route: '/',
    title: 'Root landing page has stale <title> ("Coming Soon") and omits any link to /docs',
    reproSteps: [
      'Open https://ssr.fun/ without a BETA key.',
      'Check document.title ("SSR.FUN — Coming Soon") vs the visible pill ("BETA is live").',
      'Look for a link to /docs on the page.',
    ],
    expected: 'Document title should reflect "SSR.FUN — Public BETA" and include a visible Docs link (matching /beta and /leaderboard).',
    actual: 'Title still says "Coming Soon" and there is no Docs link anywhere on /.',
    impact: 'Creates confusing browser tabs/social previews and hides protocol documentation from first-time visitors.',
    suggestedFix: 'Update <title> to "SSR.FUN — Tokenized Reserves Beta" and add a footer nav linking /docs and /leaderboard.',
  },
  {
    id: 'BUG-09',
    severity: 'Low',
    category: 'Routing & UX',
    route: '/leaderboard',
    title: 'Leaderboard Reserve names and X handles truncate aggressively even on 1280×800 desktop',
    reproSteps: [
      'Open https://ssr.fun/leaderboard at 1280×800 viewport.',
      'Observe cells such as "SOLANA AI INFR...", "Voldemort Rese...", and "@MonachusMe...".',
    ],
    expected: 'Full Reserve names/tickers and creator handles should remain legible on desktop viewports, with hover/focus title tooltips when truncated.',
    actual: 'Narrow fixed column widths clip both Reserve names and creator X handles with ellipses and no full-text reveal.',
    impact: 'Makes it harder to distinguish similar Reserves (e.g. duplicate $SAIR) and verify creator X handles.',
    suggestedFix: 'Use fluid column widths on desktop, stack Reserve Name + Ticker cleanly on two lines, and add full-text tooltips.',
  },
  {
    id: 'BUG-10',
    severity: 'Low',
    category: 'Docs & SEO',
    route: '/docs/getting-started, /docs/protocol-reference',
    title: 'Superteam Earn listing highlights "800+ tokenized stocks and ETFs", but /docs never mentions xStocks/ETFs',
    reproSteps: [
      'Read the Superteam Earn listing ("choice of crypto and 800+ tokenized stocks and ETFs").',
      'Search all four /docs pages for "stock", "ETF", "xStocks", or "RWA".',
    ],
    expected: 'Docs should document tokenized stocks/ETFs (xStocks), how Jupiter routing handles off-hours equity liquidity, and any Token-2022 transfer-hook caveats.',
    actual: '/docs only states "any Jupiter-tradable asset" (SOL, USDC examples) with zero mention of stocks, ETFs, or RWA liquidity considerations.',
    impact: 'Creators launching hybrid Crypto + xStocks Reserves lack guidance on weekend spreads and rebalancing risk.',
    suggestedFix: 'Add an "RWA / Tokenized Stocks & ETFs" subsection to /docs/getting-started covering xStocks support and off-hours rebalance best practices.',
  },
];

export const PDA_REFERENCES: PdaReference[] = [
  { account: 'ProtocolConfig', seeds: '["protocol_config"]', purpose: 'Global SSR protocol parameters, fee floors, and authority' },
  { account: 'Reserve', seeds: '["reserve", reserve_id (u64 LE)]', purpose: 'Core Reserve state (mint offset 49, status offset 81, metadata_uri offset 167)' },
  { account: 'Reserve Token Mint', seeds: '["reserve_token_mint", reserve]', purpose: 'Token-2022 (6 dec, TransferFeeConfig) or legacy SPL mint' },
  { account: 'Mint Authority', seeds: '["mint_authority", reserve]', purpose: 'PDA signing Reserve Token mints and ongoing fee accruals' },
  { account: 'Vault Authority', seeds: '["vault_authority", reserve]', purpose: 'Non-custodial PDA controlling all underlying asset vaults' },
  { account: 'ReserveAsset', seeds: '["reserve_asset", reserve, asset_mint]', purpose: 'Per-asset target weight (bps) and accounting state' },
  { account: 'Reserve Vault', seeds: '["reserve_vault", reserve, asset_mint]', purpose: 'On-chain token account holding backing collateral (wSOL for SOL)' },
  { account: 'Co-Manager Record', seeds: '["delegate", reserve, wallet]', purpose: 'Delegated rebalance/management permissions' },
  { account: 'Manager Fee Recipients', seeds: '["manager_fee_recipients", reserve]', purpose: 'Up to 10 fee recipient wallets for Manager fee splits' },
  { account: 'Fee Settlement', seeds: '["fee_settlement", reserve]', purpose: 'Keeper settlement accounting from Reserve Tokens to USDC' },
  { account: 'Fee Vault Authority', seeds: '["fee_vault_authority", reserve]', purpose: 'PDA holding accrued redemption and ongoing fee tokens' },
  { account: 'TVL Accrual', seeds: '["tvl_accrual", reserve]', purpose: 'Tracks full elapsed days for ongoing annual fee issuance' },
  { account: 'Transfer Fee Authority', seeds: '["transfer_fee_authority"]', purpose: 'Protocol authority harvesting Token-2022 0.15% transfer fees' },
  { account: 'Liquidity Revenue', seeds: '["liquidity_revenue", reserve]', purpose: 'Raydium CPMM pool creator fee revenue tracking' },
  { account: 'Liquidity Terms', seeds: '["liquidity_terms", liquidity_revenue]', purpose: 'Holder share % and backing vs locked-LP routing rules' },
  { account: 'Trade Tax', seeds: '["trade_tax", reserve]', purpose: 'Optional 0.15%–2% permanent secondary-market trade tax config' },
];

export const RESERVE_STATUSES = [
  { code: 0, name: 'Created', detail: 'Reserve PDA initialized; awaiting asset configuration' },
  { code: 1, name: 'AssetsInitializing', detail: 'ReserveAsset & vault PDAs being created and route-checked' },
  { code: 2, name: 'Active', detail: 'Mints, redemptions, rebalances, and DEX pools open' },
  { code: 3, name: 'Paused', detail: 'New mints paused by Manager; redemptions remain 100% open' },
  { code: 4, name: 'WindDown', detail: 'Permanent wind-down; redemptions open until supply reaches 0' },
  { code: 5, name: 'Closed', detail: 'Supply = 0; Reserve closed and rent reclaimed' },
] as const;

export function buildInAppFeedbackSummary(findings: BetaBugReport[]): string {
  const high = findings.filter((f) => f.severity === 'High');
  const medium = findings.filter((f) => f.severity === 'Medium');
  const low = findings.filter((f) => f.severity === 'Low');

  const lines = [
    'SSR.FUN Beta Launch QA Dossier (10 Reproducible Findings)',
    `Summary: ${high.length} High · ${medium.length} Medium · ${low.length} Low`,
    '',
    ...findings.map(
      (f) =>
        `[${f.id} | ${f.severity}] ${f.title}\n  Route: ${f.route}\n  Actual: ${f.actual}\n  Fix: ${f.suggestedFix}`,
    ),
    '',
    'Interactive Reserve Studio & QA Lab built for SSR.FUN creators (zero-key simulator + full test suite).',
  ];

  return lines.join('\n');
}
