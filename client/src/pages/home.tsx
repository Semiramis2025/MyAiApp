import { useTheme } from "@/components/theme-provider";
import HydrationProgress from "@/components/hydration-progress";
import QuickAddButtons from "@/components/quick-add-buttons";
import ActivityTracker from "@/components/activity-tracker";
import RecentIntake from "@/components/recent-intake";
import ReminderSettings from "@/components/reminder-settings";
import ExportData from "@/components/export-data";
import BottomNavigation from "@/components/bottom-navigation";
import EmergencyAlert from "@/components/emergency-alert";
import PWAInstallPrompt from "@/components/pwa-install-prompt";
import OfflineIndicator from "@/components/offline-indicator";
import NotificationManager from "@/components/notification-manager";
import { Button } from "@/components/ui/button";

export default function Home() {
  const { setHighContrast, highContrast } = useTheme();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-20">
      <OfflineIndicator />
      <header className="bg-white dark:bg-slate-800 shadow-sm border-b border-slate-200 dark:border-slate-700 sticky top-0 z-30">
        <div className="max-w-md mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <i className="fas fa-tint text-white text-sm" aria-hidden="true" />
              </div>
              <h1 className="text-xl font-bold text-primary">HydroTracker</h1>
            </div>
            <div className="flex items-center space-x-2">
              <PWAInstallPrompt />
              <Button
                size="sm"
                variant="ghost"
                className="p-3 h-auto"
                onClick={() => setHighContrast(!highContrast)}
                data-testid="button-toggle-contrast"
                aria-label="Toggle high contrast mode"
              >
                <i className="fas fa-eye text-slate-600 dark:text-slate-300" aria-hidden="true" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="p-3 h-auto"
                data-testid="button-settings"
                aria-label="Open settings"
              >
                <i className="fas fa-cog text-slate-600 dark:text-slate-300" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-6 space-y-6">
        <HydrationProgress />
        <QuickAddButtons />
        <ActivityTracker />
        <RecentIntake />
        <ReminderSettings />
        <ExportData />
      </main>

      <BottomNavigation />
      <EmergencyAlert />
      <NotificationManager />
    </div>
  );
}
