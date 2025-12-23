// PWA utilities for Money Trackr

let deferredPrompt: BeforeInstallPromptEvent | null = null;

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

// Register service worker
export async function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/',
      });
      console.log('Service Worker registered:', registration.scope);
      return registration;
    } catch (error) {
      console.error('Service Worker registration failed:', error);
    }
  }
  return null;
}

// Handle install prompt
export function setupInstallPrompt() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e as BeforeInstallPromptEvent;
    console.log('Install prompt ready');
  });
}

// Show install prompt
export async function showInstallPrompt(): Promise<boolean> {
  if (!deferredPrompt) {
    console.log('No install prompt available');
    return false;
  }

  await deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  deferredPrompt = null;
  
  return outcome === 'accepted';
}

// Check if app is installed
export function isAppInstalled(): boolean {
  return window.matchMedia('(display-mode: standalone)').matches ||
         (window.navigator as any).standalone === true;
}

// Check if install prompt is available
export function isInstallPromptAvailable(): boolean {
  return deferredPrompt !== null;
}

// Request notification permission
export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!('Notification' in window)) {
    console.log('Notifications not supported');
    return 'denied';
  }

  const permission = await Notification.requestPermission();
  console.log('Notification permission:', permission);
  return permission;
}

// Show local notification
export function showNotification(title: string, options?: NotificationOptions) {
  if (Notification.permission === 'granted') {
    new Notification(title, {
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      ...options,
    });
  }
}

// Schedule daily reminder
export function scheduleDailyReminder() {
  // Check if we should show reminder (e.g., at 8 PM if user hasn't logged expenses today)
  const now = new Date();
  const reminderHour = 20; // 8 PM
  
  if (now.getHours() === reminderHour) {
    showNotification('Time to log your expenses!', {
      body: 'Don\'t forget to track your spending for today.',
      tag: 'daily-reminder',
    });
  }
}

// Show monthly summary notification
export function showMonthlySummary(income: number, expenses: number) {
  const balance = income - expenses;
  const message = balance >= 0
    ? `Great job! You saved ৳${balance.toLocaleString()} this month.`
    : `You overspent by ৳${Math.abs(balance).toLocaleString()} this month.`;

  showNotification('Monthly Summary', {
    body: message,
    tag: 'monthly-summary',
  });
}

// Initialize PWA features
export function initializePWA() {
  if (typeof window === 'undefined') return;
  
  registerServiceWorker();
  setupInstallPrompt();
  
  // Log app installation
  window.addEventListener('appinstalled', () => {
    console.log('Money Trackr was installed');
    deferredPrompt = null;
  });
}
