import { useMemo, useState } from 'react';
import { Check, Copy, TrendingUp, Trophy } from 'lucide-react';
import {
  calculatePortfolioPnL,
  type ReserveAssetInput,
} from '../domain/protocol';
import {
  LEADERBOARD_SNAPSHOT,
  LEADERBOARD_SNAPSHOT_META,
} from '../data/ssrData';

interface LeaderboardWarRoomProps {
  reserveName: string;
  reserveSymbol: string;
  assets: ReserveAssetInput[];
  priceMoves: Record<string, number>;
  onPriceMoveChange: (symbol: string, movePct: number) => void;
}

export function LeaderboardWarRoom({
  reserveName,
  reserveSymbol,
  assets,
  priceMoves,
  onPriceMoveChange,
}: LeaderboardWarRoomProps) {
  const [sortBy, setSortBy] = useState<'volume' | 'pnl'>('volume');
  const [copiedThesis, setCopiedThesis] = useState(false);

  const pnlResult = useMemo(
    () => calculatePortfolioPnL(assets, priceMoves),
    [assets, priceMoves],
  );

  const sortedRows = useMemo(() => {
    return [...LEADERBOARD_SNAPSHOT].sort((a, b) => {
      if (sortBy === 'volume') return b.volumeUsdc - a.volumeUsdc;
      const pnlA = a.pnlPct ?? -9999;
      const pnlB = b.pnlPct ?? -9999;
      return pnlB - pnlA;
    });
  }, [sortBy]);

  const topVolume = LEADERBOARD_SNAPSHOT[0].volumeUsdc; // $409.62
  const topPnl = 1.86; // $SAIR
  const beatsPnlLeader = pnlResult.grossReturnPct > topPnl;

  const thesisPost = useMemo(() => {
    const allocSummary = assets
      .map((a) => `${a.weightPct}% ${a.symbol}`)
      .join(' · ');
    return [
      `Just launched ${reserveName} ($${reserveSymbol}) on @strategicsuperr (SSR.FUN) for the Beta Launch Challenge.`,
      '',
      `Allocation: ${allocSummary}`,
      `Simulated NAV move: ${pnlResult.grossReturnPct >= 0 ? '+' : ''}${pnlResult.grossReturnPct.toFixed(2)}% (targeting > +${topPnl}% PnL with controlled drawdown).`,
      '',
      'Why this basket? Combines Solana execution velocity with tokenized equities/ETFs & low-friction 0.5% mint / 0% redeem economics—no custodial lockups, 100% on-chain vaults.',
      '',
      'Reserve link: https://ssr.fun/r/<YOUR_RESERVE_MINT>',
      'Open-source Reserve Studio & Beta QA Lab: https://belnadir2005.github.io/ssrfun-reserve-studio/',
      '#SSRFUN #Solana #SuperteamEarn',
    ].join('\n');
  }, [reserveName, reserveSymbol, assets, pnlResult.grossReturnPct]);

  const handleCopyThesis = async () => {
    try {
      await navigator.clipboard.writeText(thesisPost);
      setCopiedThesis(true);
      setTimeout(() => setCopiedThesis(false), 2000);
    } catch {
      setCopiedThesis(false);
    }
  };

  return (
    <div className="stack-lg">
      {/* Campaign Summary Banner */}
      <section className="kpi-grid">
        <div className="kpi-card">
          <span className="muted small-text">Live Campaign Snapshot</span>
          <strong>{LEADERBOARD_SNAPSHOT_META.reservesEntered} Reserves · {LEADERBOARD_SNAPSHOT_META.walletsSignedUp} Wallets</strong>
          <span className="muted small-text">{LEADERBOARD_SNAPSHOT_META.campaignWindow}</span>
        </div>
        <div className="kpi-card">
          <span className="muted small-text">Highest Volume #1 ($150)</span>
          <strong className="mono">${topVolume.toFixed(2)}</strong>
          <span className="muted small-text">BaldEagle ($BEAGLE) · @mel_sol1</span>
        </div>
        <div className="kpi-card">
          <span className="muted small-text">Highest PnL #1 ($100)</span>
          <strong className="mono text-positive">+{topPnl.toFixed(2)}%</strong>
          <span className="muted small-text">$SAIR · @MonachusMercati</span>
        </div>
        <div className="kpi-card">
          <span className="muted small-text">Your Simulated Basket PnL</span>
          <strong className={`mono ${pnlResult.grossReturnPct >= 0 ? 'text-positive' : 'text-negative'}`}>
            {pnlResult.grossReturnPct >= 0 ? '+' : ''}
            {pnlResult.grossReturnPct.toFixed(2)}%
          </strong>
          <span className="muted small-text">
            {beatsPnlLeader
              ? `Beats #1 by +${(pnlResult.grossReturnPct - topPnl).toFixed(2)}%`
              : `Needs +${(topPnl - pnlResult.grossReturnPct + 0.01).toFixed(2)}% to take #1`}
          </span>
        </div>
      </section>

      <div className="two-col-grid">
        {/* Left: What-If PnL Simulator */}
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="section-title">
                <TrendingUp size={18} aria-hidden="true" />
                What-If Launch NAV PnL Simulator (${reserveSymbol})
              </h2>
              <p className="muted">
                Adjust 48h asset moves to stress-test whether your Reserve beats the current +{topPnl}% leader.
              </p>
            </div>
          </div>

          <div className="stack-sm">
            {assets.map((asset) => {
              const move = priceMoves[asset.symbol] ?? 0;
              const contrib = ((asset.weightPct / 100) * move).toFixed(2);
              return (
                <div key={asset.symbol} className="slider-group">
                  <label className="slider-label" htmlFor={`move-${asset.symbol}`}>
                    <span>
                      <strong>{asset.symbol}</strong> ({asset.weightPct}% weight)
                    </span>
                    <span className="mono">
                      Move: {move >= 0 ? '+' : ''}
                      {move.toFixed(1)}% · Contrib: {Number(contrib) >= 0 ? '+' : ''}
                      {contrib}%
                    </span>
                  </label>
                  <input
                    id={`move-${asset.symbol}`}
                    type="range"
                    min={-25}
                    max={25}
                    step={0.5}
                    value={move}
                    onChange={(e) => onPriceMoveChange(asset.symbol, Number(e.target.value))}
                  />
                </div>
              );
            })}
          </div>
        </section>

        {/* Right: X Investment Thesis & PnL Post Generator */}
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="section-title">X Investment Thesis &amp; PnL Card Draft</h2>
              <p className="muted">
                Mandatory Requirement #4: Post your thesis + Reserve link + PnL card on X tagging <code>@strategicsuperr</code>.
              </p>
            </div>
            <button type="button" className="btn btn-primary" onClick={handleCopyThesis}>
              {copiedThesis ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
              {copiedThesis ? 'Copied' : 'Copy X Post'}
            </button>
          </div>
          <pre className="code-block">{thesisPost}</pre>
        </section>
      </div>

      {/* Live Verified Leaderboard Table */}
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="section-title">
              <Trophy size={18} aria-hidden="true" />
              Verified <code>ssr.fun/leaderboard</code> Snapshot (2026-11-28)
            </h2>
            <p className="muted">
              7 of 9 Reserves have &lt;$20 volume and negative PnL. Note BUG-03: duplicate <code>$SAIR</code> entry at Rank #3 with 0 supply.
            </p>
          </div>
          <div className="segmented">
            <button
              type="button"
              className={`seg-btn ${sortBy === 'volume' ? 'is-active' : ''}`}
              onClick={() => setSortBy('volume')}
            >
              Sort by Volume
            </button>
            <button
              type="button"
              className={`seg-btn ${sortBy === 'pnl' ? 'is-active' : ''}`}
              onClick={() => setSortBy('pnl')}
            >
              Sort by PnL %
            </button>
          </div>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-labelledby="leaderboard-table-caption"
          className="table-wrapper"
        >
          <table className="data-table">
            <caption id="leaderboard-table-caption" className="sr-only">
              Verified SSR.FUN Beta Campaign leaderboard snapshot
            </caption>
            <thead>
              <tr>
                <th scope="col">Reserve</th>
                <th scope="col">Ticker</th>
                <th scope="col">Creator</th>
                <th scope="col">Volume (USDC)</th>
                <th scope="col">PnL %</th>
                <th scope="col">QA / Signal</th>
              </tr>
            </thead>
            <tbody>
              {sortedRows.map((row) => (
                <tr key={row.reservePath}>
                  <th scope="row">{row.name}</th>
                  <td data-label="Ticker" className="mono">
                    {row.symbol}
                  </td>
                  <td data-label="Creator" className="mono">
                    {row.creator}
                  </td>
                  <td data-label="Volume (USDC)" className="mono">
                    ${row.volumeUsdc.toFixed(2)}
                  </td>
                  <td
                    data-label="PnL %"
                    className={`mono ${
                      row.pnlPct === null
                        ? 'muted'
                        : row.pnlPct >= 0
                          ? 'text-positive'
                          : 'text-negative'
                    }`}
                  >
                    {row.pnlPct === null ? 'n/a (0 supply)' : `${row.pnlPct >= 0 ? '+' : ''}${row.pnlPct.toFixed(2)}%`}
                  </td>
                  <td data-label="QA / Signal" className="small-text muted">
                    {row.note ?? 'Active'}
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
