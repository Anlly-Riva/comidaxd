import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { reportesAPI, ventasAPI, cajaAPI } from '../services/api';
import { FiFileText, FiActivity, FiDollarSign, FiCalendar, FiPieChart, FiTrendingUp, FiSearch } from 'react-icons/fi';

const ReportesPage = () => {
    const { user: currentUser } = useAuth();
    const [searchTerm, setSearchTerm] = useState('');

    // 1. Bitácora de Acciones (Auditoría)
    const { data: auditoria = [], isLoading: loadingAudit } = useQuery({
        queryKey: ['reportesAuditoria'],
        queryFn: async () => {
            try {
                const resp = await reportesAPI.getAll();
                return resp.data || [];
            } catch (err) {
                console.error("Error fetching audit logs:", err);
                if (err.response?.status === 403) {
                    toast.error("No tienes permisos para ver la bitácora de auditoría");
                }
                return [];
            }
        },
        retry: false
    });

    // 2. Resumen Financiero (Ventas)
    const { data: ventas = [] } = useQuery({
        queryKey: ['ventasResumen', currentUser?.idSucursal],
        queryFn: async () => {
            try {
                const resp = await ventasAPI.getAll();
                const data = resp.data || [];
                // Filtrar por sucursal si no es superadmin con idSucursal=0
                if (currentUser?.idSucursal && currentUser.idSucursal > 0) {
                    return data.filter(v => v.idSucursal === currentUser.idSucursal);
                }
                return data;
            } catch (err) {
                console.error("Error fetching sales summary:", err);
                return [];
            }
        }
    });

    // 3. Resumen de Caja
    const { data: cajas = [] } = useQuery({
        queryKey: ['cajasResumen', currentUser?.idSucursal],
        queryFn: async () => {
            try {
                const resp = await cajaAPI.getSesiones();
                const data = resp.data || [];
                // Filtrar por sucursal
                if (currentUser?.idSucursal && currentUser.idSucursal > 0) {
                    return data.filter(s => s.idSucursal === currentUser.idSucursal);
                }
                return data;
            } catch (err) {
                console.error("Error fetching cash sessions:", err);
                return [];
            }
        }
    });

    const totalVentas = ventas.reduce((s, v) => s + parseFloat(v.montoTotal), 0);
    const ventasListo = ventas.filter(v => v.estado === 1).length;

    const filteredAudit = auditoria.filter(a =>
        a.accion.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.detalle.toLowerCase().includes(searchTerm.toLowerCase())
    ).sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

    return (
        <div className="p-1 sm:p-2 max-w-7xl mx-auto space-y-8 pb-20">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-black text-coffee-800 font-serif">Reportes y Estadísticas</h1>
                    <p className="text-gray-500">Visión general del rendimiento y auditoría del sistema</p>
                </div>
                <div className="flex gap-2 bg-white px-4 py-2 rounded-full border border-gray-100 text-sm font-bold shadow-sm">
                    <FiCalendar className="text-terracotta-500" />
                    Últimos 30 días
                </div>
            </div>

            {/* Tarjetas de Resumen */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="p-4 bg-terracotta-100 text-terracotta-600 rounded-2xl">
                        <FiDollarSign size={24} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase text-gray-400">Ventas Totales</p>
                        <p className="text-2xl font-black text-coffee-800">S/ {totalVentas.toFixed(2)}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="p-4 bg-green-100 text-green-600 rounded-2xl">
                        <FiTrendingUp size={24} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase text-gray-400">Ventas Realizadas</p>
                        <p className="text-2xl font-black text-coffee-800">{ventasListo}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="p-4 bg-blue-100 text-blue-600 rounded-2xl">
                        <FiActivity size={24} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase text-gray-400">Acciones Registradas</p>
                        <p className="text-2xl font-black text-coffee-800">{auditoria.length}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="p-4 bg-coffee-100 text-coffee-600 rounded-2xl">
                        <FiPieChart size={24} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase text-gray-400">Cajas Cerradas</p>
                        <p className="text-2xl font-black text-coffee-800">{cajas.filter(s => s.fechaCierre).length}</p>
                    </div>
                </div>
            </div>

            {/* Bitácora de Auditoría */}
            <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-8 border-b bg-gray-50/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <h2 className="font-black text-coffee-800 text-lg flex items-center gap-3 italic">
                        <FiFileText className="text-terracotta-500" />
                        Bitácora de Actividades (Auditoría)
                    </h2>
                    <div className="relative w-full md:w-80">
                        <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Buscar acción o detalle..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-2 bg-white rounded-xl outline-none focus:ring-2 focus:ring-terracotta-500 border border-gray-200 text-sm"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-100">
                        <thead className="bg-gray-50/50">
                            <tr>
                                <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Fecha y Hora</th>
                                <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Acción</th>
                                <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Usuario / IP</th>
                                <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Detalle</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {filteredAudit.length === 0 ? (
                                <tr><td colSpan="4" className="px-8 py-20 text-center text-gray-300 italic">No se encontraron registros de auditoría</td></tr>
                            ) : (
                                filteredAudit.map(a => (
                                    <tr key={a.idReporte} className="hover:bg-gray-50 transition whitespace-nowrap">
                                        <td className="px-8 py-5">
                                            <p className="font-bold text-coffee-800 text-sm">{a.fecha}</p>
                                        </td>
                                        <td className="px-8 py-5">
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${a.accion.includes('ELIMINAR') || a.accion.includes('DELETE') ? 'bg-red-100 text-red-700' :
                                                a.accion.includes('CREAR') || a.accion.includes('CREATE') ? 'bg-green-100 text-green-700' :
                                                    'bg-blue-100 text-blue-700'
                                                }`}>
                                                {a.accion}
                                            </span>
                                        </td>
                                        <td className="px-8 py-5">
                                            <p className="font-bold text-coffee-800 text-sm">{a.nombreSuperAdmin}</p>
                                            <p className="text-[10px] text-gray-400 font-bold uppercase">{a.ipOrigen}</p>
                                        </td>
                                        <td className="px-8 py-5">
                                            <p className="text-gray-500 text-sm max-w-xs overflow-hidden text-ellipsis whitespace-nowrap" title={a.detalle}>{a.detalle}</p>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ReportesPage;
