import { useEffect, useMemo, useState } from "react";
import { Check, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";
import StatusBadge from "../components/StatusBadge.tsx";
import { formatDate } from "../lib/formatDate.ts";
import { changeJobStatus, deleteJobPost, getJobs } from "../services/jobsService.ts";
import { JobPost, JobStatus } from "../types/models.ts";

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState<JobPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | JobStatus>("all");

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const data = await getJobs(undefined, false);
        if (active) setJobs(data);
      } catch {
        if (active) toast.error("Failed to fetch jobs");
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  const visibleJobs = useMemo(() => {
    if (filter === "all") return jobs;
    return jobs.filter((j) => j.status === filter);
  }, [jobs, filter]);

  const handleStatus = async (job: JobPost, status: JobStatus) => {
    try {
      await changeJobStatus(job, status);
      setJobs((prev) => prev.map((j) => (j.id === job.id ? { ...j, status } : j)));
      toast.success(`Job ${status}`);
    } catch {
      toast.error("Failed to update job status");
    }
  };

  const handleDelete = async (jobId: string) => {
    try {
      await deleteJobPost(jobId);
      setJobs((prev) => prev.filter((j) => j.id !== jobId));
      toast.success("Job removed");
    } catch {
      toast.error("Failed to delete job");
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-text-primary">Admin · All Jobs</h1>
        <p className="text-xs text-text-secondary">
          Review pending submissions and moderate published roles.
        </p>
      </div>

      <div className="inline-flex items-center gap-1 rounded-full border border-line bg-sidebar p-1">
        {(["all", "pending", "approved", "rejected"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`rounded-full px-3.5 py-1 text-xs font-medium capitalize transition ${
              filter === tab
                ? "bg-surface-active text-text-primary shadow-xs"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-xl border border-line bg-surface" />
          ))}
        </div>
      ) : visibleJobs.length === 0 ? (
        <div className="rounded-2xl border border-line bg-sidebar p-12 text-center text-xs text-text-secondary">
          No jobs match this status filter.
        </div>
      ) : (
        <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-sidebar">
          {visibleJobs.map((job) => (
            <div
              key={job.id}
              className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2.5">
                  <h2 className="truncate text-sm font-semibold text-text-primary">{job.title}</h2>
                  <StatusBadge status={job.status} />
                </div>
                <p className="text-xs text-text-secondary">
                  {job.company} · by {job.postedByUserName} · {formatDate(job.createdAt)}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                {job.status !== "approved" && (
                  <button
                    type="button"
                    onClick={() => void handleStatus(job, "approved")}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Approve
                  </button>
                )}
                {job.status !== "rejected" && (
                  <button
                    type="button"
                    onClick={() => void handleStatus(job, "rejected")}
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 text-xs font-medium text-amber-300 hover:bg-amber-500/20"
                  >
                    <X className="h-3.5 w-3.5" />
                    Reject
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void handleDelete(job.id)}
                  title="Delete job"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-text-secondary hover:border-rose-500/40 hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
