import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import DevGridLogo from '../assets/DevGrid Design svg .svg';
import DevGridName from '../assets/devgrid_name2_bg_null.svg';

type AuthShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  topAction?: ReactNode;
  footer?: ReactNode;
  mode: 'login' | 'signup';
};

const pathItems = [
  { icon: 'check', label: 'Career direction', state: 'done' },
  { icon: 'route', label: 'Structured roadmap', state: 'active' },
  { icon: 'lock', label: 'Your first milestone', state: 'locked' },
];

export default function AuthShell({ eyebrow, title, description, children, topAction, footer, mode }: AuthShellProps) {
  return (
    <main className={`auth-page auth-page-${mode}`}>
      <section className="auth-story" aria-label="About DevGrid">
        <div className="auth-story-grid" aria-hidden="true" />
        <Link to="/" className="auth-brand" aria-label="Back to DevGrid home">
          <img alt="" className="auth-brand-icon" src={DevGridLogo} />
          <img alt="DevGrid" className="auth-brand-wordmark" src={DevGridName} />
        </Link>

        <div className="auth-story-copy">
          <span className="auth-story-kicker">YOUR CAREER, MAPPED</span>
          <h2>{mode === 'login' ? 'Welcome back to your next step.' : 'Turn ambition into a clear path.'}</h2>
          <p>
            {mode === 'login'
              ? 'Your roadmap, progress, and learning community are right where you left them.'
              : 'Pick a role, clear skill checks in order, and validate your work with real projects.'}
          </p>

          <div className="auth-path-preview">
            <div className="auth-path-heading">
              <div>
                <small>LEARNING PATH</small>
                <strong>Full-Stack Developer</strong>
              </div>
              <span>38%</span>
            </div>
            <div className="auth-path-progress"><i /></div>
            <div className="auth-path-items">
              {pathItems.map((item) => (
                <div className={`auth-path-item ${item.state}`} key={item.label}>
                  <span className="material-symbols-outlined" aria-hidden="true">{item.icon}</span>
                  <p>{item.label}</p>
                  {item.state === 'active' && <small>IN PROGRESS</small>}
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="auth-story-foot">Structured paths &middot; Verified skills &middot; Real projects</p>
      </section>

      <section className="auth-form-side">
        <div className="auth-form-wrap">
          <div className="auth-top-bar">
            <Link to="/" className="auth-mobile-brand" aria-label="Back to DevGrid home">
              <img alt="" className="auth-brand-icon" src={DevGridLogo} />
              <img alt="DevGrid" className="auth-brand-wordmark" src={DevGridName} />
            </Link>
            <Link to="/" className="auth-back-link">
              <span className="material-symbols-outlined" aria-hidden="true">arrow_back</span> Back to home
            </Link>
            {topAction && <div className="auth-top-action">{topAction}</div>}
          </div>

          <header className="auth-form-header">
            <span>{eyebrow}</span>
            <h1>{title}</h1>
            <p>{description}</p>
          </header>
          {children}
          {footer && <footer className="auth-form-footer">{footer}</footer>}
        </div>
      </section>
    </main>
  );
}
