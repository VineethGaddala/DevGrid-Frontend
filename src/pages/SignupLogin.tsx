import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AxiosError } from 'axios';
import AuthShell from '../components/AuthShell';
import apiClient, { setAccessToken } from '../utils/auth';
import type { AuthResponse } from '../types/authTypes';

type FieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  icon: string;
  error?: string;
  password?: boolean;
};

const AuthField = ({ id, label, icon, error, password, ...props }: FieldProps) => {
  const [visible, setVisible] = useState(false);
  return (
    <div className={`auth-field ${error ? 'has-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <div className="auth-input-wrap">
        <span className="material-symbols-outlined">{icon}</span>
        <input id={id} {...props} type={password ? (visible ? 'text' : 'password') : props.type} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} />
        {password && <button type="button" className="auth-visibility" onClick={() => setVisible(value => !value)} aria-label={visible ? 'Hide password' : 'Show password'}><span className="material-symbols-outlined">{visible ? 'visibility_off' : 'visibility'}</span></button>}
      </div>
      {error && <p className="auth-field-error" id={`${id}-error`}><span className="material-symbols-outlined">error</span>{error}</p>}
    </div>
  );
};

const SignUpPage: React.FC = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSigningUpAsAdmin, setIsSigningUpAsAdmin] = useState(false);
  const [adminKey, setAdminKey] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    if (!fullName.trim()) nextErrors.fullName = 'Please enter your full name.';
    if (!email) nextErrors.email = 'Email is required.';
    else if (!/\S+@\S+\.\S+/.test(email)) nextErrors.email = 'Enter a valid email address.';
    if (!password) nextErrors.password = 'Password is required.';
    else if (password.length < 8) nextErrors.password = 'Use at least 8 characters.';
    if (!confirmPassword) nextErrors.confirmPassword = 'Please confirm your password.';
    else if (password !== confirmPassword) nextErrors.confirmPassword = 'Passwords do not match.';
    if (isSigningUpAsAdmin && !adminKey) nextErrors.adminKey = 'Admin registration key is required.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServerError('');
    if (!validate()) return;
    setIsLoading(true);
    try {
      const { data } = await apiClient.post<AuthResponse>('/auth/signup', { fullName: fullName.trim(), email, password, adminKey: isSigningUpAsAdmin ? adminKey : undefined });
      setAccessToken(data.accessToken);
      navigate(isSigningUpAsAdmin ? '/admin' : '/home');
    } catch (error) {
      if (error instanceof AxiosError && error.response) setServerError(error.response.data.message || 'Unable to create your account.');
      else setServerError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      mode="signup"
      eyebrow="START YOUR PATH"
      title="Create your account"
      description="A clear route into tech starts here."
      topAction={(
        <>
          <span>Already have an account?</span>
          <Link to="/login" className="auth-top-btn">
            Log in <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
          </Link>
        </>
      )}
    >
      <form className="auth-form auth-signup-form" onSubmit={handleSubmit} noValidate>
        <AuthField id="fullName" label="Full name" icon="person" type="text" autoComplete="name" placeholder="Jane Doe" value={fullName} onChange={(event) => setFullName(event.target.value)} error={errors.fullName} />
        <AuthField id="email" label="Email address" icon="mail" type="email" autoComplete="email" placeholder="jane@example.com" value={email} onChange={(event) => setEmail(event.target.value)} error={errors.email} />
        <div className="auth-field-grid">
          <AuthField id="password" label="Password" icon="lock" password autoComplete="new-password" placeholder="8+ characters" value={password} onChange={(event) => setPassword(event.target.value)} error={errors.password} />
          <AuthField id="confirmPassword" label="Confirm password" icon="lock_clock" password autoComplete="new-password" placeholder="Repeat password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} error={errors.confirmPassword} />
        </div>
        <label className="auth-check-row" htmlFor="isSigningUpAsAdmin">
          <input id="isSigningUpAsAdmin" type="checkbox" checked={isSigningUpAsAdmin} onChange={(event) => { setIsSigningUpAsAdmin(event.target.checked); if (!event.target.checked) setAdminKey(''); }} />
          <span><strong>Create an administrator account</strong><small>Requires an admin registration key</small></span>
        </label>
        {isSigningUpAsAdmin && <div className="auth-admin-reveal"><AuthField id="adminKey" label="Admin key" icon="key" password autoComplete="off" placeholder="Enter registration key" value={adminKey} onChange={(event) => setAdminKey(event.target.value)} error={errors.adminKey} /></div>}
        {serverError && <div className="auth-error" role="alert"><span className="material-symbols-outlined">error</span>{serverError}</div>}
        <button className="auth-submit" type="submit" disabled={isLoading}>
          {isLoading ? <span className="auth-spinner" /> : <>Create my account <span className="material-symbols-outlined">arrow_forward</span></>}
        </button>
        <p className="auth-terms">By continuing, you agree to use DevGrid responsibly and keep your account secure.</p>
      </form>
    </AuthShell>
  );
};

export default SignUpPage;
