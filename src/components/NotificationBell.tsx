import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient, { useAccessToken } from '../utils/auth';
import type { UnreadNotificationCountResponse } from '../types/push';

export default function NotificationBell() {
  const token = useAccessToken();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!token) return;
    let active = true;
    const load = async () => {
      try {
        const { data } = await apiClient.get<UnreadNotificationCountResponse>('/notifications?limit=1');
        if (active) setUnreadCount(data.unreadCount);
      } catch {
        if (active) setUnreadCount(0);
      }
    };
    void load();
    const interval = window.setInterval(load, 60_000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [token]);

  if (!token) return null;

  return (
    <Link
      to="/notifications"
      aria-label={unreadCount ? `${unreadCount} unread notifications` : 'Notifications'}
      className="relative w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low"
    >
      <span className="material-symbols-outlined">notifications</span>
      {unreadCount > 0 && (
        <span className="absolute top-0 right-0 min-w-5 h-5 px-1 rounded-full bg-error text-on-error text-[10px] font-semibold flex items-center justify-center">
          {unreadCount > 99 ? '99+' : unreadCount}
        </span>
      )}
    </Link>
  );
}
