import { isAxiosError } from 'axios';
import apiClient from './auth';

export const startGitHubAccountLink = async (redirectTo: string): Promise<void> => {
  const { data } = await apiClient.post<{ authorizeUrl: string }>('/auth/github/start', {
    redirectTo,
  });
  window.location.assign(data.authorizeUrl);
};

export const disconnectGitHubAccount = async (): Promise<void> => {
  await apiClient.delete('/auth/github/disconnect');
};

export const getGitHubOAuthStatusBanner = (
  status: string | null,
): { tone: 'success' | 'error'; text: string } | null => {
  switch (status) {
    case 'connected':
      return { tone: 'success', text: 'GitHub account connected and verified for project submissions.' };
    case 'conflict':
      return {
        tone: 'error',
        text: 'That GitHub account is already linked to another DevGrid user.',
      };
    case 'cancelled':
      return { tone: 'error', text: 'GitHub authorization was cancelled.' };
    case 'invalid_state':
      return { tone: 'error', text: 'GitHub verification session expired. Please try connecting again.' };
    case 'error':
      return { tone: 'error', text: 'Could not complete GitHub verification. Please try again.' };
    default:
      return null;
  }
};

export const extractGitHubErrorMessage = (error: unknown, fallback: string): string =>
  isAxiosError(error) ? error.response?.data?.message ?? fallback : fallback;
