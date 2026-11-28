import { useCallback, useRef, useState } from 'react';
import {
  Bug,
  Cpu,
  ExternalLink,
  Layers,
  Trophy,
} from 'lucide-react';
import { STRATEGY_PRESETS } from './data/ssrData';
import type { FeeConfig, ReserveAssetInput } from './domain/protocol';
import { ReserveArchitect } from './components/ReserveArchitect';
import { LeaderboardWarRoom } from './components/LeaderboardWarRoom';
import { BetaQaDossier } from './components/BetaQaDossier';
import { ProtocolReference } from './components/ProtocolReference';

type TabId = 'architect' | 'war-room' | 'qa-dossier' | 'protocol';

const TABS: Array<{ id: TabId; label: string; badge?: string }> = [
  { id: 'architect', label: 'Reserve Architect & Fee Lab' },
  { id: 'war-room', label: 'Leaderboard & PnL War Room', badge: '9 Live' },
  { id: 'qa-dossier', label: 'Beta QA Dossier', badge: '10 Bugs' },
  { id: 'protocol', label: 'Protocol & PDAs', badge: '16 PDAs' },
];

export function App() {
  const initialPreset = STRATEGY_PRESETS[0];

  const [activeTab, setActiveTab] = useState<TabId>('architect');
  const [reserveName, setReserveName] = useState(initialPreset.name);
  const [reserveSymbol, setReserveSymbol] = useState(initialPreset.symbol);
  const [seedUsdc, setSeedUsdc] = useState(250);
  const [assets, setAssets] = useState<ReserveAssetInput[]>(initialPreset.assets);
  const [feeConfig, setFeeConfig] = useState<FeeConfig>(initialPreset.recommendedFees);
  const [dailyMintUsdc, setDailyMintUsdc] = useState(150);
  const [dailyRedeemUsdc, setDailyRedeemUsdc] = useState(40);
  const [dailyDexSwapUsdc, setDailyDexSwapUsdc] = useState(500);
  const [priceMoves, setPriceMoves] = useState<Record<string, number>>(
    initialPreset.defaultPriceMoves,
  );

  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleApplyPreset = useCallback((presetId: string) => {
    const preset = STRATEGY_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setReserveName(preset.name);
    setReserveSymbol(preset.symbol);
    setAssets(preset.assets.map((a) => ({ ...a })));
    setFeeConfig({ ...preset.recommendedFees });
    setPriceMoves({ ...preset.defaultPriceMoves });
  }, []);

  const handlePriceMoveChange = useCallback((symbol: string, movePct: number) => {
    setPriceMoves((prev) => ({ ...prev, [symbol]: movePct }));
  }, []);

  const selectTabByIndex = (index: number) => {
    const next = TABS[index];
    if (!next) return;
    setActiveTab(next.id);
    const btn = tabRefs.current[index];
    btn?.focus();
    if (typeof btn?.scrollIntoView === 'function') {
      btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  };

  const handleTabKeyDown = (event: React.KeyboardEvent, index: number) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      selectTabByIndex((index + 1) % TABS.length);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      selectTabByIndex((index - 1 + TABS.length) % TABS.length);
    } else if (event.key === 'Home') {
      event.preventDefault();
      selectTabByIndex(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      selectTabByIndex(TABS.length - 1);
    }
  };

  const renderTabIcon = (id: TabId) => {
    switch (id) {
      case 'architect':
        return <Layers size={16} aria-hidden="true" />;
      case 'war-room':
        return <Trophy size={16} aria-hidden="true" />;
      case 'qa-dossier':
        return <Bug size={16} aria-hidden="true" />;
      case 'protocol':
        return <Cpu size={16} aria-hidden="true" />;
    }
  };

  return (
    <div className="app-shell">
      <header className="hero-header">
        <div className="hero-inner">
          <div className="brand-row">
            <span className="pill pill-accent">ZERO-KEY LIVE DEMO · SOLANA MAINNET SPEC</span>
            <span className="pill">SSR.FUN BETA LAUNCH CHALLENGE</span>
          </div>
          <h1>SSR.FUN Reserve Studio &amp; Beta QA Lab</h1>
          <p className="hero-subtitle">
            Protocol-exact Reserve basket validator, Token-2022 &amp; Raydium CPMM fee engine, verified <code>ssr.fun/leaderboard</code> PnL war room, and 10 reproducible Beta QA reports.
          </p>
          <div className="hero-links">
            <a href="https://ssr.fun/#/campaign" target="_blank" rel="noreferrer" className="btn btn-primary">
              Campaign Signup <ExternalLink size={14} aria-hidden="true" />
            </a>
            <a href="https://ssr.fun/leaderboard" target="_blank" rel="noreferrer" className="btn btn-secondary">
              Live Leaderboard <ExternalLink size={14} aria-hidden="true" />
            </a>
            <a href="https://ssr.fun/docs" target="_blank" rel="noreferrer" className="btn btn-secondary">
              SSR.FUN Docs <ExternalLink size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      <main className="main-container">
        <div
          role="tablist"
          aria-label="SSR.FUN Reserve Studio sections"
          className="tablist"
        >
          {TABS.map((tab, index) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                id={`tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                tabIndex={isSelected ? 0 : -1}
                className="tab-btn"
                onClick={() => selectTabByIndex(index)}
                onKeyDown={(e) => handleTabKeyDown(e, index)}
              >
                {renderTabIcon(tab.id)}
                <span>{tab.label}</span>
                {tab.badge && <span className="tab-badge">{tab.badge}</span>}
              </button>
            );
          })}
        </div>

        <div className="panels-stack">
          <div
            role="tabpanel"
            aria-labelledby="tab-architect"
            hidden={activeTab !== 'architect'}
          >
            {activeTab === 'architect' && (
              <div className="panel-surface">
                <ReserveArchitect
                  reserveName={reserveName}
                  reserveSymbol={reserveSymbol}
                  seedUsdc={seedUsdc}
                  assets={assets}
                  feeConfig={feeConfig}
                  dailyMintUsdc={dailyMintUsdc}
                  dailyRedeemUsdc={dailyRedeemUsdc}
                  dailyDexSwapUsdc={dailyDexSwapUsdc}
                  onNameChange={setReserveName}
                  onSymbolChange={setReserveSymbol}
                  onSeedChange={setSeedUsdc}
                  onAssetsChange={setAssets}
                  onFeeConfigChange={setFeeConfig}
                  onDailyMintChange={setDailyMintUsdc}
                  onDailyRedeemChange={setDailyRedeemUsdc}
                  onDailyDexSwapChange={setDailyDexSwapUsdc}
                  onApplyPreset={handleApplyPreset}
                />
              </div>
            )}
          </div>

          <div
            role="tabpanel"
            aria-labelledby="tab-war-room"
            hidden={activeTab !== 'war-room'}
          >
            {activeTab === 'war-room' && (
              <div className="panel-surface">
                <LeaderboardWarRoom
                  reserveName={reserveName}
                  reserveSymbol={reserveSymbol}
                  assets={assets}
                  priceMoves={priceMoves}
                  onPriceMoveChange={handlePriceMoveChange}
                />
              </div>
            )}
          </div>

          <div
            role="tabpanel"
            aria-labelledby="tab-qa-dossier"
            hidden={activeTab !== 'qa-dossier'}
          >
            {activeTab === 'qa-dossier' && (
              <div className="panel-surface">
                <BetaQaDossier />
              </div>
            )}
          </div>

          <div
            role="tabpanel"
            aria-labelledby="tab-protocol"
            hidden={activeTab !== 'protocol'}
          >
            {activeTab === 'protocol' && (
              <div className="panel-surface">
                <ProtocolReference />
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="app-footer">
        <p>
          Built for the <strong>SSR.FUN Beta Launch Challenge</strong> (Strategic Super Reserve · Superteam Earn). 100% client-side, zero private keys, grounded in <code>ssr.fun/docs</code> (Nov 3, 2026) and live Beta QA verification (Nov 28, 2026).
        </p>
      </footer>
    </div>
  );
}

export default App;
