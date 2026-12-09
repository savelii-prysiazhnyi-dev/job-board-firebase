import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  Loader2,
  MapPin,
  Send,
} from "lucide-react";
import toast from "react-hot-toast";
import StatusBadge from "../components/StatusBadge.tsx";
import { formatDate } from "../lib/formatDate.ts";
import { applyToJob, getApplicationsByUser, getJobById } from "../services/jobsService.ts";
import { useAppStore } from "../store/useAppStore.ts";
import { JobPost } from "../types/models.ts";

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const user = useAppStore((s) => s.user);
  const navigate = useNavigate();

  const [job, setJob] = useState<JobPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [alreadyApplied, setAlreadyApplied] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;

    const load = async () => {
      setLoading(true);
      try {
        const [jobData, userApps] = await Promise.all([
          getJobById(id),
          user ? getApplicationsByUser(user.id) : Promise.resolve([]),
        ]);
        if (!active) return;
        setJob(jobData);
        setAlreadyApplied(userApps.some((a) => a.jobId === id));
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Failed to load job details";
        if (active) toast.error(message);
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [id, user]);

  const handleApply = async () => {
    if (!job || !user) return;
    setApplying(true);
    try {
      await applyToJob(job, user);
      setAlreadyApplied(true);
      toast.success("Application submitted");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to submit application";
      toast.error(message);
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="h-8 w-40 animate-pulse rounded-lg bg-surface" />
        <div className="h-64 animate-pulse rounded-2xl border border-line bg-sidebar" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-line bg-sidebar p-10 text-center">
        <p className="text-sm font-medium text-text-primary">Job not found</p>
        <button
          type="button"
          onClick={() => navigate("/")}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3.5 py-1.5 text-xs text-text-primary hover:bg-surface-hover"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Jobs
        </button>
      </div>
    );
  }

  const isOwner = user?.id === job.postedByUserId;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-xs text-text-secondary transition hover:text-text-primary"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back</span>
      </button>

      {/* Linear-style overview header */}
      <div className="space-y-5 rounded-2xl border border-line bg-sidebar p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-teal-500/30 bg-accent-dim text-accent">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
                {job.title}
              </h1>
              <p className="mt-1 text-sm text-text-secondary">
                {job.company} · Posted by {job.postedByUserName} on {formatDate(job.createdAt)}
              </p>
            </div>
          </div>
          <StatusBadge status={job.status} />
        </div>

        {/* Metadata chips */}
        <div className="flex flex-wrap gap-2 border-y border-line py-4 text-xs text-text-secondary">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1">
            <Building2 className="h-3.5 w-3.5 text-text-muted" />
            {job.industry}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1">
            <MapPin className="h-3.5 w-3.5 text-text-muted" />
            {job.location} · {job.jobType}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1">
            <DollarSign className="h-3.5 w-3.5 text-text-muted" />
            {job.salary}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1">
            <Clock className="h-3.5 w-3.5 text-text-muted" />
            {job.experience} · Notice: {job.noticePeriod}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1">
            <Calendar className="h-3.5 w-3.5 text-text-muted" />
            Apply by {job.lastDateToApply}
          </span>
        </div>

        {/* Description */}
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-text-primary">Role Overview</h2>
          <p className="whitespace-pre-line text-sm leading-relaxed text-text-secondary">
            {job.jobDescription}
          </p>
        </div>

        {/* CTA Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
          <p className="text-xs text-text-muted">
            {isOwner
              ? "You posted this opening. Manage applicants under Posted Jobs."
              : alreadyApplied
                ? "Your application is on file with the hiring team."
                : "Your profile details will be shared with the job poster."}
          </p>

          {!isOwner &&
            (alreadyApplied ? (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-4 py-2 text-xs font-medium text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                Applied
              </span>
            ) : (
              <button
                type="button"
                onClick={() => void handleApply()}
                disabled={applying || job.status !== "approved"}
                className="inline-flex items-center gap-2 rounded-lg bg-text-primary px-4 py-2 text-xs font-semibold text-rail transition hover:bg-white disabled:opacity-50"
              >
                {applying ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
                <span>Apply Now</span>
              </button>
            ))}
        </div>
      </div>
    </div>
  );
}
