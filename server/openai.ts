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

Available owner roles:
- PI: Principal Investigator
- SO: Study Official  
- DeptAdmin: Department Administrator
- CGA: Contract & Grant Administrator
- ARS: Academic Research Systems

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
