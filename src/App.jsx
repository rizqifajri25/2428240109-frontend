import { Route, Routes } from 'react-router';
import { TrayProvider } from '@/context/TrayContext';
import Layout from '@/components/Layout';
import HomePage from '@/pages/HomePage';
import MenuListPage from '@/pages/MenuListPage';
import MenuDetailPage from '@/pages/MenuDetailPage';
import CategoryPage from '@/pages/CategoryPage';
import NotFoundPage from '@/pages/NotFoundPage';

export default function App() {
  return (
    <TrayProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="/menu" element={<MenuListPage />} />
          <Route path="/menu/:id" element={<MenuDetailPage />} />
          <Route path="/kategori" element={<CategoryPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </TrayProvider>
  );
}
