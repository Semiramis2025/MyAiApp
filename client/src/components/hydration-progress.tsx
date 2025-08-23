import { useHydrationData, useUser } from "@/hooks/use-hydration";
import { Skeleton } from "@/components/ui/skeleton";

export default function HydrationProgress() {
  const { data: hydrationData, isLoading: hydrationLoading } = useHydrationData();
  const { data: user, isLoading: userLoading } = useUser();

  if (hydrationLoading || userLoading) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
        <div className="text-center mb-6">
          <Skeleton className="h-8 w-48 mx-auto mb-2" />
          <Skeleton className="h-4 w-32 mx-auto" />
        </div>
        <div className="flex justify-center mb-6">
          <Skeleton className="w-32 h-32 rounded-full" />
        </div>
        <div className="space-y-3 mb-6">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
        </div>
        <div className="text-center">
          <Skeleton className="h-8 w-40 mx-auto" />
        </div>
      </div>
    );
  }

  const currentAmount = hydrationData?.totalAmount || 0;
  const goalAmount = user?.dailyGoal || 2500;
  const percentage = Math.min((currentAmount / goalAmount) * 100, 100);
  const remaining = Math.max(goalAmount - currentAmount, 0);

  // Calculate stroke-dashoffset for progress circle
  const circumference = 2 * Math.PI * 56; // radius = 56
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const getHydrationStatus = () => {
    if (percentage >= 100) return { text: "Goal Achieved!", color: "success" };
    if (percentage >= 75) return { text: "Almost There!", color: "primary" };
    if (percentage >= 50) return { text: "Good Progress", color: "primary" };
    if (percentage >= 25) return { text: "Need More Water", color: "warning" };
    return { text: "Start Drinking!", color: "danger" };
  };

  const status = getHydrationStatus();

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold mb-2">Daily Hydration</h2>
        <p className="text-slate-600 dark:text-slate-400">Today's Progress</p>
      </div>

      <div className="relative flex items-center justify-center mb-6">
        <svg className="transform -rotate-90 w-32 h-32" aria-hidden="true">
          <circle 
            cx="64" 
            cy="64" 
            r="56" 
            stroke="currentColor" 
            strokeWidth="8" 
            fill="none" 
            className="text-slate-200 dark:text-slate-600"
          />
          <circle 
            cx="64" 
            cy="64" 
            r="56" 
            stroke="hsl(var(--primary))" 
            strokeWidth="8" 
            fill="none" 
            strokeLinecap="round" 
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-500"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-primary" data-testid="text-percentage">
            {Math.round(percentage)}%
          </span>
          <span className="text-sm text-slate-600 dark:text-slate-400">Complete</span>
        </div>
      </div>

      <div className="space-y-3 mb-6">
        <div className="flex justify-between items-center">
          <span className="text-slate-600 dark:text-slate-400">Current</span>
          <span className="font-semibold" data-testid="text-current">
            {(currentAmount / 1000).toFixed(1)}L
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-600 dark:text-slate-400">Goal</span>
          <span className="font-semibold" data-testid="text-goal">
            {(goalAmount / 1000).toFixed(1)}L
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-600 dark:text-slate-400">Remaining</span>
          <span className="font-semibold text-primary" data-testid="text-remaining">
            {(remaining / 1000).toFixed(1)}L
          </span>
        </div>
      </div>

      <div className="text-center">
        <span 
          className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${
            status.color === "success" 
              ? "bg-green-100 text-green-800 border border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800"
              : status.color === "warning"
              ? "bg-yellow-100 text-yellow-800 border border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800"
              : status.color === "danger"
              ? "bg-red-100 text-red-800 border border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800"
              : "bg-blue-100 text-blue-800 border border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800"
          }`}
          data-testid="status-hydration"
        >
          {status.color === "warning" && (
            <i className="fas fa-exclamation-triangle mr-2" aria-hidden="true" />
          )}
          {status.color === "danger" && (
            <i className="fas fa-tint mr-2" aria-hidden="true" />
          )}
          {status.color === "success" && (
            <i className="fas fa-check-circle mr-2" aria-hidden="true" />
          )}
          {status.text}
        </span>
      </div>
    </div>
  );
}
