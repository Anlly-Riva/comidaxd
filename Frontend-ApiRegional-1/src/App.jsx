import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/layout/Layout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import UsuariosPage from './pages/UsuariosPage';
import PerfilesPage from './pages/PerfilesPage';
import ModulosPage from './pages/ModulosPage';
import AccesosPage from './pages/AccesosPage';
import CategoriasPage from './pages/CategoriasPage';
import ClientesPage from './pages/ClientesPage';
import InsumosPage from './pages/InsumosPage';
import MesasPage from './pages/MesasPage';
import PlatosPage from './pages/PlatosPage';
import ProveedoresPage from './pages/ProveedoresPage';
import PedidosPage from './pages/PedidosPage';
import VentasPage from './pages/VentasPage';
import CajaPage from './pages/CajaPage';
import InventarioPage from './pages/InventarioPage';
import ReportesPage from './pages/ReportesPage';
import SucursalesPage from './pages/SucursalesPage';
import ProtectedRoute from './components/ProtectedRoute';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />

            <Route path="/" element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }>
              <Route index element={<DashboardPage />} />
              {/* Modules will be added here */}
              <Route path="usuarios" element={<UsuariosPage />} />
              <Route path="perfiles" element={<PerfilesPage />} />
              <Route path="modulos" element={<ModulosPage />} />
              <Route path="accesos" element={<AccesosPage />} />
              {/* Módulos de Operaciones */}
              <Route path="categorias" element={<CategoriasPage />} />
              <Route path="clientes" element={<ClientesPage />} />
              <Route path="insumos" element={<InsumosPage />} />
              <Route path="mesas" element={<MesasPage />} />
              <Route path="platos" element={<PlatosPage />} />
              <Route path="proveedores" element={<ProveedoresPage />} />
              <Route path="pedidos" element={<PedidosPage />} />
              <Route path="ventas" element={<VentasPage />} />
              <Route path="caja" element={<CajaPage />} />
              <Route path="inventario" element={<InventarioPage />} />
              <Route path="reportes" element={<ReportesPage />} />
              <Route path="sucursales" element={<SucursalesPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
        <Toaster position="top-right" />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
