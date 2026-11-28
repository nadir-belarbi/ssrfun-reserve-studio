import { useMemo } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Coins,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  SSR_PROTOCOL_CONSTANTS,
  calculateMintFee,
  calculateOngoingFeeSplit,
  calculateRaydiumSwapFees,
  calculateRedemptionFee,
  simulateReserveProjection,
  validateBasket,
  type FeeConfig,
  type ReserveAssetInput,
} from '../domain/protocol';
import { ASSET_CATALOG, STRATEGY_PRESETS } from '../data/ssrData';

interface ReserveArchitectProps {
  reserveName: string;
  reserveSymbol: string;
  seedUsdc: number;
  assets: ReserveAssetInput[];
  feeConfig: FeeConfig;
  dailyMintUsdc: number;
  dailyRedeemUsdc: number;
  dailyDexSwapUsdc: number;
  onNameChange: (value: string) => void;
  onSymbolChange: (value: string) => void;
  onSeedChange: (value: number) => void;
  onAssetsChange: (assets: ReserveAssetInput[]) => void;
  onFeeConfigChange: (config: FeeConfig) => void;
  onDailyMintChange: (value: number) => void;
  onDailyRedeemChange: (value: number) => void;
  onDailyDexSwapChange: (value: number) => void;
  onApplyPreset: (presetId: string) => void;
}

