import { Routes, Route, Navigate } from 'react-router-dom';
import { Dashboard } from './components/dashboard/Dashboard';
import { CourseRouter } from './components/course/CourseRouter';
import { AuthGate } from './components/auth/AuthGate';
import { AppLayout } from './components/layout/AppLayout';
import { Login } from './components/auth/Login';
import { ResetPassword } from './components/auth/ResetPassword';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route element={<AuthGate />}> 
        <Route element={<AppLayout />}> 
          <Route path="/" element={<Dashboard />} />
          <Route path="/course/:courseId/*" element={<CourseRouter />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
