import { usePWA } from '@/hooks/use-pwa';

export default function OfflineIndicator() {
  const { isOnline } = usePWA();

  if (isOnline) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-yellow-500 text-white px-4 py-2 text-center text-sm font-medium">
      <div className="flex items-center justify-center space-x-2">
        <i className="fas fa-wifi-slash" aria-hidden="true" />
        <span>You're offline. Data will sync when connection returns.</span>
      </div>
    </div>
  );
}