export function ReserveArchitect({
  reserveName,
  reserveSymbol,
  seedUsdc,
  assets,
  feeConfig,
  dailyMintUsdc,
  dailyRedeemUsdc,
  dailyDexSwapUsdc,
  onNameChange,
  onSymbolChange,
  onSeedChange,
  onAssetsChange,
  onFeeConfigChange,
  onDailyMintChange,
  onDailyRedeemChange,
  onDailyDexSwapChange,
  onApplyPreset,
}: ReserveArchitectProps) {
  const validation = useMemo(
    () => validateBasket(assets, seedUsdc, reserveName, reserveSymbol),
    [assets, seedUsdc, reserveName, reserveSymbol],
  );

  const mintSplit = useMemo(
    () => calculateMintFee(seedUsdc, feeConfig.mintFeePct),
    [seedUsdc, feeConfig.mintFeePct],
  );

  const redeemSplit = useMemo(
    () => calculateRedemptionFee(seedUsdc, feeConfig.redeemFeePct),
    [seedUsdc, feeConfig.redeemFeePct],
  );

  const ongoingSplit = useMemo(
    () => calculateOngoingFeeSplit(feeConfig.ongoingAnnualFeePct),
    [feeConfig.ongoingAnnualFeePct],
  );

  const sampleSwap = useMemo(
    () => calculateRaydiumSwapFees(1000, feeConfig),
    [feeConfig],
  );

  const projections = useMemo(
    () =>
      [30, 90, 365].map((days) =>
        simulateReserveProjection({
          initialTvlUsdc: Math.max(1, seedUsdc),
          dailyMintUsdc,
          dailyRedeemUsdc,
          dailyDexSwapUsdc,
          days,
          config: feeConfig,
        }),
      ),
    [seedUsdc, dailyMintUsdc, dailyRedeemUsdc, dailyDexSwapUsdc, feeConfig],
  );

  const availableToAdd = useMemo(() => {
    const existing = new Set(assets.map((a) => a.symbol));
    return ASSET_CATALOG.filter((item) => !existing.has(item.symbol));
  }, [assets]);

  const handleWeightChange = (symbol: string, nextWeight: number) => {
    const safeWeight = Number.isFinite(nextWeight) ? Math.max(0, Math.min(100, nextWeight)) : 0;
    onAssetsChange(
      assets.map((a) => (a.symbol === symbol ? { ...a, weightPct: safeWeight } : a)),
    );
  };

  const handleRemoveAsset = (symbol: string) => {
    onAssetsChange(assets.filter((a) => a.symbol !== symbol));
  };

  const handleAddAsset = (symbol: string) => {
    const template = ASSET_CATALOG.find((a) => a.symbol === symbol);
    if (!template || assets.length >= SSR_PROTOCOL_CONSTANTS.maxReserveAssets) return;
    const remaining = Math.max(1, Math.round(100 - validation.totalWeightPct));
    onAssetsChange([...assets, { ...template, weightPct: remaining }]);
  };

  const handleNormalizeWeights = () => {
    if (assets.length === 0) return;
    const sum = assets.reduce((acc, a) => acc + a.weightPct, 0);
    if (sum <= 0) {
      const equal = Math.floor(100 / assets.length);
      const remainder = 100 - equal * assets.length;
      onAssetsChange(
        assets.map((a, idx) => ({ ...a, weightPct: equal + (idx === 0 ? remainder : 0) })),
      );
      return;
    }
    let running = 0;
    const normalized = assets.map((a, idx) => {
      if (idx === assets.length - 1) {
        return { ...a, weightPct: Math.max(0, Math.round((100 - running) * 100) / 100) };
      }
      const next = Math.round(((a.weightPct / sum) * 100) * 100) / 100;
      running += next;
      return { ...a, weightPct: next };
    });
    onAssetsChange(normalized);
  };

  return (
    <div className="stack-lg">
      {/* Preset Bar */}
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="section-title">
              <Sparkles size={18} aria-hidden="true" />
              1-Click Reserve Strategy Presets
            </h2>
            <p className="muted">
              Load a pre-validated basket engineered for SSR.FUN’s Solana SPL, Token-2022, and xStocks rails.
            </p>
          </div>
        </div>
        <div className="preset-grid">
          {STRATEGY_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`preset-card ${reserveSymbol === preset.symbol ? 'is-active' : ''}`}
              onClick={() => onApplyPreset(preset.id)}
            >
              <div className="preset-top">
                <strong>{preset.name}</strong>
                <span className="pill pill-accent">${preset.symbol}</span>
              </div>
              <p className="preset-tagline">{preset.tagline}</p>
            </button>
          ))}
        </div>
      </section>

      <div className="two-col-grid">
        {/* Left: Basket & Validation */}
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="section-title">
                <Coins size={18} aria-hidden="true" />
                Reserve Basket &amp; On-Chain Validation
              </h2>
              <p className="muted">
                Max {SSR_PROTOCOL_CONSTANTS.maxReserveAssets} assets · Exact 10,000 bps (100%) · Min ${SSR_PROTOCOL_CONSTANTS.minSeedUsdc} USDC seed · {SSR_PROTOCOL_CONSTANTS.quoteLockMinutes}-min quote lock
              </p>
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleNormalizeWeights}
              disabled={assets.length === 0}
            >
              Auto-balance 100%
            </button>
          </div>

          <div className="form-grid-3">
            <label className="field">
              <span>Reserve Name (≤32B)</span>
              <input
                type="text"
                value={reserveName}
                maxLength={32}
                onChange={(e) => onNameChange(e.target.value)}
              />
            </label>
            <label className="field">
              <span>Ticker (≤10 chars)</span>
              <input
                type="text"
                value={reserveSymbol}
                maxLength={10}
                onChange={(e) => onSymbolChange(e.target.value.toUpperCase())}
              />
            </label>
            <label className="field">
              <span>Initial Seed (USDC)</span>
              <input
                type="number"
                min={1}
                step={10}
                value={seedUsdc}
                onChange={(e) => onSeedChange(Math.max(0, Number(e.target.value)))}
              />
            </label>
          </div>

          <div className="basket-list">
            {assets.map((asset) => (
              <div key={asset.symbol} className="basket-row">
                <div className="basket-asset-meta">
                  <strong>{asset.symbol}</strong>
                  <span className={`tag tag-${asset.category}`}>{asset.category}</span>
                  <span className="muted small-text">{asset.name}</span>
                </div>
                <div className="basket-controls">
                  <input
                    type="range"
                    aria-label={`${asset.symbol} target weight`}
                    min={0}
                    max={100}
                    step={1}
                    value={asset.weightPct}
                    onChange={(e) => handleWeightChange(asset.symbol, Number(e.target.value))}
                  />
                  <input
                    type="number"
                    aria-label={`${asset.symbol} weight percentage`}
                    className="weight-input"
                    min={0}
                    max={100}
                    step={0.5}
                    value={asset.weightPct}
                    onChange={(e) => handleWeightChange(asset.symbol, Number(e.target.value))}
                  />
                  <span className="muted">%</span>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`Remove ${asset.symbol}`}
                    onClick={() => handleRemoveAsset(asset.symbol)}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {availableToAdd.length > 0 && assets.length < SSR_PROTOCOL_CONSTANTS.maxReserveAssets && (
            <div className="add-asset-bar">
              <span className="muted small-text">Add Jupiter-routable asset:</span>
              <div className="chip-row">
                {availableToAdd.map((item) => (
                  <button
                    key={item.symbol}
                    type="button"
                    className="chip-btn"
                    onClick={() => handleAddAsset(item.symbol)}
                  >
                    <Plus size={13} aria-hidden="true" />
                    {item.symbol}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Validation Status */}
          <div className={`status-box ${validation.valid ? 'status-ok' : 'status-error'}`} role="status">
            <div className="status-header">
              {validation.valid ? (
                <CheckCircle2 size={18} aria-hidden="true" />
              ) : (
                <AlertTriangle size={18} aria-hidden="true" />
              )}
              <strong>
                {validation.valid
                  ? `Ready for Mainnet Launch (${validation.totalWeightPct.toFixed(2)}% / ${validation.totalWeightBps} bps)`
                  : `Validation Blocked (${validation.totalWeightPct.toFixed(2)}% / ${validation.totalWeightBps} bps)`}
              </strong>
            </div>
            {validation.errors.length > 0 && (
              <ul className="status-list">
                {validation.errors.map((err) => (
                  <li key={err}>{err}</li>
                ))}
              </ul>
            )}
            {validation.warnings.length > 0 && (
              <ul className="status-list warning-text">
                {validation.warnings.map((warn) => (
                  <li key={warn}>{warn}</li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Right: Protocol-Exact Fee Engine */}
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="section-title">Exact SSR.FUN Fee &amp; Revenue Split</h2>
              <p className="muted">
                Implements documented mainnet floors: Mint/Ongoing <code>max(0.5%, rate/2)</code>, Redeem <code>min(rate, max(0.5%, rate/2))</code>, Token-2022 <code>0.15%</code> transfer fee.
              </p>
            </div>
          </div>

          <div className="stack-sm">
            <div className="toggle-row">
              <label className="radio-pill">
                <input
                  type="radio"
                  name="tokenStandard"
                  checked={feeConfig.tokenStandard === 'token-2022'}
                  onChange={() =>
                    onFeeConfigChange({ ...feeConfig, tokenStandard: 'token-2022' })
                  }
                />
                <span>Token-2022 (New Reserves · 0.15% transfer fee)</span>
              </label>
              <label className="radio-pill">
                <input
                  type="radio"
                  name="tokenStandard"
                  checked={feeConfig.tokenStandard === 'classic-spl'}
                  onChange={() =>
                    onFeeConfigChange({
                      ...feeConfig,
                      tokenStandard: 'classic-spl',
                      tradeTaxPct: 0,
                    })
                  }
                />
                <span>Classic SPL (Legacy · 0% transfer fee)</span>
              </label>
            </div>

            <div className="slider-group">
              <label className="slider-label" htmlFor="mint-fee-slider">
                <span>Mint Fee (configured {feeConfig.mintFeePct.toFixed(2)}% → effective {mintSplit.effectiveRatePct.toFixed(2)}%)</span>
                <span className="mono">
                  SSR {mintSplit.protocolRatePct.toFixed(2)}% · Mgr {mintSplit.managerRatePct.toFixed(2)}%
                </span>
              </label>
              <input
                id="mint-fee-slider"
                type="range"
                min={0}
                max={5}
                step={0.1}
                value={feeConfig.mintFeePct}
                onChange={(e) =>
                  onFeeConfigChange({ ...feeConfig, mintFeePct: Number(e.target.value) })
                }
              />
            </div>

            <div className="slider-group">
              <label className="slider-label" htmlFor="redeem-fee-slider">
                <span>Redemption Fee ({feeConfig.redeemFeePct.toFixed(2)}%)</span>
                <span className="mono">
                  SSR {redeemSplit.protocolRatePct.toFixed(2)}% · Mgr {redeemSplit.managerRatePct.toFixed(2)}%
                </span>
              </label>
              <input
                id="redeem-fee-slider"
                type="range"
                min={0}
                max={5}
                step={0.1}
                value={feeConfig.redeemFeePct}
                onChange={(e) =>
                  onFeeConfigChange({ ...feeConfig, redeemFeePct: Number(e.target.value) })
                }
              />
            </div>

            <div className="slider-group">
              <label className="slider-label" htmlFor="ongoing-fee-slider">
                <span>Ongoing Annual Fee ({ongoingSplit.effectiveAnnualPct.toFixed(2)}%/yr)</span>
                <span className="mono">
                  SSR {ongoingSplit.protocolAnnualPct.toFixed(2)}% · Mgr {ongoingSplit.managerAnnualPct.toFixed(2)}%
                </span>
              </label>
              <input
                id="ongoing-fee-slider"
                type="range"
                min={0.5}
                max={10}
                step={0.25}
                value={feeConfig.ongoingAnnualFeePct}
                onChange={(e) =>
                  onFeeConfigChange({
                    ...feeConfig,
                    ongoingAnnualFeePct: Number(e.target.value),
                  })
                }
              />
            </div>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={feeConfig.raydiumPoolEnabled}
                onChange={(e) =>
                  onFeeConfigChange({ ...feeConfig, raydiumPoolEnabled: e.target.checked })
                }
              />
              <span>
                Enable Raydium Standard CPMM Pool (~{SSR_PROTOCOL_CONSTANTS.raydiumPoolLaunchSol} SOL + ~0.30% token launch cost)
              </span>
            </label>

            {feeConfig.raydiumPoolEnabled && (
              <div className="subpanel">
                <div className="slider-group">
                  <label className="slider-label" htmlFor="trade-tax-slider">
                    <span>Optional Permanent Trade Tax ({feeConfig.tradeTaxPct.toFixed(2)}%)</span>
                    <span className="mono">20% SSR · 80% Creator</span>
                  </label>
                  <input
                    id="trade-tax-slider"
                    type="range"
                    min={0}
                    max={2}
                    step={0.05}
                    disabled={feeConfig.tokenStandard !== 'token-2022'}
                    value={feeConfig.tradeTaxPct}
                    onChange={(e) =>
                      onFeeConfigChange({ ...feeConfig, tradeTaxPct: Number(e.target.value) })
                    }
                  />
                </div>

                <div className="slider-group">
                  <label className="slider-label" htmlFor="holder-share-slider">
                    <span>Holder Share ({feeConfig.holderSharePct}% of Creator’s 80%)</span>
                    <span className="mono">
                      Route: {sampleSwap.holderShareDestination === 'locked-lp-or-backing' ? 'Locked LP / Backing' : sampleSwap.holderShareDestination === 'backing-only' ? 'Backing Only (>1% dev)' : 'Off'}
                    </span>
                  </label>
                  <input
                    id="holder-share-slider"
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={feeConfig.holderSharePct}
                    onChange={(e) =>
                      onFeeConfigChange({ ...feeConfig, holderSharePct: Number(e.target.value) })
                    }
                  />
                </div>

                <div className="slider-group">
                  <label className="slider-label" htmlFor="pool-dev-slider">
                    <span>Pool Price Deviation vs Backing ({feeConfig.poolPriceDeviationPct.toFixed(2)}%)</span>
                    <span className="mono">LP lock requires ≤ 1.00%</span>
                  </label>
                  <input
                    id="pool-dev-slider"
                    type="range"
                    min={0}
                    max={3}
                    step={0.1}
                    value={feeConfig.poolPriceDeviationPct}
                    onChange={(e) =>
                      onFeeConfigChange({
                        ...feeConfig,
                        poolPriceDeviationPct: Number(e.target.value),
                      })
                    }
                  />
                </div>

                <div className="kpi-mini-grid">
                  <div className="kpi-mini">
                    <span className="muted small-text">Per $1,000 DEX Swap</span>
                    <strong>{sampleSwap.totalUserSlippageAndFeesPct.toFixed(2)}% total fee</strong>
                  </div>
                  <div className="kpi-mini">
                    <span className="muted small-text">LP Fee (0.25%)</span>
                    <strong>${sampleSwap.lpFeeUsdc.toFixed(2)}</strong>
                  </div>
                  <div className="kpi-mini">
                    <span className="muted small-text">SSR Protocol Cut</span>
                    <strong>
                      ${(sampleSwap.ssrProtocolUsdc + sampleSwap.transferFeeProtocolUsdc + sampleSwap.tradeTaxProtocolUsdc).toFixed(2)}
                    </strong>
                  </div>
                  <div className="kpi-mini">
                    <span className="muted small-text">Holder Backing + Burn</span>
                    <strong>
                      ${(sampleSwap.holderShareUsdc + sampleSwap.tradeTaxHolderBurnUsdc).toFixed(2)}
                    </strong>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* 30 / 90 / 365 Day Economics Projection */}
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="section-title">30 / 90 / 365-Day Reserve Economics &amp; NAV Projection</h2>
            <p className="muted">
              Simulates daily ongoing fee dilution vs holder fee/burn accretion and breakeven basket return.
            </p>
          </div>
          <div className="inline-inputs">
            <label className="field-inline">
              <span>Daily Mints ($)</span>
              <input
                type="number"
                min={0}
                step={50}
                value={dailyMintUsdc}
                onChange={(e) => onDailyMintChange(Math.max(0, Number(e.target.value)))}
              />
            </label>
            <label className="field-inline">
              <span>Daily Redeems ($)</span>
              <input
                type="number"
                min={0}
                step={25}
                value={dailyRedeemUsdc}
                onChange={(e) => onDailyRedeemChange(Math.max(0, Number(e.target.value)))}
              />
            </label>
            <label className="field-inline">
              <span>Daily DEX Vol ($)</span>
              <input
                type="number"
                min={0}
                step={100}
                value={dailyDexSwapUsdc}
                onChange={(e) => onDailyDexSwapChange(Math.max(0, Number(e.target.value)))}
              />
            </label>
          </div>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-labelledby="projection-table-caption"
          className="table-wrapper"
        >
          <table className="data-table">
            <caption id="projection-table-caption" className="sr-only">
              30, 90, and 365 day Reserve economics projection
            </caption>
            <thead>
              <tr>
                <th scope="col">Horizon</th>
                <th scope="col">Projected Backing NAV</th>
                <th scope="col">Ongoing Dilution</th>
                <th scope="col">SSR Protocol Rev</th>
                <th scope="col">Manager Rev</th>
                <th scope="col">Holder Accretion</th>
                <th scope="col">Breakeven Return</th>
              </tr>
            </thead>
            <tbody>
              {projections.map((p) => (
                <tr key={p.days}>
                  <th scope="row">{p.days} Days</th>
                  <td data-label="Projected Backing NAV" className="mono">
                    ${p.endingNavPerToken.toFixed(4)}
                  </td>
                  <td data-label="Ongoing Dilution" className="mono">
                    -{p.ongoingFeeDilutionPct.toFixed(2)}%
                  </td>
                  <td data-label="SSR Protocol Rev" className="mono">
                    ${p.protocolRevenueUsdc.toLocaleString()}
                  </td>
                  <td data-label="Manager Rev" className="mono">
                    ${p.managerRevenueUsdc.toLocaleString()}
                  </td>
                  <td data-label="Holder Accretion" className="mono text-positive">
                    +${p.holderAccretionUsdc.toLocaleString()}
                  </td>
                  <td data-label="Breakeven Return" className="mono">
                    +{p.breakevenBasketReturnPct.toFixed(2)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
