import { createBrowserRouter, Navigate } from "react-router";
import Home from "./pages/Home";
import Menu from "./pages/Menu";
import BuilderMode from "./pages/BuilderMode";
import PlayerMode from "./pages/PlayerMode";
import LevelSelect from "./pages/LevelSelect";
import Handbook from "./pages/Handbook";
import About from "./pages/About";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Ranking from "./pages/Ranking";
import { getSession } from "./utils/auth";
import { ReactNode } from "react";

function RequireAuth({ children }: { children: ReactNode }) {
  const user = getSession();
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function RequireBuilder({ children }: { children: ReactNode }) {
  const user = getSession();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'builder') return <Navigate to="/menu" replace />;
  return <>{children}</>;
}

export const router = createBrowserRouter([
  { path: "/", Component: Home },
  { path: "/login", Component: Login },
  { path: "/menu", element: <RequireAuth><Menu /></RequireAuth> },
  { path: "/dashboard", element: <RequireBuilder><Dashboard /></RequireBuilder> },
  { path: "/builder", element: <RequireBuilder><BuilderMode /></RequireBuilder> },
  { path: "/player", element: <RequireAuth><PlayerMode /></RequireAuth> },
  { path: "/levels", element: <RequireAuth><LevelSelect /></RequireAuth> },
  { path: "/ranking", element: <RequireAuth><Ranking /></RequireAuth> },
  { path: "/handbook", Component: Handbook },
  { path: "/about", Component: About },
]);
