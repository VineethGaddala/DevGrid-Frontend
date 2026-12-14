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

  it('renders StoryBrand SB7 messaging, sections, and primary/secondary CTAs for guests', () => {
    const html = renderLandingPage();

    expect(html).toContain('Don&#x27;t just learn technology. Build your career.');
    expect(html).toContain('Start Your Journey');
    expect(html).toContain('Explore Career Paths');
    expect(html).toContain('href="/signup"');
    expect(html).toContain('href="/login"');
    expect(html).toContain('href="#paths"');

    // Problem & failure stakes
    expect(html).toContain('id="problem"');
    expect(html).toContain('wandering through an endless maze');
    expect(html).toContain('Don&#x27;t let endless learning become a substitute for actual career progress.');

    // Guide / solution
    expect(html).toContain('id="solution"');
    expect(html).toContain('We understand how confusing it can be to navigate tech');
    expect(html).toContain('Structured, role-specific roadmaps');
    expect(html).toContain('Practical projects &amp; skill validation');

    // Career paths
    expect(html).toContain('id="paths"');
    expect(html).toContain('Full-Stack Developer');
    expect(html).toContain('AI Engineer');
    expect(html).toContain('ML Engineer');

    // 3-step process
    expect(html).toContain('id="process"');
    expect(html).toContain('Choose Your Path');
    expect(html).toContain('Learn &amp; Build');
    expect(html).toContain('Validate Your Skills');

    // Success outcomes
    expect(html).toContain('id="outcomes"');
    expect(html).toContain('From being overwhelmed by what to learn to confidently building the skills needed for a technology career.');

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
