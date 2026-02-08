import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Query to list activities with optional filters
export const listActivities = query({
  args: {
    limit: v.optional(v.number()),
    action: v.optional(v.string()),
    startTime: v.optional(v.number()),
    endTime: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let query = ctx.db.query("activities");
    
    // Apply filters
    if (args.action) {
      query = query.filter(q => q.eq(q.field("action"), args.action));
    }
    
    if (args.startTime || args.endTime) {
      query = query.filter(q => {
        let condition = q.gte(q.field("timestamp"), args.startTime || 0);
        if (args.endTime) {
          condition = q.and(condition, q.lte(q.field("timestamp"), args.endTime));
        }
        return condition;
      });
    }
    
    // Order by timestamp descending and apply limit
    query = query.order("desc");
    
    if (args.limit) {
      query = query.take(args.limit);
    }
    
    return await query.collect();
  },
});

// Query to search activities
export const searchActivities = query({
  args: {
    searchTerm: v.string(),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const results = await ctx.db
      .query("activities")
      .withSearchIndex("search_activities", q => 
        q.search("description", args.searchTerm)
      )
      .take(args.limit || 50);
    
    return results;
  },
});

// Mutation to create a new activity
export const createActivity = mutation({
  args: {
    action: v.string(),
    description: v.string(),
    tags: v.array(v.string()),
    metadata: v.optional(v.object({
      source: v.optional(v.string()),
      userId: v.optional(v.string()),
      duration: v.optional(v.number()),
      location: v.optional(v.string()),
    })),
  },
  handler: async (ctx, args) => {
    const activityId = await ctx.db.insert("activities", {
      action: args.action,
      description: args.description,
      tags: args.tags,
      timestamp: Date.now(),
      metadata: args.metadata,
    });
    
    return activityId;
  },
});

// Get unique tags
export const getUniqueTags = query({
  args: {},
  handler: async (ctx) => {
    const activities = await ctx.db.query("activities").collect();
    const allTags = activities.flatMap(activity => activity.tags);
    return Array.from(new Set(allTags));
  },
});