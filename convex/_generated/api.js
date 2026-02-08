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
    listActivities: "activities:listActivities",
    searchActivities: "activities:searchActivities", 
    createActivity: "activities:createActivity",
    getUniqueTags: "activities:getUniqueTags"
  },
  tasks: {
    listTasks: "tasks:listTasks",
    getTasksForDateRange: "tasks:getTasksForDateRange",
    createTask: "tasks:createTask",
    updateTaskStatus: "tasks:updateTaskStatus"
  },
  documents: {
    searchDocuments: "documents:searchDocuments",
    listDocuments: "documents:listDocuments", 
    upsertDocument: "documents:upsertDocument",
    getDocumentTypes: "documents:getDocumentTypes",
    getDocumentTags: "documents:getDocumentTags"
  },
  accounts: {
    listAccounts: "accounts:listAccounts",
    getAccountsByType: "accounts:getAccountsByType",
    createAccount: "accounts:createAccount", 
    updateBalance: "accounts:updateBalance",
    deleteAccount: "accounts:deleteAccount",
    getNetWorth: "accounts:getNetWorth",
    getNetWorthByType: "accounts:getNetWorthByType"
  },
  netWorthSnapshots: {
    getNetWorthHistory: "netWorthSnapshots:getNetWorthHistory",
    getLatestSnapshot: "netWorthSnapshots:getLatestSnapshot",
    createDailySnapshot: "netWorthSnapshots:createDailySnapshot",
    createSnapshot: "netWorthSnapshots:createSnapshot",
    getNetWorthGrowth: "netWorthSnapshots:getNetWorthGrowth"
  }
};

export const internal = {
  netWorthSnapshots: {
    createDailySnapshot: "netWorthSnapshots:createDailySnapshot"
  }
};