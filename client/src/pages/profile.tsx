import BottomNavigation from "@/components/bottom-navigation";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

export default function Profile() {
  const { theme, setTheme, highContrast, setHighContrast } = useTheme();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-20">
      <header className="bg-white dark:bg-slate-800 shadow-sm border-b border-slate-200 dark:border-slate-700 sticky top-0 z-30">
        <div className="max-w-md mx-auto px-4 py-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
              <i className="fas fa-user text-white text-sm" aria-hidden="true" />
            </div>
            <h1 className="text-xl font-bold text-primary">Profile</h1>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-6 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-3">
              <i className="fas fa-user-circle text-primary" aria-hidden="true" />
              <span>Adventurer Profile</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                <i className="fas fa-hiking text-2xl text-primary" aria-hidden="true" />
              </div>
              <h3 className="font-semibold text-lg">Outdoor Enthusiast</h3>
              <p className="text-slate-600 dark:text-slate-400">adventurer@example.com</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-3">
              <i className="fas fa-accessibility text-primary" aria-hidden="true" />
              <span>Accessibility Settings</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label>High Contrast Mode</Label>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Improve visibility with higher contrast colors
                </p>
              </div>
              <Switch
                checked={highContrast}
                onCheckedChange={setHighContrast}
                data-testid="switch-high-contrast"
                aria-label="Toggle high contrast mode"
              />
            </div>

            <div className="space-y-3">
              <Label>Theme</Label>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  variant={theme === "light" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTheme("light")}
                  data-testid="button-theme-light"
                  className="flex flex-col items-center p-3 h-auto"
                >
                  <i className="fas fa-sun mb-1" aria-hidden="true" />
                  <span className="text-xs">Light</span>
                </Button>
                <Button
                  variant={theme === "dark" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTheme("dark")}
                  data-testid="button-theme-dark"
                  className="flex flex-col items-center p-3 h-auto"
                >
                  <i className="fas fa-moon mb-1" aria-hidden="true" />
                  <span className="text-xs">Dark</span>
                </Button>
                <Button
                  variant={theme === "system" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTheme("system")}
                  data-testid="button-theme-system"
                  className="flex flex-col items-center p-3 h-auto"
                >
                  <i className="fas fa-desktop mb-1" aria-hidden="true" />
                  <span className="text-xs">System</span>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-3">
              <i className="fas fa-info-circle text-primary" aria-hidden="true" />
              <span>About</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-semibold mb-2">HydroTracker v1.0</h4>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Your companion for staying hydrated during outdoor adventures. 
                Track water intake, set goals, and receive smart reminders based on your activity.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-2">Accessibility Features</h4>
              <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-1">
                <li>• High contrast mode for visual impairments</li>
                <li>• Screen reader compatibility with ARIA labels</li>
                <li>• Voice input for hands-free logging</li>
                <li>• Large touch targets for motor accessibility</li>
                <li>• Keyboard navigation support</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </main>

      <BottomNavigation />
    </div>
  );
}
