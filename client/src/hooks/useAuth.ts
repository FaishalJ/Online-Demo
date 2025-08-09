import { useQuery } from "@tanstack/react-query";
import type { User } from "@shared/schema";

export function useAuth() {
  const { data: user, isLoading, error } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    retry: false,
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchInterval: false,
    // Don't refetch automatically to prevent 401 spam
    enabled: true,
  });

  // If we get a 401, we're not authenticated - don't treat as error
  const isAuthenticatedUser = !!user && !error?.message?.includes("401");

  return {
    user: isAuthenticatedUser ? user : null,
    isLoading,
    isAuthenticated: isAuthenticatedUser,
  };
}
