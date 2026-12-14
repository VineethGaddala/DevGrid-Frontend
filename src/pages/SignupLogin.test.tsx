import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import SignUpPage from './SignupLogin';
import LoginPage from './LoginPage';

describe('Auth pages navigation placement', () => {
  it('places the login button at the top of the signup page before the form header', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <SignUpPage />
      </MemoryRouter>,
    );

    const loginIndex = html.indexOf('href="/login"');
    const headingIndex = html.indexOf('Create your account');

    expect(loginIndex).toBeGreaterThan(-1);
    expect(headingIndex).toBeGreaterThan(loginIndex);
    expect(html).toContain('auth-top-btn');
    expect(html).not.toContain('auth-form-footer');
  });

  it('keeps the signup link in the footer on the login page', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    );

    expect(html).toContain('auth-form-footer');
    expect(html).toContain('href="/signup"');
  });
});
