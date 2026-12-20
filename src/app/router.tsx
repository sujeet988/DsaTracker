import { lazy, Suspense, type ReactNode } from "react";
import { createBrowserRouter, Navigate, type RouteObject } from "react-router-dom";
import { Loading } from "@/components/States";
import { GuestOnly } from "./guards";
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
      { path: "/", element: page(() => import("@/features/public/HomePage")) },
      { path: "/courses", element: page(() => import("@/features/public/PublicCoursesPage")) },
      {
        element: <GuestOnly />,
        children: [
          { path: "/login", element: page(() => import("@/features/auth/LoginPage")) },
          { path: "/signup", element: page(() => import("@/features/auth/SignupPage")) },
        ],
      },
    ],
  },
  // App routes are added feature by feature (see README build order).
  { path: "*", element: <Navigate to="/" replace /> },
];

export const createRouter = () => createBrowserRouter(routes);
