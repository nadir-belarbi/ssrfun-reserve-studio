import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { App } from './App';

describe('SSR.FUN Reserve Studio & Beta QA Lab UI', () => {
  it('renders the hero, 4 accessible tabs, and default Reserve Architect panel', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /SSR\.FUN Reserve Studio/i })).toBeInTheDocument();
    expect(screen.getAllByRole('tab')).toHaveLength(4);
    expect(screen.getByText(/Ready for Mainnet Launch/i)).toBeInTheDocument();
  });

  it('switches presets, validates auto-balance, and navigates across all 4 tabs cleanly', () => {
    render(<App />);

    // Switch to RWA Shield preset
    fireEvent.click(screen.getByRole('button', { name: /DeFi & RWA Shield/i }));
    expect(screen.getByDisplayValue('SHIELD')).toBeInTheDocument();

    // Remove one asset -> validation blocks until Auto-balance 100% is clicked
    fireEvent.click(screen.getByRole('button', { name: /Remove JTO/i }));
    expect(screen.getByText(/Validation Blocked/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Auto-balance 100%/i }));
    expect(screen.getByText(/Ready for Mainnet Launch/i)).toBeInTheDocument();

    // Open Leaderboard War Room tab
    fireEvent.click(screen.getByRole('tab', { name: /Leaderboard & PnL War Room/i }));
    expect(screen.getAllByText(/BaldEagle/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText(/\$409\.62/).length).toBeGreaterThanOrEqual(2);

    // Open Beta QA Dossier tab and filter by High severity
    fireEvent.click(screen.getByRole('tab', { name: /Beta QA Dossier/i }));
    expect(screen.getByText('BUG-01')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /High \(2\)/i }));
    expect(screen.getByText('BUG-01')).toBeInTheDocument();
    expect(screen.getByText('BUG-02')).toBeInTheDocument();
    expect(screen.queryByText('BUG-10')).not.toBeInTheDocument();

    // Keyboard ArrowRight from Beta QA Dossier moves to Protocol & PDAs tab
    const qaTab = screen.getByRole('tab', { name: /Beta QA Dossier/i });
    fireEvent.keyDown(qaTab, { key: 'ArrowRight' });
    expect(screen.getByText('8hTW7fHwn8t8hcgTVeyAhHMiCTHGUP3783NWUTBBFwH9')).toBeInTheDocument();
  });
});
