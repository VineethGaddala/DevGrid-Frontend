import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
// import NameLogo from '../assets/DevGrid name & tagline svg.svg'
import apiClient from '../utils/auth';
import { AxiosError } from 'axios';
import { type authResponse } from '../types/authTypes'
import { setAccessToken } from '../utils/auth';


// --- Icon Components ---

// const GitHubIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
//   <svg fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" {...props}>
//     <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
//   </svg>
// );

// const GoogleIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
//   <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" {...props}>
//     <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
//     <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
//     <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
//     <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
//   </svg>
// );


// --- Input Field Components ---

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon: string;
}

const InputField: React.FC<InputFieldProps> = ({ label, icon, id, ...props }) => {
  return (
    <div className="space-y-2">
      <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider" htmlFor={id}>
        {label}
      </label>
      <div className="relative flex items-center border border-outline-variant rounded-input h-[48px] bg-surface-container-lowest transition-all input-focus-ring overflow-hidden">
        <span className="material-symbols-outlined ml-3 text-outline">{icon}</span>
        <input
          id={id}
          className="w-full h-full bg-transparent border-none focus:ring-0 text-on-surface font-body text-body px-3"
          {...props}
        />
        {props['aria-invalid'] && (
          <span className="material-symbols-outlined mr-3 text-error">error</span>
        )}
      </div>
    </div>
  );
};

interface PasswordInputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon: string;
}

const PasswordInputField: React.FC<PasswordInputFieldProps> = ({ label, icon, id, ...props }) => {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const togglePasswordVisibility = () => {
    setIsPasswordVisible((prev) => !prev);
  };

  return (
    <div className="space-y-2">
      <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider" htmlFor={id}>
        {label}
      </label>
      <div className="relative flex items-center border border-outline-variant rounded-input h-[48px] bg-surface-container-lowest transition-all input-focus-ring overflow-hidden">
        <span className="material-symbols-outlined ml-3 text-outline">{icon}</span>
        <input
          id={id}
          type={isPasswordVisible ? 'text' : 'password'}
          className="w-full h-full bg-transparent border-none focus:ring-0 text-on-surface font-body text-body px-3"
          {...props}
        />
        {props['aria-invalid'] && !isPasswordVisible && (
          <span className="material-symbols-outlined text-error">error</span>
        )}
        <button
          type="button"
          className="mr-3 text-outline hover:text-primary transition-colors focus:outline-none"
          onClick={togglePasswordVisibility}
          aria-label="Toggle password visibility"
        >
          <span className="material-symbols-outlined text-[20px]">
            {isPasswordVisible ? 'visibility_off' : 'visibility'}
          </span>
        </button>
      </div>
    </div>
  );
};


// --- Feature Components ---

// const SocialLoginButtons: React.FC = () => {
//   return (
//     <div className="space-y-4 mb-6">
//       <button
//         type="button"
//         className="w-full h-[44px] bg-surface hover:bg-surface-variant text-on-surface border border-outline-variant rounded-input font-body text-body font-medium flex items-center justify-center transition-colors active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-outline focus:ring-offset-2 focus:ring-offset-surface-container-lowest"
//       >
//         <GitHubIcon className="w-5 h-5 mr-3" />
//         Continue with GitHub
//       </button>
//       <button
//         type="button"
//         className="w-full h-[44px] bg-surface hover:bg-surface-variant text-on-surface border border-outline-variant rounded-input font-body text-body font-medium flex items-center justify-center transition-colors active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-outline focus:ring-offset-2 focus:ring-offset-surface-container-lowest"
//       >
//         <GoogleIcon className="w-5 h-5 mr-3" />
//         Continue with Google
//       </button>
//     </div>
//   );
// };


