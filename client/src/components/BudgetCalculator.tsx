import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import ExportButtons from "./ExportButtons";

interface ARSService {
  id: string;
  name: string;
  description: string;
  rate: number;
  basis: string;
  category: string;
  notes?: string;
  defaultHours?: number;
}

interface BudgetLine {
  category: string;
  subcategory?: string;
  description: string;
  amount: number;
  basis?: string;
  quantity: number;
  rate?: number;
  notes?: string;
}

const defaultServices: ARSService[] = [
  {
    id: "biostatistics",
    name: "Biostatistics Consultation",
    description: "Statistical analysis and study design support",
    rate: 150,
    basis: "per hour",
    category: "Statistical Services",
    defaultHours: 20,
  },
  {
    id: "oncore",
    name: "OnCore Clinical Trial Management",
    description: "Study build and data management platform",
    rate: 2500,
    basis: "per study",
    category: "Clinical Trial Management",
    defaultHours: 1,
    notes: "Requires active IRB protocol # in iRIS/OnCore link",
  },
  {
    id: "bioinformatics",
    name: "Bioinformatics Analysis",
    description: "Genomic and proteomic data analysis",
    rate: 200,
    basis: "per hour",
    category: "Data Analysis",
    defaultHours: 15,
  },
  {
    id: "regulatory",
    name: "Regulatory Affairs Support",
    description: "IND/IDE and FDA submissions assistance",
    rate: 175,
    basis: "per hour",
    category: "Regulatory Support",
    defaultHours: 10,
  },
  {
    id: "data_management",
    name: "Data Management Services",
    description: "Database design and data quality monitoring",
    rate: 125,
    basis: "per hour",
    category: "Data Management",
    defaultHours: 25,
  },
  {
    id: "project_management",
    name: "Project Management",
    description: "Study coordination and timeline management",
    rate: 100,
    basis: "per hour",
    category: "Project Support",
    defaultHours: 30,
  },
];

