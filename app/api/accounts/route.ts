import { NextRequest, NextResponse } from "next/server";
import { convexClient } from "@/lib/convex";
import { api } from "@/convex/_generated/api";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") as any;

    let accounts;
    if (type) {
      // Validate account type
      const validTypes = ["retirement", "crypto", "brokerage", "savings", "checking", "other"];
      if (!validTypes.includes(type)) {
        return NextResponse.json(
          { error: "Invalid account type. Must be one of: retirement, crypto, brokerage, savings, checking, other" },
          { status: 400 }
        );
      }
      
      accounts = await convexClient.query(api.accounts.getAccountsByType, { type });
    } else {
      accounts = await convexClient.query(api.accounts.listAccounts);
    }

    return NextResponse.json({
      success: true,
      accounts,
      count: accounts.length,
    });
  } catch (error) {
    console.error("Error fetching accounts:", error);
    return NextResponse.json(
      { error: "Failed to fetch accounts", details: error },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields
    if (!body.name || !body.type || body.balance === undefined) {
      return NextResponse.json(
        { error: "Missing required fields: name, type, balance" },
        { status: 400 }
      );
    }

    // Validate account type
    const validTypes = ["retirement", "crypto", "brokerage", "savings", "checking", "other"];
    if (!validTypes.includes(body.type)) {
      return NextResponse.json(
        { error: "Invalid account type. Must be one of: retirement, crypto, brokerage, savings, checking, other" },
        { status: 400 }
      );
    }

    // Validate balance is a number
    if (typeof body.balance !== "number" || isNaN(body.balance)) {
      return NextResponse.json(
        { error: "Balance must be a valid number" },
        { status: 400 }
      );
    }

    // Create the account using Convex
    const accountId = await convexClient.mutation(api.accounts.createAccount, {
      name: body.name,
      type: body.type,
      balance: body.balance,
    });

    return NextResponse.json({
      success: true,
      accountId,
      message: "Account created successfully",
    });
  } catch (error) {
    console.error("Error creating account:", error);
    return NextResponse.json(
      { error: "Failed to create account", details: error },
      { status: 500 }
    );
  }
}