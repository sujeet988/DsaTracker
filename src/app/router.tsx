import { lazy, Suspense, type ReactNode } from "react";
import { createBrowserRouter, Navigate, type RouteObject } from "react-router-dom";
import { Loading } from "@/components/States";
import { AppLayout } from "./AppLayout";
import { GuestOnly, RequireAuth } from "./guards";
import { PublicLayout } from "./PublicLayout";

const page = (factory: () => Promise<{ default: React.ComponentType }>): ReactNode => {
  const C = lazy(factory);
  return (
    <Suspense fallback={<Loading />}>
      <C />
    </Suspense>
  );
};

export const routes: RouteObject[] = [
  {
    element: <PublicLayout />,
    children: [
      { path: "/courses", element: page(() => import("@/features/public/PublicCoursesPage")) },
      {
        // Logged-in users stay in the app. They see these pages again only after logging out.
        element: <GuestOnly />,
        children: [
          { path: "/", element: page(() => import("@/features/public/HomePage")) },
          { path: "/login", element: page(() => import("@/features/auth/LoginPage")) },
          { path: "/signup", element: page(() => import("@/features/auth/SignupPage")) },
        ],
      },
    ],
  },
  {
    path: "/app",
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: page(() => import("@/features/dashboard/DashboardPage")) },
          { path: "roadmap", element: page(() => import("@/features/roadmap/RoadmapPage")) },
          { path: "questions", element: page(() => import("@/features/questions/QuestionsPage")) },
          { path: "profile", element: page(() => import("@/features/profile/ProfilePage")) },
          // Added in later phases: courses, quizzes, billing, admin (behind RequireAdmin).
        ],
      },
    ],
  },
  { path: "*", element: <Navigate to="/" replace /> },
];

export const createRouter = () => createBrowserRouter(routes);
