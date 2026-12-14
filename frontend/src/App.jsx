import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Login              from './pages/Login';
import Register           from './pages/Register';
import StudentDashboard   from './pages/StudentDashboard';
import SubmitComplaint    from './pages/SubmitComplaint';
import ComplaintDetail    from './pages/ComplaintDetail';
import AdminDashboard     from './pages/AdminDashboard';
import AdminComplaintDetail from './pages/AdminComplaintDetail';

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login"    element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Student routes */}
      <Route path="/student" element={
        <ProtectedRoute role="student"><StudentDashboard /></ProtectedRoute>
      } />
      <Route path="/student/submit" element={
        <ProtectedRoute role="student"><SubmitComplaint /></ProtectedRoute>
      } />
      <Route path="/student/complaints/:id" element={
        <ProtectedRoute role="student"><ComplaintDetail /></ProtectedRoute>
      } />

      {/* Admin routes */}
      <Route path="/admin" element={
        <ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>
      } />
      <Route path="/admin/complaints/:id" element={
        <ProtectedRoute role="admin"><AdminComplaintDetail /></ProtectedRoute>
      } />

      {/* Default redirect */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
