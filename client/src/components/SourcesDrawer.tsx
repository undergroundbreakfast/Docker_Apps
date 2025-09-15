import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { StructuredOutput } from "@shared/schema";

interface ChatResponse extends StructuredOutput {
  sources?: Array<{
    url: string;
    title: string;
    snippet: string;
    version?: string;
  }>;
}

interface SourcesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  response: ChatResponse | null;
}

export default function SourcesDrawer({ isOpen, onClose, response }: SourcesDrawerProps) {
  if (!response?.sources) {
    return null;
  }

  const handleSourceClick = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-96 sm:max-w-96" data-testid="sources-drawer">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <i className="fas fa-link text-primary"></i>
            Sources & Citations
          </SheetTitle>
        </SheetHeader>

        <div className="mt-6">
          {/* Confidence Score */}
          {response.confidence && (
            <div className="mb-6 p-4 bg-secondary rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-foreground">Response Confidence</span>
                <span className="text-sm font-bold">
                  {Math.round(response.confidence * 100)}%
                </span>
              </div>
              <div className="w-full bg-background rounded-full h-2">
                <div
                  className="h-2 rounded-full bg-gradient-to-r from-red-500 via-yellow-500 to-green-500"
                  style={{ width: `${response.confidence * 100}%` }}
                ></div>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Based on source relevance and policy coverage
              </p>
            </div>
          )}

          {/* Citations Overview */}
          <div className="mb-6">
            <h3 className="text-sm font-medium text-foreground mb-3">
              Citations ({response.citations?.length || 0})
            </h3>
            <div className="space-y-2">
              {response.citations?.map((url, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 text-xs p-2 bg-accent/50 rounded border"
                >
                  <i className="fas fa-external-link-alt text-primary"></i>
                  <span className="flex-1 truncate text-muted-foreground">{url}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 px-2"
                    onClick={() => handleSourceClick(url)}
                    data-testid={`button-citation-${index}`}
                  >
                    <i className="fas fa-external-link-alt text-xs"></i>
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* Source Documents */}
          <div>
            <h3 className="text-sm font-medium text-foreground mb-3">
              Source Documents ({response.sources.length})
            </h3>
            <ScrollArea className="h-[400px]">
              <div className="space-y-4 pr-4">
                {response.sources.map((source, index) => (
                  <div
                    key={index}
                    className="border border-border rounded-lg p-4 hover:bg-accent/50 transition-colors cursor-pointer"
                    onClick={() => handleSourceClick(source.url)}
                    data-testid={`source-${index}`}
                  >
                    {/* Source Header */}
                    <div className="flex items-start justify-between mb-3">
                      <h4 className="text-sm font-medium text-foreground line-clamp-2">
                        {source.title}
                      </h4>
                      {source.version && (
                        <Badge variant="outline" className="text-xs ml-2 flex-shrink-0">
                          v{source.version}
                        </Badge>
                      )}
                    </div>

                    {/* Source Snippet */}
                    <p className="text-xs text-muted-foreground mb-3 line-clamp-4">
                      "{source.snippet}"
                    </p>

                    {/* Source URL */}
                    <div className="flex items-center gap-2">
                      <i className="fas fa-link text-primary text-xs"></i>
                      <span className="text-xs text-primary hover:underline truncate">
                        {source.url}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 px-2 ml-auto"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSourceClick(source.url);
                        }}
                        data-testid={`button-source-external-${index}`}
                      >
                        <i className="fas fa-external-link-alt text-xs"></i>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>

          {/* Footer */}
          <div className="mt-6 pt-4 border-t border-border">
            <p className="text-xs text-muted-foreground text-center">
              All sources are from official UCSF policy documents and guidelines.
              Click any source to view the complete document.
            </p>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
