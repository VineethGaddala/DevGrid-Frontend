import apiClient from './auth';
import type { PushSubscriptionResponse, VapidPublicKeyResponse } from '../types/push';

const PUSH_SUBSCRIPTION_KEY = 'devgrid_push_subscription_id';

const urlBase64ToUint8Array = (value: string) => {
  const padding = '='.repeat((4 - (value.length % 4)) % 4);
  const base64 = (value + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = window.atob(base64);
  return Uint8Array.from([...raw].map((character) => character.charCodeAt(0)));
};

export const pushNotificationsSupported = () =>
  'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

export const getPushEnabled = async () => {
  if (!pushNotificationsSupported() || Notification.permission !== 'granted') return false;
  const registration = await navigator.serviceWorker.getRegistration('/');
  return Boolean(await registration?.pushManager.getSubscription());
};

export const enablePushNotifications = async () => {
  if (!pushNotificationsSupported()) throw new Error('This browser does not support Web Push.');

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') throw new Error('Notification permission was not granted.');

  const [{ data }, registration] = await Promise.all([
    apiClient.get<VapidPublicKeyResponse>('/push/public-key'),
    navigator.serviceWorker.register('/sw.js'),
  ]);
  await navigator.serviceWorker.ready;

  const existing = await registration.pushManager.getSubscription();
  const subscription = existing ?? await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(data.publicKey),
  });

  const response = await apiClient.post<PushSubscriptionResponse>('/push/subscriptions', {
    subscription: subscription.toJSON(),
  });
  localStorage.setItem(PUSH_SUBSCRIPTION_KEY, response.data.id);
  return response.data.id;
};

export const disablePushNotifications = async () => {
  const registration = await navigator.serviceWorker.getRegistration('/');
  const subscription = await registration?.pushManager.getSubscription();
  const subscriptionId = localStorage.getItem(PUSH_SUBSCRIPTION_KEY);

  if (subscriptionId) {
    try {
      await apiClient.delete(`/push/subscriptions/${subscriptionId}`);
    } finally {
      localStorage.removeItem(PUSH_SUBSCRIPTION_KEY);
    }
  }
  if (subscription) await subscription.unsubscribe();
  await apiClient.patch('/notifications/preferences', { pushEnabled: false });
};
