import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from '../../config/axios';
import {
    FiHome, FiUsers, FiShield, FiGrid, FiLock,
    FiChevronLeft, FiChevronRight, FiChevronDown,
    FiFolder, FiUserCheck, FiPackage, FiCoffee, FiTruck,
    FiBookOpen, FiDollarSign, FiInbox, FiBarChart, FiMapPin
} from 'react-icons/fi';
import { MdTableRestaurant } from 'react-icons/md';

const Sidebar = () => {
    const { user } = useAuth();
    const location = useLocation();
    const [collapsed, setCollapsed] = useState(false);
    const [allowedModules, setAllowedModules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedMenus, setExpandedMenus] = useState({});
    const [sucursalInfo, setSucursalInfo] = useState(null);

    // Grupos de páginas clasificados por el flujo principal
    const stockPages = [
        { path: '/proveedores', icon: FiTruck, label: 'Proveedores' },
        { path: '/insumos', icon: FiPackage, label: 'Insumos' },
        { path: '/inventario', icon: FiPackage, label: 'Inventario' },
    ];

    const menuPages = [
        { path: '/categorias', icon: FiFolder, label: 'Categorías' },
        { path: '/platos', icon: FiCoffee, label: 'Platos' },
    ];

    const salonPages = [
        { path: '/mesas', icon: MdTableRestaurant, label: 'Mesas' },
        { path: '/pedidos', icon: FiBookOpen, label: 'Pedidos' },
        { path: '/clientes', icon: FiUserCheck, label: 'Clientes' },
    ];

    const financePages = [
        { path: '/ventas', icon: FiDollarSign, label: 'Ventas' },
        { path: '/caja', icon: FiInbox, label: 'Caja' },
        { path: '/reportes', icon: FiBarChart, label: 'Reportes' },
    ];

    const securityPages = [
        { path: '/usuarios', icon: FiUsers, label: 'Usuarios' },
        { path: '/perfiles', icon: FiShield, label: 'Perfiles' },
        { path: '/modulos', icon: FiGrid, label: 'Módulos' },
        { path: '/accesos', icon: FiLock, label: 'Accesos' },
    ];

    const toggleMenu = (menuId) => {
        setExpandedMenus(prev => ({
            ...prev,
            [menuId]: !prev[menuId]
        }));
    };

    useEffect(() => {
        const fetchAllowedModules = async () => {
            if (!user || !user.idPerfil) {
                setLoading(false);
                return;
            }

            try {
                const response = await axios.get(`/accesos/perfil/${user.idPerfil}/completo`);
                setAllowedModules(response.data);

                // Cargar info de la sucursal si el usuario tiene una asignada
                if (user.idSucursal && user.idSucursal > 0) {
                    try {
                        const sucursalResponse = await axios.get(`/restful/sucursales/${user.idSucursal}`);
                        const sucursalData = sucursalResponse.data;

                        // Cargar el nombre del restaurante
                        if (sucursalData && sucursalData.idRestaurante) {
                            try {
                                const restauranteResponse = await axios.get(`/api/restaurantes/${sucursalData.idRestaurante}`);
                                sucursalData.nombreRestaurante = restauranteResponse.data.nombre;
                            } catch (rErr) {
                                console.log('No se pudo cargar info de restaurante', rErr);
                            }
                        }

                        setSucursalInfo(sucursalData);
                    } catch (err) {
                        console.log('No se pudo cargar info de sucursal', err);
                    }
                }
            } catch (err) {
                console.error('Error al cargar módulos permitidos:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchAllowedModules();
    }, [user]);

    // Construir menú dinámico basado en las categorías y accesos
    const buildMenuItems = () => {
        const items = [
            { path: '/', icon: FiHome, label: 'Dashboard' } // Dashboard siempre visible
        ];

        // 1. Grupo de Seguridad al inicio (solo si tiene acceso al módulo 1)
        const hasSecurityAccess = allowedModules.some(m => m.idModulo === 1);
        if (hasSecurityAccess) {
            items.push({
                id: 'security',
                icon: FiShield,
                label: 'Seguridad',
                isDropdown: true,
                submenu: securityPages
            });
        }

        // 2. Módulos Operativos (solo si el usuario tiene sucursal asignada)
        if (user?.idSucursal && user.idSucursal > 0) {
            items.push(
                {
                    id: 'stock',
                    icon: FiPackage,
                    label: 'Gestión de Stock',
                    isDropdown: true,
                    submenu: stockPages
                },
                {
                    id: 'menu',
                    icon: FiCoffee,
                    label: 'Menú',
                    isDropdown: true,
                    submenu: menuPages
                },
                {
                    id: 'salon',
                    icon: MdTableRestaurant,
                    label: 'Salón',
                    isDropdown: true,
                    submenu: salonPages
                },
                {
                    id: 'finance',
                    icon: FiDollarSign,
                    label: 'Finanzas',
                    isDropdown: true,
                    submenu: financePages
                }
            );
        }

        // 3. Sucursales como item independiente al final (o donde prefieras)
        items.push({ path: '/sucursales', icon: FiMapPin, label: 'Sucursales' });

        return items;
    };

    // Efecto para expandir automáticamente el menú del módulo activo al cargar o cambiar de ruta
    useEffect(() => {
        const currentPath = location.pathname;
        const items = buildMenuItems();

        items.forEach(item => {
            if (item.isDropdown && item.submenu) {
                const hasActiveChild = item.submenu.some(sub => currentPath === sub.path || currentPath.startsWith(sub.path + '/'));
                if (hasActiveChild) {
                    setExpandedMenus(prev => ({
                        ...prev,
                        [item.id]: true
                    }));
                }
            }
        });
    }, [location.pathname, allowedModules]); // Re-ejecutar cuando cambie la ruta o carguen los módulos

    const menuItems = buildMenuItems();

    if (loading) {
        return (
            <aside className={`bg-coffee-900 text-cream-100 transition-all duration-300 flex flex-col ${collapsed ? 'w-20' : 'w-64'}`}>
                <div className="p-4 border-b border-coffee-800 flex items-center justify-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-cream-100"></div>
                </div>
            </aside>
        );
    }

    return (
        <aside
            className={`bg-coffee-900 text-cream-100 transition-all duration-300 flex flex-col ${collapsed ? 'w-20' : 'w-64'
                }`}
        >
            {/* Logo */}
            <div className="p-4 border-b border-coffee-800">
                {!collapsed && (
                    <div>
                        <h1 className="font-serif font-bold text-lg truncate mb-3">
                            Comidas Regionales
                        </h1>
                        {sucursalInfo && (
                            <div className="bg-gradient-to-r from-terracotta-500 to-terracotta-600 rounded-lg p-3 mb-2">
                                <div className="flex items-start gap-2">
                                    <span className="text-2xl">🏢</span>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-white font-bold text-base truncate">
                                            {sucursalInfo.nombreRestaurante || 'Restaurante'}
                                        </p>
                                        <p className="text-terracotta-100 text-xs mt-0.5 uppercase tracking-wide font-semibold">
                                            Sede: {sucursalInfo.nombre}
                                        </p>
                                        {sucursalInfo.direccion && (
                                            <p className="text-terracotta-100 text-xs truncate">
                                                📍 {sucursalInfo.direccion}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto py-4">
                {menuItems.length === 1 ? (
                    // Solo tiene Dashboard (sin otros accesos)
                    <div className="px-4 py-8 text-center">
                        <p className="text-xs text-cream-200">
                            {!collapsed && 'Sin módulos asignados'}
                        </p>
                    </div>
                ) : (
                    <ul className="space-y-1 px-2">
                        {menuItems.map((item) => {
                            // Detección mejorada de ruta activa (exacta o sub-ruta)
                            const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path + '/'));
                            const isDropdownExpanded = expandedMenus[item.id];
                            const isSubmenuActive = item.submenu?.some(sub => location.pathname === sub.path || location.pathname.startsWith(sub.path + '/'));

                            if (item.isDropdown) {
                                return (
                                    <li key={item.id}>
                                        <button
                                            onClick={() => toggleMenu(item.id)}
                                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition duration-200 ${isSubmenuActive
                                                ? 'bg-terracotta-500 text-white shadow-md'
                                                : 'hover:bg-coffee-800 text-cream-200'
                                                }`}
                                            title={collapsed ? item.label : ''}
                                        >
                                            <item.icon size={20} />
                                            {!collapsed && (
                                                <>
                                                    <span className="flex-1 text-left">{item.label}</span>
                                                    <FiChevronDown
                                                        size={18}
                                                        className={`transition-transform duration-200 ${isDropdownExpanded ? 'rotate-180' : ''}`}
                                                    />
                                                </>
                                            )}
                                        </button>

                                        {/* Submenu */}
                                        {!collapsed && isDropdownExpanded && (
                                            <ul className="space-y-1 mt-1 ml-2 pl-2 border-l-2 border-coffee-700">
                                                {item.submenu.map((subitem) => {
                                                    const isSubActive = location.pathname === subitem.path || location.pathname.startsWith(subitem.path + '/');
                                                    return (
                                                        <li key={subitem.path}>
                                                            <Link
                                                                to={subitem.path}
                                                                className={`flex items-center gap-3 px-4 py-2 rounded-lg transition duration-200 text-sm ${isSubActive
                                                                    ? 'bg-terracotta-600 text-white font-semibold'
                                                                    : 'hover:bg-coffee-800 text-cream-300'
                                                                    }`}
                                                            >
                                                                <subitem.icon size={18} />
                                                                <span>{subitem.label}</span>
                                                            </Link>
                                                        </li>
                                                    );
                                                })}
                                            </ul>
                                        )}
                                    </li>
                                );
                            }

                            return (
                                <li key={item.path || item.label}>
                                    <Link
                                        to={item.path}
                                        className={`flex items-center gap-3 px-4 py-3 rounded-lg transition duration-200 ${isActive
                                            ? 'bg-terracotta-500 text-white shadow-md'
                                            : 'hover:bg-coffee-800 text-cream-200'
                                            }`}
                                        title={collapsed ? item.label : ''}
                                    >
                                        <item.icon size={20} />
                                        {!collapsed && <span>{item.label}</span>}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </nav>

            {/* User Profile */}
            <div className="p-4 border-t border-coffee-800">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-terracotta-600 flex items-center justify-center text-white font-bold">
                        {user?.nombreUsuario?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    {!collapsed && (
                        <div className="overflow-hidden">
                            <p className="text-sm font-medium truncate">{user?.nombreUsuario}</p>
                            <p className="text-xs text-cream-200 truncate">{user?.nombrePerfil || 'Usuario'}</p>
                        </div>
                    )}
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
