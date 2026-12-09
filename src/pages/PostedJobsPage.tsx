import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Pencil, Plus, Trash2, Users, X } from "lucide-react";
import toast from "react-hot-toast";
import StatusBadge from "../components/StatusBadge.tsx";
import { formatDate } from "../lib/formatDate.ts";
import {
  changeApplicationStatus,
  deleteJobPost,
  getApplicationsByJob,
  getPostedJobsByUser,
} from "../services/jobsService.ts";
import { useAppStore } from "../store/useAppStore.ts";
import { ApplicationStatus, JobApplication, JobPost } from "../types/models.ts";

export default function PostedJobsPage() {
  const user = useAppStore((s) => s.user);
  const navigate = useNavigate();

  const [jobs, setJobs] = useState<JobPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeJob, setActiveJob] = useState<JobPost | null>(null);
  const [applicants, setApplicants] = useState<JobApplication[]>([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);

  useEffect(() => {
    if (!user) return;
    let active = true;
    const load = async () => {
      try {
        const data = await getPostedJobsByUser(user.id);
        if (active) setJobs(data);
      } catch {
        if (active) toast.error("Failed to fetch posted jobs");
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [user]);

  const handleDelete = async (jobId: string) => {
    try {
      await deleteJobPost(jobId);
      setJobs((prev) => prev.filter((j) => j.id !== jobId));
      toast.success("Job post deleted");
    } catch {
      toast.error("Failed to delete job");
    }
  };

  const openApplicants = async (job: JobPost) => {
    setActiveJob(job);
    setLoadingApplicants(true);
    try {
      const data = await getApplicationsByJob(job.id);
      setApplicants(data);
    } catch {
      toast.error("Failed to load applicants");
    } finally {
      setLoadingApplicants(false);
    }
  };

  const handleApplicationDecision = async (app: JobApplication, status: ApplicationStatus) => {
    try {
      await changeApplicationStatus(app, status);
      setApplicants((prev) => prev.map((a) => (a.id === app.id ? { ...a, status } : a)));
      toast.success(`Application ${status}`);
    } catch {
      toast.error("Failed to update application");
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-text-primary">Posted Jobs</h1>
          <p className="text-xs text-text-secondary">
            Manage your openings and review incoming candidates.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/posted-jobs/new")}
          className="inline-flex items-center gap-1.5 rounded-lg bg-text-primary px-3.5 py-2 text-xs font-semibold text-rail transition hover:bg-white"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New Job</span>
        </button>
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-xl border border-line bg-surface" />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="rounded-2xl border border-line bg-sidebar p-12 text-center">
          <p className="text-sm font-medium text-text-primary">You haven&apos;t posted any jobs</p>
          <p className="mt-1 text-xs text-text-secondary">
            Create your first job opening to start receiving applications.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-sidebar">
          {jobs.map((job) => (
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
                  {job.company} · {job.location} · Posted {formatDate(job.createdAt)}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void openApplicants(job)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-text-primary transition hover:border-line-strong hover:bg-surface-hover"
                >
                  <Users className="h-3.5 w-3.5 text-accent" />
                  <span>Applicants</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/posted-jobs/edit/${job.id}`)}
                  title="Edit"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-text-secondary hover:border-line-strong hover:text-text-primary"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(job.id)}
                  title="Delete"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-text-secondary hover:border-rose-500/40 hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Applicants modal */}
      {activeJob && (
        <div
          onClick={() => setActiveJob(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-2xl border border-line-strong bg-surface p-6 shadow-modal"
          >
            <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
              <div>
                <h3 className="text-sm font-semibold text-text-primary">
                  Applicants · {activeJob.title}
                </h3>
                <p className="text-xs text-text-secondary">{activeJob.company}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveJob(null)}
                className="rounded-lg p-1.5 text-text-muted hover:bg-surface-hover hover:text-text-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {loadingApplicants ? (
              <div className="py-10 text-center text-xs text-text-secondary">
                Loading applicants...
              </div>
            ) : applicants.length === 0 ? (
              <div className="py-10 text-center text-xs text-text-secondary">
                No candidates have applied yet.
              </div>
            ) : (
              <div className="max-h-96 divide-y divide-line overflow-y-auto">
                {applicants.map((app) => (
                  <div
                    key={app.id}
                    className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-text-primary">{app.userName}</p>
                        <StatusBadge status={app.status} />
                      </div>
                      <p className="text-xs text-text-secondary">
                        {app.email}
                        {app.phoneNumber ? ` · ${app.phoneNumber}` : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void handleApplicationDecision(app, "accepted")}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20"
                      >
                        <Check className="h-3 w-3" />
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleApplicationDecision(app, "rejected")}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                      >
                        <X className="h-3 w-3" />
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
