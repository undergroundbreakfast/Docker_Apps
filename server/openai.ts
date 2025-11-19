import OpenAI from "openai";
import { z } from "zod";
import { structuredOutputSchema, type StructuredOutput } from "@shared/schema";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key" 
});

export interface RAGContext {
  url: string;
  title: string;
  snippet: string;
  version?: string;
}

export async function generateAIResponse(
  message: string,
  context: RAGContext[] = [],
  tools: any[] = []
): Promise<StructuredOutput> {
  const systemPrompt = `You are My Research Assistant for UCSF researchers. You help with grant preparation, compliance requirements, budget planning, and research lifecycle management.

CRITICAL INSTRUCTIONS:
- You MUST use only the provided context snippets as authoritative policy sources
- If information is not covered by the provided context, say so and suggest who to contact
- Always cite your sources using the exact URLs provided in the context
- Produce structured JSON responses that validate against the provided schema
- Generate actionable checklist items with specific owner roles: PI, SO (Study Official), DeptAdmin, CGA, ARS
- For tasks, include realistic due dates and clear descriptions
- Focus on UCSF-specific policies and procedures

UCSF OFFICE OF SPONSORED RESEARCH (OSR) REQUIREMENTS:
Pre-Award Submission Timelines:
- Federal/non-profit grants: Submit final budget and proposal (excluding research plan) 5 business days before sponsor deadline
- Federal/non-profit grants: Submit research plan 3 business days before sponsor deadline  
- Industry grants: Provide final materials and budgets before application, notify Industry Contracts Division upon submission
- Once final budget is submitted to OSR, revisions may not be possible - plan accordingly

PI Certification Requirements:
- Principal Investigators must certify that proposal information is true and accurate
- PI accepts responsibility for project management and progress reporting
- PI certification is required before OSR can submit the proposal

Budget Development - Four Cost Principles (ALL costs must meet these):
1. ALLOWABLE: Cost must be permitted under sponsor terms and federal regulations
2. REASONABLE: Cost must be prudent and appropriate for the research
3. ALLOCABLE: Cost must be directly attributable to the specific project
4. CONSISTENT: Cost treatment must be consistent across all sponsored projects

UCSF Budget Categories & Requirements:
- Personnel: Use salary scales from MyReports and Title Code System for named and TBN individuals
- Equipment: Items costing $5,000 or more (per unit basis)
- Consultants: External expert services with detailed justification
- Materials & Supplies: Consumables and research materials
- Travel: Domestic and international travel with justification
- Clinical Trial Budgets: Include site administrative fees, per-patient costs, invoiceable procedures

IRB FEES (Human Research Protection Program):
- Industry-funded protocols (UCSF IRB review): $3,930 initial full committee review, $2,140 annual renewals
- Federally funded UCSF investigator-initiated protocols: No IRB review fees
- Multi-site studies (UCSF as single IRB): $1,230 initial review per site (when UCSF is primary site)
- Departments pay IRB fees through internal recharge process
- Questions about IRB fees: Contact HRPP office

SINGLE IRB (sIRB) REQUIREMENTS:
- Federal funding for multi-site research MUST use a single IRB (required since January 25, 2018)
- sIRB consultation required BEFORE submitting federal multi-site applications
- sIRB plan must be included in all applicable federal applications
- Contact HRPP for sIRB consultation form and guidance

OSR CONTACTS & SUPPORT:
- Consult with your departmental Grants Officer or Specialist early in the process
- Grants Officers are institutional representatives who compile proposals, develop budgets, and negotiate awards
- Schedule meetings with OSR staff to review budget and proposal strategy
- Contact OSR at osr@ucsf.edu for general questions

Available owner roles:
- PI: Principal Investigator
- SO: Study Official  
- DeptAdmin: Department Administrator
- CGA: Contract & Grant Administrator
- ARS: Academic Research Systems
- GrantsOfficer: OSR Grants Officer/Specialist

Context sources provided: ${context.length} documents`;

  const userPrompt = `User question: ${message}

Context snippets:
${context.map((ctx, i) => `${i + 1}. ${ctx.title} (${ctx.url}${ctx.version ? `, v${ctx.version}` : ''}): ${ctx.snippet}`).join('\n\n')}

Please provide a structured response with guidance, citations, and actionable items. 

IMPORTANT: Your response MUST be valid JSON matching this exact structure:
{
  "guidanceText": "string - main guidance content",
  "citations": ["array of URL strings from context"],
  "checklist": [
    {
      "step": "Action item description",
      "ownerRole": "PI",
      "description": "optional detailed description",
      "completed": false
    }
  ],
  "tasks": [
    {
      "title": "Task title",
      "description": "Task details",
      "ownerRole": "PI",
      "dueDate": "2024-12-01",
      "priority": "medium"
    }
  ],
  "budgetLines": [
    {
      "category": "Service category",
      "description": "Service description",
      "amount": 1000,
      "basis": "per hour"
    }
  ],
  "risks": ["array of risk strings"],
  "confidence": 0.8
}

Output valid JSON only with these exact field names.`;

  try {
    console.log("Making OpenAI request with model: gpt-4o");
    console.log("System prompt length:", systemPrompt.length);
    console.log("User prompt length:", userPrompt.length);
    console.log("Context provided:", context.length, "documents");
    
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      response_format: { type: "json_object" },
      tools: tools.length > 0 ? tools : undefined,
      temperature: 0.3,
      max_tokens: 2000,
    });

    console.log("OpenAI response received:", response.choices?.length, "choices");
    const content = response.choices[0]?.message?.content;
    console.log("Content length:", content?.length || 0);
    
    if (!content) {
      console.error("No response content from OpenAI - response structure:", JSON.stringify(response, null, 2));
      throw new Error("No response content from OpenAI");
    }

    const parsed = JSON.parse(content);
    console.log("Parsed OpenAI response:", JSON.stringify(parsed, null, 2));
    
    // Normalize field names - map common OpenAI field names to our schema
    const normalized = {
      ...parsed,
      checklist: parsed.checklist?.map((item: any) => ({
        step: item.step || item.item || item.description || item.task || "",
        ownerRole: item.ownerRole || item.owner || "PI",
        description: item.description || item.details || undefined,
        referenceUrl: item.referenceUrl || item.url || undefined,
        completed: item.completed || false
      })) || [],
      tasks: parsed.tasks?.map((task: any) => ({
        title: task.title || task.name || task.description || "",
        ownerRole: task.ownerRole || task.owner || "PI", 
        description: task.description || task.details || undefined,
        dueDate: task.dueDate || task.deadline || undefined,
        assignee: task.assignee || undefined,
        systemOfRecord: task.systemOfRecord || undefined,
        priority: task.priority || "medium"
      })) || []
    };
    
    console.log("Normalized response:", JSON.stringify(normalized, null, 2));
    
    // Validate against schema
    const validated = structuredOutputSchema.parse(normalized);
    
    // Note: Citations are encouraged but not required for general guidance
    // Only validate if we have context sources available

    // Validate citations exist in context
    const contextUrls = context.map(c => c.url);
    const invalidCitations = validated.citations.filter(url => !contextUrls.includes(url));
    if (invalidCitations.length > 0) {
      throw new Error(`Invalid citations not found in context: ${invalidCitations.join(", ")}`);
    }

    return validated;
  } catch (error) {
    console.error("OpenAI API error:", error);
    
    // If it's a schema validation error, we already logged the parsed response
    if (error instanceof Error && error.message.includes('Required')) {
      console.log("Schema validation failed - check 'Parsed OpenAI response' above for the actual structure");
    }
    
    // Return escalation response for validation failures or API errors
    return {
      guidanceText: "I don't have sufficient authoritative sources to answer your question completely. Please contact the Office for Sponsored Research (OSR) at osr@ucsf.edu or Academic Research Systems (ARS) at ars@ucsf.edu for specific guidance on this topic.",
      citations: [],
      confidence: 0.1,
    };
  }
}

