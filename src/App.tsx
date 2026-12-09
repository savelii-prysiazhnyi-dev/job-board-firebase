import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { AlertCircle } from "lucide-react";
import { Toaster } from "react-hot-toast";
import ProtectedRoute from "./components/ProtectedRoute.tsx";
import { auth, isFirebaseConfigured } from "./lib/firebase.ts";
import AdminJobsPage from "./pages/AdminJobsPage.tsx";
import AdminUsersPage from "./pages/AdminUsersPage.tsx";
import AppliedJobsPage from "./pages/AppliedJobsPage.tsx";
import HomePage from "./pages/HomePage.tsx";
import JobDetailPage from "./pages/JobDetailPage.tsx";
import JobFormPage from "./pages/JobFormPage.tsx";
import LoginPage from "./pages/LoginPage.tsx";
import NotificationsPage from "./pages/NotificationsPage.tsx";
import PostedJobsPage from "./pages/PostedJobsPage.tsx";
import ProfilePage from "./pages/ProfilePage.tsx";
import RegisterPage from "./pages/RegisterPage.tsx";
import { fetchUserProfile } from "./services/authService.ts";
import { subscribeToNotifications } from "./services/usersService.ts";
import { useAppStore } from "./store/useAppStore.ts";

export default function App() {
  const user = useAppStore((s) => s.user);
  const setUser = useAppStore((s) => s.setUser);
  const setAuthLoading = useAppStore((s) => s.setAuthLoading);
  const setNotifications = useAppStore((s) => s.setNotifications);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        setNotifications([]);
        setAuthLoading(false);
        return;
      }

      try {
        const profile = await fetchUserProfile(fbUser.uid);
        setUser(profile);
      } catch (error) {
        console.error("Failed to restore user profile:", error);
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    });

    return () => unsubscribe();
  }, [setAuthLoading, setNotifications, setUser]);

  useEffect(() => {
    if (!user?.id || !isFirebaseConfigured) return;
    const unsubscribe = subscribeToNotifications(user.id, setNotifications);
    return () => unsubscribe();
  }, [user?.id, setNotifications]);

  if (!isFirebaseConfigured) {
    return (
      <div className="flex h-dvh w-screen items-center justify-center bg-rail p-4">
        <div className="w-full max-w-md rounded-2xl border border-line bg-sidebar p-7 text-center shadow-modal">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-teal-500/30 bg-accent-dim text-accent">
            <AlertCircle className="h-5 w-5" />
          </div>
          <h1 className="text-base font-semibold text-text-primary">Firebase Config Required</h1>
          <p className="mt-2 text-xs leading-relaxed text-text-secondary">
            Copy{" "}
            <code className="rounded bg-surface px-1.5 py-0.5 text-text-primary">.env.example</code>{" "}
            to <code className="rounded bg-surface px-1.5 py-0.5 text-text-primary">.env</code> and
            add your{" "}
            <code className="rounded bg-surface px-1.5 py-0.5 text-text-primary">
              VITE_FIREBASE_*
            </code>{" "}
            keys, then restart Vite.
          </p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={!user ? <LoginPage /> : <Navigate to="/" replace />} />
        <Route path="/register" element={!user ? <RegisterPage /> : <Navigate to="/" replace />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <HomePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/jobs/:id"
          element={
            <ProtectedRoute>
              <JobDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/applied-jobs"
          element={
            <ProtectedRoute>
              <AppliedJobsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/posted-jobs"
          element={
            <ProtectedRoute>
              <PostedJobsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/posted-jobs/new"
          element={
            <ProtectedRoute>
              <JobFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/posted-jobs/edit/:id"
          element={
            <ProtectedRoute>
              <JobFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <NotificationsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/jobs"
          element={
            <ProtectedRoute adminOnly>
              <AdminJobsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute adminOnly>
              <AdminUsersPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: "#1b1d21",
            color: "#f1f3f5",
            border: "1px solid #2e323b",
            borderRadius: "12px",
            fontSize: "13px",
          },
        }}
      />
    </BrowserRouter>
  );
}
