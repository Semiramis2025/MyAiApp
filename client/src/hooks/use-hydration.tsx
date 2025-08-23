import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { WaterIntake, User } from "@shared/schema";

export function useHydrationData() {
  return useQuery<{ intakes: WaterIntake[]; totalAmount: number }>({
    queryKey: ["/api/water-intake/today"],
  });
}

export function useRecentIntakes() {
  return useQuery<WaterIntake[]>({
    queryKey: ["/api/water-intake/recent"],
  });
}

export function useUser() {
  return useQuery<User>({
    queryKey: ["/api/user"],
  });
}

export function useAddWaterIntake() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: { amount: number; type: string }) => {
      const res = await apiRequest("POST", "/api/water-intake", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/water-intake/today"] });
      queryClient.invalidateQueries({ queryKey: ["/api/water-intake/recent"] });
    },
  });
}

export function useRemoveWaterIntake() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("DELETE", `/api/water-intake/${id}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/water-intake/today"] });
      queryClient.invalidateQueries({ queryKey: ["/api/water-intake/recent"] });
    },
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: Partial<User>) => {
      const res = await apiRequest("PATCH", "/api/user", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
    },
  });
}

export function useExportData() {
  return useMutation({
    mutationFn: async (params: { startDate?: string; endDate?: string } = {}) => {
      const searchParams = new URLSearchParams(params);
      const res = await fetch(`/api/water-intake/export?${searchParams}`);
      if (!res.ok) throw new Error("Export failed");
      
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "hydration-data.csv";
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      return { success: true };
    },
  });
}
