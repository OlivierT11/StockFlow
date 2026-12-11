import { Navigate, Route, Routes } from 'react-router';
import { AdminLayout } from '../layouts/admin-layout.tsx';
import { LoginPage } from '../auth/LoginPage.tsx';
import { DashboardPage } from '../pages/dashboard/DashboardPage.tsx';
import { ProductsPage } from '../pages/products/ProductListPage.tsx';
import { StockMovementsPage } from '../pages/stock-movements/StockMovementPage.tsx';
import { CategoriesPage } from '../pages/categories/CategoriesPage.tsx';
import { WarehousesPage } from '../pages/warehouses/WarehousesPage.tsx';
import { AuthGuard } from "../auth/AuthGuard";
import "./App.css";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<AuthGuard />}>
        <Route path="/" element={<AdminLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="stock-movements" element={<StockMovementsPage />} />
          <Route path="categories" element={<CategoriesPage />} />
          <Route path="warehouses" element={<WarehousesPage />} />
        </Route>
      </Route>

      <Route path="*" element={<p>Page introuvable</p>} />
    </Routes>
  );
}
