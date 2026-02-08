import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Query to search documents
export const searchDocuments = query({
  args: {
    searchTerm: v.string(),
    type: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let query = ctx.db
      .query("documents")
      .withSearchIndex("search_documents", q => 
        q.search("content", args.searchTerm)
      );

    const results = await query.take(args.limit || 50);
    
    // Additional filtering if needed
    let filteredResults = results;
    
    if (args.type) {
      filteredResults = filteredResults.filter(doc => doc.type === args.type);
    }
    
    if (args.tags && args.tags.length > 0) {
      filteredResults = filteredResults.filter(doc => 
        args.tags!.some(tag => doc.tags.includes(tag))
      );
    }
    
    // Return results with snippets
    return filteredResults.map(doc => ({
      ...doc,
      snippet: extractSnippet(doc.content, args.searchTerm),
    }));
  },
});

// Helper function to extract relevant snippet
function extractSnippet(content: string, searchTerm: string, maxLength = 200): string {
  const lowerContent = content.toLowerCase();
  const lowerSearchTerm = searchTerm.toLowerCase();
  const index = lowerContent.indexOf(lowerSearchTerm);
  
  if (index === -1) {
    return content.substring(0, maxLength) + (content.length > maxLength ? "..." : "");
  }
  
  const start = Math.max(0, index - 50);
  const end = Math.min(content.length, index + searchTerm.length + 50);
  
  let snippet = content.substring(start, end);
  
  if (start > 0) snippet = "..." + snippet;
  if (end < content.length) snippet = snippet + "...";
  
  return snippet;
}

// Query to list documents with filters
export const listDocuments = query({
  args: {
    type: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let query = ctx.db.query("documents");
    
    if (args.type) {
      query = query.filter(q => q.eq(q.field("type"), args.type));
    }
    
    query = query.order("desc");
    
    if (args.limit) {
      query = query.take(args.limit);
    }
    
    const results = await query.collect();
    
    if (args.tags && args.tags.length > 0) {
      return results.filter(doc => 
        args.tags!.some(tag => doc.tags.includes(tag))
      );
    }
    
    return results;
  },
});

// Mutation to create/update a document
export const upsertDocument = mutation({
  args: {
    filePath: v.string(),
    content: v.string(),
    type: v.string(),
    tags: v.array(v.string()),
    size: v.optional(v.number()),
    checksum: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("documents")
      .filter(q => q.eq(q.field("filePath"), args.filePath))
      .first();
    
    const now = Date.now();
    
    if (existing) {
      await ctx.db.patch(existing._id, {
        content: args.content,
        type: args.type,
        tags: args.tags,
        size: args.size,
        checksum: args.checksum,
        lastModified: now,
      });
      return existing._id;
    } else {
      return await ctx.db.insert("documents", {
        filePath: args.filePath,
        content: args.content,
        type: args.type,
        tags: args.tags,
        size: args.size,
        checksum: args.checksum,
        lastModified: now,
      });
    }
  },
});

// Get unique document types
export const getDocumentTypes = query({
  args: {},
  handler: async (ctx) => {
    const documents = await ctx.db.query("documents").collect();
    const types = documents.map(doc => doc.type);
    return Array.from(new Set(types));
  },
});

// Get unique document tags
export const getDocumentTags = query({
  args: {},
  handler: async (ctx) => {
    const documents = await ctx.db.query("documents").collect();
    const allTags = documents.flatMap(doc => doc.tags);
    return Array.from(new Set(allTags));
  },
});