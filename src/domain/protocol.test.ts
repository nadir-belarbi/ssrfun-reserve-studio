import { describe, expect, it } from 'vitest';
import {
  calculateMintFee,
  calculateOngoingFeeSplit,
  calculatePortfolioPnL,
  calculateRaydiumSwapFees,
  calculateRedemptionFee,
  simulateReserveProjection,
  validateBasket,
  type FeeConfig,
  type ReserveAssetInput,
} from './protocol';

const baseAssets: ReserveAssetInput[] = [
  { symbol: 'SOL', name: 'Solana', category: 'crypto', weightPct: 50, jupiterRoutable: true },
  { symbol: 'NVDAx', name: 'NVIDIA xStock', category: 'rwa-stock', weightPct: 30, jupiterRoutable: true },
  { symbol: 'USDC', name: 'USD Coin', category: 'stablecoin', weightPct: 20, jupiterRoutable: true },
];

const baseFeeConfig: FeeConfig = {
  tokenStandard: 'token-2022',
  mintFeePct: 0.5,
  redeemFeePct: 0,
  ongoingAnnualFeePct: 0.5,
  raydiumPoolEnabled: true,
  tradeTaxPct: 0.5,
  holderSharePct: 50,
  poolPriceDeviationPct: 0.5,
};

describe('SSR.FUN Protocol Math Engine', () => {
  it('enforces the 0.5% mint fee floor all to protocol when configured below 0.5%', () => {
    const zeroConfigured = calculateMintFee(1000, 0);
    expect(zeroConfigured.effectiveRatePct).toBe(0.5);
    expect(zeroConfigured.protocolUsdc).toBe(5);
    expect(zeroConfigured.managerUsdc).toBe(0);

    const twoPct = calculateMintFee(1000, 2.0);
    expect(twoPct.effectiveRatePct).toBe(2.0);
    expect(twoPct.protocolRatePct).toBe(1.0);
    expect(twoPct.managerRatePct).toBe(1.0);
    expect(twoPct.protocolUsdc).toBe(10);
    expect(twoPct.managerUsdc).toBe(10);
  });

  it('calculates exact redemption fee split including 0%, 0.3%, and 2%', () => {
    const zero = calculateRedemptionFee(1000, 0);
    expect(zero.totalChargeUsdc).toBe(0);
    expect(zero.protocolUsdc).toBe(0);
    expect(zero.managerUsdc).toBe(0);

    const low = calculateRedemptionFee(1000, 0.3);
    expect(low.totalChargeUsdc).toBe(3);
    expect(low.protocolUsdc).toBe(3);
    expect(low.managerUsdc).toBe(0);

    const standard = calculateRedemptionFee(1000, 2.0);
    expect(standard.protocolUsdc).toBe(10);
    expect(standard.managerUsdc).toBe(10);
  });

  it('computes ongoing annual fee split per max(0.5%, rate / 2)', () => {
    const floor = calculateOngoingFeeSplit(0.5);
    expect(floor.protocolAnnualPct).toBe(0.5);
    expect(floor.managerAnnualPct).toBe(0);

    const fourPct = calculateOngoingFeeSplit(4.0);
    expect(fourPct.protocolAnnualPct).toBe(2.0);
    expect(fourPct.managerAnnualPct).toBe(2.0);
  });

  it('calculates Raydium CPMM 0.25% LP + 0.75% creator split + Token-2022 0.15% transfer fee + Trade Tax', () => {
    const res = calculateRaydiumSwapFees(1000, baseFeeConfig);
    expect(res.lpFeeUsdc).toBe(2.5);
    expect(res.raydiumCutUsdc).toBe(0.375); // 5% of $7.50
    expect(res.ssrProtocolUsdc).toBe(1.425); // 20% of 95% of $7.50
    expect(res.creatorGrossUsdc).toBe(5.7); // 80% of 95% of $7.50
    expect(res.holderShareUsdc).toBe(2.85); // 50% of $5.70
    expect(res.creatorTreasuryUsdc).toBe(2.85);
    expect(res.holderShareDestination).toBe('locked-lp-or-backing');
    expect(res.transferFeeProtocolUsdc).toBe(1.5); // 0.15% of $1,000
    expect(res.tradeTaxProtocolUsdc).toBe(1.0); // 20% of 0.5% ($5)
    expect(res.tradeTaxHolderBurnUsdc).toBe(2.0); // 50% of 80% of $5
    expect(res.tradeTaxCreatorUsdc).toBe(2.0);
  });

  it('routes holder share to backing-only when pool price deviates > 1% from backing', () => {
    const res = calculateRaydiumSwapFees(1000, {
      ...baseFeeConfig,
      poolPriceDeviationPct: 1.5,
    });
    expect(res.holderShareDestination).toBe('backing-only');
  });

  it('disables Token-2022 transfer fee and trade tax for Classic SPL legacy Reserves', () => {
    const res = calculateRaydiumSwapFees(1000, {
      ...baseFeeConfig,
      tokenStandard: 'classic-spl',
    });
    expect(res.transferFeeProtocolUsdc).toBe(0);
    expect(res.tradeTaxProtocolUsdc).toBe(0);
    expect(res.tradeTaxCreatorUsdc).toBe(0);
    expect(res.tradeTaxHolderBurnUsdc).toBe(0);
  });

  it('validates basket constraints (max 10 assets, 10,000 bps sum, 32-byte name, min $1 seed)', () => {
    const ok = validateBasket(baseAssets, 100, 'Solana AI Barbell', 'SOLAI');
    expect(ok.valid).toBe(true);
    expect(ok.totalWeightBps).toBe(10000);
    expect(ok.warnings.length).toBe(1); // RWA weekend liquidity advisory

    const badWeight = validateBasket(
      [{ ...baseAssets[0], weightPct: 60 }, baseAssets[1]],
      100,
      'Bad Weight',
      'BAD',
    );
    expect(badWeight.valid).toBe(false);
    expect(badWeight.errors.some((e) => e.includes('10,000 bps'))).toBe(true);

    const badSeed = validateBasket(baseAssets, 0.5, 'Tiny', 'TINY');
    expect(badSeed.valid).toBe(false);
    expect(badSeed.errors.some((e) => e.includes('Minimum seed'))).toBe(true);

    const tooManyAssets: ReserveAssetInput[] = Array.from({ length: 11 }, (_, i) => ({
      symbol: `T${i}`,
      name: `Token ${i}`,
      category: 'crypto',
      weightPct: 9,
      jupiterRoutable: true,
    }));
    const overLimit = validateBasket(tooManyAssets, 10, 'TooMany', 'MANY');
    expect(overLimit.valid).toBe(false);
    expect(overLimit.errors.some((e) => e.includes('at most 10 assets'))).toBe(true);
  });

  it('computes 365-day Reserve projection and weighted portfolio PnL accurately', () => {
    const proj = simulateReserveProjection({
      initialTvlUsdc: 1000,
      dailyMintUsdc: 100,
      dailyRedeemUsdc: 20,
      dailyDexSwapUsdc: 500,
      days: 365,
      config: baseFeeConfig,
    });
    expect(proj.ongoingFeeDilutionPct).toBeGreaterThan(0.49);
    expect(proj.ongoingFeeDilutionPct).toBeLessThan(0.51);
    expect(proj.protocolRevenueUsdc).toBeGreaterThan(0);
    expect(proj.holderAccretionUsdc).toBeGreaterThan(0);

    const pnl = calculatePortfolioPnL(baseAssets, { SOL: 4, NVDAx: 2, USDC: 0 });
    expect(pnl.grossReturnPct).toBe(2.6); // 0.5*4 + 0.3*2 + 0.2*0 = 2.6%
  });
});
