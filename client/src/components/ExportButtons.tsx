import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";

interface ExportButtonsProps {
  type: "checklist" | "budget" | "rppr";
  data: any;
  filename?: string;
  projectId?: string;
}

export default function ExportButtons({ type, data, filename, projectId }: ExportButtonsProps) {
  const [isExporting, setIsExporting] = useState<string | null>(null);
  const { toast } = useToast();

  const handleExport = async (format: string) => {
    setIsExporting(format);
    
    try {
      const exportType = `${type}-${format}`;
      const params = new URLSearchParams();
      
      if (projectId) {
        params.append('projectId', projectId);
      }
      
      if (data) {
        params.append('data', JSON.stringify(data));
      }

      const response = await fetch(`/api/exports/${exportType}?${params}`);
      
      if (!response.ok) {
        throw new Error('Export failed');
      }

      // Create download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      // Set filename based on type and format
      const timestamp = new Date().toISOString().split('T')[0];
      const baseFilename = filename || `${type}-export`;
      link.download = `${baseFilename}-${timestamp}.${format}`;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast({
        title: "Export Successful",
        description: `${format.toUpperCase()} file has been downloaded.`,
      });
    } catch (error) {
      console.error('Export error:', error);
      toast({
        title: "Export Failed",
        description: "Unable to generate export file. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(null);
    }
  };

  const getExportOptions = () => {
    switch (type) {
      case "checklist":
        return [
          { format: "pdf", icon: "fas fa-file-pdf", label: "Export as PDF", color: "text-red-600" },
        ];
      case "budget":
        return [
          { format: "csv", icon: "fas fa-file-csv", label: "Export as CSV", color: "text-green-600" },
        ];
      case "rppr":
        return [
          { format: "docx", icon: "fas fa-file-word", label: "Export as DOCX", color: "text-blue-600" },
        ];
      default:
        return [];
    }
  };

  const exportOptions = getExportOptions();

  if (exportOptions.length === 0) {
    return null;
  }

  if (exportOptions.length === 1) {
    const option = exportOptions[0];
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={() => handleExport(option.format)}
        disabled={isExporting !== null}
        data-testid={`button-export-${option.format}`}
      >
        {isExporting === option.format ? (
          <>
            <i className="fas fa-spinner fa-spin mr-2"></i>
            Exporting...
          </>
        ) : (
          <>
            <i className={`${option.icon} mr-2 ${option.color}`}></i>
            Export {option.format.toUpperCase()}
          </>
        )}
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" data-testid="button-export-menu">
          <i className="fas fa-download mr-2"></i>
          Export
          <i className="fas fa-chevron-down ml-2"></i>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {exportOptions.map((option) => (
          <DropdownMenuItem
            key={option.format}
            onClick={() => handleExport(option.format)}
            disabled={isExporting !== null}
            data-testid={`menuitem-export-${option.format}`}
          >
            {isExporting === option.format ? (
              <>
                <i className="fas fa-spinner fa-spin mr-2 w-4"></i>
                Exporting...
              </>
            ) : (
              <>
                <i className={`${option.icon} mr-2 w-4 ${option.color}`}></i>
                {option.label}
              </>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
