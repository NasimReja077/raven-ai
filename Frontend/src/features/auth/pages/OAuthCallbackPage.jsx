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
    <div className="min-h-screen flex items-center justify-center bg-[#080808] text-sm text-white/60">
      Completing Google sign-in…
    </div>
  );
}
