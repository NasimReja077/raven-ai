import { useRef } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useSelector } from "react-redux";
import { selectUser } from "../../auth/store/auth.slice";
import {
  useUpdatePassword,
  useUpdateProfile,
  useUploadAvatar,
} from "../hooks/useUser";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "../../../components/ui/Spinner";
import {
  RiArrowRightSLine,
  RiCameraLine,
  RiCheckLine,
  RiLockPasswordLine,
  RiSettings3Line,
  RiShieldCheckLine,
  RiUserLine,
} from "react-icons/ri";

const profileSchema = z.object({ username: z.string().min(3).max(50) });
const pwSchema = z
  .object({
    currentPassword: z.string().min(1),
    newPassword: z.string().min(8),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

const settingsNav = [
  { href: "#profile-settings", label: "Profile", icon: <RiUserLine /> },
  {
    href: "#security-settings",
    label: "Security",
    icon: <RiLockPasswordLine />,
  },
];

export default function SettingsPage() {
  const user = useSelector(selectUser);
  const fileRef = useRef(null);
  const { mutate: uploadAvatar, isPending: uploading } = useUploadAvatar();
  const { mutate: updateProfile, isPending: saving } = useUpdateProfile();
  const { mutate: updatePassword, isPending: changingPassword } =
    useUpdatePassword();

  const profileForm = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { username: user?.username || "" },
  });
  const passwordForm = useForm({ resolver: zodResolver(pwSchema) });

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-10">
      <header className="flex flex-col gap-4 border-b border-border/70 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary">
            <RiSettings3Line size={14} />
            Account preferences
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Settings
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Manage your profile details and keep your account secure.
          </p>
        </div>
        <Button asChild variant="outline" className="w-fit rounded-xl">
          <Link to="/profile">
            View profile
            <RiArrowRightSLine size={16} />
          </Link>
        </Button>
      </header>

      <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start">
        <aside className="space-y-4 lg:sticky lg:top-6">
          <nav
            aria-label="Settings sections"
            className="rounded-2xl border border-border bg-card/80 p-2 shadow-sm"
          >
            {settingsNav.map(({ href, label, icon }) => (
              <a
                key={href}
                href={href}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <span className="text-primary [&>svg]:size-4">{icon}</span>
                {label}
              </a>
            ))}
          </nav>

          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <RiShieldCheckLine className="text-emerald-600 dark:text-emerald-400" />
              Your account
            </div>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              Your saved knowledge stays private to your account.
            </p>
          </div>
        </aside>

        <div className="min-w-0 space-y-5">
          <section
            id="profile-settings"
            className="scroll-mt-6 overflow-hidden rounded-3xl border border-primary/15 bg-gradient-to-br from-primary/[0.08] via-card to-indigo-500/[0.04] p-5 shadow-sm sm:p-7"
          >
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="relative w-fit">
                <Avatar className="size-20 border-2 border-background shadow-lg">
                  <AvatarImage src={user?.avatar} key={user?.avatar} />
                  <AvatarFallback className="bg-primary/10 text-2xl font-bold text-primary">
                    {user?.username?.[0]?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  hidden
                  aria-label="Upload a profile photo"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) uploadAvatar(file);
                    event.target.value = "";
                  }}
                />
                <button
                  type="button"
                  aria-label="Change profile photo"
                  title="Change profile photo"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="absolute -bottom-1 -right-1 grid size-8 place-items-center rounded-full border-2 border-background bg-primary text-primary-foreground shadow-md transition-transform hover:scale-105 disabled:opacity-70"
                >
                  {uploading ? <Spinner size="sm" /> : <RiCameraLine size={14} />}
                </button>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                  Profile photo
                </p>
                <h2 className="mt-1 truncate text-xl font-bold text-foreground">
                  {user?.username || "Your Raven account"}
                </h2>
                <p className="mt-1 truncate text-sm text-muted-foreground">
                  {user?.email}
                </p>
                <p className="mt-3 text-xs text-muted-foreground">
                  Choose a clear image to personalize your account.
                </p>
              </div>
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-border bg-background/70 px-3 py-1.5 text-xs font-medium text-muted-foreground">
                <RiCheckLine className="text-emerald-600 dark:text-emerald-400" />
                Private account
              </span>
            </div>
          </section>

          <section className="rounded-3xl border border-border bg-card/85 p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                <RiUserLine size={18} />
              </span>
              <div>
                <h2 className="font-bold text-foreground">Profile details</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Update the name shown across your Raven workspace.
                </p>
              </div>
            </div>

            <form
              onSubmit={profileForm.handleSubmit((data) => updateProfile(data))}
              className="space-y-4"
            >
              <div className="max-w-xl space-y-2">
                <Label htmlFor="settings-username">Username</Label>
                <Input
                  id="settings-username"
                  autoComplete="username"
                  {...profileForm.register("username")}
                  className="h-11 rounded-xl bg-background/70"
                />
                {profileForm.formState.errors.username && (
                  <p className="text-xs text-destructive">
                    {profileForm.formState.errors.username.message}
                  </p>
                )}
              </div>
              <div className="flex flex-col gap-3 border-t border-border/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-muted-foreground">
                  Your email: {user?.email || "—"}
                </p>
                <Button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl px-5"
                >
                  {saving ? "Saving changes…" : "Save profile"}
                </Button>
              </div>
            </form>
          </section>

          <section
            id="security-settings"
            className="scroll-mt-6 rounded-3xl border border-border bg-card/85 p-5 shadow-sm sm:p-7"
          >
            <div className="mb-6 flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-300">
                <RiLockPasswordLine size={18} />
              </span>
              <div>
                <h2 className="font-bold text-foreground">Password & security</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Use a strong password you don’t use anywhere else.
                </p>
              </div>
            </div>

            <form
              onSubmit={passwordForm.handleSubmit((data) =>
                updatePassword(data),
              )}
              className="space-y-4"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  { name: "currentPassword", label: "Current password" },
                  { name: "newPassword", label: "New password" },
                  { name: "confirmPassword", label: "Confirm new password" },
                ].map(({ name, label }) => (
                  <div
                    key={name}
                    className={`space-y-2 ${name === "currentPassword" ? "sm:col-span-2" : ""}`}
                  >
                    <Label htmlFor={`settings-${name}`}>{label}</Label>
                    <Input
                      id={`settings-${name}`}
                      autoComplete={
                        name === "currentPassword"
                          ? "current-password"
                          : "new-password"
                      }
                      {...passwordForm.register(name)}
                      type="password"
                      className="h-11 rounded-xl bg-background/70"
                    />
                    {passwordForm.formState.errors[name] && (
                      <p className="text-xs text-destructive">
                        {passwordForm.formState.errors[name].message}
                      </p>
                    )}
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-3 border-t border-border/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-muted-foreground">
                  Passwords must be at least 8 characters.
                </p>
                <Button
                  type="submit"
                  disabled={changingPassword}
                  className="rounded-xl px-5"
                >
                  {changingPassword ? "Updating password…" : "Update password"}
                </Button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
