import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { ContactsPage } from './pages/ContactsPage';
import { Layout } from './components/layout/Layout';
import { ContactDetailPage } from './pages/ContactDetailPage';
import { UserManagementPage } from './pages/UserManagementPage';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Route publique */}
          <Route path="/login" element={<LoginPage />} />

          {/* Routes protégées avec Layout (imbrication correcte) */}
          <Route
            element={
              <ProtectedRoute>
                <Layout>
                  <Outlet />
                </Layout>
              </ProtectedRoute>
            }
          >
            {/* Page d'accueil - Contacts */}
            <Route path="/" element={<ContactsPage />} />
            
            {/* Detail d'un contact */}
            <Route path="/contacts/:id" element={<ContactDetailPage />} />
            
            {/* Gestion des utilisateurs */}
            <Route path="/users" element={<UserManagementPage />} />
          </Route>

          {/* Redirection par défaut */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;