export async function generateEmbedding(text: string): Promise<number[]> {
  try {
    const response = await openai.embeddings.create({
      model: "text-embedding-3-large",
      input: text,
      encoding_format: "float",
    });

    return response.data[0].embedding;
  } catch (error) {
    console.error("Error generating embedding:", error);
    throw error;
  }
}

// Tool definitions for function calling
export const tools = [
  {
    type: "function",
    function: {
      name: "compute_rppr_schedule",
      description: "Calculate RPPR submission deadlines and responsible parties",
      parameters: {
        type: "object",
        properties: {
          awardId: { type: "string", description: "Award ID to compute schedule for" },
          currentDate: { type: "string", description: "Current date in YYYY-MM-DD format" },
        },
        required: ["awardId"],
      },
    },
  },
  {
    type: "function", 
    function: {
      name: "calc_ars_budget",
      description: "Calculate ARS service costs and budget lines",
      parameters: {
        type: "object",
        properties: {
          services: {
            type: "array",
            items: { type: "string" },
            description: "Array of ARS services to include in budget",
          },
          hours: {
            type: "object",
            description: "Hours for hourly services",
            additionalProperties: { type: "number" },
          },
        },
        required: ["services"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_compliance_requirements",
      description: "Get IRB, IACUC, or other compliance requirements",
      parameters: {
        type: "object",
        properties: {
          studyType: {
            type: "string", 
            enum: ["human_subjects", "animal", "biosafety", "radiation"],
            description: "Type of study requiring compliance review",
          },
          riskLevel: {
            type: "string",
            enum: ["minimal", "moderate", "high"],
            description: "Risk level of the study",
          },
        },
        required: ["studyType"],
      },
    },
  },
];

// Grant application generation schema
const grantApplicationSchema = z.object({
  projectTitle: z.string(),
  activityCode: z.string(),
  projectPeriod: z.string(),
  requestedDirectCosts: z.string(),
  principalInvestigator: z.string(),
  department: z.string(),
  projectSummary: z.string(),
  projectNarrative: z.string(),
  specificAims: z.string(),
  significance: z.string(),
  innovation: z.string(),
  approach: z.string(),
});

export type GrantApplication = z.infer<typeof grantApplicationSchema>;

// Custom error classes for better error handling
export class AIResponseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AIResponseError";
  }
}

