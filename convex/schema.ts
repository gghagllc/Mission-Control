import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  activities: defineTable({
    action: v.string(),
    description: v.string(),
    tags: v.array(v.string()),
    timestamp: v.number(),
    metadata: v.optional(v.object({
      source: v.optional(v.string()),
      userId: v.optional(v.string()),
      duration: v.optional(v.number()),
      location: v.optional(v.string()),
    })),
  })
    .index("by_timestamp", ["timestamp"])
    .index("by_action", ["action"])
    .searchIndex("search_activities", {
      searchField: "description",
      filterFields: ["action", "tags"],
    }),

  tasks: defineTable({
    title: v.string(),
    description: v.string(),
    dueDate: v.optional(v.number()),
    status: v.union(
      v.literal("pending"),
      v.literal("in_progress"),
      v.literal("completed"),
      v.literal("cancelled")
    ),
    priority: v.union(
      v.literal("low"),
      v.literal("medium"),
      v.literal("high"),
      v.literal("urgent")
    ),
    createdAt: v.number(),
    updatedAt: v.number(),
    completedAt: v.optional(v.number()),
  })
    .index("by_status", ["status"])
    .index("by_due_date", ["dueDate"])
    .index("by_priority", ["priority"])
    .index("by_status_and_due_date", ["status", "dueDate"]),

  documents: defineTable({
    filePath: v.string(),
    content: v.string(),
    type: v.string(),
    lastModified: v.number(),
    tags: v.array(v.string()),
    size: v.optional(v.number()),
    checksum: v.optional(v.string()),
  })
    .index("by_file_path", ["filePath"])
    .index("by_type", ["type"])
    .index("by_last_modified", ["lastModified"])
    .searchIndex("search_documents", {
      searchField: "content",
      filterFields: ["type", "tags"],
    }),

  // Net Worth Tracking Tables
  accounts: defineTable({
    name: v.string(),
    type: v.union(
      v.literal("retirement"),
      v.literal("crypto"),
      v.literal("brokerage"),
      v.literal("savings"),
      v.literal("checking"),
      v.literal("other")
    ),
    balance: v.number(),
    lastUpdated: v.number(),
    createdAt: v.number(),
  })
    .index("by_type", ["type"])
    .index("by_last_updated", ["lastUpdated"]),

  netWorthSnapshots: defineTable({
    totalNetWorth: v.number(),
    accountsCount: v.number(),
    timestamp: v.number(),
    accountBreakdown: v.array(v.object({
      accountId: v.id("accounts"),
      name: v.string(),
      type: v.string(),
      balance: v.number(),
    })),
  })
    .index("by_timestamp", ["timestamp"]),
});