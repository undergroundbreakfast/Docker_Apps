import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Trash2, Plus, Download, FileSpreadsheet, FileText } from "lucide-react";

interface BudgetLine {
  id?: string;
  category: string;
  subcategory?: string;
  description: string;
  amount: number;
  year1Amount?: number;
  year2Amount?: number;
  year3Amount?: number;
  year4Amount?: number;
  year5Amount?: number;
  quantity?: number;
  rate?: number;
  basis?: string;
  notes?: string;
}

interface Project {
  id: string;
  title: string;
  description?: string;
}

const DEFAULT_CATEGORIES = ["Personnel", "ARS Services", "Other Direct Costs"];
const PERSONNEL_SUBCATEGORIES = ["PI", "Co-I", "Postdoc", "Research Assistant", "Graduate Student", "Admin Support"];
const ARS_SUBCATEGORIES = ["Biostatistics", "OnCore", "Bioinformatics", "Regulatory Affairs", "Data Management"];
const OTHER_SUBCATEGORIES = ["Equipment", "Supplies", "Travel", "Consultants", "Publication Costs", "Other"];

export default function BudgetEditor() {
  const [selectedProject, setSelectedProject] = useState<string>("new");
  const [budgetLines, setBudgetLines] = useState<BudgetLine[]>([]);
  const [isAddingLine, setIsAddingLine] = useState(false);
  const [editingLineId, setEditingLineId] = useState<string | null>(null);
  const [projectTitle, setProjectTitle] = useState("Untitled Budget");
  const { toast } = useToast();

  // Fetch projects
  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ['/api/projects'],
  });

  // Fetch budget lines when project is selected
  const { data: fetchedBudgetLines, isLoading: isLoadingBudget } = useQuery<BudgetLine[]>({
    queryKey: ['/api/budget', selectedProject],
    enabled: selectedProject !== "new",
  });

  useEffect(() => {
    if (fetchedBudgetLines && selectedProject !== "new") {
      setBudgetLines(fetchedBudgetLines);
      const project = projects.find(p => p.id === selectedProject);
      if (project) {
        setProjectTitle(project.title);
      }
    }
  }, [fetchedBudgetLines, selectedProject, projects]);

  const handleProjectChange = (projectId: string) => {
    setSelectedProject(projectId);
    if (projectId === "new") {
      setBudgetLines([]);
      setProjectTitle("Untitled Budget");
    }
  };

  const addBudgetLine = (line: BudgetLine) => {
    const newLine = {
      ...line,
      id: `temp-${Date.now()}`,
      amount: calculateTotal(line),
    };
    setBudgetLines([...budgetLines, newLine]);
    setIsAddingLine(false);
    toast({
      title: "Line Added",
      description: "Budget line has been added successfully.",
    });
  };

  const updateBudgetLine = (id: string, updatedLine: BudgetLine) => {
    setBudgetLines(budgetLines.map(line => 
      line.id === id 
        ? { ...updatedLine, id, amount: calculateTotal(updatedLine) }
        : line
    ));
    setEditingLineId(null);
    toast({
      title: "Line Updated",
      description: "Budget line has been updated successfully.",
    });
  };

  const deleteBudgetLine = (id: string) => {
    setBudgetLines(budgetLines.filter(line => line.id !== id));
    toast({
      title: "Line Deleted",
      description: "Budget line has been removed.",
    });
  };

  const calculateTotal = (line: BudgetLine): number => {
    const y1 = parseFloat(line.year1Amount?.toString() || '0');
    const y2 = parseFloat(line.year2Amount?.toString() || '0');
    const y3 = parseFloat(line.year3Amount?.toString() || '0');
    const y4 = parseFloat(line.year4Amount?.toString() || '0');
    const y5 = parseFloat(line.year5Amount?.toString() || '0');
    return y1 + y2 + y3 + y4 + y5;
  };

  const exportExcelMutation = useMutation({
    mutationFn: async () => {
      // Convert decimal string fields to numbers and handle null values for validation
      const normalizedBudgetLines = budgetLines.map(line => ({
        ...line,
        amount: typeof line.amount === 'string' ? (parseFloat(line.amount) || 0) : (line.amount || 0),
        year1Amount: line.year1Amount ? (typeof line.year1Amount === 'string' ? (parseFloat(line.year1Amount) || 0) : line.year1Amount) : undefined,
        year2Amount: line.year2Amount ? (typeof line.year2Amount === 'string' ? (parseFloat(line.year2Amount) || 0) : line.year2Amount) : undefined,
        year3Amount: line.year3Amount ? (typeof line.year3Amount === 'string' ? (parseFloat(line.year3Amount) || 0) : line.year3Amount) : undefined,
        year4Amount: line.year4Amount ? (typeof line.year4Amount === 'string' ? (parseFloat(line.year4Amount) || 0) : line.year4Amount) : undefined,
        year5Amount: line.year5Amount ? (typeof line.year5Amount === 'string' ? (parseFloat(line.year5Amount) || 0) : line.year5Amount) : undefined,
        quantity: line.quantity ? (typeof line.quantity === 'string' ? (parseFloat(line.quantity) || 0) : line.quantity) : undefined,
        rate: line.rate ? (typeof line.rate === 'string' ? (parseFloat(line.rate) || 0) : line.rate) : undefined,
        basis: line.basis || undefined,
        notes: line.notes || undefined,
        subcategory: line.subcategory || undefined,
      }));

      const response = await apiRequest("POST", "/api/budget/export-excel", {
        budgetLines: normalizedBudgetLines,
        projectTitle,
        projectId: selectedProject !== "new" ? selectedProject : undefined,
      });
      return response.blob();
    },
    onSuccess: (blob) => {
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `budget-${Date.now()}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "Export Successful",
        description: "Excel file has been downloaded.",
      });
    },
    onError: () => {
      toast({
        title: "Export Failed",
        description: "Unable to generate Excel file. Please try again.",
        variant: "destructive",
      });
    },
  });

  const exportPDFMutation = useMutation({
    mutationFn: async () => {
      // Convert decimal string fields to numbers and handle null values for validation
      const normalizedBudgetLines = budgetLines.map(line => ({
        ...line,
        amount: typeof line.amount === 'string' ? (parseFloat(line.amount) || 0) : (line.amount || 0),
        year1Amount: line.year1Amount ? (typeof line.year1Amount === 'string' ? (parseFloat(line.year1Amount) || 0) : line.year1Amount) : undefined,
        year2Amount: line.year2Amount ? (typeof line.year2Amount === 'string' ? (parseFloat(line.year2Amount) || 0) : line.year2Amount) : undefined,
        year3Amount: line.year3Amount ? (typeof line.year3Amount === 'string' ? (parseFloat(line.year3Amount) || 0) : line.year3Amount) : undefined,
        year4Amount: line.year4Amount ? (typeof line.year4Amount === 'string' ? (parseFloat(line.year4Amount) || 0) : line.year4Amount) : undefined,
        year5Amount: line.year5Amount ? (typeof line.year5Amount === 'string' ? (parseFloat(line.year5Amount) || 0) : line.year5Amount) : undefined,
        quantity: line.quantity ? (typeof line.quantity === 'string' ? (parseFloat(line.quantity) || 0) : line.quantity) : undefined,
        rate: line.rate ? (typeof line.rate === 'string' ? (parseFloat(line.rate) || 0) : line.rate) : undefined,
        basis: line.basis || undefined,
        notes: line.notes || undefined,
        subcategory: line.subcategory || undefined,
      }));

      const response = await apiRequest("POST", "/api/budget/export-pdf", {
        budgetLines: normalizedBudgetLines,
        projectTitle,
        projectId: selectedProject !== "new" ? selectedProject : undefined,
      });
      return response.blob();
    },
    onSuccess: (blob) => {
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `budget-${Date.now()}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "Export Successful",
        description: "PDF file has been downloaded.",
      });
    },
    onError: () => {
      toast({
        title: "Export Failed",
        description: "Unable to generate PDF file. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Dynamically derive categories from budget lines
  const allCategories = Array.from(new Set(budgetLines.map(line => line.category)));
  const sortedCategories = [
    ...DEFAULT_CATEGORIES.filter(c => allCategories.includes(c)),
    ...allCategories.filter(c => !DEFAULT_CATEGORIES.includes(c)).sort()
  ];

  const categoryTotals = sortedCategories.reduce((acc, category) => {
    const lines = budgetLines.filter(line => line.category === category);
    acc[category] = {
      year1: lines.reduce((sum, line) => sum + (parseFloat(line.year1Amount?.toString() || '0') || 0), 0),
      year2: lines.reduce((sum, line) => sum + (parseFloat(line.year2Amount?.toString() || '0') || 0), 0),
      year3: lines.reduce((sum, line) => sum + (parseFloat(line.year3Amount?.toString() || '0') || 0), 0),
      year4: lines.reduce((sum, line) => sum + (parseFloat(line.year4Amount?.toString() || '0') || 0), 0),
      year5: lines.reduce((sum, line) => sum + (parseFloat(line.year5Amount?.toString() || '0') || 0), 0),
      total: lines.reduce((sum, line) => sum + (parseFloat(line.amount?.toString() || '0') || 0), 0),
    };
    return acc;
  }, {} as Record<string, any>);

  const grandTotal = {
    year1: Object.values(categoryTotals).reduce((sum: number, cat: any) => sum + cat.year1, 0),
    year2: Object.values(categoryTotals).reduce((sum: number, cat: any) => sum + cat.year2, 0),
    year3: Object.values(categoryTotals).reduce((sum: number, cat: any) => sum + cat.year3, 0),
    year4: Object.values(categoryTotals).reduce((sum: number, cat: any) => sum + cat.year4, 0),
    year5: Object.values(categoryTotals).reduce((sum: number, cat: any) => sum + cat.year5, 0),
    total: Object.values(categoryTotals).reduce((sum: number, cat: any) => sum + cat.total, 0),
  };

  return (
    <div className="space-y-6">
      {/* Header with Project Selection */}
      <Card data-testid="card-budget-editor-header">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Full Budget Editor</CardTitle>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => exportExcelMutation.mutate()}
                disabled={budgetLines.length === 0 || exportExcelMutation.isPending}
                data-testid="button-export-excel"
              >
                {exportExcelMutation.isPending ? (
                  <>
                    <i className="fas fa-spinner fa-spin mr-2"></i>
                    Exporting...
                  </>
                ) : (
                  <>
                    <FileSpreadsheet className="w-4 h-4 mr-2" />
                    Export Excel
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => exportPDFMutation.mutate()}
                disabled={budgetLines.length === 0 || exportPDFMutation.isPending}
                data-testid="button-export-pdf"
              >
                {exportPDFMutation.isPending ? (
                  <>
                    <i className="fas fa-spinner fa-spin mr-2"></i>
                    Exporting...
                  </>
                ) : (
                  <>
                    <FileText className="w-4 h-4 mr-2" />
                    Export PDF
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <Label htmlFor="project-select">Load from Project</Label>
                <Select value={selectedProject} onValueChange={handleProjectChange}>
                  <SelectTrigger id="project-select" data-testid="select-project">
                    <SelectValue placeholder="Select a project" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">New Budget</SelectItem>
                    {projects.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1">
                <Label htmlFor="budget-title">Budget Title</Label>
                <Input
                  id="budget-title"
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                  placeholder="Enter budget title"
                  data-testid="input-budget-title"
                />
              </div>
            </div>
            
            <div className="bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
              <p className="text-xs text-amber-700 dark:text-amber-300">
                <i className="fas fa-info-circle mr-1"></i>
                <strong>Note:</strong> Budget changes are not automatically saved. Use the export buttons to download your budget before leaving this page.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 5-Year Summary */}
      {budgetLines.length > 0 && (
        <Card data-testid="card-budget-summary">
          <CardHeader>
            <CardTitle>5-Year Budget Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Year 1</TableHead>
                    <TableHead className="text-right">Year 2</TableHead>
                    <TableHead className="text-right">Year 3</TableHead>
                    <TableHead className="text-right">Year 4</TableHead>
                    <TableHead className="text-right">Year 5</TableHead>
                    <TableHead className="text-right font-bold">5-Year Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedCategories.map(category => {
                    const totals = categoryTotals[category];
                    return (
                      <TableRow key={category}>
                        <TableCell className="font-medium">{category}</TableCell>
                        <TableCell className="text-right">${totals.year1.toLocaleString()}</TableCell>
                        <TableCell className="text-right">${totals.year2.toLocaleString()}</TableCell>
                        <TableCell className="text-right">${totals.year3.toLocaleString()}</TableCell>
                        <TableCell className="text-right">${totals.year4.toLocaleString()}</TableCell>
                        <TableCell className="text-right">${totals.year5.toLocaleString()}</TableCell>
                        <TableCell className="text-right font-medium">${totals.total.toLocaleString()}</TableCell>
                      </TableRow>
                    );
                  })}
                  <TableRow className="bg-muted font-bold">
                    <TableCell>Total Direct Costs</TableCell>
                    <TableCell className="text-right" data-testid="text-total-year1">${grandTotal.year1.toLocaleString()}</TableCell>
                    <TableCell className="text-right" data-testid="text-total-year2">${grandTotal.year2.toLocaleString()}</TableCell>
                    <TableCell className="text-right" data-testid="text-total-year3">${grandTotal.year3.toLocaleString()}</TableCell>
                    <TableCell className="text-right" data-testid="text-total-year4">${grandTotal.year4.toLocaleString()}</TableCell>
                    <TableCell className="text-right" data-testid="text-total-year5">${grandTotal.year5.toLocaleString()}</TableCell>
                    <TableCell className="text-right" data-testid="text-total-5year">${grandTotal.total.toLocaleString()}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Line-Item Budget */}
      <Card data-testid="card-budget-line-items">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Line-Item Budget</CardTitle>
            <Dialog open={isAddingLine} onOpenChange={setIsAddingLine}>
              <DialogTrigger asChild>
                <Button size="sm" data-testid="button-add-line">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Line Item
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-3xl">
                <DialogHeader>
                  <DialogTitle>Add Budget Line Item</DialogTitle>
                </DialogHeader>
                <BudgetLineForm
                  onSubmit={addBudgetLine}
                  onCancel={() => setIsAddingLine(false)}
                />
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {budgetLines.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No budget line items yet. Click "Add Line Item" to get started.
            </div>
          ) : (
            <div className="space-y-6">
              {sortedCategories.map(category => {
                const categoryLines = budgetLines.filter(line => line.category === category);
                if (categoryLines.length === 0) return null;

                return (
                  <div key={category} className="space-y-2">
                    <h3 className="text-lg font-semibold text-primary">{category}</h3>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Description</TableHead>
                            <TableHead className="text-right">Year 1</TableHead>
                            <TableHead className="text-right">Year 2</TableHead>
                            <TableHead className="text-right">Year 3</TableHead>
                            <TableHead className="text-right">Year 4</TableHead>
                            <TableHead className="text-right">Year 5</TableHead>
                            <TableHead className="text-right">Total</TableHead>
                            <TableHead className="w-[100px]"></TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {categoryLines.map(line => (
                            <TableRow key={line.id} data-testid={`row-budget-line-${line.id}`}>
                              <TableCell>
                                <div>
                                  <p className="font-medium">{line.description}</p>
                                  {line.subcategory && (
                                    <p className="text-xs text-muted-foreground">{line.subcategory}</p>
                                  )}
                                  {line.rate && line.basis && (
                                    <p className="text-xs text-muted-foreground">
                                      ${parseFloat(line.rate.toString()).toLocaleString()} {line.basis}
                                    </p>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell className="text-right">${parseFloat(line.year1Amount?.toString() || '0').toLocaleString()}</TableCell>
                              <TableCell className="text-right">${parseFloat(line.year2Amount?.toString() || '0').toLocaleString()}</TableCell>
                              <TableCell className="text-right">${parseFloat(line.year3Amount?.toString() || '0').toLocaleString()}</TableCell>
                              <TableCell className="text-right">${parseFloat(line.year4Amount?.toString() || '0').toLocaleString()}</TableCell>
                              <TableCell className="text-right">${parseFloat(line.year5Amount?.toString() || '0').toLocaleString()}</TableCell>
                              <TableCell className="text-right font-medium">${line.amount.toLocaleString()}</TableCell>
                              <TableCell>
                                <div className="flex gap-2">
                                  <Dialog>
                                    <DialogTrigger asChild>
                                      <Button variant="ghost" size="sm" data-testid={`button-edit-${line.id}`}>
                                        <i className="fas fa-edit"></i>
                                      </Button>
                                    </DialogTrigger>
                                    <DialogContent className="max-w-3xl">
                                      <DialogHeader>
                                        <DialogTitle>Edit Budget Line Item</DialogTitle>
                                      </DialogHeader>
                                      <BudgetLineForm
                                        initialData={line}
                                        onSubmit={(updated) => updateBudgetLine(line.id!, updated)}
                                        onCancel={() => {}}
                                      />
                                    </DialogContent>
                                  </Dialog>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => deleteBudgetLine(line.id!)}
                                    data-testid={`button-delete-${line.id}`}
                                  >
                                    <Trash2 className="w-4 h-4 text-destructive" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// Budget Line Form Component
interface BudgetLineFormProps {
  initialData?: BudgetLine;
  onSubmit: (line: BudgetLine) => void;
  onCancel: () => void;
}

function BudgetLineForm({ initialData, onSubmit, onCancel }: BudgetLineFormProps) {
  const [formData, setFormData] = useState<BudgetLine>(
    initialData || {
      category: "Personnel",
      description: "",
      amount: 0,
      year1Amount: 0,
      year2Amount: 0,
      year3Amount: 0,
      year4Amount: 0,
      year5Amount: 0,
    }
  );

  const getSubcategories = () => {
    switch (formData.category) {
      case "Personnel":
        return PERSONNEL_SUBCATEGORIES;
      case "ARS Services":
        return ARS_SUBCATEGORIES;
      case "Other Direct Costs":
        return OTHER_SUBCATEGORIES;
      default:
        return [];
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="category">Category *</Label>
          <Select
            value={formData.category}
            onValueChange={(value) => setFormData({ ...formData, category: value, subcategory: "" })}
          >
            <SelectTrigger id="category" data-testid="select-category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DEFAULT_CATEGORIES.map(cat => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="subcategory">Subcategory</Label>
          <Select
            value={formData.subcategory || ""}
            onValueChange={(value) => setFormData({ ...formData, subcategory: value })}
          >
            <SelectTrigger id="subcategory" data-testid="select-subcategory">
              <SelectValue placeholder="Select subcategory" />
            </SelectTrigger>
            <SelectContent>
              {getSubcategories().map(sub => (
                <SelectItem key={sub} value={sub}>{sub}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="description">Description *</Label>
        <Input
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="e.g., Principal Investigator (15% effort)"
          required
          data-testid="input-description"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="rate">Rate</Label>
          <Input
            id="rate"
            type="number"
            step="0.01"
            value={formData.rate || ""}
            onChange={(e) => setFormData({ ...formData, rate: parseFloat(e.target.value) || 0 })}
            placeholder="0.00"
            data-testid="input-rate"
          />
        </div>
        <div>
          <Label htmlFor="basis">Basis</Label>
          <Input
            id="basis"
            value={formData.basis || ""}
            onChange={(e) => setFormData({ ...formData, basis: e.target.value })}
            placeholder="e.g., per hour, annual"
            data-testid="input-basis"
          />
        </div>
      </div>

      <div>
        <Label className="text-sm font-semibold">Year-by-Year Amounts</Label>
        <div className="grid grid-cols-5 gap-2 mt-2">
          <div>
            <Label htmlFor="year1" className="text-xs">Year 1</Label>
            <Input
              id="year1"
              type="number"
              step="0.01"
              value={formData.year1Amount || ""}
              onChange={(e) => setFormData({ ...formData, year1Amount: parseFloat(e.target.value) || 0 })}
              placeholder="0.00"
              data-testid="input-year1"
            />
          </div>
          <div>
            <Label htmlFor="year2" className="text-xs">Year 2</Label>
            <Input
              id="year2"
              type="number"
              step="0.01"
              value={formData.year2Amount || ""}
              onChange={(e) => setFormData({ ...formData, year2Amount: parseFloat(e.target.value) || 0 })}
              placeholder="0.00"
              data-testid="input-year2"
            />
          </div>
          <div>
            <Label htmlFor="year3" className="text-xs">Year 3</Label>
            <Input
              id="year3"
              type="number"
              step="0.01"
              value={formData.year3Amount || ""}
              onChange={(e) => setFormData({ ...formData, year3Amount: parseFloat(e.target.value) || 0 })}
              placeholder="0.00"
              data-testid="input-year3"
            />
          </div>
          <div>
            <Label htmlFor="year4" className="text-xs">Year 4</Label>
            <Input
              id="year4"
              type="number"
              step="0.01"
              value={formData.year4Amount || ""}
              onChange={(e) => setFormData({ ...formData, year4Amount: parseFloat(e.target.value) || 0 })}
              placeholder="0.00"
              data-testid="input-year4"
            />
          </div>
          <div>
            <Label htmlFor="year5" className="text-xs">Year 5</Label>
            <Input
              id="year5"
              type="number"
              step="0.01"
              value={formData.year5Amount || ""}
              onChange={(e) => setFormData({ ...formData, year5Amount: parseFloat(e.target.value) || 0 })}
              placeholder="0.00"
              data-testid="input-year5"
            />
          </div>
        </div>
      </div>

      <div>
        <Label htmlFor="notes">Notes</Label>
        <Input
          id="notes"
          value={formData.notes || ""}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          placeholder="Additional notes (optional)"
          data-testid="input-notes"
        />
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" data-testid="button-submit-line">
          {initialData ? "Update" : "Add"} Line Item
        </Button>
      </div>
    </form>
  );
}
