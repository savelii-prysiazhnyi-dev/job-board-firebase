import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  Briefcase,
  Building2,
  Clock,
  DollarSign,
  MapPin,
  RotateCcw,
  Search,
} from "lucide-react";
import toast from "react-hot-toast";
import { formatRelativeTime } from "../lib/formatDate.ts";
import { getJobs } from "../services/jobsService.ts";
import { JobFilters, JobPost } from "../types/models.ts";

const INDUSTRIES = ["Engineering", "Design", "Product", "Data", "DevOps", "Marketing"];
const LOCATIONS = ["Remote", "San Francisco", "New York", "London", "Berlin", "Hybrid"];
const EXPERIENCE_LEVELS = ["0-1 yrs", "1-3 yrs", "3-5 yrs", "5+ yrs"];

const EMPTY_FILTERS: JobFilters = {
  search: "",
  industry: "",
  location: "",
  experience: "",
};

export default function HomePage() {
  const [filters, setFilters] = useState<JobFilters>(EMPTY_FILTERS);
  const [jobs, setJobs] = useState<JobPost[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const fetchJobs = async () => {
      try {
        const data = await getJobs(filters, true);
        if (active) setJobs(data);
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Failed to fetch jobs";
        if (active) toast.error(message);
      } finally {
        if (active) setLoading(false);
      }
    };
    void fetchJobs();
    return () => {
      active = false;
    };
  }, [filters]);

  const hasFilters = Boolean(
    filters.search || filters.industry || filters.location || filters.experience
  );

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-text-primary">Open Roles</h1>
          <p className="text-xs text-text-secondary">
            Approved openings curated across engineering, product, and design teams.
          </p>
        </div>
        <span className="text-xs text-text-muted">
          {loading ? "Syncing..." : `${jobs.length} ${jobs.length === 1 ? "role" : "roles"}`}
        </span>
      </div>

      {/* Linear-style filter bar */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-line bg-sidebar p-2.5">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
            placeholder="Filter by title, company, or stack..."
            className="w-full rounded-lg border border-line bg-canvas py-1.5 pl-8 pr-3 text-xs text-text-primary placeholder:text-text-muted focus:border-line-strong focus:outline-none"
          />
        </div>

        <select
          value={filters.industry}
          onChange={(e) => setFilters((f) => ({ ...f, industry: e.target.value }))}
          aria-label="Filter by industry"
          className="rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs text-text-secondary focus:border-line-strong focus:outline-none"
        >
          <option value="">All Industries</option>
          {INDUSTRIES.map((ind) => (
            <option key={ind} value={ind}>
              {ind}
            </option>
          ))}
        </select>

        <select
          value={filters.location}
          onChange={(e) => setFilters((f) => ({ ...f, location: e.target.value }))}
          aria-label="Filter by location"
          className="rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs text-text-secondary focus:border-line-strong focus:outline-none"
        >
          <option value="">All Locations</option>
          {LOCATIONS.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>

        <select
          value={filters.experience}
          onChange={(e) => setFilters((f) => ({ ...f, experience: e.target.value }))}
          aria-label="Filter by experience"
          className="rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs text-text-secondary focus:border-line-strong focus:outline-none"
        >
          <option value="">Any Experience</option>
          {EXPERIENCE_LEVELS.map((exp) => (
            <option key={exp} value={exp}>
              {exp}
            </option>
          ))}
        </select>

        {hasFilters && (
          <button
            type="button"
            onClick={() => setFilters(EMPTY_FILTERS)}
            className="flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs text-text-secondary transition hover:border-line-strong hover:text-text-primary"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Job rows */}
      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-xl border border-line bg-surface/60"
            />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-line bg-sidebar px-6 py-16 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-text-muted">
            <Briefcase className="h-4 w-4" />
          </div>
          <p className="mt-3 text-sm font-medium text-text-primary">No matching jobs found</p>
          <p className="mt-1 text-xs text-text-secondary">
            {hasFilters
              ? "Try clearing one of your filters."
              : "Be the first to post an opening using the Post Job button."}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-sidebar">
          {jobs.map((job) => (
            <button
              key={job.id}
              type="button"
              onClick={() => navigate(`/jobs/${job.id}`)}
              className="group flex w-full flex-col gap-3 px-4 py-4 text-left transition hover:bg-surface-hover sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-1.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg border border-teal-500/25 bg-accent-dim text-accent">
                    <Briefcase className="h-3.5 w-3.5" />
                  </span>
                  <h2 className="truncate text-sm font-semibold text-text-primary group-hover:text-white">
                    {job.title}
                  </h2>
                  <span className="hidden rounded-full border border-line bg-surface px-2 py-0.5 text-[11px] text-text-secondary sm:inline-block">
                    {job.industry}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pl-9 text-xs text-text-secondary">
                  <span className="flex items-center gap-1">
                    <Building2 className="h-3.5 w-3.5 text-text-muted" />
                    {job.company}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-text-muted" />
                    {job.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <DollarSign className="h-3.5 w-3.5 text-text-muted" />
                    {job.salary}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-text-muted" />
                    {job.experience}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pl-9 sm:justify-end sm:pl-0">
                <span className="text-[11px] text-text-muted">
                  {formatRelativeTime(job.createdAt)}
                </span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-line bg-surface text-text-secondary transition group-hover:border-line-strong group-hover:text-text-primary">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
