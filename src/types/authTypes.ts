import type { InputHTMLAttributes, ReactElement } from 'react';

export type UserState = 'NEW_USER' | 'ROLE_CHOSEN' | 'ONBOARDING_COMPLETED';

export interface AuthResponse {
  accessToken: string | null;
  message: string;
  token: string;
  user: {
    id: string;
    fullName: string;
    email: string;
  };
}

export interface DecodedTokenPayload {
  sub: string;
  role: string;
  sid: string;
  iat: number;
  exp: number;
  state: UserState;
  techRole: string | null;
}

export interface RouteGuardProps {
  children: ReactElement;
}

export interface AuthInputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon: string;
}

export interface RefreshQueueItem {
  resolve: (value: unknown) => void;
  reject: (reason?: Error) => void;
}
