import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Chat from "@/components/Chat";
import TaskList from "@/components/TaskList";

export default function ChatPage() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  // Fetch tasks for the Active Tasks section
  const { data: tasks = [], isLoading: tasksLoading } = useQuery({
    queryKey: ["/api/tasks"],
    enabled: isAuthenticated,
    retry: false,
  });

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading chat...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-6 border-b border-border">
        <h2 className="text-2xl font-semibold text-foreground">AI Research Assistant</h2>
        <p className="text-muted-foreground">
          Get intelligent guidance on grants, compliance, budgets, and research workflows
        </p>
        <p className="text-xs text-blue-600 mt-2">
          <i className="fas fa-info-circle mr-1"></i>
          After clicking "Make Tasks", check your Dashboard to see the active tasks!
        </p>
      </div>

      <div className="flex-1 overflow-hidden">
        <Chat fullScreen />
      </div>
    </div>
  );
}
