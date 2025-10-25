import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Calendar, AlertTriangle } from "lucide-react";
import { format, subBusinessDays, parse } from "date-fns";

interface DeadlineItem {
  item: string;
  deadline: Date;
  description: string;
  critical: boolean;
}

export default function OSRTimeline() {
  const [sponsorDeadline, setSponsorDeadline] = useState<string>("");
  const [fundingType, setFundingType] = useState<"federal" | "industry">("federal");
  
  const calculateDeadlines = (): DeadlineItem[] => {
    if (!sponsorDeadline) return [];
    
    try {
      const deadline = parse(sponsorDeadline, "yyyy-MM-dd", new Date());
      const deadlines: DeadlineItem[] = [];
      
      if (fundingType === "federal") {
        deadlines.push({
          item: "Submit final budget and proposal (excluding research plan)",
          deadline: subBusinessDays(deadline, 5),
          description: "OSR requires 5 business days to review and submit",
          critical: true,
        });
        
        deadlines.push({
          item: "Submit research plan to OSR",
          deadline: subBusinessDays(deadline, 3),
          description: "OSR requires 3 business days to compile and submit",
          critical: true,
        });
        
        deadlines.push({
          item: "Schedule consultation with OSR Grants Officer",
          deadline: subBusinessDays(deadline, 15),
          description: "Recommended to review budget and proposal strategy early",
          critical: false,
        });
        
        deadlines.push({
          item: "Complete PI certification",
          deadline: subBusinessDays(deadline, 5),
          description: "PI must certify proposal accuracy and accept management responsibility",
          critical: true,
        });
      } else {
        deadlines.push({
          item: "Submit final materials and budgets to OSR",
          deadline: subBusinessDays(deadline, 1),
          description: "Industry grants require all materials before application",
          critical: true,
        });
        
        deadlines.push({
          item: "Notify Industry Contracts Division upon submission",
          deadline: deadline,
          description: "Required for industry-sponsored research",
          critical: true,
        });
      }
      
      return deadlines.sort((a, b) => a.deadline.getTime() - b.deadline.getTime());
    } catch (error) {
      return [];
    }
  };

  const deadlines = calculateDeadlines();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <Card data-testid="card-osr-timeline">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          OSR Pre-Award Timeline
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Calculate submission deadlines based on Office of Sponsored Research requirements
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Input Section */}
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="sponsor-deadline" className="text-sm font-medium">
              Sponsor Deadline Date
            </Label>
            <Input
              id="sponsor-deadline"
              type="date"
              value={sponsorDeadline}
              onChange={(e) => setSponsorDeadline(e.target.value)}
              data-testid="input-sponsor-deadline"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium">Funding Type</Label>
            <div className="flex gap-4">
              <Button
                variant={fundingType === "federal" ? "default" : "outline"}
                size="sm"
                onClick={() => setFundingType("federal")}
                data-testid="button-funding-federal"
              >
                Federal/Non-Profit
              </Button>
              <Button
                variant={fundingType === "industry" ? "default" : "outline"}
                size="sm"
                onClick={() => setFundingType("industry")}
                data-testid="button-funding-industry"
              >
                Industry
              </Button>
            </div>
          </div>
        </div>

        {/* Timeline Display */}
        {deadlines.length > 0 && (
          <div className="space-y-4">
            <div className="border-l-2 border-primary pl-4 space-y-4">
              {deadlines.map((item, index) => {
                const isPast = item.deadline < today;
                const isUpcoming = item.deadline >= today && item.deadline <= new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
                
                return (
                  <div key={index} className="relative">
                    <div className={`flex items-start gap-3 ${isPast ? 'opacity-50' : ''}`}>
                      <div className={`flex-shrink-0 w-3 h-3 rounded-full -ml-[1.44rem] mt-1 ${
                        item.critical ? 'bg-red-500' : 'bg-blue-500'
                      }`} />
                      
                      <div className="flex-1">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h4 className={`text-sm font-medium ${item.critical ? 'text-red-600 dark:text-red-400' : 'text-foreground'}`}>
                            {item.critical && <AlertTriangle className="w-3 h-3 inline mr-1" />}
                            {item.item}
                          </h4>
                          <span className={`text-sm font-semibold whitespace-nowrap ${
                            isPast ? 'text-muted-foreground' : 
                            isUpcoming ? 'text-amber-600 dark:text-amber-400' : 
                            'text-primary'
                          }`}>
                            {format(item.deadline, "MMM d, yyyy")}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {item.description}
                        </p>
                        {isUpcoming && (
                          <p className="text-xs text-amber-600 dark:text-amber-400 mt-1 font-medium">
                            <i className="fas fa-clock mr-1"></i>
                            Due within 7 days
                          </p>
                        )}
                        {isPast && (
                          <p className="text-xs text-red-600 dark:text-red-400 mt-1 font-medium">
                            <i className="fas fa-exclamation-circle mr-1"></i>
                            Deadline passed
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Warning */}
            <div className="bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
              <h4 className="text-sm font-medium text-amber-800 dark:text-amber-200 mb-2">
                <i className="fas fa-exclamation-triangle mr-1"></i>
                Important OSR Policy
              </h4>
              <p className="text-xs text-amber-700 dark:text-amber-300">
                Once a final budget is submitted to OSR, revisions may not be possible. Please ensure all budget details are finalized before submission. Contact your departmental Grants Officer early in the process for guidance.
              </p>
            </div>
          </div>
        )}

        {deadlines.length === 0 && sponsorDeadline && (
          <p className="text-sm text-muted-foreground text-center py-4">
            Enter a sponsor deadline date to calculate OSR submission timeline
          </p>
        )}
      </CardContent>
    </Card>
  );
}
