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
    <div className="flex h-full">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        <div className="p-6 border-b border-border">
          <h2 className="text-2xl font-semibold text-foreground">AI Research Assistant</h2>
          <p className="text-muted-foreground">
            Get intelligent guidance on grants, compliance, budgets, and research workflows
          </p>
        </div>

        <div className="flex-1 overflow-hidden">
          <Chat fullScreen />
        </div>
      </div>

      {/* Active Tasks Sidebar */}
      <div className="w-80 border-l border-border p-6 bg-background overflow-y-auto">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Active Tasks</CardTitle>
              {tasks.length > 0 && (
                <Badge variant="outline" className="text-amber-600">
                  {tasks.filter((task: any) => 
                    task.dueDate && new Date(task.dueDate) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
                  ).length} due soon
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {tasksLoading ? (
              <div className="flex items-center justify-center p-8">
                <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : tasks.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <i className="fas fa-tasks text-2xl mb-3 block"></i>
                <p className="text-sm">No tasks yet</p>
                <p className="text-xs">Click "Make Tasks" on AI suggestions to add tasks here!</p>
              </div>
            ) : (
              <TaskList tasks={tasks.slice(0, 8)} compact />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
