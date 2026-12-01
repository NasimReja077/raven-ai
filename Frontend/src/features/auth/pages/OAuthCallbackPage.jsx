import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  selectAuthLoading,
  selectIsAuth,
} from "../store/auth.slice";

export default function OAuthCallbackPage() {
  const navigate = useNavigate();
  const isLoading = useSelector(selectAuthLoading);
  const isAuth = useSelector(selectIsAuth);

  useEffect(() => {
    if (!isLoading) {
      navigate(isAuth ? "/" : "/login?error=google_failed", { replace: true });
    }
  }, [isAuth, isLoading, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
      Completing Google sign-in…
    </div>
  );
}
