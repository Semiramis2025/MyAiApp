import { useState } from "react";
import { useExportData } from "@/hooks/use-hydration";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { subDays, subMonths, startOfDay, endOfDay } from "date-fns";

export default function ExportData() {
  const exportMutation = useExportData();
  const { toast } = useToast();

  const handleExport = async (type: "week" | "month" | "custom") => {
    try {
      let startDate: Date;
      let endDate: Date = endOfDay(new Date());

      switch (type) {
        case "week":
          startDate = startOfDay(subDays(new Date(), 7));
          break;
        case "month":
          startDate = startOfDay(subMonths(new Date(), 1));
          break;
        default:
          // For now, custom will export last 30 days
          // In a full implementation, this would open a date picker
          startDate = startOfDay(subDays(new Date(), 30));
          break;
      }

      await exportMutation.mutateAsync({
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      });

      toast({
        title: "Export successful",
        description: "Your hydration data has been downloaded.",
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: "Unable to export your data. Please try again.",
        variant: "destructive",
      });
    }
  };

  const exportOptions = [
    {
      key: "week" as const,
      title: "This Week",
      description: "7 days of data",
      icon: "fas fa-download",
      testId: "button-export-weekly",
    },
    {
      key: "month" as const,
      title: "This Month", 
      description: "30 days of data",
      icon: "fas fa-calendar",
      testId: "button-export-monthly",
    },
    {
      key: "custom" as const,
      title: "Custom Range",
      description: "Select date range",
      icon: "fas fa-file-export",
      testId: "button-export-custom",
    },
  ];

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
      <h3 className="text-lg font-semibold mb-4">Export Data</h3>
      <div className="space-y-3">
        {exportOptions.map((option) => (
          <Button
            key={option.key}
            variant="outline"
            className="w-full flex items-center justify-between p-4 h-auto border-2 hover:border-primary hover:bg-primary/5 focus:border-primary focus:bg-primary/5"
            onClick={() => handleExport(option.key)}
            disabled={exportMutation.isPending}
            data-testid={option.testId}
            aria-label={`Export ${option.title.toLowerCase()} hydration data`}
          >
            <div className="flex items-center space-x-3">
              <i className={`${option.icon} text-primary`} aria-hidden="true" />
              <div className="text-left">
                <p className="font-medium">{option.title}</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">{option.description}</p>
              </div>
            </div>
            <i className="fas fa-chevron-right text-slate-400" aria-hidden="true" />
          </Button>
        ))}
      </div>
    </div>
  );
}
