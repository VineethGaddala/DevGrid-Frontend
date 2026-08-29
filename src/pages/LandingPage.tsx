import { Link } from 'react-router-dom';
import type { MouseEvent } from 'react';
import { getAccessToken } from '../utils/auth';
// import  DevGridLogo  from '../assets/DevGrid Design svg .svg';
import  DevGridName  from '../assets/devgrid_name2_bg_null.svg';


const scrollToSection = (event: MouseEvent<HTMLAnchorElement>, sectionId: string) => {
  event.preventDefault();
  const target = document.getElementById(sectionId);
  if (!target) return;

  const destination = target.getBoundingClientRect().top + window.scrollY - 76;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo(0, destination);
    return;
  }

  const start = window.scrollY;
  const distance = destination - start;
  const duration = 900;
  const startedAt = performance.now();
  const easeInOutCubic = (progress: number) => progress < 0.5
    ? 4 * progress * progress * progress
    : 1 - Math.pow(-2 * progress + 2, 3) / 2;

  const animate = (now: number) => {
    const progress = Math.min((now - startedAt) / duration, 1);
    window.scrollTo(0, start + distance * easeInOutCubic(progress));
    if (progress < 1) requestAnimationFrame(animate);
    else window.history.replaceState(null, '', `#${sectionId}`);
  };
  requestAnimationFrame(animate);
};

const roles = [
  { icon: 'data_object', title: 'Frontend Developer', skills: ['React', 'TypeScript', 'UI Systems'], tone: 'blue' },
  { icon: 'dns', title: 'Backend Developer', skills: ['Node.js', 'APIs', 'Databases'], tone: 'violet' },
  { icon: 'monitoring', title: 'Data Analyst', skills: ['SQL', 'Python', 'Dashboards'], tone: 'green' },
];

const steps = [
  { number: '01', icon: 'explore', title: 'Choose your direction', copy: 'Compare real tech roles and find one that fits your interests, not the latest hype.' },
  { number: '02', icon: 'route', title: 'Follow a clear path', copy: 'Learn in the right order with focused resources, milestones, and zero curriculum guesswork.' },
  { number: '03', icon: 'verified', title: 'Prove what you know', copy: 'Complete source-based assessments and turn every finished topic into visible progress.' },
];

