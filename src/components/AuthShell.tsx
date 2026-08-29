import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import DevGridLogo from '../assets/DevGrid Design svg .svg'
import DevGridName from '../assets/DevGrid name & tagline svg.svg'

type AuthShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
  mode: 'login' | 'signup';
};

const pathItems = [
  { icon: 'check', label: 'Career direction', state: 'done' },
  { icon: 'route', label: 'Structured roadmap', state: 'active' },
  { icon: 'lock', label: 'Your first milestone', state: 'locked' },
];

export default function AuthShell({ eyebrow, title, description, children, footer, mode }: AuthShellProps) {
  return (
    <main className={`auth-page auth-page-${mode}`}>
      <section className="auth-story" aria-label="About DevGrid">
        <div className="auth-story-grid" aria-hidden="true" />
        <Link to="/" className="auth-brand" aria-label="Back to DevGrid home">
          <img
                alt="DevGrid Logo"
                className="h-8 w-6 object-contain rounded-md"
                src={DevGridLogo}
              />
            <img
              alt="DevGrid Logo"
              className="h-8 w-24 object-contain rounded-md"
              src={DevGridName}
            />
          </Link>
        <div className="auth-story-copy">
          <span className="auth-story-kicker">YOUR CAREER, MAPPED</span>
          <h2>{mode === 'login' ? 'Welcome back to your next step.' : 'Turn your ambition into a clear path.'}</h2>
          <p>{mode === 'login' ? 'Your roadmap, progress, and learning community are right where you left them.' : 'Choose a role, learn in the right order, and prove your progress one milestone at a time.'}</p>
          <div className="auth-path-preview">
            <div className="auth-path-heading">
              <div><small>LEARNING PATH</small><strong>Frontend Developer</strong></div>
              <span>38%</span>
            </div>
            <div className="auth-path-progress"><i /></div>
            <div className="auth-path-items">
              {pathItems.map((item) => (
                <div className={`auth-path-item ${item.state}`} key={item.label}>
                  <span className="material-symbols-outlined">{item.icon}</span>
                  <p>{item.label}</p>
                  {item.state === 'active' && <small>IN PROGRESS</small>}
                </div>
              ))}
            </div>
          </div>
        </div>
        <p className="auth-story-foot">Learn with direction. Grow with proof.</p>
      </section>

      <section className="auth-form-side">
        <div className="auth-form-wrap">
          <Link to="/" className="auth-back-link"><span className="material-symbols-outlined">arrow_back</span> Back to home</Link>
          <div className="auth-mobile-brand">
            <span className="auth-brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
            <span>Dev<span>Grid</span></span>
          </div>
          <header className="auth-form-header">
            <span>{eyebrow}</span><h1>{title}</h1><p>{description}</p>
          </header>
          {children}
          <footer className="auth-form-footer">{footer}</footer>
        </div>
      </section>
    </main>
  );
}
