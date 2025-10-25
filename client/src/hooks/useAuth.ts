import { useQuery } from "@tanstack/react-query";
import { User } from "@shared/schema";

export function useAuth() {
  // For demo: check if user has "logged in" via landing page
  const demoLoggedIn = typeof window !== 'undefined' && sessionStorage.getItem('demo-logged-in') === 'true';

  // In demo mode, skip the API call and return demo user immediately
  const { data: user, isLoading } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    retry: false,
    enabled: false, // Disabled - demo mode doesn't need real auth
  });

  if (demoLoggedIn) {
    // Return demo user immediately without API call
    return {
      user: { id: 'demo-user', email: 'demo@ucsf.edu', firstName: 'Demo', lastName: 'User', profileImageUrl: null } as User,
      isLoading: false,
      isAuthenticated: true,
    };
  }

  // Real auth mode (not used in this demo)
  return {
    user: user,
    isLoading: isLoading,
    isAuthenticated: !!user,
  };
}
