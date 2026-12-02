// src/router/index.jsx
import { createBrowserRouter } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";
import AuthLayout from "../components/layout/AuthLayout";
import ErrorPage from "../components/pages/ErrorPage";
import NotFound from "../components/pages/NotFound.jsx";
import { lazy, Suspense } from "react";
import LoadingScreen from "../components/common/LoadingScreen";

const Lazy = (imp) => {
     const C = lazy(imp);
     return (props) => (
          <Suspense
               fallback={<LoadingScreen fullScreen={false} message="Loading page..." />}
          >
               <C {...props} />
          </Suspense>
     );
};

// App pages
const AllSavesPage = Lazy(() => import("../features/saves/pages/AllSavesPage"));
const FavoritesPage = Lazy(
     () => import("../features/saves/pages/FavoritesPage.jsx"),
);
const ArchivePage = Lazy(
     () => import("../features/saves/pages/ArchivePage.jsx"),
);
const SaveDetailPage = Lazy(
     () => import("../features/saves/pages/SaveDetailPage.jsx"),
);
const EditSavePage = Lazy(
     () => import("../features/saves/pages/EditSavePage.jsx"),
);
const GraphPage = Lazy(() => import("../features/graph/pages/GraphPage"));
const ClustersPage = Lazy(
     () => import("../features/clusters/pages/ClustersPage"),
);
const ChatPage = Lazy(() => import("../features/chat/pages/ChatPage"));
const CollectionPage = Lazy(
     () => import("../features/collections/pages/CollectionPage"),
);
const CollectionsPage = Lazy(
     () => import("../features/collections/pages/CollectionsPage"),
);
const TagPage = Lazy(() => import("../features/tags/pages/TagPage"));
const SettingsPage = Lazy(() => import("../features/user/pages/SettingsPage"));
const ProfilePage = Lazy(
     () => import("../features/user/pages/ProfilePage.jsx"),
);
const AnalyticsPage = Lazy(
     () => import("../features/analytics/pages/AnalyticsPage.jsx"),
);

// Auth pages
const LoginPage = Lazy(() => import("../features/auth/pages/LoginPage"));
const SignupPage = Lazy(() => import("../features/auth/pages/SignupPage"));
const VerifyOTPPage = Lazy(
     () => import("../features/auth/pages/VerifyOTPPage"),
);
const ForgotPasswordPage = Lazy(
     () => import("../features/auth/pages/ForgotPasswordPage"),
);
const ResetPasswordPage = Lazy(
     () => import("../features/auth/pages/ResetPasswordPage"),
);
const OAuthCallbackPage = Lazy(
     () => import("../features/auth/pages/OAuthCallbackPage"),
);
const LandingPage = Lazy(
     () => import("../features/landing/pages/LandingPage.jsx"),
);

export const router = createBrowserRouter([
     {
          path: "landing",
          element: <LandingPage />,
     },
     {
          path: "/",
          element: <AppLayout />,
          errorElement: <ErrorPage />,
          children: [
               { index: true, element: <AllSavesPage /> },
               { path: "favorites", element: <FavoritesPage /> },
               { path: "archive", element: <ArchivePage /> },
               { path: "graph", element: <GraphPage /> },
               { path: "clusters", element: <ClustersPage /> },
               { path: "chat", element: <ChatPage /> },
               { path: "saves/:id", element: <SaveDetailPage /> },
               { path: "saves/:id/edit", element: <EditSavePage /> },
               { path: "collections", element: <CollectionsPage /> },
               { path: "collections/:id", element: <CollectionPage /> },
               { path: "tags/:id", element: <TagPage /> },
               { path: "settings", element: <SettingsPage /> },
               { path: "profile", element: <ProfilePage /> },
               { path: "analytics", element: <AnalyticsPage /> },
          ],
     },
     {
          path: "oauth/callback",
          element: <OAuthCallbackPage />,
     },
     {
          element: <AuthLayout />,
          children: [
               { path: "login", element: <LoginPage /> },
               { path: "signup", element: <SignupPage /> },
               { path: "verify-otp", element: <VerifyOTPPage /> },
               { path: "forgot-password", element: <ForgotPasswordPage /> },
               { path: "reset-password/:token", element: <ResetPasswordPage /> },
          ],
     },
     { path: "*", element: <NotFound /> },
]);
