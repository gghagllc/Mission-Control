import { ConvexHttpClient } from "convex/browser";

// For development, we'll use a placeholder URL
// In production, this would be your actual Convex deployment URL
const CONVEX_URL = process.env.NEXT_PUBLIC_CONVEX_URL || "https://placeholder.convex.cloud";

export const convexClient = new ConvexHttpClient(CONVEX_URL);