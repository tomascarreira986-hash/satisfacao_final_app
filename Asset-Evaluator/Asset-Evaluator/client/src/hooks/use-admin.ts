import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

export function useAdminLogin() {
  const [_, setLocation] = useLocation();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (password: string) => {
      const res = await fetch(api.admin.login.path, {
        method: api.admin.login.method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      if (!res.ok) {
        if (res.status === 401) throw new Error("Invalid password");
        throw new Error("Login failed");
      }

      return api.admin.login.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      toast({
        title: "Welcome Back",
        description: "Logged in successfully.",
      });
      setLocation("/admin/dashboard");
    },
    onError: (error) => {
      toast({
        title: "Access Denied",
        description: error.message,
        variant: "destructive",
      });
    }
  });
}
