import BottomNavigation from "@/components/bottom-navigation";
import { useUser, useUpdateUser } from "@/hooks/use-hydration";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function Goals() {
  const { data: user, isLoading } = useUser();
  const updateUserMutation = useUpdateUser();
  const { toast } = useToast();
  const [dailyGoal, setDailyGoal] = useState("");

  const handleSaveGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    const goal = parseInt(dailyGoal);
    
    if (!goal || goal < 500 || goal > 10000) {
      toast({
        title: "Invalid goal",
        description: "Please enter a goal between 500ml and 10L",
        variant: "destructive",
      });
      return;
    }

    try {
      await updateUserMutation.mutateAsync({ dailyGoal: goal });
      toast({
        title: "Goal updated",
        description: `Your daily hydration goal is now ${goal}ml`,
      });
      setDailyGoal("");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update your goal",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-20">
      <header className="bg-white dark:bg-slate-800 shadow-sm border-b border-slate-200 dark:border-slate-700 sticky top-0 z-30">
        <div className="max-w-md mx-auto px-4 py-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
              <i className="fas fa-target text-white text-sm" aria-hidden="true" />
            </div>
            <h1 className="text-xl font-bold text-primary">Goals</h1>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-6 space-y-6">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
          <h2 className="text-lg font-semibold mb-4">Daily Hydration Goal</h2>
          
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : (
            <>
              <div className="text-center mb-6 p-4 bg-primary/5 rounded-xl border border-primary/20">
                <div className="text-3xl font-bold text-primary mb-2">
                  {(user?.dailyGoal || 2500) / 1000}L
                </div>
                <p className="text-slate-600 dark:text-slate-400">Current Goal</p>
              </div>

              <form onSubmit={handleSaveGoal} className="space-y-4">
                <div>
                  <Label htmlFor="dailyGoal">New Daily Goal (ml)</Label>
                  <Input
                    id="dailyGoal"
                    type="number"
                    placeholder={user?.dailyGoal?.toString() || "2500"}
                    value={dailyGoal}
                    onChange={(e) => setDailyGoal(e.target.value)}
                    min="500"
                    max="10000"
                    step="50"
                    data-testid="input-daily-goal"
                  />
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Recommended: 2000-3000ml per day
                  </p>
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={!dailyGoal || updateUserMutation.isPending}
                  data-testid="button-save-goal"
                >
                  {updateUserMutation.isPending ? "Saving..." : "Update Goal"}
                </Button>
              </form>
            </>
          )}
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
          <h3 className="text-lg font-semibold mb-4">Hydration Tips</h3>
          <div className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
            <div className="flex items-start space-x-3">
              <i className="fas fa-mountain text-primary mt-1" aria-hidden="true" />
              <p>Increase intake by 300-500ml per hour during hiking</p>
            </div>
            <div className="flex items-start space-x-3">
              <i className="fas fa-thermometer-sun text-orange-500 mt-1" aria-hidden="true" />
              <p>Add 20% more water in hot weather (25°C+)</p>
            </div>
            <div className="flex items-start space-x-3">
              <i className="fas fa-clock text-blue-500 mt-1" aria-hidden="true" />
              <p>Drink water before you feel thirsty</p>
            </div>
            <div className="flex items-start space-x-3">
              <i className="fas fa-exclamation-triangle text-yellow-500 mt-1" aria-hidden="true" />
              <p>Monitor urine color - pale yellow is optimal</p>
            </div>
          </div>
        </div>
      </main>

      <BottomNavigation />
    </div>
  );
}
