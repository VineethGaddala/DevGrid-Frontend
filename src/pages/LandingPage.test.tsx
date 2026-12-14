import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import LandingPage from './LandingPage';
import { getAccessToken } from '../utils/auth';

vi.mock('../utils/auth', () => ({
  getAccessToken: vi.fn(),
}));

const renderLandingPage = () => renderToStaticMarkup(
  <MemoryRouter>
    <LandingPage />
  </MemoryRouter>,
);

describe('LandingPage', () => {
  beforeEach(() => {
    vi.mocked(getAccessToken).mockReturnValue(null);
  });

  it('renders concise sections, workflow steps, and guest CTAs', () => {
    const html = renderLandingPage();

    expect(html).toContain('Don&#x27;t just learn technology. Build your career.');
    expect(html).toContain('>Start<');
    expect(html).toContain('Explore Paths');
    expect(html).toContain('href="/signup"');
    expect(html).toContain('href="/login"');
    expect(html).toContain('href="#paths"');
    expect(html).toContain('href="#workflow"');

    // Career paths
    expect(html).toContain('id="paths"');
    expect(html).toContain('Full-Stack Developer');
    expect(html).toContain('AI Engineer');
    expect(html).toContain('ML Engineer');

    // Focused workflow section
    expect(html).toContain('id="workflow"');
    expect(html).toContain('Pick a role &amp; stack');
    expect(html).toContain('Pass 3-stage assessments');
    expect(html).toContain('Ship reviewed projects');

    // Closing CTA
    expect(html).toContain('id="start"');

    // Removed unwanted repetitive sections
    expect(html).not.toContain('id="problem"');
    expect(html).not.toContain('id="solution"');
    expect(html).not.toContain('id="process"');
    expect(html).not.toContain('id="outcomes"');

    // No unsubstantiated employment guarantees
    expect(html.toLowerCase()).not.toContain('guaranteed job');
    expect(html.toLowerCase()).not.toContain('job placement');
  });

  it('routes signed-in users to their dashboard and role explorer', () => {
    vi.mocked(getAccessToken).mockReturnValue('mock-jwt-token');

    const html = renderLandingPage();

    expect(html).toContain('Go to Dashboard');
    expect(html).toContain('href="/home"');
    expect(html).toContain('href="/roles"');
    expect(html).not.toContain('href="/login"');
  });
});
