import { HashRouter, Route, Routes } from 'react-router-dom';
import { Shell } from './components/Shell';
import { Dashboard } from './pages/Dashboard';
import { LearningPath } from './pages/LearningPath';
import { ModulePage } from './pages/ModulePage';
import { LessonPage } from './pages/LessonPage';
import { ProjectPage } from './pages/ProjectPage';
import { LabPage } from './pages/LabPage';
import { LabRunnerPage } from './pages/LabRunnerPage';
import { KnowledgePage } from './pages/KnowledgePage';
import { ProgressPage } from './pages/ProgressPage';

// HashRouter: works from file:// and any static host without server config.
export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Shell />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/path" element={<LearningPath />} />
          <Route path="/module/:moduleId" element={<ModulePage />} />
          <Route path="/project" element={<ProjectPage />} />
          <Route path="/lab" element={<LabPage />} />
          <Route path="/lab/:labId" element={<LabRunnerPage />} />
          <Route path="/knowledge" element={<KnowledgePage />} />
          <Route path="/progress" element={<ProgressPage />} />
        </Route>
        <Route path="/lesson/:lessonId" element={<LessonPage />} />
      </Routes>
    </HashRouter>
  );
}
