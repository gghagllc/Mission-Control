import { NextRequest, NextResponse } from "next/server";
import { convexClient } from "@/lib/convex";
import { api } from "@/convex/_generated/api";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields
    if (!body.title || !body.description) {
      return NextResponse.json(
        { error: "Missing required fields: title, description" },
        { status: 400 }
      );
    }

    // Validate priority
    const validPriorities = ["low", "medium", "high", "urgent"];
    if (body.priority && !validPriorities.includes(body.priority)) {
      return NextResponse.json(
        { error: "Invalid priority. Must be one of: low, medium, high, urgent" },
        { status: 400 }
      );
    }

    // Create the task using Convex
    const taskId = await convexClient.mutation(api.tasks.createTask, {
      title: body.title,
      description: body.description,
      dueDate: body.dueDate ? parseInt(body.dueDate) : undefined,
      priority: body.priority || "medium",
    });

    return NextResponse.json({
      success: true,
      taskId,
      message: "Task created successfully",
    });
  } catch (error) {
    console.error("Error creating task:", error);
    return NextResponse.json(
      { error: "Failed to create task", details: error },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    const status = searchParams.get("status") as any;
    const priority = searchParams.get("priority") as any;
    const dueDateBefore = searchParams.get("dueDateBefore");
    const dueDateAfter = searchParams.get("dueDateAfter");
    const limit = searchParams.get("limit");

    // Validate status if provided
    const validStatuses = ["pending", "in_progress", "completed", "cancelled"];
    if (status && !validStatuses.includes(status)) {
      return NextResponse.json(
        { error: "Invalid status. Must be one of: pending, in_progress, completed, cancelled" },
        { status: 400 }
      );
    }

    // Validate priority if provided
    const validPriorities = ["low", "medium", "high", "urgent"];
    if (priority && !validPriorities.includes(priority)) {
      return NextResponse.json(
        { error: "Invalid priority. Must be one of: low, medium, high, urgent" },
        { status: 400 }
      );
    }

    // Fetch tasks using Convex
    const tasks = await convexClient.query(api.tasks.listTasks, {
      status: status || undefined,
      priority: priority || undefined,
      dueDateBefore: dueDateBefore ? parseInt(dueDateBefore) : undefined,
      dueDateAfter: dueDateAfter ? parseInt(dueDateAfter) : undefined,
      limit: limit ? parseInt(limit) : undefined,
    });

    return NextResponse.json({
      success: true,
      tasks,
      count: tasks.length,
    });
  } catch (error) {
    console.error("Error fetching tasks:", error);
    return NextResponse.json(
      { error: "Failed to fetch tasks", details: error },
      { status: 500 }
    );
  }
}