import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Briefcase, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { loginUser } from "../services/authService.ts";
import { useAppStore } from "../store/useAppStore.ts";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const setUser = useAppStore((s) => s.setUser);
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;

    setLoading(true);
    try {
      const profile = await loginUser(email, password);
      setUser(profile);
      toast.success(`Welcome back, ${profile.name}`);
      navigate("/");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to sign in";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-dvh w-screen items-center justify-center bg-rail px-4">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(45,212,191,0.08),transparent_45%)]" />

      <div className="relative w-full max-w-sm rounded-2xl border border-line bg-sidebar p-7 shadow-modal">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-teal-500/30 bg-accent-dim text-accent">
            <Briefcase className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-base font-semibold tracking-tight text-text-primary">
              Sign in to LinearJobs
            </h1>
            <p className="text-xs text-text-secondary">Access your workspace and applications</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="login-email" className="block text-xs font-medium text-text-secondary">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-text-primary placeholder:text-text-muted transition focus:border-line-strong focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="login-password"
              className="block text-xs font-medium text-text-secondary"
            >
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-text-primary placeholder:text-text-muted transition focus:border-line-strong focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-text-primary px-4 py-2 text-sm font-medium text-rail transition hover:bg-white active:scale-[0.99] disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-text-muted">
          No account yet?{" "}
          <Link to="/register" className="font-medium text-text-primary hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