const SignUpForm: React.FC = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSigningUpAsAdmin, setIsSigningUpAsAdmin] = useState(false);
  const [adminKey, setAdminKey] = useState('');
  const [errors, setErrors] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [serverError, setServerError] = useState('');

  const validateField = (id: string, value: string) => {
    let error = '';
    switch (id) {
      case 'email':
        if (!value) error = 'Email is required.';
        else if (!/\S+@\S+\.\S+/.test(value)) error = 'Email is invalid.';
        break;
      case 'password':
        if (!value) error = 'Password is required.';
        else if (value.length < 8) error = 'Password must be at least 8 characters.';
        break;
      case 'confirmPassword':
        if (!value) error = 'Please confirm your password.';
        else if (password !== value) error = 'Passwords do not match.';
        break;
      default:
        break;
    }
    return error;
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    const error = validateField(id, value);
    setErrors((prev) => ({ ...prev, [id]: error }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServerError('');

    // --- Client-side validation ---
    const newErrors = {
      fullName: '', // Add validation if needed
      email: validateField('email', email),
      password: validateField('password', password),
      confirmPassword: validateField('confirmPassword', confirmPassword),
    };

    if (Object.values(newErrors).some(error => error)) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);
    try {
      
      const { data } = await apiClient.post<authResponse>('/auth/signup', {
        fullName,
        email,
        password,
        adminKey,
      });

      // Handle success - e.g., store token, redirect user
      console.log('Signup successful:', data);

      // Store the access token in memory
      setAccessToken(data.accessToken);
      navigate('/');
    } catch (error) {
      if (error instanceof AxiosError && error.response) {
        setServerError(error.response.data.message || 'An unknown error occurred.');
      } else {
        setServerError('An unexpected error occurred. Please try again.');
      }
      console.error('Signup failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form className="space-y-4 rounded" noValidate onSubmit={handleSubmit}>
      <InputField
        id="fullName"
        label="Full Name"
        icon="person"
        type="text"
        placeholder="Jane Doe"
        required
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
        onBlur={handleBlur}
      />

      <InputField
        id="email"
        label="Email Address"
        icon="mail"
        type="email"
        placeholder="jane@example.com"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        onBlur={handleBlur}
        aria-invalid={!!errors.email}
      />
      {errors.email && <p className="text-sm text-error -mt-2">{errors.email}</p>}

      <PasswordInputField
        id="password"
        label="Password"
        icon="lock"
        placeholder="••••••••"
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        onBlur={handleBlur}
        aria-invalid={!!errors.password}
      />
      {errors.password && <p className="text-sm text-error -mt-2">{errors.password}</p>}

      <PasswordInputField
        id="confirmPassword"
        label="Confirm Password"
        icon="lock_clock"
        placeholder="••••••••"
        required
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        onBlur={handleBlur}
        aria-invalid={!!errors.confirmPassword}
      />
      {errors.confirmPassword && <p className="text-sm text-error -mt-2">{errors.confirmPassword}</p>}

      {/* Admin Signup Checkbox */}
      <div className="flex items-center pt-2">
        <input
          id="isSigningUpAsAdmin"
          type="checkbox"
          className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
          checked={isSigningUpAsAdmin}
          onChange={(e) => setIsSigningUpAsAdmin(e.target.checked)}
        />
        <label htmlFor="isSigningUpAsAdmin" className="ml-2 block text-sm text-on-surface-variant font-body-sm">
          Sign up as Administrator
        </label>
      </div>

      {isSigningUpAsAdmin && (
        <InputField
          id="adminKey"
          label="Admin Key"
          icon="key"
          type="password"
          placeholder="Enter admin registration key"
          value={adminKey}
          onChange={(e) => setAdminKey(e.target.value)}
        />
      )}

      {serverError && <p className="text-sm text-center text-error">{serverError}</p>}

      <div className="pt-2">
        <button
          type="submit"
          disabled={isLoading}
          className="w-full h-[44px] bg-primary hover:bg-[#003ea8] text-on-primary rounded-input font-body text-body font-semibold flex items-center justify-center transition-colors active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-primary-container focus:ring-offset-2 focus:ring-offset-surface-dim disabled:bg-primary/70 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-on-primary border-t-transparent rounded-full animate-spin"></div>
          ) : 'Sign Up'}
        </button>
      </div>
    </form>
  );
};


// --- Main Page Component ---

export const SignUpPage: React.FC = () => {
  return (
    <div className="bg-surface text-on-background min-h-screen flex items-center justify-center font-body selection:bg-primary-container selection:text-on-primary-container py-12">
      <div className="w-full max-w-md px-gutter-mobile md:px-0">
        <div className="flex flex-col items-center mb-8">
          {/* <img
            alt="DevGrid Logo"
            className="w-16 h-16 object-contain mb-4"
            src={NameLogo}
          /> */}
          <h1 className="font-headline-h2 text-headline-h2 text-heading-gray text-center mb-2">
            Start your journey
          </h1>
          <p className="font-body text-body text-body-gray text-center px-4">
            Join the top-tier learning ecosystem.
          </p>
        </div>

        <div className="bg-surface-container-lowest rounded-card border border-outline-variant shadow-level-1 p-8">

            <SignUpForm />

          {/* <div className="relative flex items-center py-2 mb-6">
            <div className="flex-grow border-t border-outline-variant"></div>
            <span className="flex-shrink-0 mx-4 text-outline font-label-caps text-label-caps">OR</span>
            <div className="flex-grow border-t border-outline-variant"></div>
          </div>
                    
            <SocialLoginButtons /> */}


        </div>

        <div className="mt-8 text-center">
          <p className="font-body-sm text-body-sm text-body-gray">
            Already have an account?{' '}
            <Link
              to="/login"
              className="text-primary hover:text-primary-fixed-variant font-semibold transition-colors underline decoration-transparent hover:decoration-primary underline-offset-4"
            >
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignUpPage;
