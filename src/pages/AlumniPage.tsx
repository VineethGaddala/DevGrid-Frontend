import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import type { AlumniResponse, Pagination, PeerAlumnus } from '../types/peer';
import apiClient, { apiBaseUrl, getAccessToken, refreshAccessToken } from '../utils/auth';

export default function AlumniPage() {
  const [roleTitle, setRoleTitle] = useState('Role');
  const [items, setItems] = useState<PeerAlumnus[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAlumni = useCallback(async (page = 1, append = false) => {
    const { data } = await apiClient.get<AlumniResponse>('/peers/alumni', { params: { page, limit: 50 } });
    setRoleTitle(data.community.roleTitle);
    setItems((current) => append ? [...current, ...data.items] : data.items);
    setPagination(data.pagination);
  }, []);

  useEffect(() => {
    let active = true;
    void apiClient.get<AlumniResponse>('/peers/alumni', { params: { page: 1, limit: 50 } })
      .then(({ data }) => {
        if (!active) return;
        setRoleTitle(data.community.roleTitle);
        setItems(data.items);
        setPagination(data.pagination);
        setError(null);
      })
      .catch(() => {
        if (active) setError('Could not load role Alumni.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    let reconnectTimer: number | undefined;
    let controller: AbortController | null = null;

    const connect = async () => {
      if (cancelled) return;
      controller = new AbortController();
      try {
        const token = getAccessToken();
        if (!token) return;
        const response = await fetch(`${apiBaseUrl}/peers/stream`, {
          headers: { Authorization: `Bearer ${token}`, Accept: 'text/event-stream' },
          credentials: 'include',
          signal: controller.signal,
        });
        if (response.status === 401) {
          await refreshAccessToken();
          throw new Error('Alumni stream token refreshed.');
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
            const eventName = frame.split('\n').find((line) => line.startsWith('event:'))?.slice(6).trim();
            if (eventName === 'alumni.updated') void loadAlumni();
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
    };
  }, [loadAlumni]);

  const loadMore = async () => {
    if (!pagination || pagination.page >= pagination.totalPages) return;
    setIsLoadingMore(true);
    try { await loadAlumni(pagination.page + 1, true); } finally { setIsLoadingMore(false); }
  };

  return (
    <div className="min-h-screen bg-background text-on-surface pb-24 md:pb-10">
      <Header />
      <main className="max-w-5xl mx-auto px-gutter-mobile md:px-gutter-desktop pt-24 space-y-8">
        <section className="flex items-end justify-between gap-5">
          <div>
            <p className="font-label-caps text-label-caps text-primary uppercase">Role graduates</p>
            <h1 className="text-headline-h2 text-heading-gray mt-2">{roleTitle} Alumni</h1>
            <p className="text-body text-body-gray mt-2">Learners who have completed an entire path in this role.</p>
          </div>
          <Link to="/peers" className="text-primary font-semibold inline-flex items-center gap-1"><span className="material-symbols-outlined">arrow_back</span>Peers</Link>
        </section>

        {error && <div className="rounded-card bg-error-container text-on-error-container p-4">{error}</div>}
        {isLoading ? (
          <div className="py-20 text-center text-body-gray">Loading Alumni...</div>
        ) : items.length === 0 ? (
          <div className="rounded-card border border-outline-variant p-10 text-center text-body-gray">No Alumni yet. The first path graduate will appear here.</div>
        ) : (
          <section className="rounded-card border border-outline-variant bg-surface-container-lowest overflow-hidden">
            <div className="p-5 border-b border-outline-variant"><h2 className="font-headline-h3 text-xl">{pagination?.total ?? items.length} Alumni</h2></div>
            <div className="divide-y divide-outline-variant">
              {items.map((alumnus) => (
                <article key={alumnus.id} className="p-5 flex gap-4">
                  <div className="w-12 h-12 rounded-full bg-surface-container-high flex items-center justify-center overflow-hidden shrink-0">
                    {alumnus.avatarUrl ? <img src={alumnus.avatarUrl} alt="" className="w-full h-full object-cover" /> : <span className="material-symbols-outlined text-on-surface-variant">school</span>}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <strong>{alumnus.displayName}</strong>
                      <span className="text-xs text-body-gray">{alumnus.alumniSince ? `Alumni since ${new Date(alumnus.alumniSince).toLocaleDateString()}` : 'Path completed'}</span>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {alumnus.completedPaths.map((path) => <span key={path.pathId} className="text-xs rounded-full bg-primary/10 text-primary px-2.5 py-1">{path.pathTitle}</span>)}
                    </div>
                  </div>
                </article>
              ))}
            </div>
            {pagination && pagination.page < pagination.totalPages && <div className="p-4 border-t border-outline-variant text-center"><button onClick={() => void loadMore()} disabled={isLoadingMore} className="text-primary font-semibold text-sm">{isLoadingMore ? 'Loading...' : 'Load more Alumni'}</button></div>}
          </section>
        )}
      </main>
    </div>
  );
}
