import { useQuery } from "@tanstack/react-query";
import { User } from "@shared/schema";

export function useAuth() {
  // For demo: check if user has "logged in" via landing page
  const demoLoggedIn = typeof window !== 'undefined' && sessionStorage.getItem('demo-logged-in') === 'true';

  const { data: user, isLoading } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    retry: false,
    enabled: demoLoggedIn, // Only query if demo mode is active
  });

  return {
    user: demoLoggedIn ? (user || { id: 'demo-user', email: 'demo@ucsf.edu', firstName: 'Demo', lastName: 'User', profileImageUrl: null } as User) : undefined,
    isLoading: demoLoggedIn ? isLoading : false,
    isAuthenticated: demoLoggedIn,
  };
}
