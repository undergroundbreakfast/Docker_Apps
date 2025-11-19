import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  decimal,
  uuid,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role").default("researcher"), // researcher, pi, admin, study_official
  department: varchar("department"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Research projects
export const projects = pgTable("projects", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  piId: varchar("pi_id").references(() => users.id).notNull(),
  status: varchar("status").notNull().default("active"), // active, pending, completed, cancelled
  projectType: varchar("project_type"), // r01, nsf, pilot, etc
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  totalBudget: decimal("total_budget", { precision: 12, scale: 2 }),
  budgetUtilization: decimal("budget_utilization", { precision: 5, scale: 2 }).default("0"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Awards and grants
export const awards = pgTable("awards", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: uuid("project_id").references(() => projects.id),
  awardNumber: varchar("award_number"),
  sponsor: varchar("sponsor").notNull(), // NIH, NSF, UCSF, etc
  sponsorAwardId: varchar("sponsor_award_id"),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  status: varchar("status").notNull().default("active"), // active, pending, completed
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Tasks and checklist items
export const tasks = pgTable("tasks", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: uuid("project_id").references(() => projects.id),
  title: text("title").notNull(),
  description: text("description"),
  assigneeId: varchar("assignee_id").references(() => users.id),
  ownerRole: varchar("owner_role").notNull(), // PI, SO, DeptAdmin, CGA, ARS
  status: varchar("status").notNull().default("open"), // open, in_progress, completed, cancelled
  priority: varchar("priority").default("medium"), // low, medium, high, urgent
  dueDate: timestamp("due_date"),
  referenceUrl: text("reference_url"),
  systemOfRecord: varchar("system_of_record"), // eproposal, iris, oncore, etc
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Compliance items
export const complianceItems = pgTable("compliance_items", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: uuid("project_id").references(() => projects.id),
  type: varchar("type").notNull(), // irb, iacuc, biosafety, radiation
  protocolNumber: varchar("protocol_number"),
  status: varchar("status").notNull().default("pending"), // pending, approved, expired, needs_review
  approvalDate: timestamp("approval_date"),
  expirationDate: timestamp("expiration_date"),
  nextReviewDate: timestamp("next_review_date"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Chat messages
export const chatMessages = pgTable("chat_messages", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  message: text("message").notNull(),
  response: jsonb("response"), // AI response with structured data
  sources: jsonb("sources"), // Citation sources
  createdAt: timestamp("created_at").defaultNow(),
});

// Budget line items
export const budgetLines = pgTable("budget_lines", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: uuid("project_id").references(() => projects.id),
  category: varchar("category").notNull(), // Personnel, ARS Services, Other Direct Costs
  subcategory: varchar("subcategory"),
  description: text("description"),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(), // Total amount (sum of all years or single year)
  basis: varchar("basis"), // per hour, per study, flat fee, annual
  quantity: decimal("quantity", { precision: 8, scale: 2 }).default("1"),
  rate: decimal("rate", { precision: 12, scale: 2 }),
  // Multi-year budget support
  year1Amount: decimal("year1_amount", { precision: 12, scale: 2 }),
  year2Amount: decimal("year2_amount", { precision: 12, scale: 2 }),
  year3Amount: decimal("year3_amount", { precision: 12, scale: 2 }),
  year4Amount: decimal("year4_amount", { precision: 12, scale: 2 }),
  year5Amount: decimal("year5_amount", { precision: 12, scale: 2 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// RAG documents
export const ragDocuments = pgTable("rag_documents", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  url: text("url").notNull(),
  content: text("content").notNull(),
  version: varchar("version"),
  embeddings: jsonb("embeddings"), // Vector embeddings
  chunks: jsonb("chunks"), // Text chunks with metadata
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  projects: many(projects, { relationName: "pi_projects" }),
  tasks: many(tasks),
  chatMessages: many(chatMessages),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  pi: one(users, {
    fields: [projects.piId],
    references: [users.id],
    relationName: "pi_projects",
  }),
  awards: many(awards),
  tasks: many(tasks),
  complianceItems: many(complianceItems),
  budgetLines: many(budgetLines),
}));

export const awardsRelations = relations(awards, ({ one }) => ({
  project: one(projects, {
    fields: [awards.projectId],
    references: [projects.id],
  }),
}));

export const tasksRelations = relations(tasks, ({ one }) => ({
  project: one(projects, {
    fields: [tasks.projectId],
    references: [projects.id],
  }),
  assignee: one(users, {
    fields: [tasks.assigneeId],
    references: [users.id],
  }),
}));

export const complianceItemsRelations = relations(complianceItems, ({ one }) => ({
  project: one(projects, {
    fields: [complianceItems.projectId],
    references: [projects.id],
  }),
}));

export const chatMessagesRelations = relations(chatMessages, ({ one }) => ({
  user: one(users, {
    fields: [chatMessages.userId],
    references: [users.id],
  }),
}));

export const budgetLinesRelations = relations(budgetLines, ({ one }) => ({
  project: one(projects, {
    fields: [budgetLines.projectId],
    references: [projects.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTaskSchema = createInsertSchema(tasks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertComplianceItemSchema = createInsertSchema(complianceItems).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  createdAt: true,
});

export const insertBudgetLineSchema = createInsertSchema(budgetLines).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type UpsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projects.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;
export type Task = typeof tasks.$inferSelect;
export type InsertComplianceItem = z.infer<typeof insertComplianceItemSchema>;
export type ComplianceItem = typeof complianceItems.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertBudgetLine = z.infer<typeof insertBudgetLineSchema>;
export type BudgetLine = typeof budgetLines.$inferSelect;
export type Award = typeof awards.$inferSelect;
export type RagDocument = typeof ragDocuments.$inferSelect;

// Structured output schemas
export const checklistItemSchema = z.object({
  step: z.string(),
  description: z.string().optional(),
  ownerRole: z.enum(["PI", "SO", "DeptAdmin", "CGA", "ARS", "GrantsOfficer"]),
  referenceUrl: z.string().optional(),
  completed: z.boolean().default(false),
});

export const taskOutputSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  dueDate: z.string().optional(), // YYYY-MM-DD format
  assignee: z.string().optional(),
  ownerRole: z.enum(["PI", "SO", "DeptAdmin", "CGA", "ARS", "GrantsOfficer"]),
  systemOfRecord: z.string().optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
});

export const budgetLineOutputSchema = z.object({
  category: z.string(),
  subcategory: z.string().optional(),
  description: z.string(),
  amount: z.number(),
  basis: z.string().optional(),
  quantity: z.number().default(1),
  rate: z.number().optional(),
  notes: z.string().optional(),
});

export const structuredOutputSchema = z.object({
  guidanceText: z.string(),
  citations: z.array(z.string()),
  checklist: z.array(checklistItemSchema).optional(),
  tasks: z.array(taskOutputSchema).optional(),
  budgetLines: z.array(budgetLineOutputSchema).optional(),
  risks: z.array(z.string()).optional(),
  confidence: z.number().min(0).max(1).default(0.8),
});

export type ChecklistItem = z.infer<typeof checklistItemSchema>;
export type TaskOutput = z.infer<typeof taskOutputSchema>;
export type BudgetLineOutput = z.infer<typeof budgetLineOutputSchema>;
export type StructuredOutput = z.infer<typeof structuredOutputSchema>;
