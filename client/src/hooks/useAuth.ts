import { useQuery } from "@tanstack/react-query";
import { User } from "@shared/schema";

export function useAuth() {
  const { data: user, isLoading } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    retry: false,
  });

  // For demo purposes: always return authenticated
  return {
    user: user || { id: 'demo-user', email: 'demo@ucsf.edu', name: 'Demo User' } as User,
    isLoading: false,
    isAuthenticated: true,
  };
}
