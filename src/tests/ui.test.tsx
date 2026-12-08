import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { CampusFixProvider } from '../context/CampusFixContext';
import { buildSeedData } from '../data/seedData';
import { computeDashboardMetrics, filterIssues } from '../engine/analyticsEngine';
import { LandingPage } from '../pages/LandingPage';
import { LegalPage } from '../pages/LegalPage';
import { LoginPage } from '../pages/LoginPage';
import { ReportIssuePage } from '../pages/ReportIssuePage';
import { IssueFilters } from '../types/campusfix';
import { formatDateTime, formatDurationHours, formatRelativeTime } from '../utils/formatters';

function renderWithProviders(ui: React.ReactElement, initialEntries = ['/']) {
  return render(
    <CampusFixProvider>
      <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
    </CampusFixProvider>
  );
}

describe('UI & Accessibility Integration Tests', () => {
  it('ErrorBoundary catches runtime exceptions and shows recovery fallback', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const Boom: React.FC = () => {
      throw new Error('Simulated widget crash');
    };

    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Something Went Wrong');
    expect(screen.getByText(/Simulated widget crash/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Return to Home/i })).toBeInTheDocument();
    consoleSpy.mockRestore();
  });

  it('LandingPage renders public main stage, skip link, and live priority score', async () => {
    renderWithProviders(<LandingPage />);

    expect(await screen.findByText(/NO MORE LOST/i)).toBeInTheDocument();
    expect(screen.getByText(/Skip to main content/i)).toHaveAttribute('href', '#main-content');
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content');
    expect(screen.getByText(/Calculated Priority/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Privacy Policy/i })).toHaveAttribute(
      'href',
      '/legal/privacy'
    );
  });

  it('ReportIssuePage validates empty/short fields with accessible alerts', async () => {
    renderWithProviders(<ReportIssuePage />, ['/report']);

    const submitBtn = await screen.findByRole('button', { name: /Submit Campus Issue/i });
    fireEvent.click(submitBtn);

    const alerts = await screen.findAllByRole('alert');
    expect(alerts.length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText(/descriptive issue title/i)).toBeInTheDocument();
    expect(screen.getByText(/describe the issue in detail/i)).toBeInTheDocument();
  });

  it('LoginPage shows 1-click Guest & Demo accounts without requiring credentials', async () => {
    renderWithProviders(<LoginPage />, ['/demo']);

    expect(await screen.findByRole('heading', { name: /Guest & Demo Accounts/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Continue as Guest/i })).toBeInTheDocument();
    expect(screen.getByText('Aarav Mehta')).toBeInTheDocument();
    expect(screen.getByText('Vikram Rao')).toBeInTheDocument();

    const toggleBtn = screen.getByRole('button', { name: /Optional: Custom Email Account/i });
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(toggleBtn);
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'true');
  });

  it('LegalPage renders both Privacy Policy and Terms of Service publicly', () => {
    const { rerender } = render(
      <CampusFixProvider>
        <MemoryRouter>
          <LegalPage doc="privacy" />
        </MemoryRouter>
      </CampusFixProvider>
    );
    expect(screen.getByRole('heading', { level: 1, name: /Privacy Policy/i })).toBeInTheDocument();

    rerender(
      <CampusFixProvider>
        <MemoryRouter>
          <LegalPage doc="terms" />
        </MemoryRouter>
      </CampusFixProvider>
    );
    expect(screen.getByRole('heading', { level: 1, name: /Terms of Service/i })).toBeInTheDocument();
  });
});

describe('Analytics & Formatter Edge Cases', () => {
  it('computes safe metrics on empty issue lists and filters by date windows', () => {
    const empty = computeDashboardMetrics([]);
    expect(empty.total).toBe(0);
    expect(empty.avgResolutionHours).toBeNull();
    expect(empty.resolutionRate).toBe(0);

    const { issues } = buildSeedData();
    const baseFilters: IssueFilters = {
      search: '',
      status: 'All',
      priority: 'All',
      category: 'All',
      department: 'All',
      location: 'All',
      dateRange: '24h',
    };
    const last24h = filterIssues(issues, baseFilters);
    const last30d = filterIssues(issues, { ...baseFilters, dateRange: '30d' });
    expect(last30d.length).toBeGreaterThanOrEqual(last24h.length);
  });

  it('handles invalid dates and null durations gracefully', () => {
    expect(formatDateTime('not-a-date')).toBe('—');
    expect(formatRelativeTime('invalid')).toBe('—');
    expect(formatDurationHours(null)).toBe('—');
    expect(formatDurationHours(0.5)).toBe('30m');
    expect(formatDurationHours(48)).toBe('2.0d');
  });
});
