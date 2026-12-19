import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { isAxiosError } from 'axios';
import Header from '../components/Header';
import apiClient, { clearAuthSession } from '../utils/auth';
import {
  disconnectGitHubAccount,
  extractGitHubErrorMessage,
  getGitHubOAuthStatusBanner,
  startGitHubAccountLink,
} from '../utils/githubOAuth';
import type { Achievement, ProfileResponse,} from '../types/profile';
import type { NotificationPreferences, NotificationsResponse } from '../types/peer';
import { disablePushNotifications, enablePushNotifications, getPushEnabled, pushNotificationsSupported } from '../utils/pushNotifications';

const requestProfile = (signal?: AbortSignal) =>
  apiClient.get<ProfileResponse>('/users/me/profile', { signal }).then((response) => response.data);

const profileErrorMessage = (error: unknown) =>
  isAxiosError(error)
    ? error.response?.data?.message || 'Could not load your profile.'
    : 'Could not load your profile.';



function ProfileSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-label="Loading profile">
      <div className="h-64 rounded-card bg-surface-container-high" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((item) => <div key={item} className="h-32 rounded-card bg-surface-container-high" />)}
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)]">
        <div className="h-80 rounded-card bg-surface-container-high" />
        <div className="h-80 rounded-card bg-surface-container-high" />
      </div>
    </div>
  );
}

const formatDate = (value: string | null) => {
  if (!value) return 'Date unavailable';
  return new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value));
};

const getInitials = (name: string) => name
  .split(/\s+/)
  .filter(Boolean)
  .slice(0, 2)
  .map((part) => part[0]?.toUpperCase())
  .join('') || 'DG';

