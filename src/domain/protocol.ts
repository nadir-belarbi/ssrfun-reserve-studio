export type TokenStandard = 'token-2022' | 'classic-spl';
export type AssetCategory = 'crypto' | 'rwa-stock' | 'rwa-etf' | 'stablecoin';

export interface ReserveAssetInput {
  symbol: string;
  name: string;
  category: AssetCategory;
  weightPct: number; // 0..100
  jupiterRoutable: boolean;
}

export interface FeeConfig {
  tokenStandard: TokenStandard;
  mintFeePct: number; // 0..5 (protocol enforces 0.5% floor on actual charge)
  redeemFeePct: number; // 0..5
  ongoingAnnualFeePct: number; // 0.5..10
  raydiumPoolEnabled: boolean;
  tradeTaxPct: number; // 0 or 0.15..2.0 (Token-2022 only, permanent at pool launch)
  holderSharePct: number; // 0..100 (% of creator's 80% share)
  poolPriceDeviationPct: number; // deviation from backing value; <= 1% allows locked LP
}

export interface BasketValidation {
  valid: boolean;
  totalWeightPct: number;
  totalWeightBps: number;
  errors: string[];
  warnings: string[];
}

export interface FeeSplitResult {
  totalChargeUsdc: number;
  effectiveRatePct: number;
  protocolUsdc: number;
  managerUsdc: number;
  protocolRatePct: number;
  managerRatePct: number;
}

export interface RaydiumSwapFeeBreakdown {
  swapVolumeUsdc: number;
  lpFeeUsdc: number; // 0.25%
  raydiumCutUsdc: number; // 5% of 0.75% = 0.0375%
  ssrProtocolUsdc: number; // 20% of remaining 95% of 0.75% = 0.1425%
  creatorGrossUsdc: number; // 80% of remaining 95% of 0.75% = 0.57%
  creatorTreasuryUsdc: number;
  holderShareUsdc: number;
  holderShareDestination: 'locked-lp-or-backing' | 'backing-only' | 'none';
  transferFeeProtocolUsdc: number; // 0.15% on Token-2022
  tradeTaxProtocolUsdc: number; // 20% of tradeTaxPct
  tradeTaxCreatorUsdc: number; // 80% of tradeTaxPct (minus holder burn)
  tradeTaxHolderBurnUsdc: number; // holderSharePct of creator's 80% trade tax
  totalUserSlippageAndFeesPct: number;
}

export interface ReserveProjection {
  days: number;
  initialNavPerToken: number;
  endingNavPerToken: number;
  ongoingFeeDilutionPct: number;
  protocolRevenueUsdc: number;
  managerRevenueUsdc: number;
  holderAccretionUsdc: number;
  breakevenBasketReturnPct: number;
}

export const SSR_PROTOCOL_CONSTANTS = {
  mainnetProgramId: '8hTW7fHwn8t8hcgTVeyAhHMiCTHGUP3783NWUTBBFwH9',
  devnetProgramId: '2dURvmSdHeyaFES5rxaE1zgPSHCBLW5BLNguJ2Tu1mkW',
  token2022ProgramId: 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PCnBqCKmERiwvA',
  classicSplProgramId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
  maxReserveAssets: 10,
  minSeedUsdc: 1,
  quoteLockMinutes: 20,
  protocolTransferFeePct: 0.15,
  protocolTransferFeeCeilingPct: 0.25,
  raydiumPoolLaunchSol: 0.19,
  raydiumPoolLaunchTokenHopPct: 0.3,
  raydiumLpFeePct: 0.25,
  raydiumCreatorFeePct: 0.75,
  raydiumCutOfCreatorFeePct: 5,
  ssrShareOfNetPoolCreatorPct: 20,
  creatorShareOfNetPoolCreatorPct: 80,
  holderShareLpDeviationLimitPct: 1.0,
} as const;

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function round4(value: number): number {
  return Math.round((value + Number.EPSILON) * 10000) / 10000;
}

/**
 * Validates an SSR.FUN Reserve basket per ssr.fun/docs:
 * - 1 to 10 assets
 * - Target weights must sum to exactly 100% (10,000 bps)
 * - Every asset must be Jupiter-routable from/to USDC
 * - Minimum initial seed >= $1 USDC
 */
