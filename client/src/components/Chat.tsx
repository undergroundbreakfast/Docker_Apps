import { useState, useRef, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import Message from "./Message";
import SourcesDrawer from "./SourcesDrawer";
import type { StructuredOutput } from "@shared/schema";

interface ChatProps {
  fullScreen?: boolean;
}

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

export default function Chat({ fullScreen = false }: ChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [showSources, setShowSources] = useState(false);
  const [selectedResponse, setSelectedResponse] = useState<ChatResponse | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const chatMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest("POST", "/api/chat", { message });
      return response.json();
    },
    onSuccess: (data: ChatResponse, message: string) => {
      const assistantMessage: ChatMessage = {
        id: Date.now().toString() + "-assistant",
        type: "assistant",
        content: data.guidanceText,
        response: data,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, assistantMessage]);
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  const taskMutation = useMutation({
    mutationFn: async (checklist: any[]) => {
      const response = await apiRequest("POST", "/api/tasks/materialize", { checklist });
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Tasks Created",
        description: `${data.count} tasks have been added to your dashboard.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/portfolio"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create tasks. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || chatMutation.isPending) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString() + "-user",
      type: "user", 
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    chatMutation.mutate(input.trim());
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleMakeTasks = (checklist: any[]) => {
    taskMutation.mutate(checklist);
  };

  const handleShowSources = (response: ChatResponse) => {
    setSelectedResponse(response);
    setShowSources(true);
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    // Add welcome message on mount
    if (messages.length === 0) {
      const welcomeMessage: ChatMessage = {
        id: "welcome",
        type: "assistant",
        content: "Hello! I'm your AI Research Assistant. I can help you with grant preparation, compliance requirements, ARS budget calculations, and RPPR outline generation. What would you like to work on today?",
        timestamp: new Date(),
      };
      setMessages([welcomeMessage]);
    }
  }, []);

  const containerClasses = fullScreen 
    ? "h-full flex flex-col"
    : "bg-card rounded-xl border border-border h-[600px] flex flex-col";

  return (
    <>
      <div className={containerClasses} data-testid="chat-container">
        {/* Header */}
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-foreground">AI Research Assistant</h3>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                <i className="fas fa-shield-check mr-1"></i>
                Grounded Only
              </Badge>
              <Button variant="ghost" size="sm" data-testid="button-chat-settings">
                <i className="fas fa-cog"></i>
              </Button>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            Ask me about grants, compliance, budgets, or RPPR requirements
          </p>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6" data-testid="chat-messages">
          {messages.map((message) => (
            <Message
              key={message.id}
              message={message}
              onMakeTasks={handleMakeTasks}
              onShowSources={handleShowSources}
              isCreatingTasks={taskMutation.isPending}
            />
          ))}
          {chatMutation.isPending && (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                <i className="fas fa-robot text-primary-foreground text-sm"></i>
              </div>
              <div className="bg-secondary rounded-lg px-4 py-3 max-w-[80%]">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
                  <div className="w-2 h-2 bg-primary rounded-full animate-pulse" style={{ animationDelay: "0.2s" }}></div>
                  <div className="w-2 h-2 bg-primary rounded-full animate-pulse" style={{ animationDelay: "0.4s" }}></div>
                  <span className="text-sm text-muted-foreground ml-2">Thinking...</span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-6 border-t border-border">
          <form onSubmit={handleSubmit} className="flex items-end gap-3">
            <div className="flex-1">
              <Textarea
                ref={textareaRef}
                rows={2}
                placeholder="Ask me about grants, compliance, or research requirements..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="resize-none"
                disabled={chatMutation.isPending}
                data-testid="textarea-chat-input"
              />
            </div>
            <Button 
              type="submit"
              disabled={!input.trim() || chatMutation.isPending}
              data-testid="button-send-message"
            >
              <i className="fas fa-paper-plane"></i>
            </Button>
          </form>
          <p className="text-xs text-muted-foreground mt-2">
            Press Enter to send, Shift+Enter for new line
          </p>
        </div>
      </div>

      {/* Sources Drawer */}
      <SourcesDrawer
        isOpen={showSources}
        onClose={() => setShowSources(false)}
        response={selectedResponse}
      />
    </>
  );
}
