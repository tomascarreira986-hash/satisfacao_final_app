import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertFeedback } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

// POST /api/feedback
export function useSubmitFeedback() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertFeedback) => {
      const res = await fetch(api.feedback.create.path, {
        method: api.feedback.create.method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      
      if (!res.ok) {
        throw new Error('Failed to submit feedback');
      }
      
      return api.feedback.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.feedback.stats.path] });
      queryClient.invalidateQueries({ queryKey: [api.feedback.list.path] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    }
  });
}

// GET /api/stats
export function useFeedbackStats() {
  return useQuery({
    queryKey: [api.feedback.stats.path],
    queryFn: async () => {
      const res = await fetch(api.feedback.stats.path, { credentials: 'include' });
      if (res.status === 401) throw new Error("Unauthorized");
      if (!res.ok) throw new Error("Failed to fetch stats");
      return api.feedback.stats.responses[200].parse(await res.json());
    },
    refetchInterval: 30000, // Refresh stats every 30s
  });
}

// GET /api/feedback
export function useFeedbackList() {
  return useQuery({
    queryKey: [api.feedback.list.path],
    queryFn: async () => {
      const res = await fetch(api.feedback.list.path, { credentials: 'include' });
      if (res.status === 401) throw new Error("Unauthorized");
      if (!res.ok) throw new Error("Failed to fetch feedback list");
      return api.feedback.list.responses[200].parse(await res.json());
    },
  });
}