export function validateBasket(
  assets: ReserveAssetInput[],
  seedUsdc: number,
  name: string,
  symbol: string,
): BasketValidation {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (assets.length === 0) {
    errors.push('Add at least 1 reserve asset.');
  }
  if (assets.length > SSR_PROTOCOL_CONSTANTS.maxReserveAssets) {
    errors.push(`SSR.FUN supports at most ${SSR_PROTOCOL_CONSTANTS.maxReserveAssets} assets per Reserve.`);
  }

  const trimmedName = name.trim();
  const nameBytes = new TextEncoder().encode(trimmedName).length;
  if (!trimmedName) {
    errors.push('Reserve name is required.');
  } else if (nameBytes > 32) {
    errors.push(`Reserve name exceeds 32-byte Metaplex limit (${nameBytes} bytes).`);
  }

  const trimmedSymbol = symbol.trim();
  if (!trimmedSymbol) {
    errors.push('Reserve symbol is required.');
  } else if (trimmedSymbol.length > 10) {
    errors.push(`Reserve symbol exceeds 10-character limit (${trimmedSymbol.length} chars).`);
  }

  if (seedUsdc < SSR_PROTOCOL_CONSTANTS.minSeedUsdc) {
    errors.push(`Minimum seed is $${SSR_PROTOCOL_CONSTANTS.minSeedUsdc} USDC.`);
  }

  const seen = new Set<string>();
  let totalWeightBps = 0;

  for (const asset of assets) {
    const key = asset.symbol.toUpperCase();
    if (seen.has(key)) {
      errors.push(`Duplicate asset in basket: ${asset.symbol}.`);
    }
    seen.add(key);

    if (asset.weightPct <= 0) {
      errors.push(`${asset.symbol} weight must be greater than 0%.`);
    }
    if (!asset.jupiterRoutable) {
      errors.push(`${asset.symbol} failed pre-launch Jupiter USDC route check.`);
    }
    totalWeightBps += Math.round(asset.weightPct * 100);
  }

  const totalWeightPct = round2(totalWeightBps / 100);
  if (assets.length > 0 && totalWeightBps !== 10000) {
    errors.push(`Target weights must sum to exactly 100.00% (10,000 bps). Currently ${totalWeightPct.toFixed(2)}% (${totalWeightBps} bps).`);
  }

  const hasRwa = assets.some((a) => a.category === 'rwa-stock' || a.category === 'rwa-etf');
  if (hasRwa) {
    warnings.push('Basket includes tokenized stocks/ETFs (xStocks): verify weekend/off-hours Jupiter liquidity spreads before rebalancing.');
  }

  return {
    valid: errors.length === 0,
    totalWeightPct,
    totalWeightBps,
    errors,
    warnings,
  };
}

/**
 * Mint fee (0.5% to 5%):
 * Paid in USDC on top of deposit (including initial seed).
 * If configured < 0.5% (e.g. 0%), charged at 0.5% all to protocol.
 * Protocol receives max(0.5%, rate / 2); Manager receives remainder.
 */
export function calculateMintFee(depositUsdc: number, configuredRatePct: number): FeeSplitResult {
  const clamped = Math.max(0, Math.min(5, configuredRatePct));
  const effectiveRatePct = Math.max(0.5, clamped);
  const protocolRatePct = Math.max(0.5, effectiveRatePct / 2);
  const managerRatePct = Math.max(0, effectiveRatePct - protocolRatePct);

  const totalChargeUsdc = round4((depositUsdc * effectiveRatePct) / 100);
  const protocolUsdc = round4((depositUsdc * protocolRatePct) / 100);
  const managerUsdc = round4(totalChargeUsdc - protocolUsdc);

  return {
    totalChargeUsdc,
    effectiveRatePct: round4(effectiveRatePct),
    protocolUsdc,
    managerUsdc,
    protocolRatePct: round4(protocolRatePct),
    managerRatePct: round4(managerRatePct),
  };
}

/**
 * Redemption fee (0% to 5%):
 * Charged at exact configured rate.
 * Protocol receives min(rate, max(0.5%, rate / 2)); Manager receives remainder.
 * Example: 0% -> 0% total; 0.3% -> 0.3% protocol / 0% manager; 2% -> 1% protocol / 1% manager.
 */
export function calculateRedemptionFee(redeemUsdc: number, configuredRatePct: number): FeeSplitResult {
  const effectiveRatePct = Math.max(0, Math.min(5, configuredRatePct));
  const protocolRatePct = Math.min(effectiveRatePct, Math.max(0.5, effectiveRatePct / 2));
  const managerRatePct = Math.max(0, effectiveRatePct - protocolRatePct);

  const totalChargeUsdc = round4((redeemUsdc * effectiveRatePct) / 100);
  const protocolUsdc = round4((redeemUsdc * protocolRatePct) / 100);
  const managerUsdc = round4(totalChargeUsdc - protocolUsdc);

  return {
    totalChargeUsdc,
    effectiveRatePct: round4(effectiveRatePct),
    protocolUsdc,
    managerUsdc,
    protocolRatePct: round4(protocolRatePct),
    managerRatePct: round4(managerRatePct),
  };
}

