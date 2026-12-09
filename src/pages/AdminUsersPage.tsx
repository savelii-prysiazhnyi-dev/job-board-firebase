import { useEffect, useState } from "react";
import { Shield, ShieldOff, UserCheck, UserX } from "lucide-react";
import toast from "react-hot-toast";
import StatusBadge from "../components/StatusBadge.tsx";
import { getAllUsers, updateUserRole, updateUserStatus } from "../services/usersService.ts";
import { useAppStore } from "../store/useAppStore.ts";
import { UserProfile, UserRole, UserStatus } from "../types/models.ts";

export default function AdminUsersPage() {
  const currentUser = useAppStore((s) => s.user);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const data = await getAllUsers();
        if (active) setUsers(data);
      } catch {
        if (active) toast.error("Failed to fetch users");
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  const handleStatus = async (u: UserProfile, status: UserStatus) => {
    try {
      await updateUserStatus(u.id, status);
      setUsers((prev) => prev.map((item) => (item.id === u.id ? { ...item, status } : item)));
      toast.success(`User ${status}`);
    } catch {
      toast.error("Failed to update status");
    }
  };

  const handleRole = async (u: UserProfile, role: UserRole) => {
    try {
      await updateUserRole(u.id, role);
      setUsers((prev) => prev.map((item) => (item.id === u.id ? { ...item, role } : item)));
      toast.success(`Role updated to ${role}`);
    } catch {
      toast.error("Failed to update role");
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-text-primary">
          Admin · All Users
        </h1>
        <p className="text-xs text-text-secondary">
          Manage member account access and administrator privileges.
        </p>
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-xl border border-line bg-surface" />
          ))}
        </div>
      ) : (
        <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-sidebar">
          {users.map((u) => {
            const isSelf = u.id === currentUser?.id;
            return (
              <div
                key={u.id}
                className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-text-primary">{u.name}</p>
                    <StatusBadge status={u.role} />
                    <StatusBadge status={u.status} />
                  </div>
                  <p className="truncate text-xs text-text-secondary">{u.email}</p>
                </div>

                {!isSelf && (
                  <div className="flex items-center gap-1.5">
                    {u.status === "approved" ? (
                      <button
                        type="button"
                        onClick={() => void handleStatus(u, "suspended")}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                      >
                        <UserX className="h-3.5 w-3.5" />
                        Suspend
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void handleStatus(u, "approved")}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20"
                      >
                        <UserCheck className="h-3.5 w-3.5" />
                        Approve
                      </button>
                    )}

                    {u.role === "admin" ? (
                      <button
                        type="button"
                        onClick={() => void handleRole(u, "user")}
                        className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-text-secondary hover:border-line-strong hover:text-text-primary"
                      >
                        <ShieldOff className="h-3.5 w-3.5" />
                        Demote
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void handleRole(u, "admin")}
                        className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-text-secondary hover:border-line-strong hover:text-text-primary"
                      >
                        <Shield className="h-3.5 w-3.5 text-accent" />
                        Make Admin
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
