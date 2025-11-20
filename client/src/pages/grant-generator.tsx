import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { FileText, Download, Sparkles, BookOpen, MapIcon } from "lucide-react";
import journeyImage from "@assets/Process_Overview_1763671943114.jpeg";

export default function GrantGenerator() {
  const { toast } = useToast();
  const [selectedProjectId, setSelectedProjectId] = useState<string>("none");
  const [additionalInstructions, setAdditionalInstructions] = useState<string>("");
  const [generatedGrant, setGeneratedGrant] = useState<any>(null);

  const { data: projects, isLoading: projectsLoading } = useQuery({
    queryKey: ["/api/projects"],
  });

  const generateMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/grant/generate", {
        projectId: selectedProjectId !== "none" ? selectedProjectId : undefined,
        additionalInstructions: additionalInstructions || undefined,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setGeneratedGrant(data);
      toast({
        title: "Grant Generated Successfully",
        description: "Your NIH R01 grant application has been created.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Generation Failed",
        description: error.message || "Failed to generate grant application",
        variant: "destructive",
      });
    },
  });

  const handleDownloadPDF = async () => {
    if (!generatedGrant) return;

    try {
      const response = await fetch("/api/grant/export-pdf", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...generatedGrant,
          projectId: selectedProjectId !== "none" ? selectedProjectId : undefined,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to export PDF");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `grant-application-${Date.now()}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "PDF Downloaded",
        description: "Your grant application PDF has been downloaded.",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export grant application as PDF",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <FileText className="h-8 w-8 text-primary" />
          <h2 className="text-2xl font-semibold text-foreground">Grant Tools</h2>
        </div>
        <p className="text-muted-foreground">
          Generate grant applications and explore the NIH application journey
        </p>
      </div>

      <Tabs defaultValue="generator" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2 mb-6">
          <TabsTrigger value="generator" data-testid="tab-generator">
            <Sparkles className="mr-2 h-4 w-4" />
            Generate Application
          </TabsTrigger>
          <TabsTrigger value="journey" data-testid="tab-journey">
            <MapIcon className="mr-2 h-4 w-4" />
            Application Journey
          </TabsTrigger>
        </TabsList>

        <TabsContent value="generator" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Input Section */}
            <Card>
              <CardHeader>
                <CardTitle>Configuration</CardTitle>
                <CardDescription>
                  Select a project or provide custom instructions to generate your grant application
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Project Selection */}
                <div className="space-y-2">
                  <Label htmlFor="project-select">Select Project (Optional)</Label>
                  {projectsLoading ? (
                    <Skeleton className="h-10 w-full" />
                  ) : (
                    <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
                      <SelectTrigger id="project-select" data-testid="select-project">
                        <SelectValue placeholder="Choose a project..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None (Custom Grant)</SelectItem>
                        {Array.isArray(projects) && projects.map((project: any) => (
                          <SelectItem key={project.id} value={project.id}>
                            {project.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Selecting a project will automatically include its budget, compliance, and details
                  </p>
                </div>

                <Separator />

                {/* Additional Instructions */}
                <div className="space-y-2">
                  <Label htmlFor="instructions">Additional Instructions</Label>
                  <Textarea
                    id="instructions"
                    data-testid="input-instructions"
                    placeholder="E.g., Focus on cardiovascular research, include diversity initiatives, emphasize innovation in methodology..."
                    value={additionalInstructions}
                    onChange={(e) => setAdditionalInstructions(e.target.value)}
                    rows={6}
                    className="resize-none"
                  />
                  <p className="text-xs text-muted-foreground">
                    Provide any specific focus areas, requirements, or customizations
                  </p>
                </div>

                {/* Generate Button */}
                <Button
                  onClick={() => generateMutation.mutate()}
                  disabled={generateMutation.isPending}
                  className="w-full"
                  size="lg"
                  data-testid="button-generate"
                >
                  {generateMutation.isPending ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-4 w-4" />
                      Generate Grant Application
                    </>
                  )}
                </Button>

                {/* Info Box */}
                <Card className="bg-primary/5 border-primary/20">
                  <CardContent className="pt-4">
                    <div className="flex gap-3">
                      <BookOpen className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="text-sm font-medium">NIH R01 Format</p>
                        <p className="text-xs text-muted-foreground">
                          This tool generates grant applications following NIH R01 guidelines including
                          Specific Aims, Significance, Innovation, and Approach sections.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </CardContent>
            </Card>

            {/* Preview Section */}
            <Card className="lg:sticky lg:top-6 lg:h-fit">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Preview</CardTitle>
                    <CardDescription>Generated grant application content</CardDescription>
                  </div>
                  {generatedGrant && (
                    <Button
                      onClick={handleDownloadPDF}
                      variant="outline"
                      size="sm"
                      data-testid="button-download-pdf"
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Download PDF
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {!generatedGrant ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <FileText className="h-16 w-16 text-muted-foreground/30 mb-4" />
                    <p className="text-sm text-muted-foreground">
                      No grant generated yet. Configure your settings and click Generate to begin.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6 max-h-[600px] overflow-y-auto pr-2">
                    {/* Title */}
                    <div>
                      <h3 className="text-lg font-semibold mb-2" data-testid="text-grant-title">
                        {generatedGrant.projectTitle}
                      </h3>
                      <div className="flex gap-2 flex-wrap">
                        <span className="text-xs px-2 py-1 bg-primary/10 text-primary rounded">
                          {generatedGrant.activityCode}
                        </span>
                        <span className="text-xs px-2 py-1 bg-secondary/50 rounded">
                          {generatedGrant.projectPeriod}
                        </span>
                        <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded">
                          {generatedGrant.requestedDirectCosts}
                        </span>
                      </div>
                    </div>

                    <Separator />

                    {/* Sections */}
                    <Section title="Principal Investigator" content={generatedGrant.principalInvestigator} />
                    <Section title="Department" content={generatedGrant.department} />
                    <Section title="Project Summary" content={generatedGrant.projectSummary} />
                    <Section title="Project Narrative" content={generatedGrant.projectNarrative} />
                    <Section title="Specific Aims" content={generatedGrant.specificAims} />
                    <Section title="Significance" content={generatedGrant.significance} />
                    <Section title="Innovation" content={generatedGrant.innovation} />
                    <Section title="Approach" content={generatedGrant.approach} />
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="journey" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <MapIcon className="h-6 w-6 text-primary" />
                <div>
                  <CardTitle>NIH Grant Application Journey at UCSF</CardTitle>
                  <CardDescription>
                    Navigate the complete process from research idea to funded grant
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <p className="text-sm text-muted-foreground">
                  This comprehensive diagram illustrates the end-to-end process of applying for NIH grants at UCSF,
                  from initial research idea through proposal development, IRB approval, submission, review, and funding.
                </p>
                
                <div className="relative rounded-lg overflow-hidden border border-border bg-white p-6">
                  <img 
                    src={journeyImage} 
                    alt="NIH Grant Application Journey at UCSF" 
                    className="w-full h-auto"
                    data-testid="img-application-journey"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
                  <Card className="bg-primary/5 border-primary/20">
                    <CardContent className="pt-4">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <span className="text-sm font-bold text-primary">1</span>
                        </div>
                        <div>
                          <h4 className="font-semibold text-sm mb-1">Research Idea & Stakeholders</h4>
                          <p className="text-xs text-muted-foreground">
                            Develop your research concept and identify key collaborators and stakeholders
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-primary/5 border-primary/20">
                    <CardContent className="pt-4">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <span className="text-sm font-bold text-primary">2</span>
                        </div>
                        <div>
                          <h4 className="font-semibold text-sm mb-1">Proposal & Budgeting</h4>
                          <p className="text-xs text-muted-foreground">
                            Draft your proposal and develop a comprehensive budget with OSR support
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-primary/5 border-primary/20">
                    <CardContent className="pt-4">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <span className="text-sm font-bold text-primary">3</span>
                        </div>
                        <div>
                          <h4 className="font-semibold text-sm mb-1">IRB & Ethics Approval</h4>
                          <p className="text-xs text-muted-foreground">
                            Obtain necessary approvals for human subjects research and clinical trials
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-primary/5 border-primary/20">
                    <CardContent className="pt-4">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <span className="text-sm font-bold text-primary">4</span>
                        </div>
                        <div>
                          <h4 className="font-semibold text-sm mb-1">Submission to NIH</h4>
                          <p className="text-xs text-muted-foreground">
                            Final review and submission through UCSF's Office of Sponsored Research
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-primary/5 border-primary/20">
                    <CardContent className="pt-4">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <span className="text-sm font-bold text-primary">5</span>
                        </div>
                        <div>
                          <h4 className="font-semibold text-sm mb-1">Review & Outcome</h4>
                          <p className="text-xs text-muted-foreground">
                            NIH peer review process, scoring, and funding decisions
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-green-50 border-green-200">
                    <CardContent className="pt-4">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                          <i className="fas fa-check text-green-700"></i>
                        </div>
                        <div>
                          <h4 className="font-semibold text-sm mb-1 text-green-900">Funded!</h4>
                          <p className="text-xs text-green-700">
                            Award management, project initiation, and compliance tracking
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Separator />

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex gap-3">
                    <BookOpen className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div className="space-y-2">
                      <h4 className="font-semibold text-sm text-blue-900">Need Help?</h4>
                      <p className="text-xs text-blue-800">
                        Contact UCSF's Office of Sponsored Research (OSR) for guidance on timelines,
                        budget development, and proposal requirements. Remember to submit your budget
                        and proposal 5 business days before the sponsor deadline.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Section({ title, content }: { title: string; content: string }) {
  return (
    <div className="space-y-2">
      <h4 className="text-sm font-semibold text-foreground">{title}</h4>
      <p className="text-sm text-muted-foreground whitespace-pre-wrap">{content}</p>
    </div>
  );
}
