import { Route, Routes } from 'react-router';
import { AuthProvider } from '@/context/AuthContext';
import { TrayProvider } from '@/context/TrayContext';
import Layout from '@/components/Layout';
import ProtectedRoute from '@/components/ProtectedRoute';
import HomePage from '@/pages/HomePage';
import MenuListPage from '@/pages/MenuListPage';
import MenuFormPage from '@/pages/MenuFormPage';
import MenuDetailPage from '@/pages/MenuDetailPage';
import CategoryPage from '@/pages/CategoryPage';
import RegisterPage from '@/pages/RegisterPage';
import LoginPage from '@/pages/LoginPage';
import ManageMenuPage from '@/pages/ManageMenuPage';
import NotFoundPage from '@/pages/NotFoundPage';

export default function App() {
  return (
    <AuthProvider>
      <TrayProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="/menu" element={<MenuListPage />} />
            <Route
              path="/menu/tambah"
              element={
                <ProtectedRoute>
                  <MenuFormPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/menu/:id/edit"
              element={
                <ProtectedRoute>
                  <MenuFormPage />
                </ProtectedRoute>
              }
            />
            <Route path="/menu/:id" element={<MenuDetailPage />} />
            <Route path="/kategori" element={<CategoryPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/kelola"
              element={
                <ProtectedRoute>
                  <ManageMenuPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </TrayProvider>
    </AuthProvider>
  );
}
