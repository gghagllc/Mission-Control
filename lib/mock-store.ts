// Simple in-memory store for testing purposes
// In production, this would be replaced with actual Convex calls

interface Activity {
  id: string;
  action: string;
  description: string;
  tags: string[];
  timestamp: number;
  metadata?: {
    source?: string;
    userId?: string;
    duration?: number;
    location?: string;
  };
}

interface Task {
  id: string;
  title: string;
  description: string;
  dueDate?: number;
  status: "pending" | "in_progress" | "completed" | "cancelled";
  priority: "low" | "medium" | "high" | "urgent";
  createdAt: number;
  updatedAt: number;
  completedAt?: number;
}

// In-memory stores
let activities: Activity[] = [];
let tasks: Task[] = [];
let activityIdCounter = 1;
let taskIdCounter = 1;

// Activity functions
export function createActivity(data: Omit<Activity, "id">) {
  const activity: Activity = {
    ...data,
    id: `activity_${activityIdCounter++}`,
  };
  activities.push(activity);
  return activity.id;
}

export function listActivities(filters?: {
  limit?: number;
  action?: string;
  startTime?: number;
  endTime?: number;
}) {
  let filtered = activities;

  if (filters?.action) {
    filtered = filtered.filter(a => a.action === filters.action);
  }

  if (filters?.startTime) {
    filtered = filtered.filter(a => a.timestamp >= filters.startTime!);
  }

  if (filters?.endTime) {
    filtered = filtered.filter(a => a.timestamp <= filters.endTime!);
  }

  // Sort by timestamp descending
  filtered.sort((a, b) => b.timestamp - a.timestamp);

  if (filters?.limit) {
    filtered = filtered.slice(0, filters.limit);
  }

  return filtered;
}

// Task functions
export function createTask(data: Omit<Task, "id" | "status" | "createdAt" | "updatedAt">) {
  const now = Date.now();
  const task: Task = {
    ...data,
    id: `task_${taskIdCounter++}`,
    status: "pending",
    createdAt: now,
    updatedAt: now,
  };
  tasks.push(task);
  return task.id;
}

export function listTasks(filters?: {
  status?: Task["status"];
  priority?: Task["priority"];
  dueDateBefore?: number;
  dueDateAfter?: number;
  limit?: number;
}) {
  let filtered = tasks;

  if (filters?.status) {
    filtered = filtered.filter(t => t.status === filters.status);
  }

  if (filters?.priority) {
    filtered = filtered.filter(t => t.priority === filters.priority);
  }

  if (filters?.dueDateBefore) {
    filtered = filtered.filter(t => t.dueDate && t.dueDate <= filters.dueDateBefore!);
  }

  if (filters?.dueDateAfter) {
    filtered = filtered.filter(t => t.dueDate && t.dueDate >= filters.dueDateAfter!);
  }

  // Sort by updatedAt descending
  filtered.sort((a, b) => b.updatedAt - a.updatedAt);

  if (filters?.limit) {
    filtered = filtered.slice(0, filters.limit);
  }

  return filtered;
}

export function updateTask(id: string, updates: Partial<Omit<Task, "id" | "createdAt">>) {
  const taskIndex = tasks.findIndex(t => t.id === id);
  if (taskIndex === -1) {
    return null;
  }

  const updatedData = {
    ...updates,
    updatedAt: Date.now(),
  };

  // Set completedAt when status changes to completed
  if (updates.status === "completed") {
    updatedData.completedAt = Date.now();
  }

  tasks[taskIndex] = { ...tasks[taskIndex], ...updatedData };
  return tasks[taskIndex];
}

// Clear stores for testing
export function clearStores() {
  activities = [];
  tasks = [];
  activityIdCounter = 1;
  taskIdCounter = 1;
}