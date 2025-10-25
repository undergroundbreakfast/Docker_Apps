import {
  users,
  projects,
  tasks,
  complianceItems,
  chatMessages,
  budgetLines,
  awards,
  ragDocuments,
  type User,
  type UpsertUser,
  type InsertProject,
  type Project,
  type InsertTask,
  type Task,
  type InsertComplianceItem,
  type ComplianceItem,
  type InsertChatMessage,
  type ChatMessage,
  type InsertBudgetLine,
  type BudgetLine,
  type Award,
  type RagDocument,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte, or } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (IMPORTANT) these user operations are mandatory for Replit Auth.
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser & { id?: string }): Promise<User>;
  
  // Project operations
  createProject(project: InsertProject): Promise<Project>;
  getProjects(userId: string): Promise<Project[]>;
  getProject(id: string): Promise<Project | undefined>;
  updateProject(id: string, updates: Partial<InsertProject>): Promise<Project>;
  deleteProject(id: string): Promise<void>;
  
  // Task operations
  createTask(task: InsertTask): Promise<Task>;
  getTasks(projectId?: string, userId?: string): Promise<Task[]>;
  getTask(id: string): Promise<Task | undefined>;
  updateTask(id: string, updates: Partial<InsertTask>): Promise<Task>;
  getUpcomingTasks(userId: string, days: number): Promise<Task[]>;
  
  // Compliance operations
  createComplianceItem(item: InsertComplianceItem): Promise<ComplianceItem>;
  getComplianceItems(projectId: string): Promise<ComplianceItem[]>;
  updateComplianceItem(id: string, updates: Partial<InsertComplianceItem>): Promise<ComplianceItem>;
  getExpiringComplianceItems(days: number): Promise<ComplianceItem[]>;
  
  // Chat operations
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  getChatMessages(userId: string, limit?: number): Promise<ChatMessage[]>;
  
  // Budget operations
  createBudgetLine(budgetLine: InsertBudgetLine): Promise<BudgetLine>;
  getBudgetLines(projectId: string): Promise<BudgetLine[]>;
  updateBudgetLine(id: string, updates: Partial<InsertBudgetLine>): Promise<BudgetLine>;
  deleteBudgetLine(id: string): Promise<void>;
  
  // Award operations
  getAwards(projectId?: string): Promise<Award[]>;
  
  // RAG operations
  getRagDocuments(): Promise<RagDocument[]>;
  searchRagDocuments(query: string): Promise<RagDocument[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations (IMPORTANT) these user operations are mandatory for Replit Auth.
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser & { id?: string }): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.email,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Project operations
  async createProject(project: InsertProject): Promise<Project> {
    const [newProject] = await db
      .insert(projects)
      .values(project)
      .returning();
    return newProject;
  }

  async getProjects(userId: string): Promise<Project[]> {
    return await db
      .select()
      .from(projects)
      .where(eq(projects.piId, userId))
      .orderBy(desc(projects.updatedAt));
  }

  async getProject(id: string): Promise<Project | undefined> {
    const [project] = await db
      .select()
      .from(projects)
      .where(eq(projects.id, id));
    return project;
  }

  async updateProject(id: string, updates: Partial<InsertProject>): Promise<Project> {
    const [updatedProject] = await db
      .update(projects)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(projects.id, id))
      .returning();
    return updatedProject;
  }

  async deleteProject(id: string): Promise<void> {
    await db
      .delete(projects)
      .where(eq(projects.id, id));
  }

  // Task operations
  async createTask(task: InsertTask): Promise<Task> {
    const [newTask] = await db
      .insert(tasks)
      .values(task)
      .returning();
    return newTask;
  }

  async getTasks(projectId?: string, userId?: string): Promise<Task[]> {
    let query = db.select().from(tasks);
    
    if (projectId && userId) {
      query = query.where(
        and(
          eq(tasks.projectId, projectId),
          eq(tasks.assigneeId, userId)
        )
      );
    } else if (projectId) {
      query = query.where(eq(tasks.projectId, projectId));
    } else if (userId) {
      query = query.where(eq(tasks.assigneeId, userId));
    }
    
    return await query.orderBy(desc(tasks.createdAt));
  }

  async getTask(id: string): Promise<Task | undefined> {
    const [task] = await db
      .select()
      .from(tasks)
      .where(eq(tasks.id, id));
    return task;
  }

  async updateTask(id: string, updates: Partial<InsertTask>): Promise<Task> {
    const [updatedTask] = await db
      .update(tasks)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(tasks.id, id))
      .returning();
    return updatedTask;
  }

  async getUpcomingTasks(userId: string, days: number): Promise<Task[]> {
    const now = new Date();
    const futureDate = new Date();
    futureDate.setDate(now.getDate() + days);

    return await db
      .select()
      .from(tasks)
      .where(
        and(
          eq(tasks.assigneeId, userId),
          gte(tasks.dueDate, now),
          lte(tasks.dueDate, futureDate),
          or(eq(tasks.status, "open"), eq(tasks.status, "in_progress"))
        )
      )
      .orderBy(tasks.dueDate);
  }

  // Compliance operations
  async createComplianceItem(item: InsertComplianceItem): Promise<ComplianceItem> {
    const [newItem] = await db
      .insert(complianceItems)
      .values(item)
      .returning();
    return newItem;
  }

  async getComplianceItems(projectId: string): Promise<ComplianceItem[]> {
    return await db
      .select()
      .from(complianceItems)
      .where(eq(complianceItems.projectId, projectId))
      .orderBy(desc(complianceItems.createdAt));
  }

  async updateComplianceItem(id: string, updates: Partial<InsertComplianceItem>): Promise<ComplianceItem> {
    const [updatedItem] = await db
      .update(complianceItems)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(complianceItems.id, id))
      .returning();
    return updatedItem;
  }

  async getExpiringComplianceItems(days: number): Promise<ComplianceItem[]> {
    const now = new Date();
    const futureDate = new Date();
    futureDate.setDate(now.getDate() + days);

    return await db
      .select()
      .from(complianceItems)
      .where(
        and(
          gte(complianceItems.expirationDate, now),
          lte(complianceItems.expirationDate, futureDate),
          eq(complianceItems.status, "approved")
        )
      )
      .orderBy(complianceItems.expirationDate);
  }

  // Chat operations
  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const [newMessage] = await db
      .insert(chatMessages)
      .values(message)
      .returning();
    return newMessage;
  }

  async getChatMessages(userId: string, limit: number = 50): Promise<ChatMessage[]> {
    return await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.userId, userId))
      .orderBy(desc(chatMessages.createdAt))
      .limit(limit);
  }

  // Budget operations
  async createBudgetLine(budgetLine: InsertBudgetLine): Promise<BudgetLine> {
    const [newBudgetLine] = await db
      .insert(budgetLines)
      .values(budgetLine)
      .returning();
    return newBudgetLine;
  }

  async getBudgetLines(projectId: string): Promise<BudgetLine[]> {
    return await db
      .select()
      .from(budgetLines)
      .where(eq(budgetLines.projectId, projectId))
      .orderBy(budgetLines.category);
  }

  async updateBudgetLine(id: string, updates: Partial<InsertBudgetLine>): Promise<BudgetLine> {
    const [updatedBudgetLine] = await db
      .update(budgetLines)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(budgetLines.id, id))
      .returning();
    return updatedBudgetLine;
  }

  async deleteBudgetLine(id: string): Promise<void> {
    await db
      .delete(budgetLines)
      .where(eq(budgetLines.id, id));
  }

  // Award operations
  async getAwards(projectId?: string): Promise<Award[]> {
    let query = db.select().from(awards);
    
    if (projectId) {
      query = query.where(eq(awards.projectId, projectId));
    }
    
    return await query.orderBy(desc(awards.startDate));
  }

  // RAG operations
  async getRagDocuments(): Promise<RagDocument[]> {
    return await db
      .select()
      .from(ragDocuments)
      .orderBy(ragDocuments.title);
  }

  async searchRagDocuments(query: string): Promise<RagDocument[]> {
    // For now, simple text search - in production would use vector similarity
    return await db
      .select()
      .from(ragDocuments)
      .where(
        or(
          eq(ragDocuments.title, query),
          eq(ragDocuments.content, query)
        )
      )
      .limit(10);
  }
}

export const storage = new DatabaseStorage();
