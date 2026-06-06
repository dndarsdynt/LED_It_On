import { createBrowserRouter } from "react-router";
import Home from "./pages/Home";
import Menu from "./pages/Menu";
import BuilderMode from "./pages/BuilderMode";
import PlayerMode from "./pages/PlayerMode";
import LevelSelect from "./pages/LevelSelect";
import Handbook from "./pages/Handbook";
import About from "./pages/About";
import QuestionsView from "./pages/QuestionsView";

export const router = createBrowserRouter([
  { path: "/", Component: Home },
  { path: "/menu", Component: Menu },
  { path: "/builder", Component: BuilderMode },
  { path: "/player", Component: PlayerMode },
  { path: "/levels", Component: LevelSelect },
  { path: "/handbook", Component: Handbook },
  { path: "/about", Component: About },
  { path: "/questions", Component: QuestionsView },
]);
