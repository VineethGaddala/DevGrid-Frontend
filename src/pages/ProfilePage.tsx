import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { isAxiosError } from 'axios';
import Header from '../components/Header';
import apiClient from '../utils/auth';
import type { Achievement, ProfileResponse, StatCardProps } from '../types/profile';

const requestProfile = (signal?: AbortSignal) =>
  apiClient.get<ProfileResponse>('/users/me/profile', { signal }).then((response) => response.data);

const profileErrorMessage = (error: unknown) =>
  isAxiosError(error)
    ? error.response?.data?.message || 'Could not load your profile.'
    : 'Could not load your profile.';

function StatCard({ icon, label, value, helper }: StatCardProps) {
  return (
    <div className="rounded-card border border-outline-variant bg-surface-container-lowest p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">{label}</p>
          <p className="mt-2 text-2xl font-bold text-heading-gray">{value}</p>
          <p className="mt-1 text-xs text-body-gray">{helper}</p>
        </div>
        <span className="material-symbols-outlined rounded-xl bg-primary/10 p-2.5 text-primary">{icon}</span>
      </div>
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-label="Loading profile">
      <div className="h-64 rounded-card bg-surface-container-high" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((item) => <div key={item} className="h-32 rounded-card bg-surface-container-high" />)}
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="h-80 rounded-card bg-surface-container-high lg:col-span-2" />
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
                      {data.profile.isVerified && <span className="material-symbols-outlined text-secondary-container" title="Verified account">verified</span>}
                    </div>
                    <p className="mt-1 text-sm text-white/80">
                      {data.profile.username ? `@${data.profile.username}` : data.profile.email}
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
                      {data.learning && <span className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold backdrop-blur-sm">{data.learning.role.title}</span>}
                      {data.learning && <span className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold backdrop-blur-sm">{data.learning.path.title}</span>}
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

            <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <StatCard icon="donut_large" label="Course progress" value={data.learning ? `${data.learning.percentage}%` : '—'} helper={data.learning ? `${data.learning.completed} of ${data.learning.total} milestones` : 'No path selected'} />
              <StatCard icon="leaderboard" label="Peer standing" value={data.community?.status === 'ALUMNI' ? 'Alumni' : data.community?.rank ? `#${data.community.rank}` : '—'} helper={data.community ? `${data.community.learnerCount} active role learners` : 'Join a role community'} />
              <StatCard icon="verified" label="Milestones" value={String(data.learning?.completed ?? 0)} helper="Technologies completed" />
              <StatCard icon="favorite" label="Peer support" value={String(data.community?.cheersReceived ?? 0)} helper={`${data.community?.cheersSent ?? 0} cheers given`} />
            </section>

            <div className="grid gap-6 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2">
                <section className="rounded-card border border-outline-variant bg-surface-container-lowest p-6 shadow-sm md:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-label-caps uppercase text-primary">Learning journey</p>
                      <h2 className="mt-2 text-2xl font-bold text-heading-gray">{data.learning?.path.title ?? 'Start your DevGrid journey'}</h2>
                      <p className="mt-1 text-sm text-body-gray">{data.learning ? data.learning.role.title : 'Choose an IT role and learning path to begin tracking progress.'}</p>
                    </div>
                    {data.learning?.currentTechnology && (
                      <div className="rounded-xl bg-primary/5 px-4 py-3 text-right">
                        <span className="block text-xs text-body-gray">Currently learning</span>
                        <strong className="text-sm text-primary">{data.learning.currentTechnology}</strong>
                      </div>
                    )}
                  </div>

                  {data.learning ? (
                    <div className="mt-7">
                      <div className="mb-2 flex items-center justify-between text-sm">
                        <span className="font-semibold">Path completion</span>
                        <span className="font-bold text-primary">{data.learning.percentage}%</span>
                      </div>
                      <div className="h-3 overflow-hidden rounded-full bg-surface-container-high" role="progressbar" aria-label="Learning path completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={data.learning.percentage}>
                        <div className="h-full rounded-full bg-primary transition-all duration-700" style={{ width: `${data.learning.percentage}%` }} />
                      </div>
                      <div className="mt-7">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold text-heading-gray">Completed technology milestones</h3>
                          <span className="text-xs text-body-gray">{data.learning.completedTechnologies.length} earned</span>
                        </div>
                        {data.learning.completedTechnologies.length ? (
                          <div className="mt-4 grid gap-3 sm:grid-cols-2">
                            {data.learning.completedTechnologies.map((technology) => (
                              <div key={`${technology.order}-${technology.name}`} className="flex items-center gap-3 rounded-xl border border-outline-variant bg-surface-container-low p-3.5">
                                <span className="material-symbols-outlined rounded-full bg-secondary-container p-2 text-on-secondary-container">check</span>
                                <div className="min-w-0">
                                  <strong className="block truncate text-sm">{technology.name}</strong>
                                  <span className="text-xs text-body-gray">{formatDate(technology.completedAt)}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="mt-4 rounded-xl border border-dashed border-outline-variant p-6 text-center text-sm text-body-gray">Complete your first technology to earn a milestone.</div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <Link to="/roles" className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-on-primary">Explore IT roles <span className="material-symbols-outlined text-lg">arrow_forward</span></Link>
                  )}
                </section>

                <section className="rounded-card border border-outline-variant bg-surface-container-lowest p-6 shadow-sm md:p-7">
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
              </div>

              <aside className="space-y-6">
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
                </section>

                {data.community && (
                  <section className="rounded-card border border-outline-variant bg-surface-container-lowest p-6 shadow-sm">
                    <div className="flex items-center justify-between"><div><p className="text-label-caps uppercase text-primary">Community</p><h2 className="mt-2 text-xl font-bold text-heading-gray">Role peers</h2></div><span className="material-symbols-outlined text-3xl text-primary">groups</span></div>
                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <div className="rounded-xl bg-surface-container-low p-3 text-center"><strong className="block text-lg">{data.community.learnerCount}</strong><span className="text-xs text-body-gray">Learners</span></div>
                      <div className="rounded-xl bg-surface-container-low p-3 text-center"><strong className="block text-lg">{data.community.alumniCount}</strong><span className="text-xs text-body-gray">Alumni</span></div>
                    </div>
                    <Link to={data.community.status === 'ALUMNI' ? '/peers/alumni' : '/peers'} className="mt-5 flex w-full items-center justify-center gap-2 rounded-full border border-primary px-4 py-2.5 text-sm font-semibold text-primary hover:bg-primary/5">Open community <span className="material-symbols-outlined text-lg">arrow_forward</span></Link>
                  </section>
                )}
              </aside>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
