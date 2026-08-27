import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import apiClient, { getAccessToken } from '../utils/auth';
import type {
  CheerTemplate,
  EncouragementOption,
  LeaderboardResponse,
  Pagination,
  PeerFeedItem,
  PeerFeedResponse,
  PeerStanding,
  PeerSummary,
} from '../types/peer';
import { disablePushNotifications, enablePushNotifications, getPushEnabled, pushNotificationsSupported } from '../utils/pushNotifications';

const encouragements: EncouragementOption[] = [
  { value: 'NICE_PROGRESS', label: 'Nice progress', icon: 'thumb_up' },
  { value: 'KEEP_GOING', label: 'Keep going', icon: 'trending_up' },
  { value: 'STRONG_FINISH', label: 'Strong finish', icon: 'workspace_premium' },
];

const formatRelativeTime = (value: string) => {
  const seconds = Math.round((new Date(value).getTime() - Date.now()) / 1000);
  const formatter = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });
  if (Math.abs(seconds) < 60) return formatter.format(seconds, 'second');
  const minutes = Math.round(seconds / 60);
  if (Math.abs(minutes) < 60) return formatter.format(minutes, 'minute');
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return formatter.format(hours, 'hour');
  return formatter.format(Math.round(hours / 24), 'day');
};

export default function PeersPage() {
  const [summary, setSummary] = useState<PeerSummary | null>(null);
  const [leaderboard, setLeaderboard] = useState<PeerStanding[]>([]);
  const [leaderboardPagination, setLeaderboardPagination] = useState<Pagination | null>(null);
  const [feed, setFeed] = useState<PeerFeedItem[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pushEnabled, setPushEnabled] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);
  const [cheeringId, setCheeringId] = useState<string | null>(null);

  const loadSummary = useCallback(async () => {
    const { data } = await apiClient.get<PeerSummary>('/peers/me');
    setSummary(data);
  }, []);

  const loadLeaderboard = useCallback(async (page = 1, append = false) => {
    const { data } = await apiClient.get<LeaderboardResponse>('/peers/leaderboard', { params: { page, limit: 50 } });
    setLeaderboard((current) => append ? [...current, ...data.items] : data.items);
    setLeaderboardPagination(data.pagination);
  }, []);

  const loadFeed = useCallback(async (reset: boolean, cursor?: string | null) => {
    const { data } = await apiClient.get<PeerFeedResponse>(
      '/peers/feed',
      { params: { limit: 20, ...(cursor ? { cursor } : {}) } },
    );
    setFeed((current) => reset ? data.items : [...current, ...data.items]);
    setNextCursor(data.nextCursor);
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.all([
      apiClient.get<PeerSummary>('/peers/me'),
      apiClient.get<LeaderboardResponse>('/peers/leaderboard', {
        params: { page: 1, limit: 50 },
      }),
      apiClient.get<PeerFeedResponse>('/peers/feed', {
        params: { limit: 20 },
      }),
      getPushEnabled(),
    ])
      .then(([summaryResponse, leaderboardResponse, feedResponse, enabled]) => {
        if (!active) return;
        setSummary(summaryResponse.data);
        setLeaderboard(leaderboardResponse.data.items);
        setLeaderboardPagination(leaderboardResponse.data.pagination);
        setFeed(feedResponse.data.items);
        setNextCursor(feedResponse.data.nextCursor);
        setPushEnabled(enabled);
        setError(null);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        const message = typeof requestError === 'object' && requestError && 'response' in requestError
          ? (requestError as { response?: { data?: { message?: string } } }).response?.data?.message
          : null;
        setError(message || 'Could not load your peer community.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    let reconnectTimer: number | undefined;
    let refreshTimer: number | undefined;
    let controller: AbortController | null = null;
    let lastEventId = '';
    const pendingEvents = new Set<string>();

    const scheduleRefresh = (eventName: string) => {
      pendingEvents.add(eventName);
      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        const events = new Set(pendingEvents);
        pendingEvents.clear();
        if (events.has('leaderboard.updated') || events.has('alumni.updated')) {
          void Promise.all([loadSummary(), loadLeaderboard()]);
        }
        if (events.has('feed.created') || events.has('feed.updated')) void loadFeed(true);
      }, 250);
    };

    const connect = async () => {
      if (cancelled) return;
      controller = new AbortController();
      try {
        const token = getAccessToken();
        if (!token) return;
        const response = await fetch('/api/peers/stream', {
          headers: { Authorization: `Bearer ${token}`, Accept: 'text/event-stream', ...(lastEventId ? { 'Last-Event-ID': lastEventId } : {}) },
          signal: controller.signal,
        });
        if (response.status === 401) {
          await apiClient.get('/peers/me');
          throw new Error('Peer stream token refreshed.');
        }
        if (!response.ok || !response.body) throw new Error('Peer stream unavailable.');

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        while (!cancelled) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const frames = buffer.split('\n\n');
          buffer = frames.pop() ?? '';
          for (const frame of frames) {
            const eventId = frame.split('\n').find((line) => line.startsWith('id:'))?.slice(3).trim();
            const eventName = frame.split('\n').find((line) => line.startsWith('event:'))?.slice(6).trim();
            if (eventId) lastEventId = eventId;
            if (eventName && eventName !== 'connected' && eventName !== 'notification.created') scheduleRefresh(eventName);
          }
        }
      } catch (streamError) {
        if (!cancelled && !(streamError instanceof DOMException && streamError.name === 'AbortError')) {
          reconnectTimer = window.setTimeout(connect, 3_000);
        }
      }
    };

    void connect();
    return () => {
      cancelled = true;
      controller?.abort();
      window.clearTimeout(reconnectTimer);
      window.clearTimeout(refreshTimer);
    };
  }, [loadFeed, loadLeaderboard, loadSummary]);

  const togglePush = async () => {
    setPushBusy(true);
    setError(null);
    try {
      if (pushEnabled) await disablePushNotifications();
      else await enablePushNotifications();
      setPushEnabled(!pushEnabled);
    } catch (pushError) {
      setError(pushError instanceof Error ? pushError.message : 'Could not update Web Push.');
    } finally {
      setPushBusy(false);
    }
  };

  const sendCheer = async (activityId: string, template: CheerTemplate) => {
    setCheeringId(activityId);
    try {
      await apiClient.post(`/peers/activities/${activityId}/cheers`, { template });
      await loadFeed(true);
    } catch (cheerError: unknown) {
      const message = typeof cheerError === 'object' && cheerError && 'response' in cheerError
        ? (cheerError as { response?: { data?: { message?: string } } }).response?.data?.message
        : null;
      setError(message || 'Could not send encouragement.');
    } finally {
      setCheeringId(null);
    }
  };

  const loadMoreFeed = async () => {
    if (!nextCursor) return;
    setIsLoadingMore(true);
    try { await loadFeed(false, nextCursor); } finally { setIsLoadingMore(false); }
  };

  const loadMoreLearners = async () => {
    if (!leaderboardPagination || leaderboardPagination.page >= leaderboardPagination.totalPages) return;
    setIsLoadingMore(true);
    try { await loadLeaderboard(leaderboardPagination.page + 1, true); } finally { setIsLoadingMore(false); }
  };

  return (
    <div className="min-h-screen bg-background text-on-surface pb-24 md:pb-10">
      <Header />
      <main className="max-w-container-max mx-auto px-gutter-mobile md:px-gutter-desktop pt-20 md:pt-24 space-y-6">
        <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-[#155bd2] to-[#5a8df0] p-6 text-on-primary shadow-lg sm:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/75">Learn together</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{summary ? `${summary.community.roleTitle} Community` : 'Your peer community'}</h1>
              <p className="mt-3 text-sm leading-6 text-white/85 sm:text-base">Celebrate progress, cheer on fellow learners, and see how your community is moving forward.</p>
            </div>
            {summary && <div className="flex gap-3">
              <div className="min-w-24 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-sm"><strong className="block text-2xl">{summary.counts.learners}</strong><span className="text-xs font-semibold text-white/75">Learners</span></div>
              <Link to="/peers/alumni" className="min-w-24 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-sm transition-colors hover:bg-white/20"><strong className="block text-2xl">{summary.counts.alumni}</strong><span className="text-xs font-semibold text-white/75">Alumni</span></Link>
            </div>}
          </div>
        </section>

        {error && <div className="flex items-center justify-between gap-3 rounded-2xl border border-error bg-error-container p-4 text-on-error-container"><span>{error}</span><button type="button" onClick={() => setError(null)} className="material-symbols-outlined">close</button></div>}
        {summary?.viewer.status === 'ALUMNI' && (
          <div className="rounded-2xl border border-secondary/30 bg-secondary-container/25 p-4 flex items-center justify-between gap-4">
            <span><strong>Congratulations!</strong> You are now part of this role’s Alumni.</span>
            <Link to="/peers/alumni" className="text-primary font-semibold">View Alumni</Link>
          </div>
        )}

        {isLoading ? (
          <div className="py-20 text-center text-body-gray"><span className="material-symbols-outlined animate-pulse text-4xl text-primary">groups</span><p className="mt-3">Loading your peer community...</p></div>
        ) : !summary ? (
          <div className="rounded-3xl border border-dashed border-outline-variant bg-surface-container-low p-10 text-center"><span className="material-symbols-outlined text-4xl text-primary">groups</span><h2 className="mt-3 text-xl font-semibold text-heading-gray">Join a learning community</h2><p className="mt-2 text-sm text-body-gray">Choose a learning path to meet peers working toward the same role.</p></div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="order-2 space-y-5 lg:order-1 lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-outline-variant bg-surface-container-lowest shadow-sm">
                <div className="p-5 border-b border-outline-variant flex items-center justify-between">
                  <div><p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">Progress board</p><h2 className="mt-1 text-xl font-semibold text-heading-gray">Leaderboard</h2><p className="mt-1 text-sm text-body-gray">{leaderboardPagination?.total ?? 0} active learners</p></div>
                  <span className="material-symbols-outlined rounded-xl bg-primary-fixed p-2 text-primary">leaderboard</span>
                </div>
                <div className="divide-y divide-outline-variant">
                  {leaderboard.length === 0 && <div className="p-8 text-center text-body-gray">All current learners have graduated to Alumni.</div>}
                  {leaderboard.map((learner) => (
                    <div key={learner.id} className={`m-2 rounded-2xl p-3 flex items-center gap-3 transition-colors ${learner.id === summary.viewer.standing?.id ? 'bg-primary-fixed/60' : 'hover:bg-surface-container-low'}`}>
                      <span className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${learner.rank <= 3 ? 'bg-primary text-on-primary' : 'bg-surface-container-high text-on-surface-variant'}`}>#{learner.rank}</span>
                      <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center overflow-hidden shrink-0">
                        {learner.avatarUrl ? <img src={learner.avatarUrl} alt="" className="w-full h-full object-cover" /> : <span className="material-symbols-outlined text-on-surface-variant">person</span>}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex justify-between gap-2"><strong className="truncate">{learner.displayName}{learner.id === summary.viewer.standing?.id ? ' (You)' : ''}</strong><span className="font-semibold text-primary">{learner.percentage}%</span></div>
                        <p className="text-xs text-body-gray truncate">{learner.pathTitle} · {learner.completed}/{learner.total} milestones</p>
                        <div className="h-1.5 bg-surface-variant rounded-full mt-2 overflow-hidden"><div className="h-full bg-primary rounded-full" style={{ width: `${learner.percentage}%` }} /></div>
                      </div>
                    </div>
                  ))}
                </div>
                {leaderboardPagination && leaderboardPagination.page < leaderboardPagination.totalPages && (
                  <div className="p-4 border-t border-outline-variant text-center"><button type="button" onClick={() => void loadMoreLearners()} disabled={isLoadingMore} className="rounded-full px-4 py-2 text-primary font-semibold text-sm hover:bg-primary/5 disabled:opacity-50">{isLoadingMore ? 'Loading...' : 'View more learners'}</button></div>
                )}
              </div>

              <div className="rounded-3xl border border-outline-variant bg-surface-container-low p-5 space-y-4">
                <div className="flex gap-3"><span className="material-symbols-outlined grid h-10 w-10 place-items-center rounded-xl bg-primary-fixed text-primary">notifications</span><div><h2 className="font-semibold text-heading-gray">Stay in the loop</h2><p className="text-xs text-body-gray mt-1">Milestones and cheers from your learning community.</p></div></div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm text-body-gray">Browser notifications</span>
                  <button type="button" onClick={() => void togglePush()} disabled={pushBusy || !pushNotificationsSupported()} className={`shrink-0 px-4 py-2 rounded-full font-semibold text-sm disabled:opacity-50 ${pushEnabled ? 'border border-primary text-primary hover:bg-primary/5' : 'bg-primary text-on-primary hover:bg-primary-container'}`}>{pushBusy ? 'Updating...' : pushEnabled ? 'Turn off' : 'Enable'}</button>
                </div>
              </div>
            </section>

            <section className="lg:col-span-7">
              <div className="rounded-3xl border border-outline-variant bg-surface-container-lowest overflow-hidden shadow-sm">
                <div className="p-5 border-b border-outline-variant flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">Community pulse</p><h2 className="mt-1 text-xl font-semibold text-heading-gray">Latest activity</h2><p className="mt-1 text-sm text-body-gray">Updates from every learning path in this role.</p></div><span className="material-symbols-outlined rounded-xl bg-primary-fixed p-2 text-primary">dynamic_feed</span></div>
                <div className="divide-y divide-outline-variant">
                  {feed.length === 0 && <div className="p-10 text-center text-body-gray">Activity will appear as learners complete milestones.</div>}
                  {feed.map((activity) => (
                    <article key={activity.id} className="p-5 space-y-3 sm:p-6">
                      <div className="flex gap-3">
                        <div className="w-11 h-11 rounded-2xl bg-surface-container-high flex items-center justify-center overflow-hidden shrink-0">
                          {activity.actor?.avatarUrl ? <img src={activity.actor.avatarUrl} alt="" className="w-full h-full object-cover" /> : <span className="material-symbols-outlined text-on-surface-variant">{activity.actor ? 'person' : 'groups'}</span>}
                        </div>
                        <div className="min-w-0 flex-1"><p className="text-sm leading-6">{activity.message}</p><p className="text-xs text-body-gray mt-1">{formatRelativeTime(activity.createdAt)} · {activity.cheerCount} cheers</p></div>
                      </div>
                      {activity.canCheer && !activity.hasCheered && (
                        <div className="flex flex-wrap gap-2 pl-0 sm:pl-14">
                          {encouragements.map((encouragement) => (
                            <button type="button" key={encouragement.value} onClick={() => void sendCheer(activity.id, encouragement.value)} disabled={cheeringId === activity.id} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-outline-variant text-xs font-semibold text-on-surface-variant hover:border-primary hover:bg-primary/5 hover:text-primary disabled:opacity-50"><span className="material-symbols-outlined text-sm">{encouragement.icon}</span>{encouragement.label}</button>
                          ))}
                        </div>
                      )}
                      {activity.hasCheered && <p className="pl-12 text-xs text-primary font-semibold">Encouragement sent</p>}
                    </article>
                  ))}
                </div>
                {nextCursor && <div className="p-4 border-t border-outline-variant text-center"><button type="button" onClick={() => void loadMoreFeed()} disabled={isLoadingMore} className="rounded-full px-4 py-2 text-primary font-semibold text-sm hover:bg-primary/5 disabled:opacity-50">{isLoadingMore ? 'Loading...' : 'Show more activity'}</button></div>}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
