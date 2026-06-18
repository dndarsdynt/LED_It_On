import { RouterProvider } from 'react-router';
import { router } from './routes';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { TouchBackend } from 'react-dnd-touch-backend';
import { MultiBackend, TouchTransition, MouseTransition } from 'react-dnd-multi-backend';
import { Toaster } from './components/ui/sonner';
import { AuthProvider } from './context/AuthContext';

const dndBackends = {
  backends: [
    { id: 'html5', backend: HTML5Backend, transition: MouseTransition },
    {
      id: 'touch',
      backend: TouchBackend,
      options: { enableMouseEvents: true, delayTouchStart: 80 },
      preview: true,
      transition: TouchTransition,
    },
  ],
};

export default function App() {
  return (
    <AuthProvider>
      <DndProvider backend={MultiBackend} options={dndBackends}>
        <RouterProvider router={router} />
        <Toaster />
      </DndProvider>
    </AuthProvider>
  );
}
