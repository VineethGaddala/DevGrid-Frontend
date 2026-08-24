// src/pages/LoginPage.tsx
import React, { useState } from "react";
import {  Link, useNavigate } from "react-router-dom";
import apiClient from "../utils/auth";
import { AxiosError } from "axios";
import type { AuthResponse } from "../types/authTypes";
import { setAccessToken } from "../utils/auth";

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [serverError, setServerError] = useState("");

  const togglePasswordVisibility = () => {
    setIsPasswordVisible((prevState) => !prevState);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServerError("");
    setIsLoading(true);

    try { 
      const { data } = await apiClient.post<AuthResponse>("/auth/login", {
        email,
        password,
        isAdminLogin, // Send the admin login flag to the backend
      });
      setAccessToken(data.accessToken); 
      console.log("Login successful:", data.user);
      navigate("/home");
    } catch (error) {
      if (error instanceof AxiosError && error.response) {
        setServerError(error.response.data.message || "An unknown error occurred.");
      } else {
        setServerError("An unexpected error occurred. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-surface-container-low min-h-screen flex items-center justify-center p-gutter-mobile md:p-gutter-desktop font-body text-body text-on-surface">
      <div className="w-full max-w-md bg-surface-container-lowest rounded-card shadow-sm border border-surface-variant p-8 relative overflow-hidden">
        {/* Header */}
        <div className="flex flex-col items-center mb-8">
          <img
            alt="DevGrid Logo"
            className="w-16 h-16 object-contain mb-4"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuClZLzcwKBhC_4w05dmcPEWcgPM49j7i-h2K3KSTtJLKTV56cSvopwfxE0PM2Dz8lEVV4FF6Ml_SRVViZ0ZNPFtPEa-gQN_mXUH3mtIED-Ri0HH7TXGWUAnUUMJDsBw-KNphvqRbHsHHhX8yoPeBU5fxzIznwgvgBimm6UTH28vnZ9RX2t3nh1jEElJV6dX7eFMG-zIUcjSZ-19EEjaNYeHarALLuBDEqqi6bLruUvs3CcmQFvBJAOaB3IiLFCqG8LLMKI"
          />
          <h1 className="font-headline-h2 text-headline-h2 text-heading-gray tracking-tight">
            Welcome Back
          </h1>
          <p className="font-body-sm text-body-sm text-body-gray mt-2 text-center">
            Enter your credentials to access your space.
          </p>
        </div>

        {/* Social Logins */}
        {/* <div className="space-y-3 mb-6">
          <button className="w-full flex items-center justify-center gap-2 bg-surface-container-lowest border border-outline-variant hover:bg-surface-container-low transition-colors duration-200 h-[44px] rounded-input font-body-sm text-body-sm text-on-surface font-semibold">
            <span className="material-symbols-outlined text-[18px]">code</span>
            Continue with GitHub
          </button>
          <button className="w-full flex items-center justify-center gap-2 bg-surface-container-lowest border border-outline-variant hover:bg-surface-container-low transition-colors duration-200 h-[44px] rounded-input font-body-sm text-body-sm text-on-surface font-semibold">
            <span className="material-symbols-outlined text-[18px]">login</span>
            Continue with Google
          </button>
        </div>

        <div className="relative flex items-center py-4 mb-2">
          <div className="flex-grow border-t border-outline-variant"></div>
          <span className="flex-shrink-0 mx-4 font-body-sm text-body-sm text-outline">
            or
          </span>
          <div className="flex-grow border-t border-outline-variant"></div>
        </div> */}

        {/* Login Form */}
        <form className="space-y-5" noValidate onSubmit={handleSubmit}>
          <div>
            <label
              className="block font-label-caps text-label-caps text-on-surface-variant uppercase tracking-widest mb-1.5"
              htmlFor="email"
            >
              Email address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-outline">
                <span className="material-symbols-outlined text-[18px]">
                  mail
                </span>
              </span>
              <input
                className="w-full h-[48px] rounded-input border border-surface-variant bg-surface-container-lowest text-on-surface focus:border-primary-container focus:ring-1 focus:ring-primary-container pl-10 pr-4 font-body text-body transition-colors outline-none"
                id="email"
                placeholder="developer@example.com"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label
                className="block font-label-caps text-label-caps text-on-surface-variant uppercase tracking-widest"
                htmlFor="password"
              >
                Password
              </label>
              <a
                className="font-body-sm text-[12px] text-primary hover:text-primary-container transition-colors underline-offset-4 hover:underline"
                href="#"
              >
                Forgot Password?
              </a>
            </div>
            <div className="relative pb-2">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-outline">
                <span className="material-symbols-outlined text-[18px]">
                  lock
                </span>
              </span>
              <input
                className="w-full h-[48px] rounded-input border border-surface-variant bg-surface-container-lowest text-on-surface focus:border-primary-container focus:ring-1 focus:ring-primary-container pl-10 pr-10 font-body text-body transition-colors outline-none"
                id="password"
                placeholder="••••••••"
                type={isPasswordVisible ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                aria-label="Toggle password visibility"
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-outline hover:text-on-surface transition-colors focus:outline-none "
                onClick={togglePasswordVisibility}
                type="button"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {isPasswordVisible ? "visibility_off" : "visibility"}
                </span>
              </button>
            </div>
          </div>

          {/* Admin Login Checkbox */}
          <div className="flex items-center mt-4">
            <input
              id="isAdminLogin"
              type="checkbox"
              className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
              checked={isAdminLogin}
              onChange={(e) => setIsAdminLogin(e.target.checked)}
            />
            <label
              htmlFor="isAdminLogin"
              className="ml-2 block text-sm text-on-surface-variant font-body-sm"
            >
              Log in as Administrator
            </label>
          </div>



          {serverError && (
            <p className="text-sm text-center text-error -mt-1">{serverError}</p>
          )}

          <button
            className="w-full h-input-sm bg-primary hover:bg-[#003ea8] text-on-primary rounded-input font-body-sm text-body-sm font-semibold flex items-center justify-center transition-colors active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-primary-container focus:ring-offset-2 focus:ring-offset-surface-dim disabled:bg-primary/70 disabled:cursor-not-allowed "
            type="submit"
            disabled={isLoading}
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-on-primary border-t-transparent rounded-full animate-spin"></div>
            ) : (
              "Log In"
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="font-body-sm text-body-sm text-body-gray">
            Don't have an account?{" "}
            <Link to="/signup" className="text-primary hover:text-primary-container font-semibold transition-colors underline-offset-4 hover:underline ml-1">
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
