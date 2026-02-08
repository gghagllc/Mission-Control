import { NextRequest, NextResponse } from "next/server";
import { convexClient } from "@/lib/convex";
import { api } from "@/convex/_generated/api";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    const query = searchParams.get("q") || searchParams.get("query");
    const type = searchParams.get("type");
    const limit = searchParams.get("limit");

    if (!query) {
      return NextResponse.json(
        { error: "Missing search query parameter 'q' or 'query'" },
        { status: 400 }
      );
    }

    // Search documents using Convex
    const results = await convexClient.query(api.documents.searchDocuments, {
      searchTerm: query,
      type: type || undefined,
      limit: limit ? parseInt(limit) : 20,
    });

    return NextResponse.json({
      success: true,
      results,
      count: results.length,
      query,
    });
  } catch (error) {
    console.error("Error searching documents:", error);
    return NextResponse.json(
      { error: "Failed to search documents", details: error },
      { status: 500 }
    );
  }
}