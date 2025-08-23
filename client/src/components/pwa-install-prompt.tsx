import { useState, useEffect } from 'react';
import { usePWA } from '@/hooks/use-pwa';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

export default function PWAInstallPrompt() {
  const [showPrompt, setShowPrompt] = useState(false);
  const { isInstallable, isInstalled, installApp } = usePWA();

  // Auto-show prompt after 30 seconds if installable and not installed
  useEffect(() => {
    if (isInstallable && !isInstalled) {
      const timer = setTimeout(() => {
        setShowPrompt(true);
      }, 30000); // 30 seconds

      return () => clearTimeout(timer);
    }
  }, [isInstallable, isInstalled]);

  const handleInstall = async () => {
    const success = await installApp();
    if (success) {
      setShowPrompt(false);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    // Don't show again for this session
    sessionStorage.setItem('pwa-prompt-dismissed', 'true');
  };

  // Don't show if already installed or dismissed this session
  if (isInstalled || sessionStorage.getItem('pwa-prompt-dismissed')) {
    return null;
  }

  return (
    <>
      {/* Install Button in Header */}
      {isInstallable && !showPrompt && (
        <Button
          size="sm"
          variant="ghost"
          className="p-3 h-auto"
          onClick={() => setShowPrompt(true)}
          data-testid="button-install-app"
          aria-label="Install HydroTracker app"
        >
          <i className="fas fa-download text-slate-600 dark:text-slate-300" aria-hidden="true" />
        </Button>
      )}

      {/* Install Dialog */}
      <Dialog open={showPrompt && isInstallable} onOpenChange={setShowPrompt}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader className="text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-mobile-alt text-2xl text-primary" aria-hidden="true" />
            </div>
            <DialogTitle className="text-xl">Install HydroTracker</DialogTitle>
            <DialogDescription className="text-base">
              Get instant access to your hydration tracker. Install the app for the best experience during your outdoor adventures.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            <div className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
              <div className="flex items-center space-x-3">
                <i className="fas fa-bolt text-primary" aria-hidden="true" />
                <span>Faster loading and offline access</span>
              </div>
              <div className="flex items-center space-x-3">
                <i className="fas fa-bell text-primary" aria-hidden="true" />
                <span>Hydration reminders even when browser is closed</span>
              </div>
              <div className="flex items-center space-x-3">
                <i className="fas fa-home text-primary" aria-hidden="true" />
                <span>Add to home screen like a native app</span>
              </div>
              <div className="flex items-center space-x-3">
                <i className="fas fa-shield-alt text-primary" aria-hidden="true" />
                <span>Works in remote areas with poor connectivity</span>
              </div>
            </div>
            
            <div className="flex space-x-3 pt-2">
              <Button
                variant="outline"
                onClick={handleDismiss}
                className="flex-1"
                data-testid="button-dismiss-install"
              >
                Maybe Later
              </Button>
              <Button
                onClick={handleInstall}
                className="flex-1 bg-primary hover:bg-primary/90"
                data-testid="button-confirm-install"
              >
                <i className="fas fa-download mr-2" aria-hidden="true" />
                Install App
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}