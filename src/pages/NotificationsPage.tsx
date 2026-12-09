import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, CheckCheck } from "lucide-react";
import toast from "react-hot-toast";
import StatusBadge from "../components/StatusBadge.tsx";
import { formatRelativeTime } from "../lib/formatDate.ts";
import { markAllNotificationsRead, setNotificationStatus } from "../services/usersService.ts";
import { useAppStore } from "../store/useAppStore.ts";

export default function NotificationsPage() {
  const [tab, setTab] = useState<"unread" | "read">("unread");
  const user = useAppStore((s) => s.user);
  const notifications = useAppStore((s) => s.notifications);
  const navigate = useNavigate();

  const unread = notifications.filter((n) => n.status === "unread");
  const read = notifications.filter((n) => n.status === "read");
  const visible = tab === "unread" ? unread : read;

  const handleToggle = async (id: string, nextStatus: "read" | "unread") => {
    if (!user) return;
    try {
      await setNotificationStatus(user.id, id, nextStatus);
    } catch {
      toast.error("Failed to update notification");
    }
  };

  const handleMarkAllRead = async () => {
    if (!user || unread.length === 0) return;
    try {
      await markAllNotificationsRead(
        user.id,
        unread.map((n) => n.id)
      );
      toast.success("All notifications marked as read");
    } catch {
      toast.error("Failed to mark all as read");
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-text-primary">Notifications</h1>
          <p className="text-xs text-text-secondary">
            Real-time updates on job approvals and candidate applications.
          </p>
        </div>

        {unread.length > 0 && (
          <button
            type="button"
            onClick={() => void handleMarkAllRead()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-text-primary hover:border-line-strong hover:bg-surface-hover"
          >
            <CheckCheck className="h-3.5 w-3.5 text-accent" />
            Mark all read
          </button>
        )}
      </div>

      {/* Linear pill tabs */}
      <div className="inline-flex items-center gap-1 rounded-full border border-line bg-sidebar p-1">
        {(["unread", "read"] as const).map((t) => {
          const count = t === "unread" ? unread.length : read.length;
          const active = tab === t;
          return (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`rounded-full px-3.5 py-1 text-xs font-medium capitalize transition ${
                active
                  ? "bg-surface-active text-text-primary shadow-xs"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              {t} ({count})
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-line bg-sidebar p-12 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-text-muted">
            <Bell className="h-4 w-4" />
          </div>
          <p className="mt-3 text-sm font-medium text-text-primary">No {tab} notifications</p>
          <p className="mt-1 text-xs text-text-secondary">You&apos;re all caught up.</p>
        </div>
      ) : (
        <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-sidebar">
          {visible.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <button
                type="button"
                onClick={() => {
                  if (item.status === "unread") {
                    void handleToggle(item.id, "read");
                  }
                  if (item.onClick) navigate(item.onClick);
                }}
                className="min-w-0 flex-1 text-left"
              >
                <div className="flex items-center gap-2">
                  <StatusBadge status={item.status} />
                  <span className="text-[11px] text-text-muted">
                    {formatRelativeTime(item.createdAt)}
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-text-primary hover:underline">{item.title}</p>
              </button>

              <button
                type="button"
                onClick={() =>
                  void handleToggle(item.id, item.status === "unread" ? "read" : "unread")
                }
                className="self-start rounded-lg border border-line bg-surface px-2.5 py-1 text-xs text-text-secondary hover:border-line-strong hover:text-text-primary sm:self-center"
              >
                {item.status === "unread" ? "Mark read" : "Mark unread"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
