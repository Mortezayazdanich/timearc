import { Routes, Route, Navigate } from 'react-router-dom';
import { useTimerLoop } from '@/hooks/useTimer';
import Layout from '@/components/Layout/Layout';
import HomePage from '@/pages/HomePage';
import HistoryPage from '@/pages/HistoryPage';
import ProjectsPage from '@/pages/ProjectsPage';

export default function App() {
  // Mount RAF loop globally
  useTimerLoop();

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