export default function ProfilePage() {
  const [data, setData] = useState<ProfileResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [preferences, setPreferences] = useState<NotificationPreferences | null>(null);
  const [pushEnabled, setPushEnabled] = useState(false);
  const [isLoadingSettings, setIsLoadingSettings] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState<string | null>(null);
  const [isGitHubBusy, setIsGitHubBusy] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const [githubBanner, setGithubBanner] = useState<{ tone: 'success' | 'error'; text: string } | null>(
    () => getGitHubOAuthStatusBanner(searchParams.get('github')),
  );
  const navigate = useNavigate();

  useEffect(() => {
    if (!searchParams.has('github')) return;
    const next = new URLSearchParams(searchParams);
    next.delete('github');
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    const controller = new AbortController();
    void requestProfile(controller.signal)
      .then((profile) => {
        if (controller.signal.aborted) return;
        setData(profile);
        setError(null);
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) setError(profileErrorMessage(requestError));
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, []);

  const retryProfile = () => {
    setIsLoading(true);
    setError(null);
    void requestProfile()
      .then((profile) => {
        setData(profile);
        setError(null);
      })
      .catch((requestError: unknown) => setError(profileErrorMessage(requestError)))
      .finally(() => setIsLoading(false));
  };

  const openSettings = async () => {
    setShowSettings((current) => !current);
    if (showSettings || preferences) return;

    setIsLoadingSettings(true);
    try {
      const [response, enabled] = await Promise.all([
        apiClient.get<NotificationsResponse>('/notifications'),
        getPushEnabled(),
      ]);
      setPreferences(response.data.preferences);
      setPushEnabled(enabled);
    } catch {
      setSettingsMessage('Could not load notification settings.');
    } finally {
      setIsLoadingSettings(false);
    }
  };

  const updatePreference = (key: keyof NotificationPreferences, value: boolean) => {
    setPreferences((current) => current ? { ...current, [key]: value } : current);
  };

  const togglePush = async () => {
    setIsSavingSettings(true);
    try {
      if (pushEnabled) await disablePushNotifications();
      else await enablePushNotifications();
      setPushEnabled(!pushEnabled);
      if (preferences) setPreferences({ ...preferences, pushEnabled: !pushEnabled });
      setSettingsMessage(`Browser notifications ${pushEnabled ? 'disabled' : 'enabled'}.`);
    } catch (settingsError) {
      setSettingsMessage(settingsError instanceof Error ? settingsError.message : 'Could not update browser notifications.');
    } finally {
      setIsSavingSettings(false);
    }
  };

  const saveNotificationSettings = async () => {
    if (!preferences) return;
    setIsSavingSettings(true);
    try {
      const response = await apiClient.patch<NotificationPreferences>('/notifications/preferences', preferences);
      setPreferences(response.data);
      setSettingsMessage('Notification preferences saved.');
    } catch {
      setSettingsMessage('Could not save notification preferences.');
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleConnectGitHub = async () => {
    setIsGitHubBusy(true);
    setGithubBanner(null);
    try {
      await startGitHubAccountLink('/profile');
    } catch (err: unknown) {
      setGithubBanner({
        tone: 'error',
        text: extractGitHubErrorMessage(err, 'Could not start GitHub verification.'),
      });
      setIsGitHubBusy(false);
    }
  };

  const handleDisconnectGitHub = async () => {
    setIsGitHubBusy(true);
    setGithubBanner(null);
    try {
      await disconnectGitHubAccount();
      const refreshed = await requestProfile();
      setData(refreshed);
      setGithubBanner({ tone: 'success', text: 'GitHub account disconnected.' });
    } catch (err: unknown) {
      setGithubBanner({
        tone: 'error',
        text: extractGitHubErrorMessage(err, 'Could not disconnect GitHub account.'),
      });
    } finally {
      setIsGitHubBusy(false);
    }
  };

  const logout = async () => {
    setIsSavingSettings(true);
    try {
      await apiClient.post('/auth/logout', {});
    } finally {
      clearAuthSession();
      navigate('/');
    }
  };

  const achievements = useMemo(() => {
    if (!data) return [];
    const items: Achievement[] = [];

    if (data.learning) {
      items.push({
        id: `path-${data.learning.path.id}`,
        icon: 'route',
        title: 'Learning path chosen',
        description: `Started the ${data.learning.path.title} journey`,
        earnedAt: data.learning.startedAt,
      });
    }

    for (const technology of data.learning?.completedTechnologies ?? []) {
      items.push({
        id: `technology-${technology.order}-${technology.name}`,
        icon: 'verified',
        title: `${technology.name} completed`,
        description: 'Technology milestone achieved',
        earnedAt: technology.completedAt,
      });
    }

    for (const path of data.community?.completedPaths ?? []) {
      items.push({
        id: `graduate-${path.pathId}`,
        icon: 'workspace_premium',
        title: `${path.pathTitle} graduate`,
        description: 'Completed every technology in this learning path',
        earnedAt: path.completedAt,
      });
    }

    return items.sort((left, right) => {
      const leftTime = left.earnedAt ? new Date(left.earnedAt).getTime() : 0;
      const rightTime = right.earnedAt ? new Date(right.earnedAt).getTime() : 0;
      return rightTime - leftTime;
    });
  }, [data]);

  return (
    <div className="min-h-screen bg-background pb-24 text-on-surface md:pb-12">
      <Header />
      <main className="mx-auto max-w-container-max px-gutter-mobile pt-20 md:px-gutter-desktop md:pt-24">
        {isLoading && <ProfileSkeleton />}

        {!isLoading && error && (
          <section className="mx-auto mt-16 max-w-lg rounded-card border border-outline-variant bg-surface-container-lowest p-8 text-center shadow-sm">
            <span className="material-symbols-outlined text-5xl text-error">error</span>
            <h1 className="mt-4 text-xl font-bold text-heading-gray">Profile unavailable</h1>
            <p className="mt-2 text-body-gray">{error}</p>
            <button onClick={retryProfile} className="mt-6 rounded-full bg-primary px-6 py-3 font-semibold text-on-primary">
              Try again
            </button>
          </section>
        )}

        {!isLoading && data && (
          <div className="space-y-6">
            <section className="relative overflow-hidden rounded-card bg-primary px-6 py-7 text-on-primary shadow-lg md:px-9 md:py-9">
              <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full bg-white/10" />
              <div className="absolute -bottom-28 right-32 h-52 w-52 rounded-full bg-secondary-container/20" />
              <button type="button" onClick={() => void openSettings()} aria-label="Open profile settings" className="absolute right-5 top-5 z-10 grid h-10 w-10 place-items-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25">
                <span className="material-symbols-outlined">settings</span>
              </button>
              <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
                  <div className="h-28 w-28 shrink-0 overflow-hidden rounded-full border-4 border-white/80 bg-white/15 shadow-xl">
                    {data.profile.avatarUrl ? (
                      <img src={data.profile.avatarUrl} alt={`${data.profile.displayName}'s profile`} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-3xl font-bold">{getInitials(data.profile.displayName)}</div>
                    )}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                      <h1 className="text-3xl font-bold md:text-4xl">{data.profile.displayName}</h1>
                    </div>
                    <p className="mt-1 text-sm text-white/80">
                      {data.profile.username ? `@${data.profile.username}` : data.profile.email}
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
                      {data.learning && <span className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold backdrop-blur-sm">{data.learning.role.title}</span>}
                      {data.learning && <span className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold backdrop-blur-sm">{data.learning.path.title}</span>}
                      {data.learning?.projects && data.learning.projects.total > 0 && (
                        <span className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold backdrop-blur-sm">
                          Projects: {data.learning.projects.approved}/{data.learning.projects.total} approved
                        </span>
                      )}
                      {data.community?.status === 'ALUMNI' && <span className="rounded-full bg-secondary-container px-3 py-1.5 text-xs font-bold text-on-secondary-container">DevGrid Alumni</span>}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap justify-center gap-3 md:justify-end">
                  <Link to={data.learning ? '/path' : '/roles'} className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-primary shadow-sm transition-transform hover:-translate-y-0.5">
                    <span className="material-symbols-outlined text-lg">{data.learning ? 'play_arrow' : 'explore'}</span>
                    {data.learning ? 'Continue learning' : 'Choose a role'}
                  </Link>
                  {data.learning && (
                    <Link to="/peers" className="inline-flex items-center gap-2 rounded-full border border-white/50 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm hover:bg-white/20">
                      <span className="material-symbols-outlined text-lg">groups</span>
                      View peers
                    </Link>
                  )}
                </div>
              </div>
            </section>

            {showSettings && (
              <section className="rounded-card border border-outline-variant bg-surface-container-lowest p-6 shadow-sm md:p-7">
                <div className="flex items-start justify-between gap-4"><div><p className="text-label-caps uppercase text-primary">Settings</p><h2 className="mt-2 text-xl font-bold text-heading-gray">Notifications & account</h2><p className="mt-1 text-sm text-body-gray">Manage how DevGrid contacts you and your current session.</p></div><button type="button" onClick={() => setShowSettings(false)} className="material-symbols-outlined rounded-full p-2 text-on-surface-variant hover:bg-surface-container-low" aria-label="Close settings">close</button></div>
                {settingsMessage && <div className="mt-5 rounded-xl bg-surface-container-low p-4 text-sm text-body-gray">{settingsMessage}</div>}
                {isLoadingSettings || !preferences ? <div className="py-10 text-center text-body-gray">Loading settings...</div> : (
                  <div className="mt-6 grid gap-6 lg:grid-cols-2">
                    <div className="space-y-5 rounded-2xl border border-outline-variant p-5"><h3 className="font-semibold text-heading-gray">Notifications</h3><div className="flex items-center justify-between gap-3 border-b border-outline-variant pb-4"><div><strong className="block text-sm">Browser push</strong><span className="text-xs text-body-gray">Important events only</span></div><button type="button" onClick={() => void togglePush()} disabled={isSavingSettings || !pushNotificationsSupported()} className="rounded-full border border-primary px-3 py-2 text-sm font-semibold text-primary disabled:opacity-50">{pushEnabled ? 'Disable' : 'Enable'}</button></div>{([['cheersPush', 'Cheers'], ['milestonesPush', 'Technology milestones'], ['projectsPush', 'Project reviews & updates']] as const).map(([key, label]) => <label key={key} className="flex items-center justify-between text-sm">{label}<input type="checkbox" checked={preferences[key] ?? true} onChange={(event) => updatePreference(key, event.target.checked)} /></label>)}<button type="button" onClick={() => void saveNotificationSettings()} disabled={isSavingSettings} className="w-full rounded-input bg-primary px-4 py-2.5 font-semibold text-on-primary disabled:opacity-60">{isSavingSettings ? 'Saving...' : 'Save notification preferences'}</button></div>
                    <div className="h-fit rounded-2xl border border-error/30 bg-error-container/30 p-5"><span className="material-symbols-outlined text-error">logout</span><h3 className="mt-3 font-semibold text-heading-gray">Sign out</h3><p className="mt-1 text-sm text-body-gray">End this session on this device.</p><button type="button" onClick={() => void logout()} disabled={isSavingSettings} className="mt-5 rounded-full border border-error px-4 py-2.5 text-sm font-semibold text-error hover:bg-error-container disabled:opacity-60">Log out</button></div>
                  </div>
                )}
              </section>
            )}


            <div className="grid gap-6">
              <aside className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)] lg:items-start">
                <section className="rounded-card border border-outline-variant bg-surface-container-lowest p-6 shadow-sm">
                  <p className="text-label-caps uppercase text-primary">About</p>
                  <h2 className="mt-2 text-xl font-bold text-heading-gray">Personal information</h2>
                  <p className="mt-4 text-sm leading-6 text-body-gray">{data.profile.bio || 'This learner has not added a bio yet.'}</p>
                  <dl className="mt-6 space-y-4">
                    <div className="flex gap-3"><span className="material-symbols-outlined text-primary">mail</span><div className="min-w-0"><dt className="text-xs text-body-gray">Email</dt><dd className="truncate text-sm font-semibold">{data.profile.email}</dd></div></div>
                    <div className="flex gap-3"><span className="material-symbols-outlined text-primary">school</span><div><dt className="text-xs text-body-gray">College</dt><dd className="text-sm font-semibold">{data.profile.collegeName || 'Not added'}</dd></div></div>
                    <div className="flex gap-3"><span className="material-symbols-outlined text-primary">menu_book</span><div><dt className="text-xs text-body-gray">Education</dt><dd className="text-sm font-semibold">{[data.profile.degree, data.profile.branch].filter(Boolean).join(' · ') || 'Not added'}</dd></div></div>
                    <div className="flex gap-3"><span className="material-symbols-outlined text-primary">event</span><div><dt className="text-xs text-body-gray">Graduation year</dt><dd className="text-sm font-semibold">{data.profile.graduationYear ?? 'Not added'}</dd></div></div>
                    <div className="flex gap-3"><span className="material-symbols-outlined text-primary">calendar_month</span><div><dt className="text-xs text-body-gray">DevGrid member since</dt><dd className="text-sm font-semibold">{formatDate(data.profile.joinedAt)}</dd></div></div>
                  </dl>

                  <div className="mt-6 border-t border-outline-variant pt-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.12em] text-primary">Connected GitHub</p>
                        <p className="text-xs text-body-gray">Used to verify repository ownership on project submissions.</p>
                      </div>
                    </div>

                    {githubBanner && (
                      <div
                        className={`rounded-xl p-3 text-xs font-medium ${
                          githubBanner.tone === 'success'
                            ? 'bg-secondary-container/60 text-on-secondary-container'
                            : 'bg-error-container text-on-error-container'
                        }`}
                      >
                        {githubBanner.text}
                      </div>
                    )}

                    {data.github?.connected && data.github.login ? (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-outline-variant bg-surface-container-low p-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {data.github.avatarUrl && (
                            <img
                              src={data.github.avatarUrl}
                              alt={`@${data.github.login}`}
                              className="h-8 w-8 rounded-full border border-outline-variant"
                            />
                          )}
                          <div className="min-w-0">
                            <a
                              href={`https://github.com/${data.github.login}`}
                              target="_blank"
                              rel="noreferrer"
                              className="block truncate text-sm font-semibold text-primary hover:underline"
                            >
                              @{data.github.login}
                            </a>
                            <span className="block text-[11px] text-on-surface-variant">
                              Verified {data.github.connectedAt ? formatDate(data.github.connectedAt) : ''}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={isGitHubBusy}
                          onClick={() => void handleDisconnectGitHub()}
                          className="rounded-full border border-outline-variant bg-surface px-3 py-1 text-xs font-semibold text-heading-gray hover:bg-surface-container disabled:opacity-50"
                        >
                          {isGitHubBusy ? 'Updating...' : 'Disconnect'}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isGitHubBusy}
                        onClick={() => void handleConnectGitHub()}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary shadow-sm hover:bg-primary-container disabled:opacity-60"
                      >
                        <span className="material-symbols-outlined text-base">link</span>
                        {isGitHubBusy ? 'Redirecting to GitHub...' : 'Connect GitHub Account'}
                      </button>
                    )}
                  </div>
                </section>

                <section className="min-w-0 rounded-card border border-outline-variant bg-surface-container-lowest p-6 shadow-sm md:p-7">
                  <div className="flex items-center justify-between gap-4">
                    <div><p className="text-label-caps uppercase text-primary">Achievement shelf</p><h2 className="mt-2 text-xl font-bold text-heading-gray">Earned achievements</h2></div>
                    <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">{achievements.length} unlocked</span>
                  </div>
                  {achievements.length ? (
                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                      {achievements.map((achievement) => (
                        <div key={achievement.id} className="flex gap-3 rounded-xl border border-outline-variant p-4">
                          <span className="material-symbols-outlined h-fit rounded-xl bg-primary/10 p-2.5 text-primary">{achievement.icon}</span>
                          <div>
                            <strong className="text-sm text-heading-gray">{achievement.title}</strong>
                            <p className="mt-1 text-xs leading-5 text-body-gray">{achievement.description}</p>
                            <span className="mt-2 block text-[11px] font-semibold text-on-surface-variant">{formatDate(achievement.earnedAt)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-5 rounded-xl bg-surface-container-low p-7 text-center text-sm text-body-gray">Your achievements will appear here as you complete real learning milestones.</div>
                  )}
                </section>

              </aside>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