export default function BudgetCalculator() {
  const [selectedServices, setSelectedServices] = useState<Set<string>>(new Set());
  const [hours, setHours] = useState<Record<string, number>>({});
  const [budgetLines, setBudgetLines] = useState<BudgetLine[]>([]);
  const { toast } = useToast();

  const calculateBudgetMutation = useMutation({
    mutationFn: async ({ services, hours }: { services: string[]; hours: Record<string, number> }) => {
      const response = await apiRequest("POST", "/api/ars-budget", { services, hours });
      return response.json();
    },
    onSuccess: (data) => {
      setBudgetLines(data.budgetLines || []);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to calculate budget. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleServiceToggle = (serviceId: string, checked: boolean) => {
    const newSelected = new Set(selectedServices);
    if (checked) {
      newSelected.add(serviceId);
      // Set default hours if not already set
      const service = defaultServices.find(s => s.id === serviceId);
      if (service && !hours[serviceId]) {
        setHours(prev => ({
          ...prev,
          [serviceId]: service.defaultHours || 1,
        }));
      }
    } else {
      newSelected.delete(serviceId);
    }
    setSelectedServices(newSelected);
  };

  const handleHoursChange = (serviceId: string, value: string) => {
    const numValue = parseFloat(value) || 0;
    setHours(prev => ({
      ...prev,
      [serviceId]: numValue,
    }));
  };

  const handleCalculate = () => {
    if (selectedServices.size === 0) {
      toast({
        title: "No Services Selected",
        description: "Please select at least one ARS service to calculate budget.",
        variant: "destructive",
      });
      return;
    }

    calculateBudgetMutation.mutate({
      services: Array.from(selectedServices),
      hours,
    });
  };

  const totalAmount = budgetLines.reduce((sum, line) => sum + line.amount, 0);

  return (
    <div className="space-y-6">
      {/* Service Selection */}
      <Card data-testid="card-service-selection">
        <CardHeader>
          <CardTitle>Select ARS Services</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {defaultServices.map((service) => {
            const isSelected = selectedServices.has(service.id);
            const serviceHours = hours[service.id] || service.defaultHours || 1;

            return (
              <div
                key={service.id}
                className="flex items-start gap-4 p-4 border border-border rounded-lg hover:bg-accent/50 transition-colors"
                data-testid={`service-${service.id}`}
              >
                <Checkbox
                  checked={isSelected}
                  onCheckedChange={(checked) => handleServiceToggle(service.id, checked as boolean)}
                  data-testid={`checkbox-service-${service.id}`}
                />
                
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="text-sm font-medium text-foreground">{service.name}</h4>
                      <p className="text-xs text-muted-foreground">{service.description}</p>
                      {service.notes && (
                        <p className="text-xs text-amber-600 mt-1">
                          <i className="fas fa-info-circle mr-1"></i>
                          {service.notes}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">${service.rate.toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground">{service.basis}</p>
                    </div>
                  </div>

                  {/* Hours/Quantity Input */}
                  {isSelected && service.basis.includes("hour") && (
                    <div className="flex items-center gap-2 mt-3">
                      <Label htmlFor={`hours-${service.id}`} className="text-xs">
                        Hours:
                      </Label>
                      <Input
                        id={`hours-${service.id}`}
                        type="number"
                        min="0"
                        step="0.5"
                        value={serviceHours}
                        onChange={(e) => handleHoursChange(service.id, e.target.value)}
                        className="w-20 h-8 text-xs"
                        data-testid={`input-hours-${service.id}`}
                      />
                      <span className="text-xs text-muted-foreground">
                        = ${(service.rate * serviceHours).toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          <div className="flex items-center gap-4 pt-4 border-t border-border">
            <Button
              onClick={handleCalculate}
              disabled={selectedServices.size === 0 || calculateBudgetMutation.isPending}
              data-testid="button-calculate-budget"
            >
              {calculateBudgetMutation.isPending ? (
                <>
                  <i className="fas fa-spinner fa-spin mr-2"></i>
                  Calculating...
                </>
              ) : (
                <>
                  <i className="fas fa-calculator mr-2"></i>
                  Calculate Budget
                </>
              )}
            </Button>
            
            <p className="text-sm text-muted-foreground">
              {selectedServices.size} service{selectedServices.size !== 1 ? 's' : ''} selected
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Budget Summary */}
      {budgetLines.length > 0 && (
        <Card data-testid="card-budget-summary">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Budget Summary</CardTitle>
              <ExportButtons 
                type="budget"
                data={budgetLines}
                filename="ars-budget-estimate"
              />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Budget Table */}
              <div className="border border-border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-muted">
                    <tr>
                      <th className="text-left p-3 font-medium">Service</th>
                      <th className="text-right p-3 font-medium">Quantity</th>
                      <th className="text-right p-3 font-medium">Rate</th>
                      <th className="text-right p-3 font-medium">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {budgetLines.map((line, index) => (
                      <tr key={index} className="border-t border-border">
                        <td className="p-3">
                          <div>
                            <p className="font-medium text-foreground">{line.description}</p>
                            <p className="text-xs text-muted-foreground">{line.category}</p>
                            {line.notes && (
                              <p className="text-xs text-amber-600 mt-1">
                                <i className="fas fa-info-circle mr-1"></i>
                                {line.notes}
                              </p>
                            )}
                          </div>
                        </td>
                        <td className="text-right p-3">
                          {line.quantity} {line.basis?.includes("hour") ? "hrs" : ""}
                        </td>
                        <td className="text-right p-3">
                          ${line.rate?.toLocaleString() || "0"}
                        </td>
                        <td className="text-right p-3 font-medium">
                          ${line.amount.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-muted border-t-2 border-border">
                    <tr>
                      <td colSpan={3} className="p-3 font-semibold text-foreground">
                        Total ARS Services
                      </td>
                      <td className="text-right p-3 font-bold text-lg" data-testid="text-total-amount">
                        ${totalAmount.toLocaleString()}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Important Notes */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="text-sm font-medium text-blue-800 mb-2">
                  <i className="fas fa-info-circle mr-1"></i>
                  Important Notes
                </h4>
                <ul className="text-xs text-blue-700 space-y-1">
                  <li>• These are estimated costs based on current ARS recharge rates</li>
                  <li>• Actual costs may vary based on project complexity and scope</li>
                  <li>• Contact ARS directly for detailed quotes and service agreements</li>
                  <li>• Budget estimates do not include indirect costs or administrative fees</li>
                </ul>
              </div>

              {/* Compliance Notes */}
              {budgetLines.some(line => line.notes?.includes("IRB")) && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-amber-800 mb-2">
                    <i className="fas fa-exclamation-triangle mr-1"></i>
                    Compliance Requirements
                  </h4>
                  <p className="text-xs text-amber-700">
                    Some selected services require active compliance protocols. Please ensure all regulatory approvals are in place before service initiation.
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
