import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Project } from "@shared/schema";
import { Trash2, MoreVertical } from "lucide-react";

interface ProjectCardProps {
  project: Project;
  showDetails?: boolean;
}

export default function ProjectCard({ project, showDetails = false }: ProjectCardProps) {
  const { toast } = useToast();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-amber-100 text-amber-800";
      case "completed":
        return "bg-blue-100 text-blue-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getProjectIcon = (type: string) => {
    switch (type?.toLowerCase()) {
      case "r01":
        return "fas fa-brain text-blue-600";
      case "nsf":
        return "fas fa-dna text-green-600";
      case "pilot":
        return "fas fa-microscope text-purple-600";
      case "k award":
        return "fas fa-graduation-cap text-orange-600";
      default:
        return "fas fa-flask text-primary";
    }
  };

  const formatCurrency = (amount: string | number | null) => {
    if (!amount) return "$0";
    const num = typeof amount === "string" ? parseFloat(amount) : amount;
    if (num >= 1000000) {
      return `$${(num / 1000000).toFixed(1)}M`;
    } else if (num >= 1000) {
      return `$${(num / 1000).toFixed(0)}K`;
    }
    return `$${num.toLocaleString()}`;
  };

  const budgetUtilization = project.budgetUtilization ? parseFloat(project.budgetUtilization.toString()) : 0;

  const deleteMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest(`/api/projects/${project.id}`, {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      queryClient.invalidateQueries({ queryKey: ["/api/portfolio"] });
      toast({
        title: "Project Deleted",
        description: "The project has been removed from your portfolio.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete project",
        variant: "destructive",
      });
    },
  });

  const handleDelete = () => {
    deleteMutation.mutate();
    setShowDeleteDialog(false);
  };

  return (
    <Card className="hover-lift h-full" data-testid={`project-card-${project.id}`}>
      <CardHeader>
        <div className="flex items-start justify-between mb-4">
          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
            <i className={getProjectIcon(project.projectType || "")}></i>
          </div>
          <Badge className={getStatusColor(project.status)}>
            {project.status.charAt(0).toUpperCase() + project.status.slice(1)}
          </Badge>
        </div>

        <CardTitle className="text-lg leading-tight" data-testid={`text-project-title-${project.id}`}>
          {project.title}
        </CardTitle>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          {project.projectType && (
            <span className="font-medium">{project.projectType.toUpperCase()}</span>
          )}
          {project.totalBudget && (
            <>
              <span>•</span>
              <span>{formatCurrency(project.totalBudget)}</span>
            </>
          )}
          {project.startDate && project.endDate && (
            <>
              <span>•</span>
              <span>
                {new Date(project.startDate).getFullYear()} - {new Date(project.endDate).getFullYear()}
              </span>
            </>
          )}
        </div>
      </CardHeader>

      <CardContent>
        {/* Description */}
        {showDetails && project.description && (
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
            {project.description}
          </p>
        )}

        {/* Progress Bar */}
        {project.totalBudget && (
          <div className="mb-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>Budget Utilization</span>
              <span data-testid={`text-budget-utilization-${project.id}`}>
                {budgetUtilization.toFixed(0)}%
              </span>
            </div>
            <Progress 
              value={budgetUtilization} 
              className="h-2"
              data-testid={`progress-budget-${project.id}`}
            />
          </div>
        )}

        {/* Project Dates */}
        {showDetails && (project.startDate || project.endDate) && (
          <div className="mb-4 space-y-2">
            {project.startDate && (
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Start Date</span>
                <span className="font-medium" data-testid={`text-start-date-${project.id}`}>
                  {new Date(project.startDate).toLocaleDateString()}
                </span>
              </div>
            )}
            {project.endDate && (
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">End Date</span>
                <span className="font-medium" data-testid={`text-end-date-${project.id}`}>
                  {new Date(project.endDate).toLocaleDateString()}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <Button 
            variant="outline"
            size="sm"
            className="flex-1 text-xs"
            data-testid={`button-view-project-${project.id}`}
          >
            View Details
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="ghost"
                size="sm"
                className="px-2"
                data-testid={`button-project-menu-${project.id}`}
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem data-testid={`menu-edit-project-${project.id}`}>
                <i className="fas fa-edit mr-2"></i>
                Edit Project
              </DropdownMenuItem>
              <DropdownMenuItem data-testid={`menu-duplicate-project-${project.id}`}>
                <i className="fas fa-copy mr-2"></i>
                Duplicate
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => setShowDeleteDialog(true)}
                className="text-destructive focus:text-destructive"
                data-testid={`menu-delete-project-${project.id}`}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete Project
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Additional Status Indicators */}
        {showDetails && (
          <div className="mt-3 pt-3 border-t border-border">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Last Updated</span>
              <span data-testid={`text-updated-${project.id}`}>
                {project.updatedAt ? new Date(project.updatedAt).toLocaleDateString() : "N/A"}
              </span>
            </div>
          </div>
        )}
      </CardContent>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent data-testid={`dialog-delete-project-${project.id}`}>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Project?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{project.title}"? This action cannot be undone. 
              All associated tasks, compliance items, and budget data will also be removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid={`button-cancel-delete-${project.id}`}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid={`button-confirm-delete-${project.id}`}
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete Project"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
