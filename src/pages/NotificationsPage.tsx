import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import apiClient from '../utils/auth';
import type { DevGridNotification, NotificationsResponse } from '../types/peer';

export default function NotificationsPage() {
  const [items, setItems] = useState<DevGridNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void apiClient.get<NotificationsResponse>('/notifications')
      .then((response) => {
        if (!active) return;
        setItems(response.data.items);
      })
      .catch(() => {
        if (active) setMessage('Could not load notifications.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, []);

  const markRead = async (id: string) => {
    await apiClient.patch(`/notifications/${id}/read`);
    setItems((current) => current.map((item) => item.id === id ? { ...item, readAt: new Date().toISOString() } : item));
  };

  return (
    <div className="min-h-screen bg-background text-on-surface pb-24 md:pb-10">
      <Header />
      <main className="max-w-5xl mx-auto px-gutter-mobile md:px-gutter-desktop pt-24 space-y-8">
        <div>
          <p className="font-label-caps text-label-caps text-primary uppercase">Stay informed</p>
          <h1 className="text-headline-h2 text-heading-gray mt-2">Notifications</h1>
        </div>
        {message && <div className="rounded-card bg-surface-container-low p-4 text-sm">{message}</div>}
        {isLoading ? (
          <div className="py-20 text-center text-body-gray">Loading notifications...</div>
        ) : (
          <div className="mx-auto max-w-3xl">
            <section className="rounded-card border border-outline-variant bg-surface-container-lowest overflow-hidden">
              <div className="p-5 border-b border-outline-variant"><h2 className="font-headline-h3 text-xl">Inbox</h2></div>
              <div className="divide-y divide-outline-variant">
                {items.length === 0 && <div className="p-10 text-center text-body-gray">No notifications yet.</div>}
                {items.map((item) => (
                  <Link
                    key={item.id}
                    to={item.targetUrl || '/notifications'}
                    onClick={() => void markRead(item.id)}
                    className={`block p-5 hover:bg-surface-container-low ${item.readAt ? '' : 'bg-primary/5'}`}
                  >
                    <div className="flex gap-3">
                      <span className={`material-symbols-outlined ${item.readAt ? 'text-on-surface-variant' : 'text-primary'}`}>notifications</span>
                      <div>
                        <strong className="text-sm">{item.title}</strong>
                        <p className="text-sm text-body-gray mt-1">{item.body}</p>
                        <time className="text-xs text-body-gray mt-2 block">{new Date(item.createdAt).toLocaleString()}</time>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
