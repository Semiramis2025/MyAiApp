import { useState, useEffect } from "react";
import { useHydrationData } from "@/hooks/use-hydration";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export default function EmergencyAlert() {
  const [showAlert, setShowAlert] = useState(false);
  const { data: hydrationData } = useHydrationData();

  useEffect(() => {
    // Check for dehydration risk every minute
    const checkDehydrationRisk = () => {
      if (!hydrationData?.intakes?.length) return;

      const lastIntake = hydrationData.intakes[0];
      if (!lastIntake?.timestamp) return;

      const timeSinceLastIntake = Date.now() - new Date(lastIntake.timestamp).getTime();
      const threeHoursInMs = 3 * 60 * 60 * 1000;

      // Show alert if no water intake in last 3 hours
      if (timeSinceLastIntake > threeHoursInMs && !showAlert) {
        setShowAlert(true);
      }
    };

    const interval = setInterval(checkDehydrationRisk, 60000); // Check every minute
    checkDehydrationRisk(); // Check immediately

    return () => clearInterval(interval);
  }, [hydrationData, showAlert]);

  const handleDrinkWaterNow = () => {
    setShowAlert(false);
    // In a real app, this might trigger the quick add dialog
    // or navigate to the home page
  };

  const handleDismiss = () => {
    setShowAlert(false);
  };

  return (
    <Dialog open={showAlert} onOpenChange={setShowAlert}>
      <DialogContent 
        className="sm:max-w-sm border-2 border-red-500 dark:border-red-400"
        data-testid="dialog-emergency-alert"
        aria-labelledby="alert-title"
      >
        <div className="text-center mb-4">
          <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-exclamation-triangle text-3xl text-red-500" aria-hidden="true" />
          </div>
          <h2 
            id="alert-title" 
            className="text-xl font-bold text-red-500 mb-2"
            data-testid="text-alert-title"
          >
            Dehydration Alert!
          </h2>
          <p 
            className="text-slate-600 dark:text-slate-400"
            data-testid="text-alert-description"
          >
            You haven't had water in over 3 hours during active outdoor conditions.
          </p>
        </div>
        
        <div className="space-y-3">
          <Button
            className="w-full bg-red-500 hover:bg-red-600 text-white font-semibold"
            onClick={handleDrinkWaterNow}
            data-testid="button-drink-water-now"
            aria-label="Acknowledge alert and log water intake"
          >
            <i className="fas fa-tint mr-2" aria-hidden="true" />
            Drink Water Now
          </Button>
          
          <Button
            variant="outline"
            className="w-full"
            onClick={handleDismiss}
            data-testid="button-dismiss-alert"
            aria-label="Dismiss emergency alert"
          >
            Dismiss
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
