import { NextRequest, NextResponse } from "next/server";
import { convexClient } from "@/lib/convex";
import { api } from "@/convex/_generated/api";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get("action");

    if (action === "history") {
      const limit = searchParams.get("limit");
      const startDate = searchParams.get("startDate");
      const endDate = searchParams.get("endDate");

      const history = await convexClient.query(api.netWorthSnapshots.getNetWorthHistory, {
        limit: limit ? parseInt(limit) : undefined,
        startDate: startDate ? parseInt(startDate) : undefined,
        endDate: endDate ? parseInt(endDate) : undefined,
      });

      return NextResponse.json({
        success: true,
        history,
        count: history.length,
      });
    }

    if (action === "growth") {
      const days = searchParams.get("days");
      
      const growth = await convexClient.query(api.netWorthSnapshots.getNetWorthGrowth, {
        days: days ? parseInt(days) : 30,
      });

      return NextResponse.json({
        success: true,
        ...growth,
      });
    }

    if (action === "breakdown") {
      const breakdown = await convexClient.query(api.accounts.getNetWorthByType);
      
      return NextResponse.json({
        success: true,
        breakdown,
      });
    }

    // Default: get current net worth
    const netWorth = await convexClient.query(api.accounts.getNetWorth);
    
    return NextResponse.json({
      success: true,
      ...netWorth,
    });
  } catch (error) {
    console.error("Error fetching net worth:", error);
    return NextResponse.json(
      { error: "Failed to fetch net worth", details: error },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    if (body.action === "snapshot") {
      // Create a manual snapshot
      const snapshotId = await convexClient.mutation(api.netWorthSnapshots.createSnapshot);
      
      if (!snapshotId) {
        return NextResponse.json(
          { error: "No accounts found to create snapshot" },
          { status: 400 }
        );
      }

      return NextResponse.json({
        success: true,
        snapshotId,
        message: "Net worth snapshot created successfully",
      });
    }

    if (body.action === "updateBalance") {
      // Update an account balance
      if (!body.accountId || body.balance === undefined) {
        return NextResponse.json(
          { error: "Missing required fields: accountId, balance" },
          { status: 400 }
        );
      }

      await convexClient.mutation(api.accounts.updateBalance, {
        accountId: body.accountId,
        balance: body.balance,
      });

      return NextResponse.json({
        success: true,
        message: "Account balance updated successfully",
      });
    }

    return NextResponse.json(
      { error: "Invalid action. Supported actions: snapshot, updateBalance" },
      { status: 400 }
    );
  } catch (error) {
    console.error("Error processing net worth action:", error);
    return NextResponse.json(
      { error: "Failed to process net worth action", details: error },
      { status: 500 }
    );
  }
}