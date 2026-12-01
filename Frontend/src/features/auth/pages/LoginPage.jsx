// ─── src/features/auth/pages/LoginPage.jsx ───────────────────────────────────
import { Link, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLogin } from "../hooks/useAuth";
import GoogleAuthButton from "../components/GoogleAuthButton";

const googleErrorMessages = {
  google_denied: "Google sign-in was cancelled.",
  google_state_mismatch: "Google sign-in could not be verified. Please try again.",
  google_state_expired: "Google sign-in expired. Please try again.",
  google_failed: "Google sign-in failed. Please try again.",
};

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export default function LoginPage() {
  const { mutate, isPending, error } = useLogin();
  const [searchParams] = useSearchParams();
  const googleError = googleErrorMessages[searchParams.get("error")];
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  return (
    <div className="rounded-3xl border border-border bg-card/80 p-6 text-card-foreground shadow-xl backdrop-blur-xl sm:p-8">
      <h2 className="mb-1 text-center text-xl font-bold text-foreground">
        Welcome back
      </h2>
      <p className="mb-6 text-center text-sm text-muted-foreground">
        Don't have an account?{" "}
        <Link to="/signup" className="text-primary hover:opacity-80">
          Sign up
        </Link>
      </p>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-400">
          {error.response?.data?.message || "Login failed"}
        </div>
      )}
      {googleError && (
        <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-400">
          {googleError}
        </div>
      )}

      <form onSubmit={handleSubmit((d) => mutate(d))} className="space-y-4">
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Email</Label>
          <Input
            {...register("email")}
            type="email"
            placeholder="alan@example.com"
            className="border-input bg-background/80 text-foreground placeholder:text-muted-foreground focus:border-primary"
          />
          {errors.email && (
            <p className="text-xs text-red-400">{errors.email.message}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <div className="flex justify-between items-center">
            <Label className="text-xs text-muted-foreground">Password</Label>
            <Link
              to="/forgot-password"
              className="text-[11px] text-primary hover:opacity-80"
            >
              Forgot?
            </Link>
          </div>
          <Input
            {...register("password")}
            type="password"
            placeholder="••••••••"
            className="border-input bg-background/80 text-foreground placeholder:text-muted-foreground focus:border-primary"
          />
          {errors.password && (
            <p className="text-xs text-red-400">{errors.password.message}</p>
          )}
        </div>
        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? "Signing in…" : "Sign in"}
        </Button>
      </form>
      <GoogleAuthButton />
    </div>
  );
}
