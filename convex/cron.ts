import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Daily net worth snapshot at 11:59 PM UTC
crons.daily(
  "Daily Net Worth Snapshot",
  {
    hourUTC: 23,
    minuteUTC: 59,
  },
  internal.netWorthSnapshots.createDailySnapshot,
);

export default crons;