import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Query to list tasks with optional filters
export const listTasks = query({
  args: {
    status: v.optional(v.union(v.literal("pending"), v.literal("in_progress"), v.literal("completed"), v.literal("cancelled"))),
    priority: v.optional(v.union(v.literal("low"), v.literal("medium"), v.literal("high"), v.literal("urgent"))),
    dueDateBefore: v.optional(v.number()),
    dueDateAfter: v.optional(v.number()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let query = ctx.db.query("tasks");
    
    // Apply filters
    if (args.status) {
      query = query.filter(q => q.eq(q.field("status"), args.status));
    }
    
    if (args.priority) {
      query = query.filter(q => q.eq(q.field("priority"), args.priority));
    }
    
    if (args.dueDateBefore || args.dueDateAfter) {
      query = query.filter(q => {
        let condition = q.neq(q.field("dueDate"), undefined);
        if (args.dueDateAfter) {
          condition = q.and(condition, q.gte(q.field("dueDate"), args.dueDateAfter));
        }
        if (args.dueDateBefore) {
          condition = q.and(condition, q.lte(q.field("dueDate"), args.dueDateBefore));
        }
        return condition;
      });
    }
    
    // Order by due date and creation time
    query = query.order("desc");
    
    if (args.limit) {
      query = query.take(args.limit);
    }
    
    return await query.collect();
  },
});

// Get tasks for a specific date range (useful for calendar view)
export const getTasksForDateRange = query({
  args: {
    startDate: v.number(),
    endDate: v.number(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("tasks")
      .filter(q => q.and(
        q.neq(q.field("dueDate"), undefined),
        q.gte(q.field("dueDate"), args.startDate),
        q.lte(q.field("dueDate"), args.endDate)
      ))
      .order("asc")
      .collect();
  },
});

// Mutation to create a new task
export const createTask = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    dueDate: v.optional(v.number()),
    priority: v.optional(v.union(v.literal("low"), v.literal("medium"), v.literal("high"), v.literal("urgent"))),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const taskId = await ctx.db.insert("tasks", {
      title: args.title,
      description: args.description,
      dueDate: args.dueDate,
      status: "pending",
      priority: args.priority || "medium",
      createdAt: now,
      updatedAt: now,
    });
    
    return taskId;
  },
});

// Mutation to update task status
export const updateTaskStatus = mutation({
  args: {
    taskId: v.id("tasks"),
    status: v.union(v.literal("pending"), v.literal("in_progress"), v.literal("completed"), v.literal("cancelled")),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const updateData: any = {
      status: args.status,
      updatedAt: now,
    };
    
    if (args.status === "completed") {
      updateData.completedAt = now;
    }
    
    await ctx.db.patch(args.taskId, updateData);
  },
});