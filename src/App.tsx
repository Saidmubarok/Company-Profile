import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { LocaleProvider } from './context/LocaleContext';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import LandingPage from './pages/LandingPage';
import { tourManifest } from './data/tour/manifest';

// Route-level lazy loading keeps the Photo Sphere Viewer bundle off the landing route.
const VirtualTourPage = lazy(() => import('./pages/VirtualTourPage'));

function TourLoadingFallback() {
  return (
    <div className="flex h-[100dvh] w-full items-center justify-center bg-[#0d1618] text-sm text-white/85">
      Loading 360° viewer...
    </div>
  );
}

export default function App() {
  return (
    <LocaleProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route
            path="/virtual-tour"
            element={<Navigate to={`/virtual-tour/${tourManifest.startNodeId}`} replace />}
          />
          <Route
            path="/virtual-tour/:nodeId"
            element={
              <ErrorBoundary>
                <Suspense fallback={<TourLoadingFallback />}>
                  <VirtualTourPage />
                </Suspense>
              </ErrorBoundary>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </LocaleProvider>
  );
}
