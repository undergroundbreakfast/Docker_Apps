import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import BudgetCalculator from "@/components/BudgetCalculator";
import BudgetEditor from "@/components/BudgetEditor";
import IRBFeeCalculator from "@/components/IRBFeeCalculator";
import OSRTimeline from "@/components/OSRTimeline";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, Calculator, Calendar, Shield, FileSpreadsheet } from "lucide-react";

export default function Budget() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Session Expired",
        description: "Please log in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/";
      }, 500);
    }
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading budget tools...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-semibold text-foreground">Budget Planning & Compliance</h2>
        <p className="text-muted-foreground">
          UCSF-specific budget calculators, IRB fee estimates, and OSR timeline guidance
        </p>
      </div>

      {/* UCSF Cost Principles Card */}
      <Card data-testid="card-cost-principles">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            UCSF Budget Development - Four Cost Principles
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            All direct costs in sponsored research budgets must meet these four principles (per OSR requirements):
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="border border-border rounded-lg p-4">
              <h4 className="font-semibold text-sm mb-2 text-primary">1. ALLOWABLE</h4>
              <p className="text-xs text-muted-foreground">
                Cost must be permitted under sponsor terms and federal regulations
              </p>
            </div>
            <div className="border border-border rounded-lg p-4">
              <h4 className="font-semibold text-sm mb-2 text-primary">2. REASONABLE</h4>
              <p className="text-xs text-muted-foreground">
                Cost must be prudent and appropriate for the research activity
              </p>
            </div>
            <div className="border border-border rounded-lg p-4">
              <h4 className="font-semibold text-sm mb-2 text-primary">3. ALLOCABLE</h4>
              <p className="text-xs text-muted-foreground">
                Cost must be directly attributable to the specific project
              </p>
            </div>
            <div className="border border-border rounded-lg p-4">
              <h4 className="font-semibold text-sm mb-2 text-primary">4. CONSISTENT</h4>
              <p className="text-xs text-muted-foreground">
                Cost treatment must be consistent across all sponsored projects
              </p>
            </div>
          </div>

          <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded">
            <p className="text-xs text-blue-700 dark:text-blue-300">
              <strong>UCSF Budget Categories:</strong> Personnel (use MyReports salary scales), Equipment ($5,000+), 
              Consultants, Materials & Supplies, Travel, Clinical Trial Costs (site fees, per-patient costs, procedures)
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Main Tools Tabs */}
      <Tabs defaultValue="budget-editor" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="budget-editor" data-testid="tab-budget-editor">
            <FileSpreadsheet className="w-4 h-4 mr-2" />
            Full Budget
          </TabsTrigger>
          <TabsTrigger value="ars-budget" data-testid="tab-ars-budget">
            <Calculator className="w-4 h-4 mr-2" />
            ARS Services
          </TabsTrigger>
          <TabsTrigger value="irb-fees" data-testid="tab-irb-fees">
            <Shield className="w-4 h-4 mr-2" />
            IRB Fees
          </TabsTrigger>
          <TabsTrigger value="osr-timeline" data-testid="tab-osr-timeline">
            <Calendar className="w-4 h-4 mr-2" />
            OSR Timeline
          </TabsTrigger>
        </TabsList>

        <TabsContent value="budget-editor" className="mt-6">
          <BudgetEditor />
        </TabsContent>

        <TabsContent value="ars-budget" className="mt-6">
          <BudgetCalculator />
        </TabsContent>

        <TabsContent value="irb-fees" className="mt-6">
          <IRBFeeCalculator />
        </TabsContent>

        <TabsContent value="osr-timeline" className="mt-6">
          <OSRTimeline />
        </TabsContent>
      </Tabs>
    </div>
  );
}
