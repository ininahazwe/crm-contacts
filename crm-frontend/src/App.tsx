import { AuthProvider } from './contexts/AuthContext';
import { LoginPage } from './pages/LoginPage';
import { ContactsPage } from './pages/ContactsPage';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ContactDetailPage } from './pages/ContactDetailPage';

export function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route 
          path="/contacts" 
          element={
            <ProtectedRoute>
              <ContactsPage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/contacts/:id" 
          element={
            <ProtectedRoute>
              <ContactDetailPage />
            </ProtectedRoute>
          } 
        />
        <Route path="/" element={<Navigate to="/contacts" replace />} />
      </Routes>
    </AuthProvider>
  );
}