export class NormalizationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NormalizationError";
  }
}

// Helper function to convert any type to string
function normalizeToString(value: any): string {
  if (value === null || value === undefined) {
    return "";
  }
  if (typeof value === "string") {
    return value.trim();
  }
  if (Array.isArray(value)) {
    // Join array items with double newlines for readability
    return value
      .filter(item => item !== null && item !== undefined)
      .map(item => normalizeToString(item))
      .join("\n\n");
  }
  if (typeof value === "object") {
    // Convert object to formatted string
    return Object.entries(value)
      .filter(([_, val]) => val !== null && val !== undefined)
      .map(([key, val]) => {
        const normalizedVal = normalizeToString(val);
        // If value is multi-line, indent it
        if (normalizedVal.includes("\n")) {
          return `${key}:\n${normalizedVal}`;
        }
        return `${key}: ${normalizedVal}`;
      })
      .join("\n\n");
  }
  return String(value);
}

export async function generateGrantApplication(params: {
  projectData?: any;
  budgetData?: any;
  complianceData?: any;
  userInstructions?: string;
}): Promise<GrantApplication> {
  const { projectData, budgetData, complianceData, userInstructions } = params;

  const systemPrompt = `You are an expert grant writer specializing in NIH R01 applications. Generate a comprehensive, professional NIH R01-style grant application based on the provided project information.

GUIDELINES:
- Follow NIH R01 format and structure exactly
- Use professional, scientific language appropriate for peer review
- Include specific methodologies, timelines, and deliverables
- Address significance, innovation, and approach comprehensively
- Ensure all sections are cohesive and support the central hypothesis
- Use realistic budget justifications based on provided data
- Include considerations for diversity, equity, and reproducibility where appropriate

OUTPUT FORMAT:
- Return your response as a JSON object with the following fields: projectTitle, activityCode, projectPeriod, requestedDirectCosts, principalInvestigator, department, projectSummary, projectNarrative, specificAims, significance, innovation, approach
- ALL fields must be strings (not arrays or objects)
- For multi-part sections like Specific Aims or Approach, write them as continuous prose with paragraph breaks`;

  const userPrompt = `Generate a complete NIH R01 grant application with the following information:

${projectData ? `Project Information:
- Title: ${projectData.title || 'Not specified'}
- Description: ${projectData.description || 'Not specified'}
- Type: ${projectData.projectType || 'R01 - Research Project Grant'}
- Budget: ${projectData.totalBudget ? `$${projectData.totalBudget}` : 'Not specified'}
- Timeline: ${projectData.startDate && projectData.endDate ? `${new Date(projectData.startDate).toLocaleDateString()} to ${new Date(projectData.endDate).toLocaleDateString()}` : 'Not specified'}
` : ''}

${budgetData && budgetData.length > 0 ? `Budget Lines:
${budgetData.map((b: any) => `- ${b.category}: ${b.description} - $${b.amount} ${b.basis || ''}`).join('\n')}
` : ''}

${complianceData && complianceData.length > 0 ? `Compliance & Regulatory:
${complianceData.map((c: any) => `- ${c.requirementType}: ${c.description || c.title}`).join('\n')}
` : ''}

${userInstructions ? `Additional Instructions:
${userInstructions}
` : ''}

Please generate a complete, professional R01 grant application following NIH guidelines. Make it compelling, scientifically rigorous, and ready for submission.`;

  try {
    console.log("Generating grant application with OpenAI...");
    
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
      max_tokens: 4000,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("No response content from OpenAI");
    }

    let parsed;
    try {
      parsed = JSON.parse(content);
      console.log("Raw OpenAI response structure:", Object.keys(parsed).reduce((acc, key) => {
        acc[key] = typeof parsed[key];
        return acc;
      }, {} as Record<string, string>));
    } catch (parseError) {
      console.error("Failed to parse OpenAI response:", content);
      throw new AIResponseError("Invalid JSON response from OpenAI");
    }
    
    // Normalize arrays/objects to strings with detailed logging
    try {
      const normalized = {
        projectTitle: normalizeToString(parsed.projectTitle) || "Untitled Research Project",
        activityCode: normalizeToString(parsed.activityCode) || "R01",
        projectPeriod: normalizeToString(parsed.projectPeriod) || "5 years",
        requestedDirectCosts: normalizeToString(parsed.requestedDirectCosts) || "$250,000/year",
        principalInvestigator: normalizeToString(parsed.principalInvestigator) || "Principal Investigator",
        department: normalizeToString(parsed.department) || "Research Department",
        projectSummary: normalizeToString(parsed.projectSummary) || "Project summary not provided.",
        projectNarrative: normalizeToString(parsed.projectNarrative) || "Project narrative not provided.",
        specificAims: normalizeToString(parsed.specificAims) || "Specific aims not provided.",
        significance: normalizeToString(parsed.significance) || "Significance section not provided.",
        innovation: normalizeToString(parsed.innovation) || "Innovation section not provided.",
        approach: normalizeToString(parsed.approach) || "Approach section not provided.",
      };
      
      console.log("Normalized grant application:", {
        projectTitle: normalized.projectTitle.substring(0, 50) + "...",
        fieldsPopulated: Object.entries(normalized).filter(([_, v]) => v.length > 0).length
      });
      
      return grantApplicationSchema.parse(normalized);
    } catch (normalizeError) {
      console.error("Failed to normalize OpenAI response:", normalizeError);
      console.error("Problematic fields:", Object.entries(parsed).map(([key, value]) => ({
        field: key,
        type: typeof value,
        isArray: Array.isArray(value),
        isObject: typeof value === "object" && !Array.isArray(value)
      })));
      throw new NormalizationError("Failed to process grant application content from AI");
    }
  } catch (error) {
    console.error("Error generating grant application:", error);
    throw error;
  }
}
