import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Task } from "@shared/schema";

interface TaskListProps {
  tasks: Task[];
  compact?: boolean;
  showProject?: boolean;
}

export default function TaskList({ tasks, compact = false, showProject = false }: TaskListProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const updateTaskMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Task> }) => {
      const response = await apiRequest("PUT", `/api/tasks/${id}`, updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/portfolio"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update task",
        variant: "destructive",
      });
    },
  });

  const handleStatusChange = (task: Task, completed: boolean) => {
    updateTaskMutation.mutate({
      id: task.id,
      updates: { status: completed ? "completed" : "open" },
    });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "bg-red-100 text-red-800";
      case "high":
        return "bg-orange-100 text-orange-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "low":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getDueDateStatus = (dueDate: string | null) => {
    if (!dueDate) return null;
    
    const now = new Date();
    const due = new Date(dueDate);
    const diffDays = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { label: "Overdue", color: "text-red-600", bgColor: "bg-red-100" };
    } else if (diffDays === 0) {
      return { label: "Due today", color: "text-orange-600", bgColor: "bg-orange-100" };
    } else if (diffDays <= 7) {
      return { label: `Due in ${diffDays} days`, color: "text-amber-600", bgColor: "bg-amber-100" };
    } else {
      return { label: `Due ${due.toLocaleDateString()}`, color: "text-green-600", bgColor: "bg-green-100" };
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "PI":
        return "fas fa-user-md text-blue-600";
      case "SO":
        return "fas fa-user-tie text-green-600";
      case "DeptAdmin":
        return "fas fa-user-cog text-purple-600";
      case "CGA":
        return "fas fa-file-contract text-orange-600";
      case "ARS":
        return "fas fa-microscope text-teal-600";
      default:
        return "fas fa-user text-muted-foreground";
    }
  };

  if (tasks.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-3">
          <i className="fas fa-tasks text-xl text-muted-foreground"></i>
        </div>
        <p className="text-sm text-muted-foreground">No tasks found</p>
      </div>
    );
  }

  return (
    <div className="space-y-3" data-testid="task-list">
      {tasks.map((task) => {
        const dueDateStatus = getDueDateStatus(task.dueDate);
        const isCompleted = task.status === "completed";

        return (
          <div
            key={task.id}
            className={`border border-border rounded-lg p-3 ${
              compact ? "hover:bg-accent/50" : "hover:bg-accent/50"
            } transition-colors`}
            data-testid={`task-${task.id}`}
          >
            <div className="flex items-start gap-3">
              {/* Checkbox */}
              <Checkbox
                checked={isCompleted}
                onCheckedChange={(checked) => handleStatusChange(task, checked as boolean)}
                className="mt-1"
                data-testid={`checkbox-task-${task.id}`}
              />

              {/* Task Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between mb-2">
                  <h4
                    className={`text-sm font-medium ${
                      isCompleted
                        ? "line-through text-muted-foreground"
                        : "text-foreground"
                    }`}
                    data-testid={`text-task-title-${task.id}`}
                  >
                    {task.title}
                  </h4>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100"
                    data-testid={`button-task-menu-${task.id}`}
                  >
                    <i className="fas fa-ellipsis-h text-xs"></i>
                  </Button>
                </div>

                {/* Task Description */}
                {task.description && !compact && (
                  <p className="text-xs text-muted-foreground mb-2">
                    {task.description}
                  </p>
                )}

                {/* Task Meta */}
                <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
                  {/* Owner Role */}
                  <div className="flex items-center gap-1">
                    <i className={getRoleIcon(task.ownerRole)}></i>
                    <span>{task.ownerRole}</span>
                  </div>

                  {/* Priority */}
                  {task.priority && task.priority !== "medium" && (
                    <Badge variant="outline" className={`text-xs ${getPriorityColor(task.priority)}`}>
                      {task.priority.toUpperCase()}
                    </Badge>
                  )}

                  {/* Due Date */}
                  {dueDateStatus && (
                    <Badge
                      variant="outline"
                      className={`text-xs ${dueDateStatus.color} ${dueDateStatus.bgColor}`}
                    >
                      <i className="fas fa-calendar mr-1"></i>
                      {dueDateStatus.label}
                    </Badge>
                  )}

                  {/* Project (if showProject is true) */}
                  {showProject && task.projectId && (
                    <span className="text-xs text-muted-foreground">
                      <i className="fas fa-folder mr-1"></i>
                      Project #{task.projectId.slice(0, 8)}
                    </span>
                  )}

                  {/* System of Record */}
                  {task.systemOfRecord && (
                    <Badge variant="outline" className="text-xs">
                      {task.systemOfRecord.toUpperCase()}
                    </Badge>
                  )}
                </div>

                {/* Reference URL */}
                {task.referenceUrl && !compact && (
                  <div className="mt-2">
                    <a
                      href={task.referenceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-primary hover:underline"
                      data-testid={`link-task-reference-${task.id}`}
                    >
                      <i className="fas fa-external-link-alt mr-1"></i>
                      Reference
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
