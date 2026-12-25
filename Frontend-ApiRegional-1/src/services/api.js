import axiosInstance from '../config/axios';

const api = axiosInstance;

export const authAPI = {
    login: (credentials) => api.post('/restful/usuarios/login', credentials),
};

export const usuariosAPI = {
    getAll: () => api.get('/restful/usuarios'),
    getById: (id) => api.get(`/restful/usuarios/${id}`),
    getBySucursal: (idSucursal) => api.get(`/restful/usuarios/sucursal/${idSucursal}`),
    create: (data) => api.post('/restful/usuarios', data),
    update: (id, data) => api.put(`/restful/usuarios/${id}`, data),
    delete: (id) => api.delete(`/restful/usuarios/${id}`),
    crearAdministrador: (data) => api.post('/restful/superadmin/crear-administrador', data),
};

export const perfilesAPI = {
    getAll: () => api.get('/perfiles'),
    getById: (id) => api.get(`/perfiles/${id}`),
    create: (data) => api.post('/perfiles', data),
    update: (id, data) => api.put(`/perfiles/${id}`, data),
    delete: (id) => api.delete(`/perfiles/${id}`),
};

export const modulosAPI = {
    getAll: () => api.get('/modulos'),
    getById: (id) => api.get(`/modulos/${id}`),
    create: (data) => api.post('/modulos', data),
    update: (id, data) => api.put(`/modulos/${id}`, data),
    delete: (id) => api.delete(`/modulos/${id}`),
};

export const accesosAPI = {
    getAll: () => api.get('/accesos'),
    getById: (id) => api.get(`/accesos/${id}`),
    create: (data) => api.post('/accesos', data),
    update: (id, data) => api.put(`/accesos/${id}`, data),
    delete: (id) => api.delete(`/accesos/${id}`),
};

export const categoriasAPI = {
    getAll: () => api.get('/api/categorias'),
    getActivas: () => api.get('/api/categorias/activas'),
    getBySucursal: (idSucursal) => api.get(`/api/categorias/sucursal/${idSucursal}`),
    getById: (id) => api.get(`/api/categorias/${id}`),
    create: (data) => api.post('/api/categorias', data),
    update: (id, data) => api.put(`/api/categorias/${id}`, data),
    delete: (id) => api.delete(`/api/categorias/${id}`),
};

export const clientesAPI = {
    getAll: () => api.get('/restful/clientes'),
    getById: (id) => api.get(`/restful/clientes/${id}`),
    create: (data) => api.post('/restful/clientes', data),
    update: (id, data) => api.put(`/restful/clientes/${id}`, data),
    delete: (id) => api.delete(`/restful/clientes/${id}`),
    getByRestaurante: (idRestaurante) => api.get(`/restful/clientes/restaurante/${idRestaurante}`),
    getByEstado: (estado) => api.get(`/restful/clientes/estado/${estado}`),
};

export const insumosAPI = {
    getAll: () => api.get('/regional/insumos'),
    getBySucursal: (idSucursal) => api.get(`/regional/insumos/sucursal/${idSucursal}`),
    getById: (id) => api.get(`/regional/insumos/${id}`),
    create: (data) => api.post('/regional/insumos', data),
    update: (id, data) => api.put(`/regional/insumos/${id}`, data),
    delete: (id) => api.delete(`/regional/insumos/${id}`),
};

export const mesasAPI = {
    getAll: () => api.get('/restful/mesas'),
    getById: (id) => api.get(`/restful/mesas/${id}`),
    create: (data) => api.post('/restful/mesas', data),
    update: (id, data) => api.put(`/restful/mesas/${id}`, data),
    delete: (id) => api.delete(`/restful/mesas/${id}`),
    getBySucursal: (idSucursal) => api.get(`/restful/mesas/sucursal/${idSucursal}`),
};

