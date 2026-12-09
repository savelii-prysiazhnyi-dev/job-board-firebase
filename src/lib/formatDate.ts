import { Timestamp } from "firebase/firestore";

export function formatDate(ts?: Timestamp | null): string {
  if (!ts || typeof ts.toDate !== "function") return "Just now";
  return ts.toDate().toLocaleDateString([], {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatRelativeTime(ts?: Timestamp | null): string {
  if (!ts || typeof ts.toDate !== "function") return "Just now";
  const diffSec = Math.floor((Date.now() - ts.toDate().getTime()) / 1000);
  if (diffSec < 60) return "Just now";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
  return formatDate(ts);
}
