import { useMemo, useState } from 'react';
import { Bug, Check, Copy, Search } from 'lucide-react';
import {
  BETA_QA_FINDINGS,
  buildInAppFeedbackSummary,
  type BetaBugReport,
  type BugSeverity,
} from '../data/ssrData';

export function BetaQaDossier() {
  const [severityFilter, setSeverityFilter] = useState<'All' | BugSeverity>('All');
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BETA_QA_FINDINGS.filter((bug) => {
      if (severityFilter !== 'All' && bug.severity !== severityFilter) return false;
      if (!q) return true;
      return (
        bug.id.toLowerCase().includes(q) ||
        bug.title.toLowerCase().includes(q) ||
        bug.route.toLowerCase().includes(q) ||
        bug.category.toLowerCase().includes(q)
      );
    });
  }, [severityFilter, query]);

  const counts = useMemo(
    () => ({
      High: BETA_QA_FINDINGS.filter((b) => b.severity === 'High').length,
      Medium: BETA_QA_FINDINGS.filter((b) => b.severity === 'Medium').length,
      Low: BETA_QA_FINDINGS.filter((b) => b.severity === 'Low').length,
    }),
    [],
  );

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  const formatSingleBug = (bug: BetaBugReport) =>
    [
      `[${bug.id} | ${bug.severity} | ${bug.category}] ${bug.title}`,
      `Route: ${bug.route}`,
      `Steps:\n${bug.reproSteps.map((s, i) => `  ${i + 1}. ${s}`).join('\n')}`,
      `Expected: ${bug.expected}`,
      `Actual: ${bug.actual}`,
      `Suggested Fix: ${bug.suggestedFix}`,
    ].join('\n');

  return (
    <div className="stack-lg">
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="section-title">
              <Bug size={18} aria-hidden="true" />
              Reproducible Beta QA Dossier ({BETA_QA_FINDINGS.length} Verified Live Findings)
            </h2>
            <p className="muted">
              Every issue below was reproduced directly on <code>ssr.fun</code>, <code>ssr.fun/leaderboard</code>, and <code>ssr.fun/docs</code> on 2026-11-28. Built to win the <strong>Best Beta Contributor ($50)</strong> track.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => copyText('all', buildInAppFeedbackSummary(BETA_QA_FINDINGS))}
          >
            {copiedId === 'all' ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
            {copiedId === 'all' ? 'Copied All 10!' : 'Copy All for In-App Feedback'}
          </button>
        </div>

        <div className="filter-bar">
          <div className="segmented" role="group" aria-label="Filter bugs by severity">
            {(['All', 'High', 'Medium', 'Low'] as const).map((level) => (
              <button
                key={level}
                type="button"
                className={`seg-btn ${severityFilter === level ? 'is-active' : ''}`}
                onClick={() => setSeverityFilter(level)}
              >
                {level}{' '}
                {level === 'All'
                  ? `(${BETA_QA_FINDINGS.length})`
                  : `(${counts[level]})`}
              </button>
            ))}
          </div>

          <label className="search-box">
            <Search size={15} aria-hidden="true" />
            <input
              type="search"
              placeholder="Search route, bug ID, or keyword..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        </div>
      </section>

      <div className="stack-md">
        {filtered.map((bug) => (
          <article key={bug.id} className="card bug-card">
            <div className="bug-header">
              <div className="bug-title-row">
                <span className={`sev-badge sev-${bug.severity.toLowerCase()}`}>
                  {bug.severity}
                </span>
                <span className="pill">{bug.id}</span>
                <span className="pill">{bug.category}</span>
                <code className="route-code">{bug.route}</code>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => copyText(bug.id, formatSingleBug(bug))}
              >
                {copiedId === bug.id ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                {copiedId === bug.id ? 'Copied' : 'Copy Report'}
              </button>
            </div>

            <h3 className="bug-title">{bug.title}</h3>

            <div className="bug-grid">
              <div>
                <h4 className="subhead">Steps to Reproduce</h4>
                <ol className="repro-list">
                  {bug.reproSteps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>
              <div className="stack-xs">
                <p>
                  <strong>Expected:</strong> {bug.expected}
                </p>
                <p>
                  <strong>Actual:</strong> {bug.actual}
                </p>
                <p>
                  <strong>Impact:</strong> {bug.impact}
                </p>
                <p className="fix-box">
                  <strong>Recommended Fix:</strong> {bug.suggestedFix}
                </p>
              </div>
            </div>
          </article>
        ))}

        {filtered.length === 0 && (
          <div className="card muted">No QA findings match your current filter.</div>
        )}
      </div>
    </div>
  );
}
