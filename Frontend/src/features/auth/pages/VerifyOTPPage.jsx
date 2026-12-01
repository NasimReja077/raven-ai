// ─── src/features/auth/pages/VerifyOTPPage.jsx ───────────────────────────────
import { useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useVerifyOTP, useResendOTP } from "../hooks/useAuth";

const schema = z.object({
  otp: z
    .string()
    .length(6, "OTP must be 6 digits")
    .regex(/^\d+$/, "Numbers only"),
});

export default function VerifyOTPPage() {
  const [params] = useSearchParams();
  const email = params.get("email") || "";
  const { mutate, isPending, error } = useVerifyOTP();
  const { mutate: resend, isPending: resending } = useResendOTP();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  return (
    <div className="rounded-3xl border border-border bg-card/80 p-6 text-center text-card-foreground shadow-xl backdrop-blur-xl sm:p-8">
      <div className="text-4xl mb-3">📬</div>
      <h2 className="mb-1 text-xl font-bold text-foreground">Check your email</h2>
      <p className="mb-6 text-sm text-muted-foreground">
        We sent a 6-digit OTP to{" "}
        <span className="text-primary">{email}</span>
      </p>
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-400">
          {error.response?.data?.message}
        </div>
      )}
      <form
        onSubmit={handleSubmit((d) => mutate({ email, otp: d.otp }))}
        className="space-y-4"
      >
        <Input
          {...register("otp")}
          placeholder="000000"
          maxLength={6}
          className="h-12 border-input bg-background/80 text-center text-2xl tracking-[0.5em] text-foreground placeholder:text-muted-foreground focus:border-primary"
        />
        {errors.otp && (
          <p className="text-xs text-red-400">{errors.otp.message}</p>
        )}
        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? "Verifying…" : "Verify email"}
        </Button>
      </form>
      <button
        onClick={() => resend({ email })}
        disabled={resending}
        className="mt-4 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        {resending ? "Sending…" : "Resend OTP"}
      </button>
    </div>
  );
}
