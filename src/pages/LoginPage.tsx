import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AxiosError } from 'axios';
import AuthShell from '../components/AuthShell';
import apiClient, { setAccessToken } from '../utils/auth';
import type { AuthResponse } from '../types/authTypes';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServerError('');
    setIsLoading(true);
    try {
      const { data } = await apiClient.post<AuthResponse>('/auth/login', { email, password, isAdminLogin });
      setAccessToken(data.accessToken);
      navigate(isAdminLogin ? '/admin' : '/home');
    } catch (error) {
      if (error instanceof AxiosError && error.response) setServerError(error.response.data.message || 'Unable to log in with those details.');
      else setServerError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell mode="login" eyebrow="WELCOME BACK" title="Continue your journey" description="Sign in to pick up where you left off." footer={<p>New to DevGrid? <Link to="/signup">Create a free account</Link></p>}>
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-field">
          <label htmlFor="email">Email address</label>
          <div className="auth-input-wrap">
            <span className="material-symbols-outlined">mail</span>
            <input id="email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </div>
        </div>
        <div className="auth-field">
          <div className="auth-label-row">
            <label htmlFor="password">Password</label>
            <button type="button" className="auth-forgot" onClick={() => setServerError('Password recovery is not available yet.')}>Forgot password?</button>
          </div>
          <div className="auth-input-wrap">
            <span className="material-symbols-outlined">lock</span>
            <input id="password" type={isPasswordVisible ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(event) => setPassword(event.target.value)} required />
            <button type="button" className="auth-visibility" onClick={() => setIsPasswordVisible(value => !value)} aria-label={isPasswordVisible ? 'Hide password' : 'Show password'}><span className="material-symbols-outlined">{isPasswordVisible ? 'visibility_off' : 'visibility'}</span></button>
          </div>
        </div>
        <label className="auth-check-row" htmlFor="isAdminLogin">
          <input id="isAdminLogin" type="checkbox" checked={isAdminLogin} onChange={(event) => setIsAdminLogin(event.target.checked)} />
          <span><strong>Administrator login</strong><small>Use the admin workspace after signing in</small></span>
        </label>
        {serverError && <div className="auth-error" role="alert"><span className="material-symbols-outlined">error</span>{serverError}</div>}
        <button className="auth-submit" type="submit" disabled={isLoading}>
          {isLoading ? <span className="auth-spinner" /> : <>Log in <span className="material-symbols-outlined">arrow_forward</span></>}
        </button>
      </form>
    </AuthShell>
  );
};

export default LoginPage;
