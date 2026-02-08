import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Query to list all accounts
export const listAccounts = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("accounts")
      .order("desc")
      .collect();
  },
});

// Query to get accounts by type
export const getAccountsByType = query({
  args: {
    type: v.union(v.literal("retirement"), v.literal("crypto"), v.literal("brokerage"), v.literal("savings"), v.literal("checking"), v.literal("other")),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("accounts")
      .filter(q => q.eq(q.field("type"), args.type))
      .order("desc")
      .collect();
  },
});

// Mutation to create a new account
export const createAccount = mutation({
  args: {
    name: v.string(),
    type: v.union(v.literal("retirement"), v.literal("crypto"), v.literal("brokerage"), v.literal("savings"), v.literal("checking"), v.literal("other")),
    balance: v.number(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const accountId = await ctx.db.insert("accounts", {
      name: args.name,
      type: args.type,
      balance: args.balance,
      lastUpdated: now,
      createdAt: now,
    });
    
    return accountId;
  },
});

// Mutation to update account balance
export const updateBalance = mutation({
  args: {
    accountId: v.id("accounts"),
    balance: v.number(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.accountId, {
      balance: args.balance,
      lastUpdated: Date.now(),
    });
  },
});

// Mutation to delete an account
export const deleteAccount = mutation({
  args: {
    accountId: v.id("accounts"),
  },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.accountId);
  },
});

// Query to get total net worth
export const getNetWorth = query({
  args: {},
  handler: async (ctx) => {
    const accounts = await ctx.db.query("accounts").collect();
    const totalNetWorth = accounts.reduce((sum, account) => sum + account.balance, 0);
    
    return {
      total: totalNetWorth,
      accountsCount: accounts.length,
      accounts: accounts.map(account => ({
        id: account._id,
        name: account.name,
        type: account.type,
        balance: account.balance,
        lastUpdated: account.lastUpdated,
      })),
    };
  },
});

// Query to get net worth breakdown by type
export const getNetWorthByType = query({
  args: {},
  handler: async (ctx) => {
    const accounts = await ctx.db.query("accounts").collect();
    
    const breakdown = accounts.reduce((acc, account) => {
      if (!acc[account.type]) {
        acc[account.type] = 0;
      }
      acc[account.type] += account.balance;
      return acc;
    }, {} as Record<string, number>);
    
    return Object.entries(breakdown).map(([type, balance]) => ({
      type,
      balance,
      percentage: accounts.length > 0 ? (balance / accounts.reduce((sum, acc) => sum + acc.balance, 0)) * 100 : 0,
    }));
  },
});