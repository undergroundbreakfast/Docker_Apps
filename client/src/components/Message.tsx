import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { StructuredOutput } from "@shared/schema";

interface ChatResponse extends StructuredOutput {
  sources?: Array<{
    url: string;
    title: string;
    snippet: string;
    version?: string;
  }>;
}

interface ChatMessage {
  id: string;
  type: "user" | "assistant";
  content: string;
  response?: ChatResponse;
  timestamp: Date;
}

interface MessageProps {
  message: ChatMessage;
  onMakeTasks: (checklist: any[]) => void;
  onShowSources: (response: ChatResponse) => void;
  isCreatingTasks: boolean;
}

export default function Message({ message, onMakeTasks, onShowSources, isCreatingTasks }: MessageProps) {
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "PI":
        return "fas fa-user-md text-blue-600";
      case "SO":
        return "fas fa-user-tie text-green-600";
      case "DeptAdmin":
        return "fas fa-user-cog text-purple-600";
      case "CGA":
        return "fas fa-file-contract text-orange-600";
      case "ARS":
        return "fas fa-microscope text-teal-600";
      default:
        return "fas fa-user text-muted-foreground";
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case "PI":
        return "Principal Investigator";
      case "SO":
        return "Study Official";
      case "DeptAdmin":
        return "Department Admin";
      case "CGA":
        return "Contract & Grant Admin";
      case "ARS":
        return "Academic Research Systems";
      default:
        return role;
    }
  };

  if (message.type === "user") {
    return (
      <div className="flex items-start gap-3 justify-end" data-testid={`message-user-${message.id}`}>
        <div className="bg-primary text-primary-foreground rounded-lg px-4 py-3 max-w-[80%]">
          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
          <p className="text-xs opacity-70 mt-2">{formatTime(message.timestamp)}</p>
        </div>
        <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center flex-shrink-0">
          <i className="fas fa-user text-muted-foreground text-sm"></i>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3" data-testid={`message-assistant-${message.id}`}>
      <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
        <i className="fas fa-robot text-primary-foreground text-sm"></i>
      </div>
      <div className="flex-1">
        <div className="bg-secondary rounded-lg px-4 py-3">
          <p className="text-sm mb-3 whitespace-pre-wrap text-foreground">{message.content}</p>

          {/* Checklist */}
          {message.response?.checklist && message.response.checklist.length > 0 && (
            <div className="space-y-2 mb-4">
              <h4 className="text-sm font-medium text-foreground">Action Items:</h4>
              {message.response.checklist.map((item, index) => (
                <div key={index} className="flex items-start gap-3 text-sm">
                  <i className={`fas ${item.completed ? "fa-check-circle text-green-500" : "fa-circle text-muted-foreground"} mt-0.5`}></i>
                  <div className="flex-1">
                    <span className="text-foreground">{item.step}</span>
                    {item.description && (
                      <p className="text-xs text-muted-foreground mt-1">{item.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      <i className={`${getRoleIcon(item.ownerRole)} mr-1`}></i>
                      {item.ownerRole}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Tasks */}
          {message.response?.tasks && message.response.tasks.length > 0 && (
            <div className="space-y-2 mb-4">
              <h4 className="text-sm font-medium text-foreground">Generated Tasks:</h4>
              {message.response.tasks.map((task, index) => (
                <div key={index} className="flex items-start gap-3 text-sm p-2 bg-background rounded border">
                  <i className="fas fa-tasks text-primary mt-0.5"></i>
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{task.title}</p>
                    {task.description && (
                      <p className="text-xs text-muted-foreground mt-1">{task.description}</p>
                    )}
                    <div className="flex items-center gap-2 mt-2">
                      {task.dueDate && (
                        <span className="text-xs text-muted-foreground">
                          <i className="fas fa-calendar mr-1"></i>
                          Due: {new Date(task.dueDate).toLocaleDateString()}
                        </span>
                      )}
                      <Badge variant="outline" className="text-xs">
                        <i className={`${getRoleIcon(task.ownerRole)} mr-1`}></i>
                        {task.ownerRole}
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Budget Lines */}
          {message.response?.budgetLines && message.response.budgetLines.length > 0 && (
            <div className="space-y-2 mb-4">
              <h4 className="text-sm font-medium text-foreground">Budget Estimate:</h4>
              <div className="bg-background rounded border overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="bg-muted">
                    <tr>
                      <th className="text-left p-2">Service</th>
                      <th className="text-right p-2">Amount</th>
                      <th className="text-center p-2">Basis</th>
                    </tr>
                  </thead>
                  <tbody>
                    {message.response.budgetLines.map((line, index) => (
                      <tr key={index} className="border-t">
                        <td className="p-2">
                          <div>
                            <p className="font-medium">{line.category}</p>
                            {line.subcategory && (
                              <p className="text-muted-foreground">{line.subcategory}</p>
                            )}
                          </div>
                        </td>
                        <td className="text-right p-2 font-medium">
                          ${line.amount.toLocaleString()}
                        </td>
                        <td className="text-center p-2 text-muted-foreground">
                          {line.basis}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-muted border-t-2">
                    <tr>
                      <td className="p-2 font-medium">Total</td>
                      <td className="text-right p-2 font-bold">
                        ${message.response.budgetLines.reduce((sum, line) => sum + line.amount, 0).toLocaleString()}
                      </td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          )}

          {/* Risks */}
          {message.response?.risks && message.response.risks.length > 0 && (
            <div className="space-y-2 mb-4">
              <h4 className="text-sm font-medium text-foreground text-amber-600">
                <i className="fas fa-exclamation-triangle mr-1"></i>
                Important Notes:
              </h4>
              {message.response.risks.map((risk, index) => (
                <div key={index} className="flex items-start gap-2 text-sm p-2 bg-amber-50 border border-amber-200 rounded">
                  <i className="fas fa-info-circle text-amber-600 mt-0.5"></i>
                  <span className="text-amber-800">{risk}</span>
                </div>
              ))}
            </div>
          )}

          {/* Citations and Sources */}
          {message.response?.citations && message.response.citations.length > 0 && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-3 pt-3 border-t border-border">
              <i className="fas fa-link"></i>
              <span>Sources: {message.response.citations.length} documents cited</span>
              {message.response.sources && (
                <Button
                  variant="link"
                  size="sm"
                  className="text-xs h-auto p-0 text-primary hover:underline"
                  onClick={() => onShowSources(message.response!)}
                  data-testid={`button-view-sources-${message.id}`}
                >
                  View details
                </Button>
              )}
            </div>
          )}

          <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
            <p className="text-xs text-muted-foreground">{formatTime(message.timestamp)}</p>
            
            {/* Confidence indicator */}
            {message.response?.confidence && (
              <div className="flex items-center gap-1">
                <span className="text-xs text-muted-foreground">Confidence:</span>
                <div className="flex">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <i
                      key={i}
                      className={`fas fa-star text-xs ${
                        i < Math.round(message.response!.confidence * 5)
                          ? "text-yellow-400"
                          : "text-gray-300"
                      }`}
                    ></i>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        {message.response?.checklist && message.response.checklist.length > 0 && (
          <div className="mt-3">
            <Button
              onClick={() => onMakeTasks(message.response!.checklist!)}
              disabled={isCreatingTasks}
              className="text-sm"
              data-testid={`button-make-tasks-${message.id}`}
            >
              {isCreatingTasks ? (
                <>
                  <i className="fas fa-spinner fa-spin mr-2"></i>
                  Creating Tasks...
                </>
              ) : (
                <>
                  <i className="fas fa-tasks mr-2"></i>
                  Make Tasks
                </>
              )}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
