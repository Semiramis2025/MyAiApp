import { useEffect } from 'react';
import { usePWA } from '@/hooks/use-pwa';
import { useUser } from '@/hooks/use-hydration';

export default function NotificationManager() {
  const { requestNotificationPermission, showNotification } = usePWA();
  const { data: user } = useUser();

  useEffect(() => {
    // Request notification permission on first load
    if (user?.smartReminders && Notification.permission === 'default') {
      requestNotificationPermission();
    }
  }, [user?.smartReminders, requestNotificationPermission]);

  useEffect(() => {
    if (!user?.reminderInterval || user.reminderInterval === 0) return;

    // Set up reminder notifications
    const interval = setInterval(() => {
      if (Notification.permission === 'granted') {
        showNotification('💧 Hydration Reminder', {
          body: 'Time to drink some water! Stay hydrated during your adventure.',
          tag: 'hydration-reminder',
          requireInteraction: false,
          actions: [
            {
              action: 'quick-add',
              title: 'Quick Add Water'
            }
          ]
        });
      }
    }, user.reminderInterval * 60 * 1000); // Convert minutes to milliseconds

    return () => clearInterval(interval);
  }, [user?.reminderInterval, showNotification]);

  return null; // This component doesn't render anything
}