import { query, mutation, internalMutation } from "./_generated/server";
import { v } from "convex/values";

// Query to get historical net worth snapshots
export const getNetWorthHistory = query({
  args: {
    limit: v.optional(v.number()),
    startDate: v.optional(v.number()),
    endDate: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let query = ctx.db.query("netWorthSnapshots");
    
    // Filter by date range if provided
    if (args.startDate || args.endDate) {
      query = query.filter(q => {
        let condition = q.gte(q.field("timestamp"), args.startDate || 0);
        if (args.endDate) {
          condition = q.and(condition, q.lte(q.field("timestamp"), args.endDate));
        }
        return condition;
      });
    }
    
    query = query.order("desc");
    
    if (args.limit) {
      query = query.take(args.limit);
    }
    
    return await query.collect();
  },
});

// Query to get the latest net worth snapshot
export const getLatestSnapshot = query({
  args: {},
  handler: async (ctx) => {
    const latest = await ctx.db
      .query("netWorthSnapshots")
      .order("desc")
      .first();
    
    return latest;
  },
});

// Internal mutation to create a daily snapshot (called by cron)
export const createDailySnapshot = internalMutation({
  args: {},
  handler: async (ctx) => {
    // Get all current accounts
    const accounts = await ctx.db.query("accounts").collect();
    
    if (accounts.length === 0) {
      return null; // No accounts to snapshot
    }
    
    const totalNetWorth = accounts.reduce((sum, account) => sum + account.balance, 0);
    
    // Create the snapshot
    const snapshotId = await ctx.db.insert("netWorthSnapshots", {
      totalNetWorth,
      accountsCount: accounts.length,
      timestamp: Date.now(),
      accountBreakdown: accounts.map(account => ({
        accountId: account._id,
        name: account.name,
        type: account.type,
        balance: account.balance,
      })),
    });
    
    return snapshotId;
  },
});

// Manual mutation to create a snapshot (for testing)
export const createSnapshot = mutation({
  args: {},
  handler: async (ctx) => {
    // Get all current accounts
    const accounts = await ctx.db.query("accounts").collect();
    
    if (accounts.length === 0) {
      return null; // No accounts to snapshot
    }
    
    const totalNetWorth = accounts.reduce((sum, account) => sum + account.balance, 0);
    
    // Create the snapshot
    const snapshotId = await ctx.db.insert("netWorthSnapshots", {
      totalNetWorth,
      accountsCount: accounts.length,
      timestamp: Date.now(),
      accountBreakdown: accounts.map(account => ({
        accountId: account._id,
        name: account.name,
        type: account.type,
        balance: account.balance,
      })),
    });
    
    return snapshotId;
  },
});

// Query to get net worth growth over time
export const getNetWorthGrowth = query({
  args: {
    days: v.optional(v.number()), // Default to 30 days
  },
  handler: async (ctx, args) => {
    const daysBack = args.days || 30;
    const startDate = Date.now() - (daysBack * 24 * 60 * 60 * 1000);
    
    const snapshots = await ctx.db
      .query("netWorthSnapshots")
      .filter(q => q.gte(q.field("timestamp"), startDate))
      .order("asc")
      .collect();
    
    if (snapshots.length < 2) {
      return { growth: 0, percentage: 0, snapshots };
    }
    
    const oldest = snapshots[0];
    const newest = snapshots[snapshots.length - 1];
    
    const growth = newest.totalNetWorth - oldest.totalNetWorth;
    const percentage = (growth / oldest.totalNetWorth) * 100;
    
    return {
      growth,
      percentage,
      snapshots: snapshots.map(s => ({
        timestamp: s.timestamp,
        totalNetWorth: s.totalNetWorth,
        accountsCount: s.accountsCount,
      })),
    };
  },
});