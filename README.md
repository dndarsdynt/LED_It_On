# LED It On

Interactive educational web app for learning digital circuit logic through drag-and-drop Builder and Player modes (UI copy in Indonesian). Built as a Human-Computer Interaction course project.

Live demo: [led-it-on.vercel.app](https://led-it-on.vercel.app)

## Tech Stack

- React 18, TypeScript, Vite 6, React Router 7
- Tailwind CSS 4, Radix UI / shadcn/ui components, Motion
- Drag-and-drop via `react-dnd` with HTML5 and touch multi-backend (`react-dnd-multi-backend`)
- Toast notifications via Sonner and client-side state persisted in browser storage

## Features

- **Builder mode (`/builder`):** Create and edit circuit questions by placing components (switches, LEDs, logic gates), connecting wires, and assigning labels and categories.
- **Player mode (`/player`):** Solve circuit challenges by assembling components and wires with lives, stars, score tracking, and instant correctness feedback.
- **Role-based routes:** Login flow separates builder/teacher access (`/dashboard`, `/builder`) from player views (`/menu`, `/levels`, `/player`, `/ranking`).
- **Handbook and about pages:** Reference guide (`/handbook`) and project info (`/about`).
- **Touch and desktop support:** Configured multi-backend drag-and-drop works with both mouse and touch input.

## Local Setup

```bash
npm install
npm run dev      # start development server
npm run build    # create production build in dist/
```

## Project Structure

- `src/app/routes.tsx` route configuration and role guards
- `src/app/pages/` `Home`, `Login`, `Menu`, `Dashboard`, `BuilderMode`, `PlayerMode`, `LevelSelect`, `Ranking`, `Handbook`, `About`, `QuestionsView`
- `src/app/components/` `CircuitCanvas`, `CircuitComponent`, `ComponentToolbar`, `ConnectionLine`, `LogicGateSymbol`, `FlowchartNode`, `NodeToolbar`, and UI primitives
- `src/app/context/AuthContext.tsx` authentication context
- `src/app/utils/` local storage helpers for circuits, categories, auth, and player stats

## Attributions

UI primitives include components from [shadcn/ui](https://ui.shadcn.com/) (MIT license). See [ATTRIBUTIONS.md](./ATTRIBUTIONS.md).

## License

MIT. See [LICENSE](./LICENSE).