/**
 * Ongoing annual fee (0.5% to 10% per year):
 * Accrues once per full elapsed day by minting Reserve Tokens to fee vault.
 * Same split as Mint fee: protocol gets max(0.5%, rate / 2), manager gets remainder.
 */
export function calculateOngoingFeeSplit(annualRatePct: number): {
  effectiveAnnualPct: number;
  protocolAnnualPct: number;
  managerAnnualPct: number;
} {
  const effectiveAnnualPct = Math.max(0.5, Math.min(10, annualRatePct));
  const protocolAnnualPct = Math.max(0.5, effectiveAnnualPct / 2);
  const managerAnnualPct = Math.max(0, effectiveAnnualPct - protocolAnnualPct);

  return {
    effectiveAnnualPct: round4(effectiveAnnualPct),
    protocolAnnualPct: round4(protocolAnnualPct),
    managerAnnualPct: round4(managerAnnualPct),
  };
}

/**
 * Raydium Standard CPMM Secondary Pool + Token-2022 Transfer Fee & Trade Tax breakdown.
 */
export function calculateRaydiumSwapFees(
  swapVolumeUsdc: number,
  config: FeeConfig,
): RaydiumSwapFeeBreakdown {
  const lpFeeUsdc = round4((swapVolumeUsdc * SSR_PROTOCOL_CONSTANTS.raydiumLpFeePct) / 100);
  const creatorFeeTotalUsdc = (swapVolumeUsdc * SSR_PROTOCOL_CONSTANTS.raydiumCreatorFeePct) / 100;
  const raydiumCutUsdc = round4(creatorFeeTotalUsdc * 0.05);
  const netCreatorFeeUsdc = creatorFeeTotalUsdc * 0.95;
  const ssrProtocolUsdc = round4(netCreatorFeeUsdc * 0.2);
  const creatorGrossUsdc = round4(netCreatorFeeUsdc * 0.8);

  const holderShareRatio = Math.max(0, Math.min(100, config.holderSharePct)) / 100;
  const holderShareUsdc = round4(creatorGrossUsdc * holderShareRatio);
  const creatorTreasuryUsdc = round4(creatorGrossUsdc - holderShareUsdc);

  const holderShareDestination: RaydiumSwapFeeBreakdown['holderShareDestination'] =
    holderShareRatio <= 0
      ? 'none'
      : Math.abs(config.poolPriceDeviationPct) <= SSR_PROTOCOL_CONSTANTS.holderShareLpDeviationLimitPct
        ? 'locked-lp-or-backing'
        : 'backing-only';

  const isToken2022 = config.tokenStandard === 'token-2022';
  const transferFeeProtocolUsdc = isToken2022
    ? round4((swapVolumeUsdc * SSR_PROTOCOL_CONSTANTS.protocolTransferFeePct) / 100)
    : 0;

  const clampedTradeTax = isToken2022 && config.raydiumPoolEnabled
    ? Math.max(0, Math.min(2, config.tradeTaxPct))
    : 0;
  const tradeTaxTotalUsdc = (swapVolumeUsdc * clampedTradeTax) / 100;
  const tradeTaxProtocolUsdc = round4(tradeTaxTotalUsdc * 0.2);
  const tradeTaxCreatorGross = tradeTaxTotalUsdc * 0.8;
  const tradeTaxHolderBurnUsdc = round4(tradeTaxCreatorGross * holderShareRatio);
  const tradeTaxCreatorUsdc = round4(tradeTaxCreatorGross - tradeTaxHolderBurnUsdc);

  const totalFeesUsdc =
    lpFeeUsdc +
    creatorFeeTotalUsdc +
    transferFeeProtocolUsdc +
    tradeTaxTotalUsdc;
  const totalUserSlippageAndFeesPct = swapVolumeUsdc > 0 ? round4((totalFeesUsdc / swapVolumeUsdc) * 100) : 0;

  return {
    swapVolumeUsdc,
    lpFeeUsdc,
    raydiumCutUsdc,
    ssrProtocolUsdc,
    creatorGrossUsdc,
    creatorTreasuryUsdc,
    holderShareUsdc,
    holderShareDestination,
    transferFeeProtocolUsdc,
    tradeTaxProtocolUsdc,
    tradeTaxCreatorUsdc,
    tradeTaxHolderBurnUsdc,
    totalUserSlippageAndFeesPct,
  };
}

