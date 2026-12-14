import { useState, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import DevGridName from '../assets/devgrid_name2_bg_null.svg';
import '../styles/landing.css';
import {
  authoritySignals,
  careerPaths,
  failureRisks,
  guidePillars,
  heroPathPreviews,
  navLinks,
  problemPoints,
  processSteps,
  successOutcomes,
} from '../data/landingContent';
import { getAccessToken } from '../utils/auth';

const scrollToSection = (
  event: MouseEvent<HTMLAnchorElement>,
  sectionId: string,
  onNavigate?: () => void,
) => {
  event.preventDefault();
  onNavigate?.();
  const target = document.getElementById(sectionId);
  if (!target) return;

  const destination = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 76);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo(0, destination);
    return;
  }

  const start = window.scrollY;
  const distance = destination - start;
  const duration = 750;
  const startedAt = performance.now();
  const easeInOutCubic = (progress: number) => (progress < 0.5
    ? 4 * progress * progress * progress
    : 1 - Math.pow(-2 * progress + 2, 3) / 2);

  const animate = (now: number) => {
    const progress = Math.min((now - startedAt) / duration, 1);
    window.scrollTo(0, start + distance * easeInOutCubic(progress));
    if (progress < 1) requestAnimationFrame(animate);
    else window.history.replaceState(null, '', `#${sectionId}`);
  };
  requestAnimationFrame(animate);
};

