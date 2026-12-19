import { useEffect, useState, type MouseEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import DevGridLogo from '../assets/DevGrid Design svg .svg';
import DevGridName from '../assets/devgrid_name2_bg_null.svg';
import '../styles/landing.css';
import {
  assessmentStagesPreview,
  careerPaths,
  heroPathPreviews,
  navLinks,
  roleComparisonRows,
  rubricCheckItems,
  workflowSteps,
} from '../data/landingContent';
import { getAccessToken } from '../utils/auth';
import { useAuthSession } from '../context/AuthSessionContext';

const scrollToSection = (
  event: MouseEvent<HTMLAnchorElement>,
  sectionId: string,
  onNavigate?: () => void,
) => {
  event.preventDefault();
  onNavigate?.();
  const target = document.getElementById(sectionId);
  if (!target) return;

  const destination = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 72);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo(0, destination);
    return;
  }

  const start = window.scrollY;
  const distance = destination - start;
  const duration = 600;
  const startedAt = performance.now();
  const easeOutCubic = (progress: number) => 1 - Math.pow(1 - progress, 3);

  const animate = (now: number) => {
    const progress = Math.min((now - startedAt) / duration, 1);
    window.scrollTo(0, start + distance * easeOutCubic(progress));
    if (progress < 1) requestAnimationFrame(animate);
    else window.history.replaceState(null, '', `#${sectionId}`);
  };
  requestAnimationFrame(animate);
};

