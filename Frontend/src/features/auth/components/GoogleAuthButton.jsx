import { FcGoogle } from "react-icons/fc";
import { Button } from "@/components/ui/button";
import { authApi } from "../api/auth.api";

export default function GoogleAuthButton() {
  return (
    <div className="mt-5">
      <div className="relative mb-4">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-white/10" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-[#111] px-3 text-xs text-white/40">
            or continue with
          </span>
        </div>
      </div>
      <Button
        asChild
        variant="outline"
        className="w-full border-white/15 bg-white text-gray-900 hover:bg-gray-100 hover:text-gray-900"
      >
        <a href={authApi.googleAuthUrl}>
          <FcGoogle aria-hidden="true" className="h-5 w-5" />
          Continue with Google
        </a>
      </Button>
    </div>
  );
}
