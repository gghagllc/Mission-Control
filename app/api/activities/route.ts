import { NextRequest, NextResponse } from "next/server";
import { convexClient } from "@/lib/convex";
import { api } from "@/convex/_generated/api";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields
    if (!body.action || !body.description) {
      return NextResponse.json(
        { error: "Missing required fields: action, description" },
        { status: 400 }
      );
    }

    // Create the activity using Convex
    const activityId = await convexClient.mutation(api.activities.createActivity, {
      action: body.action,
      description: body.description,
      tags: body.tags || [],
      metadata: body.metadata,
    });

    return NextResponse.json({
      success: true,
      activityId,
      message: "Activity created successfully",
    });
  } catch (error) {
    console.error("Error creating activity:", error);
    return NextResponse.json(
      { error: "Failed to create activity", details: error },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    const limit = searchParams.get("limit");
    const action = searchParams.get("action");
    const startTime = searchParams.get("startTime");
    const endTime = searchParams.get("endTime");

    // Fetch activities using Convex
    const activities = await convexClient.query(api.activities.listActivities, {
      limit: limit ? parseInt(limit) : undefined,
      action: action || undefined,
      startTime: startTime ? parseInt(startTime) : undefined,
      endTime: endTime ? parseInt(endTime) : undefined,
    });

    return NextResponse.json({
      success: true,
      activities,
      count: activities.length,
    });
  } catch (error) {
    console.error("Error fetching activities:", error);
    return NextResponse.json(
      { error: "Failed to fetch activities", details: error },
      { status: 500 }
    );
  }
}