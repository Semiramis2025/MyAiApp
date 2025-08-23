import { useUser, useUpdateUser } from "@/hooks/use-hydration";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

export default function ReminderSettings() {
  const { data: user, isLoading } = useUser();
  const updateUserMutation = useUpdateUser();
  const { toast } = useToast();

  const handleReminderIntervalChange = async (value: string) => {
    const interval = parseInt(value);
    try {
      await updateUserMutation.mutateAsync({ reminderInterval: interval });
      toast({
        title: "Settings updated",
        description: `Reminder interval set to ${interval} minutes.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update reminder settings.",
        variant: "destructive",
      });
    }
  };

  const handleSmartRemindersChange = async (enabled: boolean) => {
    try {
      await updateUserMutation.mutateAsync({ smartReminders: enabled });
      toast({
        title: "Settings updated",
        description: `Smart reminders ${enabled ? "enabled" : "disabled"}.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update smart reminders setting.",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between mb-4">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-6 w-11" />
        </div>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Skeleton className="h-4 w-32 mb-1" />
              <Skeleton className="h-3 w-40" />
            </div>
            <Skeleton className="h-10 w-24" />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <Skeleton className="h-4 w-28 mb-1" />
              <Skeleton className="h-3 w-44" />
            </div>
            <Skeleton className="h-6 w-11" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Reminders</h3>
        <div className="flex items-center">
          <Switch
            checked={user?.reminderInterval !== 0}
            onCheckedChange={(checked) => {
              const interval = checked ? 60 : 0;
              handleReminderIntervalChange(interval.toString());
            }}
            disabled={updateUserMutation.isPending}
            data-testid="switch-reminders-enabled"
            aria-label="Enable reminders"
          />
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium">Reminder Interval</p>
            <p className="text-sm text-slate-600 dark:text-slate-400">How often to remind you</p>
          </div>
          <Select
            value={user?.reminderInterval?.toString() || "60"}
            onValueChange={handleReminderIntervalChange}
            disabled={updateUserMutation.isPending || user?.reminderInterval === 0}
          >
            <SelectTrigger className="w-24" data-testid="select-reminder-interval">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="30">30 min</SelectItem>
              <SelectItem value="60">1 hour</SelectItem>
              <SelectItem value="120">2 hours</SelectItem>
              <SelectItem value="180">3 hours</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium">Smart Reminders</p>
            <p className="text-sm text-slate-600 dark:text-slate-400">Based on activity & weather</p>
          </div>
          <Switch
            checked={user?.smartReminders || false}
            onCheckedChange={handleSmartRemindersChange}
            disabled={updateUserMutation.isPending}
            data-testid="switch-smart-reminders"
            aria-label="Enable smart reminders"
          />
        </div>
      </div>
    </div>
  );
}
