import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { ComplianceItem } from "@shared/schema";

export default function Compliance() {
  const { toast } = useToast();
  const [typeFilter, setTypeFilter] = useState("all");

  const { data: portfolio, isLoading, error } = useQuery({
    queryKey: ["/api/portfolio"],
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

  const complianceItems = portfolio?.complianceItems || [];
  
  const filteredItems = complianceItems.filter((item: ComplianceItem) => {
    return typeFilter === "all" || item.type === typeFilter;
  });

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "approved":
        return "default";
      case "pending":
        return "secondary";
      case "expired":
        return "destructive";
      case "needs_review":
        return "destructive";
      default:
        return "outline";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return "fas fa-check-circle text-green-600";
      case "pending":
        return "fas fa-clock text-amber-600";
      case "expired":
        return "fas fa-exclamation-triangle text-red-600";
      case "needs_review":
        return "fas fa-exclamation-triangle text-red-600";
      default:
        return "fas fa-question-circle text-muted-foreground";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "irb":
        return "fas fa-users text-blue-600";
      case "iacuc":
        return "fas fa-paw text-green-600";
      case "biosafety":
        return "fas fa-shield-virus text-orange-600";
      case "radiation":
        return "fas fa-radiation text-red-600";
      default:
        return "fas fa-shield-alt text-muted-foreground";
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "irb":
        return "IRB (Human Subjects)";
      case "iacuc":
        return "IACUC (Animal Care)";
      case "biosafety":
        return "Biosafety";
      case "radiation":
        return "Radiation Safety";
      default:
        return type.toUpperCase();
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="mb-8">
          <Skeleton className="h-8 w-64 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16" />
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
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-foreground">Compliance Management</h2>
            <p className="text-muted-foreground">
              Monitor IRB, IACUC, biosafety, and radiation safety requirements
            </p>
          </div>
          <Button data-testid="button-add-compliance">
            <i className="fas fa-plus mr-2"></i>
            Add Compliance Item
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card data-testid="card-total-compliance">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Total Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground" data-testid="text-total-compliance">
              {complianceItems.length}
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-approved-compliance">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Approved</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600" data-testid="text-approved-compliance">
              {complianceItems.filter((item: ComplianceItem) => item.status === "approved").length}
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-pending-compliance">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-600" data-testid="text-pending-compliance">
              {complianceItems.filter((item: ComplianceItem) => item.status === "pending").length}
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-expiring-compliance">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Expiring Soon</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600" data-testid="text-expiring-compliance">
              {complianceItems.filter((item: ComplianceItem) => {
                if (!item.expirationDate) return false;
                const expirationDate = new Date(item.expirationDate);
                const now = new Date();
                const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
                return expirationDate <= thirtyDaysFromNow && expirationDate >= now;
              }).length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Filter Compliance Items</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="w-full md:w-48">
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger data-testid="select-type-filter">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="irb">IRB (Human Subjects)</SelectItem>
                <SelectItem value="iacuc">IACUC (Animal Care)</SelectItem>
                <SelectItem value="biosafety">Biosafety</SelectItem>
                <SelectItem value="radiation">Radiation Safety</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Compliance Items */}
      {filteredItems.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-shield-alt text-2xl text-muted-foreground"></i>
            </div>
            <h3 className="text-lg font-medium text-foreground mb-2">No compliance items found</h3>
            <p className="text-muted-foreground mb-6">
              {typeFilter !== "all" 
                ? "No items match the selected filter"
                : "Add compliance requirements for your research projects"
              }
            </p>
            <Button data-testid="button-add-first-compliance">
              <i className="fas fa-plus mr-2"></i>
              Add Compliance Requirement
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {filteredItems.map((item: ComplianceItem) => (
            <Card key={item.id} className="hover-lift" data-testid={`card-compliance-${item.id}`}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-secondary rounded-lg flex items-center justify-center">
                      <i className={getTypeIcon(item.type)}></i>
                    </div>
                    <div>
                      <CardTitle className="text-lg">{getTypeLabel(item.type)}</CardTitle>
                      <CardDescription>
                        Protocol #{item.protocolNumber || "TBD"}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={getStatusVariant(item.status)}>
                      <i className={getStatusIcon(item.status) + " mr-1"}></i>
                      {item.status.replace("_", " ").toUpperCase()}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Dates */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    {item.approvalDate && (
                      <div>
                        <p className="text-muted-foreground">Approval Date</p>
                        <p className="font-medium" data-testid={`text-approval-date-${item.id}`}>
                          {new Date(item.approvalDate).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                    {item.expirationDate && (
                      <div>
                        <p className="text-muted-foreground">Expiration Date</p>
                        <p className="font-medium" data-testid={`text-expiration-date-${item.id}`}>
                          {new Date(item.expirationDate).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                    {item.nextReviewDate && (
                      <div>
                        <p className="text-muted-foreground">Next Review</p>
                        <p className="font-medium" data-testid={`text-next-review-${item.id}`}>
                          {new Date(item.nextReviewDate).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Notes */}
                  {item.notes && (
                    <div>
                      <p className="text-muted-foreground text-sm mb-2">Notes</p>
                      <p className="text-sm" data-testid={`text-notes-${item.id}`}>
                        {item.notes}
                      </p>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-4 border-t border-border">
                    <Button variant="outline" size="sm" data-testid={`button-view-details-${item.id}`}>
                      <i className="fas fa-eye mr-2"></i>
                      View Details
                    </Button>
                    <Button variant="outline" size="sm" data-testid={`button-edit-${item.id}`}>
                      <i className="fas fa-edit mr-2"></i>
                      Edit
                    </Button>
                    {item.status === "approved" && item.expirationDate && (
                      <Button variant="outline" size="sm" data-testid={`button-renew-${item.id}`}>
                        <i className="fas fa-redo mr-2"></i>
                        Renew
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Results Summary */}
      {filteredItems.length > 0 && (
        <div className="mt-8 text-center text-sm text-muted-foreground">
          Showing {filteredItems.length} of {complianceItems.length} compliance items
        </div>
      )}
    </div>
  );
}
