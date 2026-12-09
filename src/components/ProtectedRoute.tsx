import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAppStore } from "../store/useAppStore.ts";
import AppLayout from "./AppLayout.tsx";

interface ProtectedRouteProps {
  children: ReactNode;
  adminOnly?: boolean;
}

export default function ProtectedRoute({ children, adminOnly = false }: ProtectedRouteProps) {
  const user = useAppStore((s) => s.user);
  const authLoading = useAppStore((s) => s.authLoading);

  if (authLoading) {
    return (
      <div className="flex h-dvh w-screen items-center justify-center bg-canvas">
        <div className="flex items-center gap-2.5 rounded-full border border-line bg-surface px-4 py-2 text-xs text-text-secondary">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" />
          <span>Loading workspace...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && user.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return <AppLayout>{children}</AppLayout>;
}
