// src/components/layout/AuthLayout.jsx

import { Outlet, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  selectIsAuth,
  selectAuthLoading,
} from "../../features/auth/store/auth.slice";
import { motion as Motion } from "framer-motion";
import LoadingScreen from "../common/LoadingScreen";

export default function AuthLayout() {
  const isAuth = useSelector(selectIsAuth);
  const isLoading = useSelector(selectAuthLoading);

  // ✅ FIX: Wait for auth check before deciding
  if (isLoading) return <LoadingScreen message="Checking your session..." />;

  // Already authenticated → go to app
  if (isAuth) return <Navigate to="/" replace />;

  return (
    <div className="relative isolate flex min-h-svh items-center justify-center overflow-x-hidden overflow-y-auto bg-background px-4 py-8 text-foreground">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-70 dark:opacity-100"
        style={{
          background:
            "radial-gradient(ellipse at 18% 18%, rgba(52,211,153,0.18), transparent 48%), radial-gradient(ellipse at 82% 78%, rgba(16,185,129,0.14), transparent 46%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-background/25 via-background/55 to-emerald-500/5 dark:from-background/15 dark:via-background/35 dark:to-emerald-950/40"
      />

      {/* Content */}
      <div className="relative z-10 my-auto w-full max-w-[420px]">
        {/* Logo */}
        <Motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="mb-6 flex flex-col items-center sm:mb-8"
        >
          <div className="mb-4 grid size-14 place-items-center rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/25 to-card shadow-xl">
            <span className="text-3xl font-black text-primary">R</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Raven
          </h1>
          <p className="mt-1 text-center text-sm text-muted-foreground">
            Raven remembers everything.
          </p>
        </Motion.div>

        <Motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
        >
          <Outlet />
        </Motion.div>
      </div>
    </div>
  );
}