export default function LandingPage() {
  const navigate = useNavigate();
  const { isRestoringSession } = useAuthSession();
  const [accessToken, setAccessTokenState] = useState<string | null>(() => getAccessToken());
  const isSignedIn = Boolean(accessToken);
  const isReturningUser = !isSignedIn
    && typeof window !== 'undefined'
    && Boolean(window.localStorage?.getItem('devgrid_has_logged_in'));

  useEffect(() => {
    const syncToken = () => setAccessTokenState(getAccessToken());
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === 'devgrid_session_active') {
        syncToken();
      }
    };
    window.addEventListener('devgrid:access-token-changed', syncToken);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('devgrid:access-token-changed', syncToken);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  useEffect(() => {
    if (!accessToken) return;
    try {
      const payload = jwtDecode<{ role?: string }>(accessToken);
      navigate(payload.role === 'ADMIN' ? '/admin' : '/home', { replace: true });
    } catch {
      navigate('/home', { replace: true });
    }
  }, [accessToken, navigate]);

  const primaryHref = isSignedIn ? '/home' : isReturningUser ? '/login' : '/signup';
  const primaryLabel = isSignedIn ? 'Go to Dashboard' : isReturningUser ? 'Log in' : 'Start';
  const navCtaLabel = isSignedIn ? 'Dashboard' : isReturningUser ? 'Log in' : 'Start';
  const secondaryAuthHref = isReturningUser ? '/signup' : '/login';
  const secondaryAuthLabel = isReturningUser ? 'Sign up' : 'Log in';

  const [selectedPreviewId, setSelectedPreviewId] = useState<'fullstack' | 'ai' | 'ml'>('fullstack');
  const [selectedStepId, setSelectedStepId] = useState<'role' | 'assess' | 'project'>('role');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activePreview = heroPathPreviews.find((item) => item.id === selectedPreviewId) ?? heroPathPreviews[0];
  const activeStep = workflowSteps.find((step) => step.id === selectedStepId) ?? workflowSteps[0];

  if (isRestoringSession && !accessToken) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-on-surface-variant text-sm font-body">
        Restoring your session…
      </div>
    );
  }

  return (
    <div className="landing-page">
      <header className="landing-nav">
        <div className="landing-shell landing-nav-inner">
          <Link to="/" className="landing-nav-brand" aria-label="DevGrid home">
            <img alt="" className="landing-brand-icon" src={DevGridLogo} />
            <img alt="DevGrid" className="landing-brand-wordmark" src={DevGridName} />
          </Link>

          <nav className="landing-nav-links" aria-label="Main navigation">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={`#${item.href}`}
                onClick={(event) => scrollToSection(event, item.href)}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="landing-nav-actions">
            {!isSignedIn && (
              <Link to={secondaryAuthHref} className="landing-login">
                {secondaryAuthLabel}
              </Link>
            )}
            <Link to={primaryHref} className="landing-button landing-button-nav">
              {navCtaLabel}
            </Link>
            <button
              type="button"
              className="landing-menu-toggle"
              aria-expanded={mobileMenuOpen}
              aria-controls="landing-mobile-menu"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMobileMenuOpen((open) => !open)}
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div id="landing-mobile-menu" className="landing-mobile-menu">
            <div className="landing-shell landing-mobile-menu-inner">
              {navLinks.map((item) => (
                <a
                  key={item.href}
                  href={`#${item.href}`}
                  onClick={(event) => scrollToSection(event, item.href, () => setMobileMenuOpen(false))}
                >
                  {item.label}
                </a>
              ))}
              {!isSignedIn && (
                <Link to={secondaryAuthHref} onClick={() => setMobileMenuOpen(false)}>
                  {secondaryAuthLabel}
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      <main>
        {/* 1. HERO */}
        <section className="landing-hero">
          <div className="landing-shell landing-hero-grid">
            <div className="landing-hero-copy">
              <h1>Don&apos;t just learn technology. Build your career.</h1>

              <p className="landing-hero-lede">
                Follow role-specific roadmaps, pass skill checks, and build real GitHub projects.
              </p>

              <div className="landing-hero-actions">
                <Link to={primaryHref} className="landing-button landing-button-primary">
                  {primaryLabel}
                  <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
                </Link>
                <a
                  href="#paths"
                  className="landing-button landing-button-secondary"
                  onClick={(event) => scrollToSection(event, 'paths')}
                >
                  Explore Paths
                </a>
              </div>
            </div>

            <div className="path-inspector" aria-label="Interactive learning path preview">
              <div className="path-inspector-topbar">
                <div className="path-inspector-tabs" role="tablist" aria-label="Career tracks">
                  {heroPathPreviews.map((track) => {
                    const isActive = track.id === activePreview.id;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        className={`path-inspector-tab ${isActive ? 'is-active' : ''}`}
                        onClick={() => setSelectedPreviewId(track.id)}
                      >
                        {track.tabLabel}
                      </button>
                    );
                  })}
                </div>
                <div className="path-inspector-metric">
                  <strong>{activePreview.readinessPercent}%</strong>
                  <span>{activePreview.readinessNote}</span>
                </div>
              </div>

              <div className="path-inspector-body" role="tabpanel" aria-label={`${activePreview.roleTitle} roadmap`}>
                <div className="path-inspector-title">
                  <h2>{activePreview.roleTitle}</h2>
                </div>

                <div className="path-progress" aria-hidden="true">
                  <span style={{ width: `${activePreview.readinessPercent}%` }} />
                </div>

                <div className="path-nodes">
                  {activePreview.milestones.map((node) => (
                    <div key={node.title} className={`path-node is-${node.status}`}>
                      <span className="path-node-marker material-symbols-outlined" aria-hidden="true">
                        {node.icon}
                      </span>
                      <div className="path-node-content">
                        <small>{node.stage}</small>
                        <strong>{node.title}</strong>
                        <p>{node.detail}</p>
                      </div>
                      <span className="path-node-state">
                        {node.status === 'completed'
                          ? 'Passed'
                          : node.status === 'active'
                            ? 'Current'
                            : 'Locked'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. CAREER PATHS */}
        <section className="landing-section landing-paths" id="paths">
          <div className="landing-shell">
            <div className="landing-section-header">
              <div>
                <span className="landing-kicker">Career Paths</span>
                <h2>Choose a career path</h2>
              </div>
              <p>
                Ordered skills, core stacks, and projects for each role.
              </p>
            </div>

            <div className="landing-tracks-grid">
              {careerPaths.map((role) => (
                <article key={role.id} className={`landing-track-card is-${role.accentColor}`}>
                  <div className="landing-track-meta">
                    <span className="landing-track-category">{role.category}</span>
                  </div>

                  <h3>{role.title}</h3>
                  <p className="landing-track-summary">{role.summary}</p>

                  <div className="landing-track-tags" aria-label={`${role.title} core stack`}>
                    {role.specializations.map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </div>

                  <dl className="landing-track-specs">
                    <div>
                      <dt>Capstone</dt>
                      <dd>{role.capstoneLabel}</dd>
                    </div>
                  </dl>

                  <Link
                    to={isSignedIn ? '/roles' : '/signup'}
                    className="landing-track-link"
                    aria-label={isSignedIn ? `Explore ${role.title}` : `Start ${role.title} path`}
                  >
                    <span>{isSignedIn ? 'Explore' : 'Start path'}</span>
                    <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 3. HOW IT WORKS */}
        <section className="landing-section landing-workflow" id="workflow">
          <div className="landing-shell">
            <div className="landing-section-header">
              <div>
                <span className="landing-kicker">How It Works</span>
                <h2>Learn, validate, and build</h2>
              </div>
              <p>
                Unlock each milestone by passing assessments and shipping reviewed projects.
              </p>
            </div>

            <div className="workflow-grid">
              <div className="workflow-steps" role="tablist" aria-label="DevGrid workflow stages">
                {workflowSteps.map((step) => {
                  const isActive = step.id === activeStep.id;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`workflow-step ${isActive ? 'is-active' : ''}`}
                      onClick={() => setSelectedStepId(step.id)}
                    >
                      <span className="workflow-step-num">{step.number}</span>
                      <div className="workflow-step-text">
                        <h3>{step.title}</h3>
                        <p>{step.summary}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="workflow-stage" role="tabpanel" aria-label={activeStep.title}>
                {activeStep.id === 'role' && (
                  <div className="artifact-panel">
                    <div className="artifact-header">
                      <div>
                        <span className="artifact-label">ROLE STACKS</span>
                        <strong>Full-Stack Options</strong>
                      </div>
                    </div>

                    <div className="artifact-rows">
                      {roleComparisonRows.map((row) => (
                        <div key={row.stack} className="artifact-role-row">
                          <div className="artifact-role-top">
                            <strong>{row.stack}</strong>
                            <span>{row.demandScore}/100 demand</span>
                          </div>
                          <div className="artifact-demand-bar" aria-hidden="true">
                            <span style={{ width: `${row.demandScore}%` }} />
                          </div>
                          <div className="artifact-role-meta">
                            <span>{row.coreTools}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeStep.id === 'assess' && (
                  <div className="artifact-panel">
                    <div className="artifact-header">
                      <div>
                        <span className="artifact-label">ASSESSMENT</span>
                        <strong>Authentication &amp; Routes</strong>
                      </div>
                      <span className="artifact-badge">Proctored</span>
                    </div>

                    <div className="artifact-stage-strip">
                      {assessmentStagesPreview.map((item) => (
                        <div key={item.stage} className={`artifact-stage-pill is-${item.status.toLowerCase()}`}>
                          <small>{item.stage}</small>
                          <strong>{item.status}</strong>
                        </div>
                      ))}
                    </div>

                    <div className="artifact-code-check">
                      <div className="artifact-code-label">ADVANCED · DEBUG</div>
                      <pre>
                        <code>{`if (!token || isTokenExpired(token)) {\n  return res.status(401).json({ error: 'Unauthorized' });\n}`}</code>
                      </pre>
                    </div>
                  </div>
                )}

                {activeStep.id === 'project' && (
                  <div className="artifact-panel">
                    <div className="artifact-header">
                      <div>
                        <span className="artifact-label">FS-0 PROJECT</span>
                        <strong>E-Commerce Application</strong>
                      </div>
                      <span className="artifact-badge is-emerald">Verified</span>
                    </div>

                    <div className="artifact-repo-bar">
                      <span className="material-symbols-outlined" aria-hidden="true">folder_data</span>
                      <code>github.com/learner/fs0-storefront</code>
                      <span>main</span>
                    </div>

                    <div className="artifact-rubric-list">
                      {rubricCheckItems.map((item) => (
                        <div key={item.criterion} className="artifact-rubric-row">
                          <strong>{item.criterion}</strong>
                          <span className={`artifact-status ${item.status === 'MET' ? 'is-met' : 'is-req'}`}>
                            {item.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 4. CLOSING CTA */}
        <section className="landing-cta" id="start">
          <div className="landing-shell">
            <div className="landing-cta-box">
              <div className="landing-cta-copy">
                <h2>Start building with structure.</h2>
                <p>Pick a track and unlock your first milestone.</p>
              </div>
              <div className="landing-cta-actions">
                <Link to={primaryHref} className="landing-button landing-button-light">
                  {primaryLabel}
                  <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
                </Link>
                {!isSignedIn && (
                  <Link to={secondaryAuthHref} className="landing-button landing-button-ghost-light">
                    {secondaryAuthLabel}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-shell landing-footer-inner">
          <Link to="/" className="landing-nav-brand" aria-label="DevGrid home">
            <img alt="" className="landing-brand-icon" src={DevGridLogo} />
            <img alt="DevGrid" className="landing-brand-wordmark" src={DevGridName} />
          </Link>

          <nav className="landing-footer-links" aria-label="Footer navigation">
            <a href="#paths" onClick={(event) => scrollToSection(event, 'paths')}>Career Paths</a>
            <a href="#workflow" onClick={(event) => scrollToSection(event, 'workflow')}>How It Works</a>
            {!isSignedIn && <Link to={secondaryAuthHref}>{secondaryAuthLabel}</Link>}
            <Link to={primaryHref}>{primaryLabel}</Link>
          </nav>

          <small>&copy; {new Date().getFullYear()} DevGrid</small>
        </div>
      </footer>
    </div>
  );
}
