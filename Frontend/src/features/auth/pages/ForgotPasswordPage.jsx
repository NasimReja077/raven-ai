
// ─── src/features/auth/pages/ForgotPasswordPage.jsx ──────────────────────────
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input }  from "@/components/ui/input";
import { Label }  from "@/components/ui/label";
import { useForgotPassword } from "../hooks/useAuth";

const schema = z.object({ email: z.string().email() });

export default function ForgotPasswordPage() {
  const { mutate, isPending, error, isSuccess } = useForgotPassword();
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  if (isSuccess) return (
    <div className="rounded-3xl border border-border bg-card/80 p-6 text-center text-card-foreground shadow-xl backdrop-blur-xl sm:p-8">
      <div className="text-4xl mb-3">📨</div>
      <h2 className="mb-2 text-xl font-bold text-foreground">Check your inbox</h2>
      <p className="mb-4 text-sm text-muted-foreground">If that email is registered, a reset link is on its way.</p>
      <Link to="/login" className="text-sm text-primary hover:opacity-80">Back to login</Link>
    </div>
  );

  return (
    <div className="rounded-3xl border border-border bg-card/80 p-6 text-card-foreground shadow-xl backdrop-blur-xl sm:p-8">
      <h2 className="mb-1 text-center text-xl font-bold text-foreground">Forgot password?</h2>
      <p className="mb-6 text-center text-sm text-muted-foreground">
        Enter your email and we'll send a reset link.
      </p>
      {error && <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-400">{error.response?.data?.message}</div>}
      <form onSubmit={handleSubmit((d) => mutate(d))} className="space-y-4">
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Email</Label>
          <Input {...register("email")} type="email" placeholder="you@example.com"
            className="border-input bg-background/80 text-foreground placeholder:text-muted-foreground focus:border-primary" />
          {errors.email && <p className="text-xs text-red-400">{errors.email.message}</p>}
        </div>
        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? "Sending…" : "Send reset link"}
        </Button>
      </form>
      <p className="text-center mt-4">
        <Link to="/login" className="text-sm text-muted-foreground hover:text-foreground">Back to login</Link>
      </p>
    </div>
  );
}
