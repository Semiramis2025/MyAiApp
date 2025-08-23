import { useRecentIntakes, useRemoveWaterIntake } from "@/hooks/use-hydration";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";

export default function RecentIntake() {
  const { data: intakes, isLoading } = useRecentIntakes();
  const removeIntakeMutation = useRemoveWaterIntake();
  const { toast } = useToast();

  const handleRemoveIntake = async (id: string, amount: number) => {
    try {
      await removeIntakeMutation.mutateAsync(id);
      toast({
        title: "Intake removed",
        description: `Removed ${amount}ml from your daily intake.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to remove water intake.",
        variant: "destructive",
      });
    }
  };

  const getIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case "bottle":
        return "fas fa-bottle-water";
      case "mug":
      case "large cup":
        return "fas fa-mug-hot";
      case "glass":
        return "fas fa-glass-water";
      default:
        return "fas fa-tint";
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between mb-4">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-6 w-16" />
        </div>
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-700 last:border-b-0">
              <div className="flex items-center space-x-3">
                <Skeleton className="w-8 h-8 rounded-full" />
                <div>
                  <Skeleton className="h-4 w-16 mb-1" />
                  <Skeleton className="h-3 w-12" />
                </div>
              </div>
              <Skeleton className="w-8 h-8" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Recent Intake</h3>
        <Button
          variant="ghost"
          size="sm"
          className="text-primary hover:text-primary/80"
          data-testid="button-view-history"
          aria-label="View full intake history"
        >
          View All
        </Button>
      </div>

      <div className="space-y-3">
        {!intakes || intakes.length === 0 ? (
          <div className="text-center py-8 text-slate-500 dark:text-slate-400">
            <i className="fas fa-tint text-2xl mb-2" aria-hidden="true" />
            <p>No water intake recorded yet</p>
            <p className="text-sm">Use the quick add buttons above to start tracking!</p>
          </div>
        ) : (
          intakes.slice(0, 5).map((intake) => (
            <div
              key={intake.id}
              className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-700 last:border-b-0"
              data-testid={`intake-${intake.id}`}
            >
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <i className={`${getIcon(intake.type)} text-primary text-sm`} aria-hidden="true" />
                </div>
                <div>
                  <p className="font-medium" data-testid={`text-amount-${intake.id}`}>
                    {intake.amount}ml
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400" data-testid={`text-time-${intake.id}`}>
                    {formatDistanceToNow(intake.timestamp!, { addSuffix: true })}
                  </p>
                </div>
              </div>
              <Button
                size="sm"
                variant="ghost"
                className="p-2 text-slate-400 hover:text-red-500 focus:text-red-500 h-8 w-8"
                onClick={() => handleRemoveIntake(intake.id, intake.amount)}
                disabled={removeIntakeMutation.isPending}
                data-testid={`button-remove-${intake.id}`}
                aria-label="Remove this water intake entry"
              >
                <i className="fas fa-trash-alt text-sm" aria-hidden="true" />
              </Button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
