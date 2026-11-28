import { useState } from 'react';
import { Check, Copy, Cpu, ShieldCheck } from 'lucide-react';
import { SSR_PROTOCOL_CONSTANTS } from '../domain/protocol';
import { PDA_REFERENCES, RESERVE_STATUSES } from '../data/ssrData';

export function ProtocolReference() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setCopiedKey(null);
    }
  };

  const addresses = [
    { label: 'SSR.FUN Mainnet Anchor Program', value: SSR_PROTOCOL_CONSTANTS.mainnetProgramId },
    { label: 'SSR.FUN DevNet Anchor Program', value: SSR_PROTOCOL_CONSTANTS.devnetProgramId },
    { label: 'Token-2022 Program (New Reserves)', value: SSR_PROTOCOL_CONSTANTS.token2022ProgramId },
    { label: 'Classic SPL Token Program (Legacy)', value: SSR_PROTOCOL_CONSTANTS.classicSplProgramId },
  ];

  return (
    <div className="stack-lg">
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="section-title">
              <Cpu size={18} aria-hidden="true" />
              Verified On-Chain Program Addresses (<code>ssr.fun/docs</code>)
            </h2>
            <p className="muted">
              Non-custodial Solana Anchor architecture. Managers can rebalance via Jupiter atomic swaps but can never withdraw vault assets outside redemption.
            </p>
          </div>
        </div>

        <div className="address-grid">
          {addresses.map((item) => (
            <div key={item.label} className="address-card">
              <span className="muted small-text">{item.label}</span>
              <div className="address-row">
                <code className="mono">{item.value}</code>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`Copy ${item.label}`}
                  onClick={() => copy(item.label, item.value)}
                >
                  {copiedKey === item.label ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="section-title">
              <ShieldCheck size={18} aria-hidden="true" />
              Reserve Lifecycle States (<code>u8</code> at Account Offset 81)
            </h2>
          </div>
        </div>
        <div className="status-grid">
          {RESERVE_STATUSES.map((st) => (
            <div key={st.code} className="lifecycle-card">
              <div className="preset-top">
                <span className="pill pill-accent">Status {st.code}</span>
                <strong>{st.name}</strong>
              </div>
              <p className="muted small-text">{st.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="section-title">Program Derived Accounts (16 PDAs)</h2>
            <p className="muted">
              Complete seed derivation reference from <code>ssr.fun/docs/protocol-reference</code> (updated 3 Nov 2026).
            </p>
          </div>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-labelledby="pda-table-caption"
          className="table-wrapper"
        >
          <table className="data-table">
            <caption id="pda-table-caption" className="sr-only">
              SSR.FUN Anchor Program Derived Accounts
            </caption>
            <thead>
              <tr>
                <th scope="col">Account</th>
                <th scope="col">PDA Seeds</th>
                <th scope="col">Purpose</th>
              </tr>
            </thead>
            <tbody>
              {PDA_REFERENCES.map((pda) => (
                <tr key={pda.account}>
                  <th scope="row">{pda.account}</th>
                  <td data-label="PDA Seeds" className="mono">
                    {pda.seeds}
                  </td>
                  <td data-label="Purpose" className="muted small-text">
                    {pda.purpose}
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