/**
 * Projects Reserve NAV dilution, protocol/manager revenue, and holder accretion over N days.
 */
export function simulateReserveProjection(params: {
  initialTvlUsdc: number;
  dailyMintUsdc: number;
  dailyRedeemUsdc: number;
  dailyDexSwapUsdc: number;
  days: number;
  config: FeeConfig;
}): ReserveProjection {
  const { initialTvlUsdc, dailyMintUsdc, dailyRedeemUsdc, dailyDexSwapUsdc, days, config } = params;
  const initialNavPerToken = 1.0;

  const ongoing = calculateOngoingFeeSplit(config.ongoingAnnualFeePct);
  const dailyOngoingRate = ongoing.effectiveAnnualPct / 100 / 365;
  const survivalFactor = Math.pow(1 - dailyOngoingRate, days);
  const ongoingFeeDilutionPct = round4((1 - survivalFactor) * 100);

  const totalMintVolume = initialTvlUsdc + dailyMintUsdc * days;
  const totalRedeemVolume = dailyRedeemUsdc * days;
  const totalDexVolume = config.raydiumPoolEnabled ? dailyDexSwapUsdc * days : 0;

  const mintSplit = calculateMintFee(totalMintVolume, config.mintFeePct);
  const redeemSplit = calculateRedemptionFee(totalRedeemVolume, config.redeemFeePct);
  const ongoingFeeUsdc = initialTvlUsdc * (1 - survivalFactor);
  const ongoingProtocolUsdc = ongoingFeeUsdc * (ongoing.protocolAnnualPct / ongoing.effectiveAnnualPct);
  const ongoingManagerUsdc = ongoingFeeUsdc - ongoingProtocolUsdc;

  const dexSplit = calculateRaydiumSwapFees(totalDexVolume, config);

  const protocolRevenueUsdc = round2(
    mintSplit.protocolUsdc +
      redeemSplit.protocolUsdc +
      ongoingProtocolUsdc +
      dexSplit.ssrProtocolUsdc +
      dexSplit.transferFeeProtocolUsdc +
      dexSplit.tradeTaxProtocolUsdc,
  );

  const managerRevenueUsdc = round2(
    mintSplit.managerUsdc +
      redeemSplit.managerUsdc +
      ongoingManagerUsdc +
      dexSplit.creatorTreasuryUsdc +
      dexSplit.tradeTaxCreatorUsdc,
  );

  const holderAccretionUsdc = round2(dexSplit.holderShareUsdc + dexSplit.tradeTaxHolderBurnUsdc);
  const accretionBoostFactor = initialTvlUsdc > 0 ? holderAccretionUsdc / initialTvlUsdc : 0;
  const endingNavPerToken = round4(initialNavPerToken * survivalFactor * (1 + accretionBoostFactor));

  const entryExitDragPct = mintSplit.effectiveRatePct + redeemSplit.effectiveRatePct + ongoingFeeDilutionPct;
  const breakevenBasketReturnPct = round2(Math.max(0, entryExitDragPct - accretionBoostFactor * 100));

  return {
    days,
    initialNavPerToken,
    endingNavPerToken,
    ongoingFeeDilutionPct,
    protocolRevenueUsdc,
    managerRevenueUsdc,
    holderAccretionUsdc,
    breakevenBasketReturnPct,
  };
}

/**
 * Calculates weighted portfolio PnL % from launch NAV given per-asset % price moves.
 */
export function calculatePortfolioPnL(
  assets: ReserveAssetInput[],
  priceMovesPct: Record<string, number>,
): {
  grossReturnPct: number;
  contributions: Array<{ symbol: string; weightPct: number; movePct: number; contributionPct: number }>;
} {
  let grossReturnPct = 0;
  const contributions = assets.map((asset) => {
    const movePct = priceMovesPct[asset.symbol] ?? 0;
    const contributionPct = round4((asset.weightPct / 100) * movePct);
    grossReturnPct += contributionPct;
    return {
      symbol: asset.symbol,
      weightPct: asset.weightPct,
      movePct,
      contributionPct,
    };
  });

  return {
    grossReturnPct: round2(grossReturnPct),
    contributions,
  };
}
