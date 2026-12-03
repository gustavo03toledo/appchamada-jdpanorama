import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AppProvider } from './context/AppContext';
import { ToastContainer } from './components/ToastContainer';
import { Layout } from './components/Layout';
import { ClassesPage } from './pages/ClassesPage';
import { AttendancePage } from './pages/AttendancePage';
import { MonthlyGridPage } from './pages/MonthlyGridPage';
import { CertificatesPage } from './pages/CertificatesPage';
import { MonthsPage } from './pages/MonthsPage';
import { SettingsPage } from './pages/SettingsPage';

export default function App() {
  return (
    <ToastProvider>
      <AppProvider>
        <BrowserRouter
          future={{
            v7_startTransition: true,
            v7_relativeSplatPath: true
          }}
        >
          <ToastContainer />
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<ClassesPage />} />
              <Route path="/chamada/:className" element={<AttendancePage />} />
              <Route path="/mensal" element={<MonthlyGridPage />} />
              <Route path="/atestados" element={<CertificatesPage />} />
              <Route path="/meses" element={<MonthsPage />} />
              <Route path="/config" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </ToastProvider>
  );
}
