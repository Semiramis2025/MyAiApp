import { useLocation, Link } from "wouter";

const navItems = [
  { 
    path: "/", 
    label: "Home", 
    icon: "fas fa-home",
    testId: "nav-home"
  },
  { 
    path: "/stats", 
    label: "Stats", 
    icon: "fas fa-chart-line",
    testId: "nav-stats"
  },
  { 
    path: "/goals", 
    label: "Goals", 
    icon: "fas fa-target",
    testId: "nav-goals"
  },
  { 
    path: "/profile", 
    label: "Profile", 
    icon: "fas fa-user",
    testId: "nav-profile"
  },
];

export default function BottomNavigation() {
  const [location] = useLocation();

  return (
    <nav 
      className="fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 pb-safe z-40"
      role="navigation" 
      aria-label="Main navigation"
    >
      <div className="max-w-md mx-auto px-4">
        <div className="flex items-center justify-around py-3">
          {navItems.map((item) => {
            const isActive = location === item.path;
            
            return (
              <Link key={item.path} href={item.path}>
                <button
                  className={`flex flex-col items-center space-y-1 p-3 rounded-xl focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors ${
                    isActive
                      ? "text-primary bg-primary/10"
                      : "text-slate-600 dark:text-slate-400 hover:text-primary focus:text-primary"
                  }`}
                  data-testid={item.testId}
                  aria-label={`${item.label} tab${isActive ? " - current page" : ""}`}
                  aria-current={isActive ? "page" : undefined}
                >
                  <i className={`${item.icon} text-lg`} aria-hidden="true" />
                  <span className={`text-xs ${isActive ? "font-medium" : ""}`}>
                    {item.label}
                  </span>
                </button>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