export const platosAPI = {
    getAll: () => api.get('/api/platos'),
    getBySucursal: (idSucursal) => api.get(`/api/platos/sucursal/${idSucursal}`),
    getById: (id) => api.get(`/api/platos/${id}`),
    create: (data) => api.post('/api/platos', data),
    update: (id, data) => api.put(`/api/platos/${id}`, data),
    delete: (id) => api.delete(`/api/platos/${id}`),
    getByCategoria: (idCategoria) => api.get(`/api/platos/categoria/${idCategoria}`),
};

export const proveedoresAPI = {
    getAll: () => api.get('/regional/proveedores'),
    getByRestaurante: (idRestaurante) => api.get(`/regional/proveedores/restaurante/${idRestaurante}`),
    getById: (id) => api.get(`/regional/proveedores/${id}`),
    create: (data) => api.post('/regional/proveedores', data),
    update: (id, data) => api.put(`/regional/proveedores/${id}`, data),
    delete: (id) => api.delete(`/regional/proveedores/${id}`),
};

export const pedidosAPI = {
    getAll: () => api.get('/api/pedidos'),
    getById: (id) => api.get(`/api/pedidos/${id}`),
    create: (data) => api.post('/api/pedidos', data),
    update: (id, data) => api.put(`/api/pedidos/${id}`, data),
    delete: (id) => api.delete(`/api/pedidos/${id}`),
    getBySucursal: (id) => api.get(`/api/pedidos/sucursal/${id}`),
    getActivos: (id) => api.get(`/api/pedidos/sucursal/${id}/activos`),
};

export const detallesPedidoAPI = {
    getByPedido: (idPedido) => api.get(`/api/detalles-pedido/pedido/${idPedido}`),
    create: (data) => api.post('/api/detalles-pedido', data),
    update: (id, data) => api.put(`/api/detalles-pedido/${id}`, data),
    delete: (id) => api.delete(`/api/detalles-pedido/${id}`),
};

export const ventasAPI = {
    getAll: () => api.get('/restful/ventas/todos'),
    getById: (id) => api.get(`/restful/ventas/${id}`),
    getBySucursal: (idSucursal) => api.get(`/restful/ventas/sucursal/${idSucursal}`),
    getBySesion: (idSesion) => api.get(`/restful/ventas/sesion/${idSesion}`),
    create: (data) => api.post('/restful/ventas', data),
    update: (data) => api.put('/restful/ventas', data),
    delete: (id) => api.delete(`/restful/ventas/${id}`),
};

export const cajaAPI = {
    // Sesiones
    getSesiones: () => api.get('/restful/caja/todos'),
    getSesionAbierta: () => api.get('/restful/caja/todos'),
    abrir: (data) => api.post('/restful/caja', data),
    cerrar: (data) => api.put('/restful/caja', data),
    deleteSesion: (id) => api.delete(`/restful/caja/${id}`),

    // Movimientos
    getMovimientos: (idSesion) => api.get(`/restful/caja/movimientos/${idSesion}`),
    getAllMovimientos: () => api.get('/restful/caja/movimientos/todos'),
    createMovimiento: (data) => api.post('/restful/caja/movimientos', data),
    updateMovimiento: (data) => api.put('/restful/caja/movimientos', data),
    deleteMovimiento: (id) => api.delete(`/restful/caja/movimientos/${id}`),
};

export const inventarioAPI = {
    getAll: () => api.get('/regional/movimientos-inventario'),
    getBySucursal: (idSucursal) => api.get(`/regional/movimientos-inventario/sucursal/${idSucursal}`),
    getById: (id) => api.get(`/regional/movimientos-inventario/${id}`),
    create: (data) => api.post('/regional/movimientos-inventario', data),
};

export const reportesAPI = {
    getAll: () => api.get('/restful/superadmin/reportes'),
    getBySuperAdmin: (id) => api.get(`/restful/superadmin/reportes/superadmin/${id}`),
};

export const sucursalesAPI = {
    getAll: () => api.get('/restful/sucursales/todos'),
    getById: (id) => api.get(`/restful/sucursales/${id}`),
    create: (data) => api.post('/restful/sucursales', data),
    update: (data) => api.put('/restful/sucursales', data),
    delete: (id) => api.delete(`/restful/sucursales/${id}`),
};
