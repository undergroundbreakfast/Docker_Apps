import { useQuery } from "@tanstack/react-query";
import { User } from "@shared/schema";

export function useAuth() {
  const { data: user, isLoading } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    retry: false,
  });

  // For demo: check if user has "logged in" via landing page
  const demoLoggedIn = typeof window !== 'undefined' && sessionStorage.getItem('demo-logged-in') === 'true';

  return {
    user: demoLoggedIn ? (user || { id: 'demo-user', email: 'demo@ucsf.edu', name: 'Demo User' } as User) : undefined,
    isLoading: false,
    isAuthenticated: demoLoggedIn,
  };
}
