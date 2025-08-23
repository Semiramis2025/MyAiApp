import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ActivityTracker() {
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [activityType, setActivityType] = useState("hiking");
  const [duration, setDuration] = useState("150");
  const [temperature, setTemperature] = useState("28");

  // Mock data - in real app this would come from API/state
  const currentActivity = {
    type: "Hiking",
    duration: "2h 30m",
    icon: "fas fa-hiking",
    extraNeeded: 500,
  };

  const weatherAlert = {
    temperature: 28,
    condition: "Hot Weather Alert",
    recommendation: "Increase intake by 20%",
    icon: "fas fa-sun",
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Activity Tracking</h3>
        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogTrigger asChild>
            <Button
              size="sm"
              variant="ghost"
              className="p-2 h-8 w-8"
              data-testid="button-edit-activity"
              aria-label="Edit activity settings"
            >
              <i className="fas fa-edit text-sm" aria-hidden="true" />
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Edit Activity</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="activityType">Activity Type</Label>
                <Select value={activityType} onValueChange={setActivityType}>
                  <SelectTrigger data-testid="select-activity-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hiking">Hiking</SelectItem>
                    <SelectItem value="running">Running</SelectItem>
                    <SelectItem value="cycling">Cycling</SelectItem>
                    <SelectItem value="walking">Walking</SelectItem>
                    <SelectItem value="climbing">Rock Climbing</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="duration">Duration (minutes)</Label>
                <Input
                  id="duration"
                  type="number"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  data-testid="input-duration"
                />
              </div>
              <div>
                <Label htmlFor="temperature">Temperature (°C)</Label>
                <Input
                  id="temperature"
                  type="number"
                  value={temperature}
                  onChange={(e) => setTemperature(e.target.value)}
                  data-testid="input-temperature"
                />
              </div>
              <Button 
                className="w-full" 
                onClick={() => setEditDialogOpen(false)}
                data-testid="button-save-activity"
              >
                Save Activity
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between p-4 rounded-xl bg-primary/5 border border-primary/20">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
              <i className={`${currentActivity.icon} text-primary`} aria-hidden="true" />
            </div>
            <div>
              <p className="font-semibold" data-testid="text-activity-type">
                {currentActivity.type}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-400" data-testid="text-activity-duration">
                {currentActivity.duration}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="font-semibold text-primary" data-testid="text-extra-hydration">
              +{currentActivity.extraNeeded / 1000}L
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Extra needed</p>
          </div>
        </div>

        <div className="flex items-center space-x-3 p-4 rounded-xl bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-800/30">
          <div className="w-8 h-8 bg-yellow-100 dark:bg-yellow-900/20 rounded-full flex items-center justify-center">
            <i className={`${weatherAlert.icon} text-yellow-600 dark:text-yellow-400`} aria-hidden="true" />
          </div>
          <div className="flex-1">
            <p className="font-medium text-yellow-800 dark:text-yellow-200" data-testid="text-weather-condition">
              {weatherAlert.condition}
            </p>
            <p className="text-sm text-yellow-700 dark:text-yellow-300" data-testid="text-weather-recommendation">
              {weatherAlert.temperature}°C - {weatherAlert.recommendation}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
