import { FormEvent, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import toast from "react-hot-toast";
import { createJobPost, getJobById, updateJobPost } from "../services/jobsService.ts";
import { useAppStore } from "../store/useAppStore.ts";
import { JobInput } from "../types/models.ts";

const INITIAL_FORM: JobInput = {
  title: "",
  company: "",
  industry: "Engineering",
  location: "Remote",
  jobType: "Full-time",
  salary: "",
  experience: "1-3 yrs",
  noticePeriod: "Immediate",
  lastDateToApply: "",
  jobDescription: "",
};

export default function JobFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const user = useAppStore((s) => s.user);
  const navigate = useNavigate();

  const [form, setForm] = useState<JobInput>(INITIAL_FORM);
  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;
    const load = async () => {
      try {
        const job = await getJobById(id);
        if (active && job) {
          setForm({
            title: job.title,
            company: job.company,
            industry: job.industry,
            location: job.location,
            jobType: job.jobType,
            salary: job.salary,
            experience: job.experience,
            noticePeriod: job.noticePeriod,
            lastDateToApply: job.lastDateToApply,
            jobDescription: job.jobDescription,
          });
        }
      } catch {
        if (active) toast.error("Failed to load job");
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [id]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setSubmitting(true);
    try {
      if (isEditing && id) {
        await updateJobPost(id, form);
        toast.success("Job post updated");
      } else {
        await createJobPost(form, user);
        toast.success(
          user.role === "admin" ? "Job published immediately" : "Job submitted for admin approval"
        );
      }
      navigate("/posted-jobs");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to save job";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl">
        <div className="h-96 animate-pulse rounded-2xl border border-line bg-sidebar" />
      </div>
    );
  }

  const fieldClass =
    "w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-line-strong focus:outline-none";

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <button
        type="button"
        onClick={() => navigate("/posted-jobs")}
        className="inline-flex items-center gap-1.5 text-xs text-text-secondary hover:text-text-primary"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Posted Jobs</span>
      </button>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-line bg-sidebar p-6 sm:p-7"
      >
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-text-primary">
            {isEditing ? "Edit Job Post" : "Create New Job Post"}
          </h1>
          <p className="text-xs text-text-secondary">
            {isEditing
              ? "Update the role details below."
              : "New openings are reviewed by an administrator before going live."}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-text-secondary">Job Title</label>
            <input
              type="text"
              required
              placeholder="Senior Frontend Engineer"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className={fieldClass}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-text-secondary">Company</label>
            <input
              type="text"
              required
              placeholder="Acme Labs"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              className={fieldClass}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-text-secondary">Industry</label>
            <select
              value={form.industry}
              onChange={(e) => setForm({ ...form, industry: e.target.value })}
              className={fieldClass}
            >
              {["Engineering", "Design", "Product", "Data", "DevOps", "Marketing"].map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-text-secondary">Location</label>
            <select
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className={fieldClass}
            >
              {["Remote", "San Francisco", "New York", "London", "Berlin", "Hybrid"].map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-text-secondary">Job Type</label>
            <select
              value={form.jobType}
              onChange={(e) => setForm({ ...form, jobType: e.target.value })}
              className={fieldClass}
            >
              {["Full-time", "Part-time", "Contract", "Internship"].map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-text-secondary">Salary Range</label>
            <input
              type="text"
              required
              placeholder="$120k - $160k"
              value={form.salary}
              onChange={(e) => setForm({ ...form, salary: e.target.value })}
              className={fieldClass}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-text-secondary">Experience</label>
            <select
              value={form.experience}
              onChange={(e) => setForm({ ...form, experience: e.target.value })}
              className={fieldClass}
            >
              {["0-1 yrs", "1-3 yrs", "3-5 yrs", "5+ yrs"].map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-text-secondary">Notice Period</label>
            <input
              type="text"
              required
              placeholder="Immediate / 30 days"
              value={form.noticePeriod}
              onChange={(e) => setForm({ ...form, noticePeriod: e.target.value })}
              className={fieldClass}
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label className="block text-xs font-medium text-text-secondary">
              Last Date to Apply
            </label>
            <input
              type="date"
              required
              value={form.lastDateToApply}
              onChange={(e) => setForm({ ...form, lastDateToApply: e.target.value })}
              className={fieldClass}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-text-secondary">Job Description</label>
          <textarea
            rows={6}
            required
            placeholder="Describe responsibilities, tech stack, and what success looks like..."
            value={form.jobDescription}
            onChange={(e) => setForm({ ...form, jobDescription: e.target.value })}
            className={fieldClass}
          />
        </div>

        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <button
            type="button"
            onClick={() => navigate("/posted-jobs")}
            className="rounded-lg border border-line bg-surface px-4 py-2 text-xs font-medium text-text-secondary hover:text-text-primary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-text-primary px-4 py-2 text-xs font-semibold text-rail transition hover:bg-white disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            <span>{isEditing ? "Save Changes" : "Publish Job"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
