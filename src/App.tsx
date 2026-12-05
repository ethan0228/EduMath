import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { SoundEffectsProvider } from './components/SoundEffects';
import Layout from './pages/Layout';
import MyProgress, { Retry } from './pages/MyProgress';
import UnitMap from './pages/UnitMap';
import UnitPage from './pages/UnitPage';
import { ProgressProvider } from './store/progress';

export default function App() {
  return (
    <ProgressProvider>
      {/* HashRouter：放到 GitHub Pages 或離線開啟都不會 404 */}
      <HashRouter>
        <SoundEffectsProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<UnitMap />} />
              <Route path="unit/:unitId" element={<Navigate to="explore" replace />} />
              <Route path="unit/:unitId/:tab" element={<UnitPage />} />
              <Route path="me" element={<MyProgress />} />
              <Route path="retry/:key" element={<Retry />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </SoundEffectsProvider>
      </HashRouter>
    </ProgressProvider>
  );
}
