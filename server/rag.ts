import { storage } from "./storage";
import { generateEmbedding } from "./openai";
import type { RAGContext } from "./openai";
import fs from "fs";
import path from "path";
import matter from "gray-matter";

export class RAGSystem {
  private documents: Map<string, { content: string; metadata: any; embedding?: number[] }> = new Map();
  
  async initialize() {
    // Load documents from corpus directory
    await this.loadCorpusDocuments();
    
    // Load from database if available
    const dbDocs = await storage.getRagDocuments();
    for (const doc of dbDocs) {
      this.documents.set(doc.id, {
        content: doc.content,
        metadata: {
          title: doc.title,
          url: doc.url,
          version: doc.version,
        },
        embedding: doc.embeddings as number[],
      });
    }
  }

  private async loadCorpusDocuments() {
    const corpusDir = path.join(process.cwd(), "corpus");
    
    if (!fs.existsSync(corpusDir)) {
      console.warn("Corpus directory not found, creating with sample documents");
      return;
    }

    const files = fs.readdirSync(corpusDir).filter(file => file.endsWith('.md'));
    
    for (const file of files) {
      const filePath = path.join(corpusDir, file);
      const fileContent = fs.readFileSync(filePath, 'utf-8');
      
      // Parse front matter
      const { data, content } = matter(fileContent);
      
      const id = path.basename(file, '.md');
      this.documents.set(id, {
        content,
        metadata: {
          title: data.title || id,
          url: data.source_url || `https://ucsf.edu/policies/${id}`,
          version: data.version || "latest",
        },
      });
    }
  }

  async searchDocuments(query: string, topK: number = 5): Promise<RAGContext[]> {
    try {
      // Generate embedding for query
      const queryEmbedding = await generateEmbedding(query);
      
      // Calculate similarities
      const results: Array<{ doc: any; similarity: number; id: string }> = [];
      
      for (const [id, doc] of Array.from(this.documents.entries())) {
        if (!doc.embedding) {
          // Generate embedding for document if not exists
          doc.embedding = await generateEmbedding(doc.content);
        }
        
        const similarity = this.cosineSimilarity(queryEmbedding, doc.embedding);
        results.push({ doc, similarity, id });
      }
      
      // Sort by similarity and take top K
      results.sort((a, b) => b.similarity - a.similarity);
      const topResults = results.slice(0, topK);
      
      // Convert to RAGContext format with snippets
      return topResults.map(({ doc, id }) => ({
        url: doc.metadata.url,
        title: doc.metadata.title,
        version: doc.metadata.version,
        snippet: this.extractRelevantSnippet(doc.content, query, 200),
      }));
    } catch (error) {
      console.error("Error searching documents:", error);
      return [];
    }
  }

  private cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      throw new Error("Vectors must have same length");
    }
    
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    
    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }
    
    if (normA === 0 || normB === 0) {
      return 0;
    }
    
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  private extractRelevantSnippet(content: string, query: string, maxLength: number): string {
    // Simple relevance extraction - find the paragraph most relevant to query
    const paragraphs = content.split('\n\n').filter(p => p.trim().length > 0);
    const queryTerms = query.toLowerCase().split(' ');
    
    let bestParagraph = paragraphs[0] || content.substring(0, maxLength);
    let bestScore = 0;
    
    for (const paragraph of paragraphs) {
      const paragraphLower = paragraph.toLowerCase();
      const score = queryTerms.reduce((acc, term) => {
        return acc + (paragraphLower.includes(term) ? 1 : 0);
      }, 0);
      
      if (score > bestScore) {
        bestScore = score;
        bestParagraph = paragraph;
      }
    }
    
    // Truncate if too long
    if (bestParagraph.length > maxLength) {
      return bestParagraph.substring(0, maxLength) + "...";
    }
    
    return bestParagraph;
  }
}

export const ragSystem = new RAGSystem();
