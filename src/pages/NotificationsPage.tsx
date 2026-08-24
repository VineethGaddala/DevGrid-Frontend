import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import apiClient from '../utils/auth';
import type { DevGridNotification, NotificationPreferences, NotificationsResponse } from '../types/peer';
import {
  disablePushNotifications,
  enablePushNotifications,
  getPushEnabled,
  pushNotificationsSupported,
} from '../utils/pushNotifications';

const minutesToTime = (minutes: number | null) => {
  if (minutes === null) return '';
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
};

const timeToMinutes = (value: string) => {
  if (!value) return null;
  const [hours, minutes] = value.split(':').map(Number);
  return hours * 60 + minutes;
};

export default function NotificationsPage() {
  const [items, setItems] = useState<DevGridNotification[]>([]);
  const [preferences, setPreferences] = useState<NotificationPreferences | null>(null);
  const [pushEnabled, setPushEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void Promise.all([
      apiClient.get<NotificationsResponse>('/notifications'),
      getPushEnabled(),
    ])
      .then(([response, enabled]) => {
        if (!active) return;
        setItems(response.data.items);
        setPreferences(response.data.preferences);
        setPushEnabled(enabled);
      })
      .catch(() => {
        if (active) setMessage('Could not load notification settings.');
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

  const savePreferences = async () => {
    if (!preferences) return;
    setIsSaving(true);
    try {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
      const { data } = await apiClient.patch<NotificationPreferences>('/notifications/preferences', {
        ...preferences,
        timezone,
      });
      setPreferences(data);
      setMessage('Notification preferences saved.');
    } catch {
      setMessage('Could not save notification preferences.');
    } finally {
      setIsSaving(false);
    }
  };

  const togglePush = async () => {
    setIsSaving(true);
    try {
      if (pushEnabled) await disablePushNotifications();
      else await enablePushNotifications();
      setPushEnabled(!pushEnabled);
      if (preferences) setPreferences({ ...preferences, pushEnabled: !pushEnabled });
      setMessage(`Browser notifications ${pushEnabled ? 'disabled' : 'enabled'}.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not update Web Push.');
    } finally {
      setIsSaving(false);
    }
  };

  const updatePreference = (key: keyof NotificationPreferences, value: boolean | number | null) => {
    setPreferences((current) => current ? { ...current, [key]: value } : current);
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
        {isLoading || !preferences ? (
          <div className="py-20 text-center text-body-gray">Loading notifications...</div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-7">
            <section className="lg:col-span-3 rounded-card border border-outline-variant bg-surface-container-lowest overflow-hidden">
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

            <section className="lg:col-span-2 rounded-card border border-outline-variant bg-surface-container-lowest p-5 space-y-5 h-fit">
              <h2 className="font-headline-h3 text-xl">Preferences</h2>
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-outline-variant">
                <div><strong className="block text-sm">Browser Push</strong><span className="text-xs text-body-gray">Important events only</span></div>
                <button
                  onClick={() => void togglePush()}
                  disabled={isSaving || !pushNotificationsSupported()}
                  className="px-3 py-2 rounded-input border border-primary text-primary text-sm font-semibold disabled:opacity-50"
                >
                  {pushEnabled ? 'Disable' : 'Enable'}
                </button>
              </div>
              {([
                ['cheersPush', 'Cheers'],
                ['milestonesPush', 'Technology milestones'],
                ['digestPush', 'Weekly digest'],
              ] as const).map(([key, label]) => (
                <label key={key} className="flex items-center justify-between text-sm">
                  {label}
                  <input type="checkbox" checked={preferences[key]} onChange={(event) => updatePreference(key, event.target.checked)} />
                </label>
              ))}
              <div className="pt-4 border-t border-outline-variant">
                <span className="block text-sm font-semibold mb-2">Quiet hours</span>
                <div className="grid grid-cols-2 gap-3">
                  <label className="text-xs text-body-gray">From
                    <input type="time" value={minutesToTime(preferences.quietHoursStart)} onChange={(event) => updatePreference('quietHoursStart', timeToMinutes(event.target.value))} className="mt-1 w-full rounded-input" />
                  </label>
                  <label className="text-xs text-body-gray">Until
                    <input type="time" value={minutesToTime(preferences.quietHoursEnd)} onChange={(event) => updatePreference('quietHoursEnd', timeToMinutes(event.target.value))} className="mt-1 w-full rounded-input" />
                  </label>
                </div>
              </div>
              <button onClick={() => void savePreferences()} disabled={isSaving} className="w-full bg-primary text-on-primary rounded-input px-4 py-2.5 font-semibold disabled:opacity-60">
                {isSaving ? 'Saving...' : 'Save preferences'}
              </button>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
