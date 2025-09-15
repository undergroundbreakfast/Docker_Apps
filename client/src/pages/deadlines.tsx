import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import TaskList from "@/components/TaskList";
import type { Task } from "@shared/schema";

export default function Deadlines() {
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

  const { data: tasks, isLoading, error } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
    retry: false,
  });

  useEffect(() => {
    if (error && isUnauthorizedError(error as Error)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [error, toast]);

  const now = new Date();
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const tasksWithDueDates = tasks?.filter(task => task.dueDate) || [];

  const overdueTasks = tasksWithDueDates.filter(task => 
    new Date(task.dueDate!) < now && task.status !== "completed"
  );

  const upcomingTasks = tasksWithDueDates.filter(task => {
    const dueDate = new Date(task.dueDate!);
    return dueDate >= now && dueDate <= nextWeek && task.status !== "completed";
  });

  const futureTasks = tasksWithDueDates.filter(task => {
    const dueDate = new Date(task.dueDate!);
    return dueDate > nextWeek && dueDate <= nextMonth && task.status !== "completed";
  });

  const getTasksByDate = (date: Date) => {
    const dateStr = date.toDateString();
    return tasksWithDueDates.filter(task => {
      const taskDate = new Date(task.dueDate!);
      return taskDate.toDateString() === dateStr;
    });
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="mb-8">
          <Skeleton className="h-8 w-64 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-32 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold text-foreground">Deadlines & Calendar</h2>
        <p className="text-muted-foreground">
          Track upcoming deadlines and manage your research timeline
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card data-testid="card-overdue-tasks">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg text-red-600">Overdue</CardTitle>
              {overdueTasks.length > 0 && (
                <Badge variant="destructive">{overdueTasks.length}</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600 mb-2" data-testid="text-overdue-count">
              {overdueTasks.length}
            </div>
            <p className="text-sm text-muted-foreground">Tasks past due</p>
          </CardContent>
        </Card>

        <Card data-testid="card-upcoming-tasks">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg text-amber-600">This Week</CardTitle>
              {upcomingTasks.length > 0 && (
                <Badge variant="outline" className="text-amber-600">{upcomingTasks.length}</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-600 mb-2" data-testid="text-upcoming-count">
              {upcomingTasks.length}
            </div>
            <p className="text-sm text-muted-foreground">Due within 7 days</p>
          </CardContent>
        </Card>

        <Card data-testid="card-future-tasks">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg text-blue-600">Next Month</CardTitle>
              {futureTasks.length > 0 && (
                <Badge variant="outline" className="text-blue-600">{futureTasks.length}</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600 mb-2" data-testid="text-future-count">
              {futureTasks.length}
            </div>
            <p className="text-sm text-muted-foreground">Due within 30 days</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Tasks by Priority */}
        <div className="lg:col-span-2 space-y-8">
          {/* Overdue Tasks */}
          {overdueTasks.length > 0 && (
            <Card data-testid="card-overdue-task-list">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-600">
                  <i className="fas fa-exclamation-triangle"></i>
                  Overdue Tasks
                </CardTitle>
                <CardDescription>These tasks require immediate attention</CardDescription>
              </CardHeader>
              <CardContent>
                <TaskList tasks={overdueTasks} showProject />
              </CardContent>
            </Card>
          )}

          {/* Upcoming Tasks */}
          {upcomingTasks.length > 0 && (
            <Card data-testid="card-upcoming-task-list">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-amber-600">
                  <i className="fas fa-clock"></i>
                  Due This Week
                </CardTitle>
                <CardDescription>Tasks due within the next 7 days</CardDescription>
              </CardHeader>
              <CardContent>
                <TaskList tasks={upcomingTasks} showProject />
              </CardContent>
            </Card>
          )}

          {/* Future Tasks */}
          {futureTasks.length > 0 && (
            <Card data-testid="card-future-task-list">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-600">
                  <i className="fas fa-calendar-alt"></i>
                  Due Next Month
                </CardTitle>
                <CardDescription>Tasks due within the next 30 days</CardDescription>
              </CardHeader>
              <CardContent>
                <TaskList tasks={futureTasks.slice(0, 10)} showProject />
                {futureTasks.length > 10 && (
                  <div className="text-center mt-4">
                    <Button variant="outline" size="sm">
                      View All {futureTasks.length} Future Tasks
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* No tasks message */}
          {tasksWithDueDates.length === 0 && (
            <Card>
              <CardContent className="py-16 text-center">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-calendar-check text-2xl text-muted-foreground"></i>
                </div>
                <h3 className="text-lg font-medium text-foreground mb-2">No deadlines scheduled</h3>
                <p className="text-muted-foreground">
                  Tasks with due dates will appear here to help you stay organized
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Calendar Sidebar */}
        <div className="space-y-6">
          {/* Calendar */}
          <Card data-testid="card-calendar">
            <CardHeader>
              <CardTitle>Calendar</CardTitle>
              <CardDescription>Click a date to view tasks</CardDescription>
            </CardHeader>
            <CardContent>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                className="rounded-md border"
                modifiers={{
                  hasTasks: tasksWithDueDates.map(task => new Date(task.dueDate!))
                }}
                modifiersStyles={{
                  hasTasks: { fontWeight: 'bold', backgroundColor: 'hsl(var(--primary) / 0.1)' }
                }}
              />
            </CardContent>
          </Card>

          {/* Selected Date Tasks */}
          {selectedDate && (
            <Card data-testid="card-selected-date-tasks">
              <CardHeader>
                <CardTitle className="text-lg">
                  {selectedDate.toDateString()}
                </CardTitle>
                <CardDescription>
                  Tasks due on selected date
                </CardDescription>
              </CardHeader>
              <CardContent>
                {(() => {
                  const dateTasks = getTasksByDate(selectedDate);
                  if (dateTasks.length === 0) {
                    return (
                      <p className="text-sm text-muted-foreground py-4 text-center">
                        No tasks due on this date
                      </p>
                    );
                  }
                  return <TaskList tasks={dateTasks} compact />;
                })()}
              </CardContent>
            </Card>
          )}

          {/* Quick Stats */}
          <Card data-testid="card-deadline-stats">
            <CardHeader>
              <CardTitle className="text-lg">Quick Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Total with due dates</span>
                <span className="font-medium" data-testid="text-total-with-dates">
                  {tasksWithDueDates.length}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Completed on time</span>
                <span className="font-medium text-green-600" data-testid="text-completed-on-time">
                  {tasks?.filter(task => task.status === "completed").length || 0}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Average per week</span>
                <span className="font-medium" data-testid="text-average-per-week">
                  {Math.round((upcomingTasks.length + overdueTasks.length) / 1) || 0}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
