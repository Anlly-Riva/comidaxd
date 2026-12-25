import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080';

export const plantillasAPI = {
    // Obtener configuración por sucursal
    getConfiguracionSucursal: (idSucursal) =>
        axios.get(`${API_BASE}/restful/configuracion-plantillas/sucursal/${idSucursal}`),

    // Actualizar configuración
    actualizarConfiguracion: (idConfiguracion, datos) =>
        axios.put(`${API_BASE}/restful/configuracion-plantillas/${idConfiguracion}`, datos),

    // Obtener historial de impresiones
    getHistorialVenta: (idVenta) =>
        axios.get(`${API_BASE}/restful/historial-impresiones/venta/${idVenta}`),

    getHistorialSucursal: (idSucursal) =>
        axios.get(`${API_BASE}/restful/historial-impresiones/sucursal/${idSucursal}`),

    // Registrar impresión
    registrarImpresion: (datos) =>
        axios.post(`${API_BASE}/restful/historial-impresiones/registrar`, datos),
};

export default plantillasAPI;
