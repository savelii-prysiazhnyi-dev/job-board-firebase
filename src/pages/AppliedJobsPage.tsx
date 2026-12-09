import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUpRight, CheckSquare } from "lucide-react";
import toast from "react-hot-toast";
import StatusBadge from "../components/StatusBadge.tsx";
import { formatDate } from "../lib/formatDate.ts";
import { getApplicationsByUser } from "../services/jobsService.ts";
import { useAppStore } from "../store/useAppStore.ts";
import { JobApplication } from "../types/models.ts";

export default function AppliedJobsPage() {
  const user = useAppStore((s) => s.user);
  const navigate = useNavigate();
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let active = true;
    const load = async () => {
      try {
        const data = await getApplicationsByUser(user.id);
        if (active) setApplications(data);
      } catch {
        if (active) toast.error("Failed to fetch applications");
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [user]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-text-primary">Applied Jobs</h1>
        <p className="text-xs text-text-secondary">
          Track the real-time status of every role you&apos;ve applied to.
        </p>
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-xl border border-line bg-surface" />
          ))}
        </div>
      ) : applications.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-line bg-sidebar p-12 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-text-muted">
            <CheckSquare className="h-4 w-4" />
          </div>
          <p className="mt-3 text-sm font-medium text-text-primary">No applications yet</p>
          <p className="mt-1 text-xs text-text-secondary">
            Explore open roles and submit your first application.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-sidebar">
          {applications.map((app) => (
            <div
              key={app.id}
              className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-sm font-semibold text-text-primary">{app.jobTitle}</h2>
                  <StatusBadge status={app.status} />
                </div>
                <p className="text-xs text-text-secondary">
                  {app.company} · Applied {formatDate(app.createdAt)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate(`/jobs/${app.jobId}`)}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-text-secondary hover:border-line-strong hover:text-text-primary"
              >
                <span>View Role</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