export default function LandingPage() {
  const isSignedIn = Boolean(getAccessToken());
  const primaryHref = isSignedIn ? '/home' : '/signup';
  const primaryLabel = isSignedIn ? 'Go to Dashboard' : 'Start Your Journey';
  const navCtaLabel = isSignedIn ? 'Dashboard' : 'Start Your Journey';

  const [selectedPreviewId, setSelectedPreviewId] = useState<'fullstack' | 'ai' | 'ml'>('fullstack');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activePreview = heroPathPreviews.find((item) => item.id === selectedPreviewId) ?? heroPathPreviews[0];

  return (
    <div className="landing-page">
      <header className="landing-nav">
        <div className="landing-shell landing-nav-inner">
          <Link to="/" className="landing-nav-brand" aria-label="Back to DevGrid home">
            <img alt="DevGrid" src={DevGridName} />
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
              <Link to="/login" className="landing-login">
                Log in
              </Link>
            )}
            <Link to={primaryHref} className="landing-button landing-button-small">
              {navCtaLabel}
              <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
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
                <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                  Log in
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      <main>
        {/* 1. HERO: Character, Core Positioning, Primary & Secondary CTA, Interactive Path Preview */}
        <section className="landing-hero">
          <div className="landing-hero-glow landing-hero-glow-one" aria-hidden="true" />
          <div className="landing-hero-glow landing-hero-glow-two" aria-hidden="true" />

          <div className="landing-shell landing-hero-grid">
            <div className="landing-hero-copy">
              <div className="landing-eyebrow">
                <span><i /></span>
                Career clarity &amp; skill validation for aspiring engineers
              </div>

              <h1>Don&apos;t just learn technology. Build your career.</h1>

              <p className="landing-hero-lede">
                DevGrid helps aspiring tech professionals turn career ambitions into practical, measurable progress. Follow structured career paths, build meaningful projects, and validate your readiness.
              </p>

              <div className="landing-hero-actions">
                <Link to={primaryHref} className="landing-button landing-button-primary">
                  {primaryLabel}
                  <span className="material-symbols-outlined" aria-hidden="true">arrow_outward</span>
                </Link>
                <a
                  href="#paths"
                  className="landing-button landing-button-secondary"
                  onClick={(event) => scrollToSection(event, 'paths')}
                >
                  Explore Career Paths
                  <span className="material-symbols-outlined" aria-hidden="true">south</span>
                </a>
              </div>

              <div className="landing-proof">
                <div className="landing-avatars" aria-hidden="true">
                  <span>FS</span>
                  <span>AI</span>
                  <span>ML</span>
                  <span>+</span>
                </div>
                <p>
                  <strong>Built for aspiring Full-Stack, AI &amp; ML professionals</strong>
                  <br />
                  Structured roadmaps, real projects, and measurable milestones—not another tutorial queue.
                </p>
              </div>
            </div>

            <div className="path-preview-wrap" aria-label="Interactive career roadmap preview">
              <div className="path-preview">
                <div className="path-preview-topbar">
                  <div className="path-preview-dots" aria-hidden="true">
                    <span /><span /><span />
                  </div>
                  <div className="path-preview-tabs" role="tablist" aria-label="Preview career tracks">
                    {heroPathPreviews.map((track) => {
                      const isActive = track.id === activePreview.id;
                      return (
                        <button
                          key={track.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          className={`path-preview-tab ${isActive ? 'is-active' : ''}`}
                          onClick={() => setSelectedPreviewId(track.id)}
                        >
                          {track.tabLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="path-preview-body" role="tabpanel" aria-label={`${activePreview.roleTitle} sample path`}>
                  <div className="path-preview-heading">
                    <div>
                      <span className="path-label">Career path roadmap</span>
                      <h2>{activePreview.roleTitle}</h2>
                    </div>
                    <div className="path-percent">
                      <strong>{activePreview.readinessPercent}%</strong>
                      <span>{activePreview.readinessNote}</span>
                    </div>
                  </div>

                  <div className="path-progress" aria-hidden="true">
                    <span style={{ width: `${activePreview.readinessPercent}%` }} />
                  </div>

                  <div className="path-nodes">
                    {activePreview.milestones.map((node) => (
                      <div key={node.title} className={`path-node ${node.status}`}>
                        <span className="path-node-icon material-symbols-outlined" aria-hidden="true">
                          {node.icon}
                        </span>
                        <div>
                          <small>{node.stage}</small>
                          <strong>{node.title}</strong>
                          <p>{node.detail}</p>
                        </div>
                        {node.status === 'completed' && (
                          <span className="material-symbols-outlined path-node-end" aria-hidden="true">
                            verified
                          </span>
                        )}
                        {node.status === 'active' && (
                          <span className="material-symbols-outlined path-node-arrow" aria-hidden="true">
                            arrow_forward
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="path-preview-badges">
                <div className="path-badge-card">
                  <span className="path-badge-icon is-verified">
                    <span className="material-symbols-outlined" aria-hidden="true">verified</span>
                  </span>
                  <div>
                    <strong>{activePreview.badgeTopTitle}</strong>
                    <small>{activePreview.badgeTopSubtitle}</small>
                  </div>
                </div>
                <div className="path-badge-card">
                  <span className="path-badge-icon is-project">
                    <span className="material-symbols-outlined" aria-hidden="true">code_blocks</span>
                  </span>
                  <div>
                    <strong>{activePreview.badgeBottomTitle}</strong>
                    <small>{activePreview.badgeBottomSubtitle}</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* AUTHORITY STRIP */}
        <section className="landing-signal-strip" aria-label="How DevGrid guides career progress">
          <div className="landing-shell landing-signal-strip-inner">
            <p>Turn career ambition into measurable progress.</p>
            <div className="landing-signals">
              {authoritySignals.map((signal) => (
                <span key={signal.label}>
                  <i className="material-symbols-outlined" aria-hidden="true">{signal.icon}</i>
                  {signal.label}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* 2. PROBLEM & FAILURE STAKES */}
        <section className="landing-section landing-problem" id="problem">
          <div className="landing-shell">
            <div className="landing-section-heading">
              <div>
                <span className="landing-kicker">The Real Challenge</span>
                <h2>
                  Learning technology shouldn&apos;t feel like wandering through an endless maze.
                </h2>
              </div>
              <p>
                You do not want another bookmark folder of half-watched tutorials. You want real career progress—and clarity on whether your effort is actually moving you closer to becoming job-ready.
              </p>
            </div>

            <div className="landing-problem-layout">
              <div className="landing-problem-list">
                {problemPoints.map((point) => (
                  <article key={point.title} className="landing-problem-card">
                    <span className="landing-problem-icon material-symbols-outlined" aria-hidden="true">
                      {point.icon}
                    </span>
                    <div>
                      <h3>{point.title}</h3>
                      <p>{point.description}</p>
                    </div>
                  </article>
                ))}
              </div>

              <aside className="landing-failure-card" aria-label="What happens without a structured path">
                <span className="landing-failure-kicker">What&apos;s at stake</span>
                <h3>Don&apos;t let endless learning become a substitute for actual career progress.</h3>
                <p className="landing-failure-intro">
                  Without structure and skill validation, motivated learners risk:
                </p>
                <ul>
                  {failureRisks.map((risk) => (
                    <li key={risk}>
                      <span className="material-symbols-outlined" aria-hidden="true">close</span>
                      <span>{risk}</span>
                    </li>
                  ))}
                </ul>
              </aside>
            </div>
          </div>
        </section>

        {/* 3. SOLUTION / GUIDE: Empathy + Differentiation + Authority */}
        <section className="landing-section landing-solution" id="solution">
          <div className="landing-shell">
            <div className="landing-solution-header">
              <div className="landing-empathy-block">
                <span className="landing-kicker">Your Structured Guide</span>
                <h2>
                  We understand how confusing it can be to navigate tech and figure out what to learn next.
                </h2>
              </div>

              <div className="landing-positioning-box">
                <p className="landing-positioning-title">Built for transformation, not passive watching</p>
                <p>
                  DevGrid is not just another course aggregator, static roadmap list, or generic progress tracker. It connects role clarity, ordered milestones, hands-on projects, and validation in one guided workflow.
                </p>
              </div>
            </div>

            <div className="landing-guide-grid">
              {guidePillars.map((pillar, index) => (
                <article
                  key={pillar.title}
                  className={`landing-guide-card ${index < 2 ? 'is-featured' : ''}`}
                >
                  <div className="landing-guide-top">
                    <span className="landing-guide-icon material-symbols-outlined" aria-hidden="true">
                      {pillar.icon}
                    </span>
                    <span className="landing-guide-tag">{pillar.tag}</span>
                  </div>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 4. CAREER PATHS: Full-Stack Developer, AI Engineer, ML Engineer */}
        <section className="landing-section landing-paths" id="paths">
          <div className="landing-shell">
            <div className="landing-section-heading landing-section-heading-light">
              <div>
                <span className="landing-kicker">Career Paths</span>
                <h2>
                  Choose a role.
                  <br />
                  Follow a path built for readiness.
                </h2>
              </div>
              <p>
                Select a high-impact direction—and follow ordered skills, meaningful project builds, and skill validations designed to demonstrate what you can actually engineer.
              </p>
            </div>

            <div className="landing-role-grid">
              {careerPaths.map((role) => (
                <article key={role.id} className={`landing-role-card landing-role-${role.tone}`}>
                  <div className="landing-role-top">
                    <div className="landing-role-icon">
                      <span className="material-symbols-outlined" aria-hidden="true">{role.icon}</span>
                    </div>
                    <p className="landing-role-label">{role.category}</p>
                  </div>

                  <h3>{role.title}</h3>
                  <p className="landing-role-summary">{role.summary}</p>

                  <div className="landing-role-skills">
                    {role.skills.map((skill) => (
                      <span key={skill}>{skill}</span>
                    ))}
                  </div>

                  <p className="landing-role-track">
                    <span className="material-symbols-outlined" aria-hidden="true">timeline</span>
                    {role.milestoneTrack}
                  </p>

                  <Link to={isSignedIn ? '/roles' : '/signup'} aria-label={`Start ${role.title} path`}>
                    {isSignedIn ? `Explore ${role.title}` : `Start ${role.title} path`}
                    <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
                  </Link>
                </article>
              ))}
            </div>

            <div className="landing-paths-footnote">
              <span className="material-symbols-outlined" aria-hidden="true">compare_arrows</span>
              Compare specializations inside DevGrid by required skills, complexity, and market demand before locking in your roadmap.
            </div>
          </div>
        </section>

        {/* 5. PROCESS: 3-Step Plan */}
        <section className="landing-section landing-process" id="process">
          <div className="landing-shell">
            <div className="landing-section-heading">
              <div>
                <span className="landing-kicker">Your 3-Step Plan</span>
                <h2>
                  A clear process from learning to demonstrable capability.
                </h2>
              </div>
              <p>
                Stop guessing what comes next. DevGrid gives you a focused three-step cadence that turns study hours into validated engineering proof.
              </p>
            </div>

            <div className="landing-steps">
              {processSteps.map((step) => (
                <article key={step.number} className="landing-step-card">
                  <div className="landing-step-header">
                    <span className="landing-step-icon material-symbols-outlined" aria-hidden="true">
                      {step.icon}
                    </span>
                    <span className="landing-step-number">{step.number}</span>
                  </div>
                  <h3>{step.title}</h3>
                  <p className="landing-step-lead">{step.copy}</p>
                  <p className="landing-step-detail">{step.detail}</p>
                </article>
              ))}
            </div>

            <div className="landing-process-cta">
              <Link to={primaryHref} className="landing-button landing-button-primary">
                {primaryLabel}
                <span className="material-symbols-outlined" aria-hidden="true">arrow_outward</span>
              </Link>
              <a
                href="#outcomes"
                className="landing-inline-link"
                onClick={(event) => scrollToSection(event, 'outcomes')}
              >
                See what career-ready progress looks like
                <span className="material-symbols-outlined" aria-hidden="true">south</span>
              </a>
            </div>
          </div>
        </section>

        {/* 6. TRANSFORMATION / SUCCESS */}
        <section className="landing-section landing-why" id="outcomes">
          <div className="landing-shell landing-why-grid">
            <div className="landing-quote-panel">
              <div className="landing-quote-mark" aria-hidden="true">&ldquo;</div>
              <blockquote>
                From being overwhelmed by what to learn to confidently building the skills needed for a technology career.
              </blockquote>
              <p>
                DevGrid helps replace scattered effort with structured milestones, practical projects, and clear visibility into your career readiness.
              </p>
              <div className="landing-mini-path" aria-hidden="true">
                <div className="landing-mini-node">
                  <span className="done">01</span>
                  <small>Path</small>
                </div>
                <i />
                <div className="landing-mini-node">
                  <span className="done">02</span>
                  <small>Milestones</small>
                </div>
                <i />
                <div className="landing-mini-node">
                  <span className="current">03</span>
                  <small>Projects</small>
                </div>
                <i />
                <div className="landing-mini-node">
                  <span>04</span>
                  <small>Validated</small>
                </div>
              </div>
            </div>

            <div className="landing-why-copy">
              <span className="landing-kicker">Where This Leads</span>
              <h2>Build real confidence through measurable progress.</h2>
              <p>
                Instead of wondering whether tutorials are adding up, step forward with tangible skills, completed software builds, and proof you can explain clearly.
              </p>
              <ul>
                {successOutcomes.map((outcome) => (
                  <li key={outcome.title}>
                    <span className="material-symbols-outlined" aria-hidden="true">check</span>
                    <div>
                      <strong>{outcome.title}</strong>
                      <p>{outcome.description}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 7. FINAL CTA */}
        <section className="landing-cta" id="start">
          <div className="landing-shell landing-cta-inner">
            <div>
              <span className="landing-kicker">Ready to Build</span>
              <h2>
                Don&apos;t just learn technology.
                <br />
                Build your career.
              </h2>
            </div>

            <div className="landing-cta-action">
              <p>
                Follow structured career paths, build practical skills, complete meaningful projects, and track your progress toward becoming a confident technology professional.
              </p>
              <div className="landing-cta-buttons">
                <Link to={primaryHref} className="landing-button landing-button-white">
                  {primaryLabel}
                  <span className="material-symbols-outlined" aria-hidden="true">arrow_outward</span>
                </Link>
                <a
                  href="#paths"
                  className="landing-button landing-button-outline-light"
                  onClick={(event) => scrollToSection(event, 'paths')}
                >
                  Explore Career Paths
                </a>
              </div>
              {!isSignedIn && (
                <small>Free to start. Clear structure from your first milestone onward.</small>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-shell landing-footer-inner">
          <div className="landing-footer-brand-wrap">
            <div className="landing-brand landing-brand-footer">
              <span className="landing-brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
              <span>Dev<span>Grid</span></span>
            </div>
            <p>Turn career ambitions into practical, measurable progress.</p>
          </div>

          <nav className="landing-footer-links" aria-label="Footer navigation">
            <a href="#problem" onClick={(event) => scrollToSection(event, 'problem')}>The Problem</a>
            <a href="#solution" onClick={(event) => scrollToSection(event, 'solution')}>Why DevGrid</a>
            <a href="#paths" onClick={(event) => scrollToSection(event, 'paths')}>Career Paths</a>
            <a href="#process" onClick={(event) => scrollToSection(event, 'process')}>How It Works</a>
            {!isSignedIn && <Link to="/login">Log in</Link>}
            <Link to={primaryHref}>{primaryLabel}</Link>
          </nav>

          <small>&copy; {new Date().getFullYear()} DevGrid</small>
        </div>
      </footer>
    </div>
  );
}
