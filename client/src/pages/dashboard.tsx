import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useEffect } from "react";
import Chat from "@/components/Chat";
import TaskList from "@/components/TaskList";
import ProjectCard from "@/components/ProjectCard";
import ucsfSurgicalRobot from "@assets/ucsf_surgical_robot.png";

export default function Dashboard() {
  const { toast } = useToast();

  const { data: portfolioData, isLoading, error } = useQuery({
    queryKey: ["/api/portfolio"],
    retry: false,
  });

  useEffect(() => {
    if (error && isUnauthorizedError(error as Error)) {
      toast({
        title: "Session Expired",
        description: "Please log in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/";
      }, 500);
    }
  }, [error, toast]);

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="mb-8">
          <Skeleton className="h-8 w-64 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <Skeleton className="h-6 w-24" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16 mb-2" />
                <Skeleton className="h-4 w-32" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Type the portfolio data properly
  const portfolio = portfolioData as any;
  const summary = portfolio?.summary || {};

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold text-foreground">Research Dashboard</h2>
        <p className="text-muted-foreground">Overview of your research portfolio and activities</p>
      </div>

      {/* Hero Banner */}
      <div className="relative max-w-6xl mx-auto mb-8">
        <div className="relative overflow-hidden rounded-2xl shadow-lg">
          <img 
            src={ucsfSurgicalRobot} 
            alt="UCSF Practitioners with Surgical Robot" 
            className="w-full h-48 md:h-64 object-cover"
            data-testid="img-ucsf-surgical-robot"
          />
          {/* Dark overlay for text readability */}
          <div className="absolute inset-0 bg-black/40"></div>
          {/* Overlay content */}
          <div className="absolute inset-0 flex items-center justify-end pr-8 md:pr-12">
            <div className="text-right text-white max-w-lg">
              <div className="inline-block bg-black/60 backdrop-blur-sm rounded-xl px-6 py-4 shadow-lg ring-1 ring-white/20">
                <h3 className="text-xl md:text-2xl font-bold mb-2">
                  Advancing Medical Innovation
                </h3>
                <p className="text-sm md:text-base">
                  Supporting cutting-edge research and breakthrough technologies at UCSF
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card className="hover-lift" data-testid="card-active-projects">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <i className="fas fa-project-diagram text-primary text-xl"></i>
              </div>
              {summary.activeProjects > 0 && (
                <Badge variant="secondary">Active</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground" data-testid="text-active-projects">
              {summary.activeProjects || 0}
            </div>
            <p className="text-sm text-muted-foreground">Active Projects</p>
          </CardContent>
        </Card>

        <Card className="hover-lift" data-testid="card-total-funding">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-award text-green-600 text-xl"></i>
              </div>
              <Badge variant="outline" className="text-green-600">Active</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground" data-testid="text-total-funding">
              ${summary.totalFunding ? (summary.totalFunding / 1000000).toFixed(1) : '0.0'}M
            </div>
            <p className="text-sm text-muted-foreground">Total Funding</p>
          </CardContent>
        </Card>

        <Card className="hover-lift" data-testid="card-upcoming-deadlines">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-clock text-amber-600 text-xl"></i>
              </div>
              {summary.upcomingDeadlines > 0 && (
                <Badge variant="outline" className="text-amber-600">This month</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground" data-testid="text-upcoming-deadlines">
              {summary.upcomingDeadlines || 0}
            </div>
            <p className="text-sm text-muted-foreground">Upcoming Deadlines</p>
          </CardContent>
        </Card>

        <Card className="hover-lift" data-testid="card-compliance-items">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-shield-alt text-red-600 text-xl"></i>
              </div>
              {summary.complianceIssues > 0 && (
                <Badge variant="destructive">Needs attention</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground" data-testid="text-compliance-items">
              {summary.complianceIssues || 0}
            </div>
            <p className="text-sm text-muted-foreground">Compliance Items</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* AI Assistant Panel */}
        <div className="lg:col-span-2">
          <Chat />
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* Active Tasks */}
          <Card data-testid="card-tasks-sidebar">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Active Tasks</CardTitle>
                {portfolio?.tasks?.length > 0 && (
                  <Badge variant="outline" className="text-amber-600" data-testid="badge-due-soon">
                    {portfolio.tasks.filter((task: any) => 
                      task.dueDate && new Date(task.dueDate) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
                    ).length} due soon
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <TaskList tasks={portfolio?.tasks?.slice(0, 5) || []} compact />
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card data-testid="card-quick-actions">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                variant="outline" 
                className="w-full justify-start h-auto p-3"
                data-testid="button-ars-calculator"
              >
                <i className="fas fa-calculator text-primary mr-3"></i>
                <div className="text-left">
                  <p className="text-sm font-medium">ARS Budget Calculator</p>
                  <p className="text-xs text-muted-foreground">Calculate service costs</p>
                </div>
              </Button>

              <Button 
                variant="outline" 
                className="w-full justify-start h-auto p-3"
                data-testid="button-rppr-generator"
              >
                <i className="fas fa-file-alt text-primary mr-3"></i>
                <div className="text-left">
                  <p className="text-sm font-medium">Generate RPPR Outline</p>
                  <p className="text-xs text-muted-foreground">Create progress report</p>
                </div>
              </Button>

              <Button 
                variant="outline" 
                className="w-full justify-start h-auto p-3"
                data-testid="button-compliance-check"
              >
                <i className="fas fa-shield-alt text-primary mr-3"></i>
                <div className="text-left">
                  <p className="text-sm font-medium">Compliance Check</p>
                  <p className="text-xs text-muted-foreground">Review requirements</p>
                </div>
              </Button>

              <div className="border-t border-border pt-3 mt-3">
                <p className="text-xs font-medium text-muted-foreground mb-2 px-1">UCSF Resources</p>
                
                <Button 
                  variant="ghost" 
                  className="w-full justify-start h-auto p-2 mb-1"
                  onClick={() => window.open('https://rdo.ucsf.edu/', '_blank')}
                  data-testid="button-rdo-templates"
                >
                  <i className="fas fa-external-link-alt text-blue-600 dark:text-blue-400 text-xs mr-2"></i>
                  <div className="text-left flex-1">
                    <p className="text-xs font-medium">RDO Grant Templates</p>
                    <p className="text-xs text-muted-foreground">Research Development Office resources</p>
                  </div>
                </Button>

                <Button 
                  variant="ghost" 
                  className="w-full justify-start h-auto p-2 mb-1"
                  onClick={() => window.open('https://pivot.proquest.com/', '_blank')}
                  data-testid="button-pivot-database"
                >
                  <i className="fas fa-external-link-alt text-blue-600 dark:text-blue-400 text-xs mr-2"></i>
                  <div className="text-left flex-1">
                    <p className="text-xs font-medium">PIVOT Funding Database</p>
                    <p className="text-xs text-muted-foreground">Search funding opportunities</p>
                  </div>
                </Button>

                <Button 
                  variant="ghost" 
                  className="w-full justify-start h-auto p-2 mb-1"
                  onClick={() => window.open('https://osr.ucsf.edu/', '_blank')}
                  data-testid="button-osr-contacts"
                >
                  <i className="fas fa-external-link-alt text-blue-600 dark:text-blue-400 text-xs mr-2"></i>
                  <div className="text-left flex-1">
                    <p className="text-xs font-medium">OSR Contacts</p>
                    <p className="text-xs text-muted-foreground">Find your Grants Officer</p>
                  </div>
                </Button>

                <Button 
                  variant="ghost" 
                  className="w-full justify-start h-auto p-2 mb-1"
                  onClick={() => window.open('https://irb.ucsf.edu/', '_blank')}
                  data-testid="button-irb-hrpp"
                >
                  <i className="fas fa-external-link-alt text-blue-600 dark:text-blue-400 text-xs mr-2"></i>
                  <div className="text-left flex-1">
                    <p className="text-xs font-medium">HRPP/IRB Portal</p>
                    <p className="text-xs text-muted-foreground">Submit protocols & consultations</p>
                  </div>
                </Button>

                <Button 
                  variant="ghost" 
                  className="w-full justify-start h-auto p-2"
                  onClick={() => window.open('https://nih.gov/grants-funding', '_blank')}
                  data-testid="button-nih-deadlines"
                >
                  <i className="fas fa-external-link-alt text-blue-600 dark:text-blue-400 text-xs mr-2"></i>
                  <div className="text-left flex-1">
                    <p className="text-xs font-medium">NIH Funding Deadlines</p>
                    <p className="text-xs text-muted-foreground">Current grant opportunities</p>
                  </div>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Project Portfolio Section */}
      {portfolio?.projects?.length > 0 && (
        <Card data-testid="card-project-portfolio">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Research Portfolio</CardTitle>
              <div className="flex items-center gap-3">
                <select className="px-3 py-1 border border-input rounded-lg text-sm bg-background">
                  <option>All Projects</option>
                  <option>Active</option>
                  <option>Pending</option>
                  <option>Completed</option>
                </select>
                <Button variant="outline" size="sm">
                  <i className="fas fa-filter mr-2"></i>
                  Filter
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {portfolio.projects.slice(0, 6).map((project: any) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
            {portfolio.projects.length > 6 && (
              <div className="text-center mt-6">
                <Button variant="outline" data-testid="button-view-all-projects">
                  View All Projects ({portfolio.projects.length})
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
