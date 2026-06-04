
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { TimetableProvider } from './context/TimetableContext';
import LoginPage from './pages/LoginPage';
import SchedulerPage from './pages/SchedulerPage';
import TimetableViewPage from './pages/TimetableViewPage';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <TimetableProvider>
        <HashRouter>
          <div className="bg-gray-100 min-h-screen font-sans text-on-surface">
            <AppRoutes />
          </div>
        </HashRouter>
      </TimetableProvider>
    </AuthProvider>
  );
};

const AppRoutes: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={!isAuthenticated ? <LoginPage /> : <Navigate to="/scheduler" />} />
      <Route path="/scheduler" element={isAuthenticated ? <SchedulerPage /> : <Navigate to="/login" />} />
      <Route path="/timetable" element={isAuthenticated ? <TimetableViewPage /> : <Navigate to="/login" />} />
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
};

export default App;