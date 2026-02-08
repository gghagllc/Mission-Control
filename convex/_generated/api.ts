/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

export const api = {
  activities: {
    listActivities: "activities:listActivities" as any,
    searchActivities: "activities:searchActivities" as any, 
    createActivity: "activities:createActivity" as any,
    getUniqueTags: "activities:getUniqueTags" as any
  },
  tasks: {
    listTasks: "tasks:listTasks" as any,
    getTasksForDateRange: "tasks:getTasksForDateRange" as any,
    createTask: "tasks:createTask" as any,
    updateTaskStatus: "tasks:updateTaskStatus" as any
  },
  documents: {
    searchDocuments: "documents:searchDocuments" as any,
    listDocuments: "documents:listDocuments" as any, 
    upsertDocument: "documents:upsertDocument" as any,
    getDocumentTypes: "documents:getDocumentTypes" as any,
    getDocumentTags: "documents:getDocumentTags" as any
  },
  accounts: {
    listAccounts: "accounts:listAccounts" as any,
    getAccountsByType: "accounts:getAccountsByType" as any,
    createAccount: "accounts:createAccount" as any, 
    updateBalance: "accounts:updateBalance" as any,
    deleteAccount: "accounts:deleteAccount" as any,
    getNetWorth: "accounts:getNetWorth" as any,
    getNetWorthByType: "accounts:getNetWorthByType" as any
  },
  netWorthSnapshots: {
    getNetWorthHistory: "netWorthSnapshots:getNetWorthHistory" as any,
    getLatestSnapshot: "netWorthSnapshots:getLatestSnapshot" as any,
    createDailySnapshot: "netWorthSnapshots:createDailySnapshot" as any,
    createSnapshot: "netWorthSnapshots:createSnapshot" as any,
    getNetWorthGrowth: "netWorthSnapshots:getNetWorthGrowth" as any
  }
};

export const internal = {
  netWorthSnapshots: {
    createDailySnapshot: "netWorthSnapshots:createDailySnapshot" as any
  }
};