import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { usePWA } from "@/hooks/use-pwa";
import Home from "@/pages/home";
import Stats from "@/pages/stats";
import Goals from "@/pages/goals";
import Profile from "@/pages/profile";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/stats" component={Stats} />
      <Route path="/goals" component={Goals} />
      <Route path="/profile" component={Profile} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  // Initialize PWA hooks
  const { requestNotificationPermission } = usePWA();

  // Handle URL shortcuts from PWA
  const urlParams = new URLSearchParams(window.location.search);
  const action = urlParams.get('action');

  if (action === 'quick-add') {
    // Handle quick-add water shortcut
    localStorage.setItem('pwa-quick-add', 'true');
  } else if (action === 'voice') {
    // Handle voice input shortcut
    localStorage.setItem('pwa-voice-input', 'true');
  }

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