export default function LandingPage() {
  const isSignedIn = Boolean(getAccessToken());
  const primaryHref = isSignedIn ? '/home' : '/signup';
  const primaryLabel = isSignedIn ? 'Go to dashboard' : 'Start learning free';

  return (
    <div className="landing-page">
      <header className="landing-nav">
        <div className="landing-shell landing-nav-inner">
          <Link to="/" className="auth-brand" aria-label="Back to DevGrid home">
            <img
              alt="DevGrid Logo"
              className="h-8 w-24 object-contain rounded-md"
              src={DevGridName}
            />
          </Link>

          <nav className="landing-nav-links" aria-label="Main navigation">
            <a href="#how-it-works" onClick={(event) => scrollToSection(event, 'how-it-works')}>How it works</a>
            <a href="#paths" onClick={(event) => scrollToSection(event, 'paths')}>Career paths</a>
            <a href="#why-devgrid" onClick={(event) => scrollToSection(event, 'why-devgrid')}>Why DevGrid</a>
          </nav>

          <div className="landing-nav-actions">
            {!isSignedIn && <Link to="/login" className="landing-login">Log in</Link>}
            <Link to={primaryHref} className="landing-button landing-button-small">
              {isSignedIn ? 'Dashboard' : 'Get started'}
              <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="landing-hero">
          <div className="landing-hero-glow landing-hero-glow-one" />
          <div className="landing-hero-glow landing-hero-glow-two" />
          <div className="landing-shell landing-hero-grid">
            <div className="landing-hero-copy">
              <div className="landing-eyebrow">
                <span><i /></span>
                Career roadmaps that actually lead somewhere
              </div>
              <h1>Stop guessing.<br />Start becoming.</h1>
              <p className="landing-hero-lede">
                Pick the tech role you want. Get a clear, structured learning path. Build the skills that move you from curious to career-ready.
              </p>
              <div className="landing-hero-actions">
                <Link to={primaryHref} className="landing-button landing-button-primary">
                  {primaryLabel}
                  <span className="material-symbols-outlined" aria-hidden="true">arrow_outward</span>
                </Link>
                <a href="#paths" className="landing-text-link" onClick={(event) => scrollToSection(event, 'paths')}>
                  Explore career paths
                  <span className="material-symbols-outlined" aria-hidden="true">south</span>
                </a>
              </div>
              <div className="landing-proof">
                <div className="landing-avatars" aria-hidden="true">
                  <span>AK</span><span>JR</span><span>SM</span><span>+</span>
                </div>
                <p><strong>Built for ambitious learners</strong><br />from first step to first role</p>
              </div>
            </div>

            <div className="path-preview-wrap" aria-label="Example frontend developer learning path">
              <div className="path-float path-float-top">
                <span className="material-symbols-outlined" aria-hidden="true">local_fire_department</span>
                <div><strong>12 day streak</strong><small>Keep the momentum</small></div>
              </div>
              <div className="path-preview">
                <div className="path-preview-topbar">
                  <div><span /><span /><span /></div>
                  <p>My learning path</p>
                  <span className="material-symbols-outlined" aria-hidden="true">more_horiz</span>
                </div>
                <div className="path-preview-body">
                  <div className="path-preview-heading">
                    <div>
                      <span className="path-label">Career path</span>
                      <h2>Frontend Developer</h2>
                    </div>
                    <div className="path-percent"><strong>38%</strong><span>complete</span></div>
                  </div>
                  <div className="path-progress"><span /></div>
                  <div className="path-nodes">
                    <div className="path-node completed">
                      <span className="path-node-icon material-symbols-outlined">check</span>
                      <div><small>FOUNDATIONS</small><strong>HTML &amp; semantic web</strong><p>6 lessons · Completed</p></div>
                      <span className="material-symbols-outlined path-node-end">verified</span>
                    </div>
                    <div className="path-node active">
                      <span className="path-node-icon material-symbols-outlined">code</span>
                      <div><small>IN PROGRESS</small><strong>JavaScript essentials</strong><p>8 of 12 lessons complete</p></div>
                      <span className="path-node-arrow material-symbols-outlined">arrow_forward</span>
                    </div>
                    <div className="path-node locked">
                      <span className="path-node-icon material-symbols-outlined">lock</span>
                      <div><small>UP NEXT</small><strong>React &amp; UI patterns</strong><p>Unlocks after JavaScript</p></div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="path-float path-float-bottom">
                <span className="path-score">92</span>
                <div><strong>Assessment passed</strong><small>JavaScript fundamentals</small></div>
                <span className="material-symbols-outlined" aria-hidden="true">celebration</span>
              </div>
            </div>
          </div>
        </section>

        <section className="landing-signal-strip" aria-label="DevGrid benefits">
          <div className="landing-shell">
            <p>One platform. Every step forward.</p>
            <div className="landing-signals">
              <span><i className="material-symbols-outlined">route</i>Structured roadmaps</span>
              <span><i className="material-symbols-outlined">smart_display</i>Curated resources</span>
              <span><i className="material-symbols-outlined">quiz</i>Skill assessments</span>
              <span><i className="material-symbols-outlined">groups</i>Peer community</span>
            </div>
          </div>
        </section>

        <section className="landing-section landing-how" id="how-it-works">
          <div className="landing-shell">
            <div className="landing-section-heading">
              <div><span className="landing-kicker">A better way to learn</span><h2>From “where do I start?”<br />to “look what I built.”</h2></div>
              <p>DevGrid turns an overwhelming career change into a sequence of clear, achievable next steps.</p>
            </div>
            <div className="landing-steps">
              {steps.map((step) => (
                <article key={step.number} className="landing-step-card">
                  <span className="landing-step-number">{step.number}</span>
                  <span className="landing-step-icon material-symbols-outlined" aria-hidden="true">{step.icon}</span>
                  <h3>{step.title}</h3>
                  <p>{step.copy}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="landing-section landing-paths" id="paths">
          <div className="landing-shell">
            <div className="landing-section-heading landing-section-heading-light">
              <div><span className="landing-kicker">Find your lane</span><h2>Choose a destination.<br />We’ll map the route.</h2></div>
              <p>Explore role-specific tracks designed around the skills employers expect and the order you actually need them.</p>
            </div>
            <div className="landing-role-grid">
              {roles.map((role) => (
                <article key={role.title} className={`landing-role-card landing-role-${role.tone}`}>
                  <div className="landing-role-icon"><span className="material-symbols-outlined">{role.icon}</span></div>
                  <p className="landing-role-label">CAREER PATH</p>
                  <h3>{role.title}</h3>
                  <div className="landing-role-skills">{role.skills.map(skill => <span key={skill}>{skill}</span>)}</div>
                  <Link to={isSignedIn ? '/roles' : '/signup'} aria-label={`Explore ${role.title} path`}>
                    Explore path <span className="material-symbols-outlined">arrow_forward</span>
                  </Link>
                </article>
              ))}
            </div>
            <div className="landing-paths-footnote">
              <span className="material-symbols-outlined">add_circle</span>
              More career paths are added as the tech landscape evolves.
            </div>
          </div>
        </section>

        <section className="landing-section landing-why" id="why-devgrid">
          <div className="landing-shell landing-why-grid">
            <div className="landing-quote-panel">
              <div className="landing-quote-mark">“</div>
              <blockquote>Learning more isn’t the goal. Becoming capable is.</blockquote>
              <p>DevGrid keeps every video, assessment, and milestone connected to the role you’re working toward.</p>
              <div className="landing-mini-path" aria-hidden="true">
                <span className="done">1</span><i /><span className="done">2</span><i /><span className="current">3</span><i /><span>4</span>
              </div>
            </div>
            <div className="landing-why-copy">
              <span className="landing-kicker">Progress you can feel</span>
              <h2>Less tab-hopping.<br />More forward motion.</h2>
              <p>Random tutorials create random results. DevGrid gives every learning session a purpose—and always shows you what comes next.</p>
              <ul>
                <li><span className="material-symbols-outlined">check</span><div><strong>Stay focused</strong><p>One prioritized path instead of a hundred open tabs.</p></div></li>
                <li><span className="material-symbols-outlined">check</span><div><strong>Learn actively</strong><p>Assessments turn passive watching into real understanding.</p></div></li>
                <li><span className="material-symbols-outlined">check</span><div><strong>Grow together</strong><p>Connect with peers learning toward the same role.</p></div></li>
              </ul>
            </div>
          </div>
        </section>

        <section className="landing-cta">
          <div className="landing-shell landing-cta-inner">
            <div>
              <span className="landing-kicker">Your next chapter starts here</span>
              <h2>Ready to stop<br />wondering what’s next?</h2>
            </div>
            <div className="landing-cta-action">
              <p>Choose your role. Get your roadmap. Make today count.</p>
              <Link to={primaryHref} className="landing-button landing-button-white">
                {primaryLabel}<span className="material-symbols-outlined">arrow_outward</span>
              </Link>
              {!isSignedIn && <small>No credit card. No commitment. Just a clear next step.</small>}
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-shell landing-footer-inner">
          <div className="landing-brand landing-brand-footer">
            <span className="landing-brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
            <span>Dev<span>Grid</span></span>
          </div>
          <p>Career clarity for the next generation of tech talent.</p>
          <div><Link to="/login">Log in</Link><Link to="/signup">Create account</Link></div>
          <small>© {new Date().getFullYear()} DevGrid</small>
        </div>
      </footer>
    </div>
  );
}
