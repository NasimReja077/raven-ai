
// ─── src/features/auth/pages/SignupPage.jsx ───────────────────────────────────
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input }  from "@/components/ui/input";
import { Label }  from "@/components/ui/label";
import { useSignup } from "../hooks/useAuth";
import GoogleAuthButton from "../components/GoogleAuthButton";

const schema = z.object({
  username: z.string().min(3).max(50),
  email:    z.string().email(),
  password: z.string().min(6).regex(/[0-9]/, "Must contain number").regex(/[A-Z]/, "Must contain uppercase").regex(/[!@#$%^&*]/, "Must contain special char"),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, { message: "Passwords don't match", path: ["confirmPassword"] });

export default function SignupPage() {
  const { mutate, isPending, error } = useSignup();
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  return (
    <div className="rounded-3xl border border-border bg-card/80 p-6 text-card-foreground shadow-xl backdrop-blur-xl sm:p-8">
      <h2 className="mb-1 text-center text-xl font-bold text-foreground">Create account</h2>
      <p className="mb-6 text-center text-sm text-muted-foreground">
        Already have one? <Link to="/login" className="text-primary hover:opacity-80">Sign in</Link>
      </p>
      {error && <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-400">{error.response?.data?.message || "Signup failed"}</div>}
      <form onSubmit={handleSubmit((d) => mutate(d))} className="space-y-3">
        {[
          { name: "username", label: "Username", type: "text", placeholder: "johndoe" },
          { name: "email",    label: "Email",    type: "email", placeholder: "john@example.com" },
          { name: "password", label: "Password", type: "password", placeholder: "••••••••" },
          { name: "confirmPassword", label: "Confirm password", type: "password", placeholder: "••••••••" },
        ].map(({ name, label, type, placeholder }) => (
          <div key={name} className="space-y-1">
            <Label className="text-xs text-muted-foreground">{label}</Label>
            <Input {...register(name)} type={type} placeholder={placeholder}
              className="border-input bg-background/80 text-foreground placeholder:text-muted-foreground focus:border-primary" />
            {errors[name] && <p className="text-xs text-red-400">{errors[name].message}</p>}
          </div>
        ))}
        <Button type="submit" className="w-full mt-1" disabled={isPending}>
          {isPending ? "Creating account…" : "Create account"}
        </Button>
      </form>
      <GoogleAuthButton />
      <p className="mt-4 text-center text-[10px] text-muted-foreground">By signing up, you agree to our Terms & Privacy Policy.</p>
    </div>
  );
}
