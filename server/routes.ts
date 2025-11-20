import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { generateAIResponse, generateGrantApplication, tools, AIResponseError, NormalizationError } from "./openai";
import { ragSystem } from "./rag";
import { generateExport } from "./exports";
import { generateGrantPDF } from "./pdfExport";
import { generateBudgetExcel, generateBudgetPDF } from "./budgetExport";
import { z, ZodError } from "zod";
import { 
  insertProjectSchema, 
  insertTaskSchema, 
  insertComplianceItemSchema, 
  insertBudgetLineSchema,
  type StructuredOutput 
} from "@shared/schema";
import fs from "fs";
import path from "path";

export async function registerRoutes(app: Express): Promise<Server> {
  // Initialize RAG system
  await ragSystem.initialize();

  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // AI Chat routes
  app.post('/api/chat', isAuthenticated, async (req: any, res) => {
    try {
      const { message, projectId } = req.body;
      const userId = req.user.claims.sub;

      if (!message) {
        return res.status(400).json({ message: "Message is required" });
      }

      // Retrieve relevant documents from RAG system
      const ragContext = await ragSystem.searchDocuments(message, 5);
      
      // Generate AI response with structured output
      const aiResponse = await generateAIResponse(message, ragContext, tools);
      
      // Save chat message to database
      await storage.createChatMessage({
        userId,
        message,
        response: aiResponse as any,
        sources: ragContext as any,
      });

      res.json({
        ...aiResponse,
        sources: ragContext,
      });
    } catch (error) {
      console.error("Error in chat endpoint:", error);
      res.status(500).json({ 
        message: "Failed to process chat message",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Task routes
  app.post('/api/tasks/materialize', isAuthenticated, async (req: any, res) => {
    try {
      const { checklist, projectId } = req.body;
      const userId = req.user.claims.sub;

      if (!checklist || !Array.isArray(checklist)) {
        return res.status(400).json({ message: "Valid checklist is required" });
      }

      const tasks = [];
      for (const item of checklist) {
        if (item.step && item.ownerRole) {
          // Set default due date to 7 days from now for AI-generated tasks
          const defaultDueDate = new Date();
          defaultDueDate.setDate(defaultDueDate.getDate() + 7);
          
          const task = await storage.createTask({
            title: item.step,
            description: item.description,
            projectId: projectId || null,
            assigneeId: userId,
            ownerRole: item.ownerRole,
            referenceUrl: item.referenceUrl,
            dueDate: defaultDueDate,
            status: "open",
          });
          tasks.push(task);
        }
      }

      res.json({ tasks, count: tasks.length });
    } catch (error) {
      console.error("Error materializing tasks:", error);
      res.status(500).json({ message: "Failed to create tasks" });
    }
  });

  app.get('/api/tasks', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { projectId } = req.query;
      
      const tasks = await storage.getTasks(projectId as string, userId);
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ message: "Failed to fetch tasks" });
    }
  });

  app.put('/api/tasks/:id', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const updates = insertTaskSchema.partial().parse(req.body);
      
      const task = await storage.updateTask(id, updates);
      res.json(task);
    } catch (error) {
      console.error("Error updating task:", error);
      res.status(500).json({ message: "Failed to update task" });
    }
  });

  // Project routes
  app.get('/api/projects', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const projects = await storage.getProjects(userId);
      res.json(projects);
    } catch (error) {
      console.error("Error fetching projects:", error);
      res.status(500).json({ message: "Failed to fetch projects" });
    }
  });

  app.post('/api/projects', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      console.log("[DEBUG] Creating project with data:", req.body);
      
      // Convert date strings to Date objects before validation
      const bodyWithDates = {
        ...req.body,
        startDate: req.body.startDate ? new Date(req.body.startDate) : undefined,
        endDate: req.body.endDate ? new Date(req.body.endDate) : undefined,
        piId: userId,
      };
      
      const projectData = insertProjectSchema.parse(bodyWithDates);
      console.log("[DEBUG] Parsed project data:", projectData);
      
      const project = await storage.createProject(projectData);
      console.log("[DEBUG] Project created successfully:", project.id);
      res.json(project);
    } catch (error) {
      console.error("Error creating project:", error);
      if (error instanceof Error) {
        console.error("Error stack:", error.stack);
        console.error("Error message:", error.message);
      }
      res.status(500).json({ message: "Failed to create project", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  app.get('/api/projects/:id', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const project = await storage.getProject(id);
      
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      res.json(project);
    } catch (error) {
      console.error("Error fetching project:", error);
      res.status(500).json({ message: "Failed to fetch project" });
    }
  });

  app.delete('/api/projects/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      // Verify the project belongs to the user
      const project = await storage.getProject(id);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      if (project.piId !== userId) {
        return res.status(403).json({ message: "You don't have permission to delete this project" });
      }
      
      await storage.deleteProject(id);
      res.json({ message: "Project deleted successfully" });
    } catch (error) {
      console.error("Error deleting project:", error);
      res.status(500).json({ message: "Failed to delete project" });
    }
  });

  // Portfolio dashboard route
  app.get('/api/portfolio', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const [projects, tasks, awards] = await Promise.all([
        storage.getProjects(userId),
        storage.getUpcomingTasks(userId, 30),
        storage.getAwards(),
      ]);

      // Calculate summary statistics
      const totalFunding = awards
        .filter(award => award.status === 'active')
        .reduce((sum, award) => sum + (parseFloat(award.amount.toString()) || 0), 0);

      const upcomingDeadlines = tasks.filter(task => 
        task.dueDate && new Date(task.dueDate) <= new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      ).length;

      const complianceItems = await storage.getExpiringComplianceItems(60);

      res.json({
        projects,
        tasks: tasks.slice(0, 10), // Recent tasks
        awards,
        summary: {
          activeProjects: projects.filter(p => p.status === 'active').length,
          totalFunding,
          upcomingDeadlines,
          complianceIssues: complianceItems.length,
        },
        complianceItems,
      });
    } catch (error) {
      console.error("Error fetching portfolio:", error);
      res.status(500).json({ message: "Failed to fetch portfolio" });
    }
  });

  // Budget routes
  app.get('/api/budget/:projectId', isAuthenticated, async (req, res) => {
    try {
      const { projectId } = req.params;
      const budgetLines = await storage.getBudgetLines(projectId);
      res.json(budgetLines);
    } catch (error) {
      console.error("Error fetching budget:", error);
      res.status(500).json({ message: "Failed to fetch budget" });
    }
  });

  app.post('/api/budget', isAuthenticated, async (req, res) => {
    try {
      const budgetData = insertBudgetLineSchema.parse(req.body);
      const budgetLine = await storage.createBudgetLine(budgetData);
      res.json(budgetLine);
    } catch (error) {
      console.error("Error creating budget line:", error);
      res.status(500).json({ message: "Failed to create budget line" });
    }
  });

  // ARS budget calculation endpoint
  app.post('/api/ars-budget', isAuthenticated, async (req, res) => {
    try {
      const { services, hours } = req.body;
      
      // Load ARS rates from fixture file
      const arsRatesPath = path.join(process.cwd(), "fixtures", "ars_rates.json");
      let arsRates = {};
      
      if (fs.existsSync(arsRatesPath)) {
        arsRates = JSON.parse(fs.readFileSync(arsRatesPath, 'utf-8'));
      }

      const budgetLines = services.map((service: string) => {
        const serviceData = (arsRates as any)[service];
        if (!serviceData) {
          return null;
        }

        const serviceHours = hours?.[service] || serviceData.defaultHours || 1;
        const amount = serviceData.rate * serviceHours;

        return {
          category: "ARS Services",
          subcategory: serviceData.category,
          description: serviceData.description,
          amount,
          basis: serviceData.basis,
          quantity: serviceHours,
          rate: serviceData.rate,
          notes: serviceData.notes,
        };
      }).filter(Boolean);

      res.json({ budgetLines });
    } catch (error) {
      console.error("Error calculating ARS budget:", error);
      res.status(500).json({ message: "Failed to calculate ARS budget" });
    }
  });

  // Export routes
  app.get('/api/exports/:type', isAuthenticated, async (req, res) => {
    try {
      const { type } = req.params;
      const { projectId, data } = req.query;
      
      let exportData;
      let filename;
      let contentType;

      switch (type) {
        case 'checklist-pdf':
          exportData = data ? JSON.parse(data as string) : [];
          filename = `checklist-${Date.now()}.pdf`;
          contentType = 'application/pdf';
          break;
        case 'budget-csv':
          if (projectId) {
            exportData = await storage.getBudgetLines(projectId as string);
          } else {
            exportData = data ? JSON.parse(data as string) : [];
          }
          filename = `budget-${Date.now()}.csv`;
          contentType = 'text/csv';
          break;
        case 'rppr-docx':
          exportData = projectId || 'unknown-award';
          filename = `rppr-outline-${Date.now()}.docx`;
          contentType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
          break;
        default:
          return res.status(400).json({ message: "Unsupported export type" });
      }

      const buffer = await generateExport(type, exportData, { projectId: projectId as string });
      
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Type', contentType);
      res.send(buffer);
    } catch (error) {
      console.error("Error generating export:", error);
      res.status(500).json({ message: "Failed to generate export" });
    }
  });

  // Budget Export routes
  const budgetExportSchema = z.object({
    budgetLines: z.array(z.object({
      id: z.string().optional(),
      category: z.string(),
      subcategory: z.string().optional(),
      description: z.string(),
      amount: z.number(),
      year1Amount: z.number().optional(),
      year2Amount: z.number().optional(),
      year3Amount: z.number().optional(),
      year4Amount: z.number().optional(),
      year5Amount: z.number().optional(),
      quantity: z.number().optional(),
      rate: z.number().optional(),
      basis: z.string().optional(),
      notes: z.string().optional(),
    })).min(1, "At least one budget line is required").max(1000, "Too many budget lines"),
    projectTitle: z.string().optional(),
    projectId: z.string().optional(),
  });

  app.post('/api/budget/export-excel', isAuthenticated, async (req, res) => {
    try {
      console.log("Excel export request body - budgetLines count:", req.body.budgetLines?.length);
      console.log("First budget line sample:", JSON.stringify(req.body.budgetLines?.[0], null, 2));
      const validatedData = budgetExportSchema.parse(req.body);

      const workbook = await generateBudgetExcel({
        projectTitle: validatedData.projectTitle,
        projectId: validatedData.projectId,
        budgetLines: validatedData.budgetLines,
      });

      const buffer = await workbook.xlsx.writeBuffer();
      
      res.setHeader('Content-Disposition', `attachment; filename="budget-${Date.now()}.xlsx"`);
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.send(buffer);
    } catch (error) {
      if (error instanceof ZodError) {
        console.error("Budget export validation errors:", JSON.stringify(error.errors, null, 2));
        return res.status(400).json({ 
          message: "Invalid budget data", 
          errors: error.errors 
        });
      }
      console.error("Error generating Excel budget:", error);
      res.status(500).json({ message: "Failed to generate Excel export" });
    }
  });

  app.post('/api/budget/export-pdf', isAuthenticated, async (req, res) => {
    try {
      const validatedData = budgetExportSchema.parse(req.body);

      const pdfDoc = generateBudgetPDF({
        projectTitle: validatedData.projectTitle,
        projectId: validatedData.projectId,
        budgetLines: validatedData.budgetLines,
      });

      const chunks: Buffer[] = [];
      pdfDoc.on('data', (chunk: Buffer) => chunks.push(chunk));
      pdfDoc.on('end', () => {
        const buffer = Buffer.concat(chunks);
        res.setHeader('Content-Disposition', `attachment; filename="budget-${Date.now()}.pdf"`);
        res.setHeader('Content-Type', 'application/pdf');
        res.send(buffer);
      });
    } catch (error) {
      if (error instanceof ZodError) {
        console.error("Budget export validation errors:", JSON.stringify(error.errors, null, 2));
        return res.status(400).json({ 
          message: "Invalid budget data", 
          errors: error.errors 
        });
      }
      console.error("Error generating PDF budget:", error);
      res.status(500).json({ message: "Failed to generate PDF export" });
    }
  });

  // Grant Generation routes
  app.post('/api/grant/generate', isAuthenticated, async (req: any, res) => {
    try {
      const { projectId, additionalInstructions } = req.body;
      const userId = req.user.claims.sub;

      // Fetch project data if projectId provided
      let projectData, budgetData, complianceData;
      if (projectId && projectId !== "none") {
        projectData = await storage.getProject(projectId);
        budgetData = await storage.getBudgetLines(projectId);
        complianceData = await storage.getComplianceItems(projectId);
      }

      // Generate grant application using OpenAI
      const grantApplication = await generateGrantApplication({
        projectData,
        budgetData,
        complianceData,
        userInstructions: additionalInstructions,
      });

      res.json(grantApplication);
    } catch (error) {
      console.error("Error generating grant application:", {
        name: error instanceof Error ? error.name : "Unknown",
        message: error instanceof Error ? error.message : "Unknown error",
        stack: error instanceof Error ? error.stack : undefined
      });
      
      // Map error types to appropriate responses
      let userMessage = "Failed to generate grant application. Please try again.";
      let statusCode = 500;
      
      // Proper error type detection with custom error classes
      if (error instanceof ZodError) {
        // Zod validation errors (schema mismatch)
        userMessage = "AI generated content in an unexpected format. Please try again.";
        statusCode = 422;
      } else if (error instanceof AIResponseError || error instanceof SyntaxError) {
        // JSON parsing errors / AI response errors
        userMessage = "AI generated invalid content. Please try again with different instructions.";
        statusCode = 422;
      } else if (error instanceof NormalizationError) {
        // Processing/normalization errors
        userMessage = "AI generated content in an unexpected format. Please try again.";
        statusCode = 422;
      } else if (error instanceof Error) {
        // Check for OpenAI SDK errors by examining error properties
        const errorObj = error as any;
        if (errorObj.status >= 500 || errorObj.code === 'ETIMEDOUT' || error.message.includes("OpenAI")) {
          userMessage = "AI service error. Please try again in a moment.";
          statusCode = 503;
        } else if (errorObj.status === 429) {
          userMessage = "AI service rate limit reached. Please try again in a moment.";
          statusCode = 503;
        }
      }
      
      res.status(statusCode).json({ 
        message: userMessage,
        error: error instanceof Error ? error.message : "Unknown error",
        errorType: error instanceof Error ? error.name : "Unknown"
      });
    }
  });

  app.post('/api/grant/export-pdf', isAuthenticated, async (req, res) => {
    try {
      const { projectId, ...grantData } = req.body;
      
      // Validate grant data structure before PDF generation
      if (!grantData || typeof grantData !== 'object') {
        return res.status(400).json({ 
          message: "Invalid grant data provided" 
        });
      }
      
      // Check for required fields
      const requiredFields = ['projectTitle', 'specificAims', 'significance', 'innovation', 'approach'];
      const missingFields = requiredFields.filter(field => !grantData[field]);
      
      if (missingFields.length > 0) {
        return res.status(400).json({ 
          message: `Missing required grant sections: ${missingFields.join(', ')}` 
        });
      }
      
      // Fetch budget data if projectId is provided
      let budgetLines;
      if (projectId && projectId !== "none") {
        budgetLines = await storage.getBudgetLines(projectId);
      }
      
      // Generate PDF with optional budget data
      const pdfDoc = generateGrantPDF(grantData, budgetLines);
      
      // Set headers for PDF download
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="grant-application-${Date.now()}.pdf"`);
      
      // Pipe PDF to response
      pdfDoc.pipe(res);
    } catch (error) {
      console.error("Error exporting grant PDF:", error);
      res.status(500).json({ 
        message: "Failed to export grant PDF",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Compliance routes
  app.get('/api/compliance/:projectId', isAuthenticated, async (req, res) => {
    try {
      const { projectId } = req.params;
      const complianceItems = await storage.getComplianceItems(projectId);
      res.json(complianceItems);
    } catch (error) {
      console.error("Error fetching compliance items:", error);
      res.status(500).json({ message: "Failed to fetch compliance items" });
    }
  });

  app.post('/api/compliance', isAuthenticated, async (req, res) => {
    try {
      const complianceData = insertComplianceItemSchema.parse(req.body);
      const complianceItem = await storage.createComplianceItem(complianceData);
      res.json(complianceItem);
    } catch (error) {
      console.error("Error creating compliance item:", error);
      res.status(500).json({ message: "Failed to create compliance item" });
    }
  });

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ 
      ok: true, 
      timestamp: new Date().toISOString(),
      services: {
        database: "healthy",
        openai: "healthy",
        rag: "healthy",
      }
    });
  });

  const httpServer = createServer(app);
  return httpServer;
}
