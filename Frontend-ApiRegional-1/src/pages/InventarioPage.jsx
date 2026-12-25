import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { inventarioAPI, insumosAPI, proveedoresAPI } from '../services/api';
import { FiPlus, FiArrowUpCircle, FiArrowDownCircle, FiAlertTriangle, FiDownload, FiSearch, FiFilter, FiActivity } from 'react-icons/fi';
import toast from 'react-hot-toast';
import MovimientoInventarioModal from '../components/inventario/MovimientoInventarioModal';

const InventarioPage = () => {
    const queryClient = useQueryClient();
    const { user: currentUser } = useAuth();
    const [showModal, setShowModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterTipo, setFilterTipo] = useState('');

    // Fetch Movimientos
    const { data: movimientos = [], isLoading: loadingMovs } = useQuery({
        queryKey: ['movimientosInventario', currentUser?.idSucursal],
        queryFn: async () => {
            if (!currentUser?.idSucursal) return [];
            const resp = await inventarioAPI.getBySucursal(currentUser.idSucursal);
            return resp.data;
        },
        enabled: !!currentUser?.idSucursal
    });

    // Fetch Insumos (para ver stock actual)
    const { data: insumos = [] } = useQuery({
        queryKey: ['insumos', currentUser?.idSucursal],
        queryFn: async () => {
            if (!currentUser?.idSucursal) return [];
            const resp = await insumosAPI.getBySucursal(currentUser.idSucursal);
            return resp.data;
        },
        enabled: !!currentUser?.idSucursal
    });

    // Fetch Proveedores (para mostrar nombres en la tabla si es Entrada)
    const { data: proveedores = [] } = useQuery({
        queryKey: ['proveedores'],
        queryFn: async () => {
            const resp = await proveedoresAPI.getAll();
            return resp.data;
        }
    });

    const filteredMovs = movimientos.filter(m => {
        const insumo = insumos.find(i => i.id_insumo === m.idInsumo);
        const matchesSearch = insumo?.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
            m.motivo?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesTipo = filterTipo ? m.tipo_movimiento === filterTipo : true;
        return matchesSearch && matchesTipo;
    }).sort((a, b) => new Date(b.fecha_movimiento) - new Date(a.fecha_movimiento));

    const handleExport = () => {
        const exportData = filteredMovs.map(m => {
            const insumo = insumos.find(i => i.id_insumo === m.idInsumo);
            const proveedor = proveedores.find(p => p.id_proveedor === m.idProveedor);
            return {
                'Fecha': new Date(m.fecha_movimiento).toLocaleString(),
                'Insumo': insumo?.nombre || 'N/A',
                'Tipo': m.tipo_movimiento,
                'Cantidad': m.cantidad,
                'Motivo': m.motivo,
                'Proveedor': proveedor?.nombre || 'N/A'
            };
        });

        const headers = Object.keys(exportData[0] || {});
        const csvContent = [
            headers.join(','),
            ...exportData.map(row =>
                headers.map(header => {
                    const value = row[header]?.toString() || '';
                    return value.includes(',') ? `"${value.replace(/"/g, '""')}"` : value;
                }).join(',')
            )
        ].join('\n');

        const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.setAttribute('href', URL.createObjectURL(blob));
        link.setAttribute('download', `inventario_${new Date().toISOString().split('T')[0]}.csv`);
        link.click();
    };

    if (loadingMovs) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-terracotta-500"></div>
            </div>
        );
    }

    return (
        <div className="p-1 sm:p-2 max-w-7xl mx-auto space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-black text-coffee-800 font-serif">Control de Inventario</h1>
                    <p className="text-gray-500">Monitorea las entradas y salidas de insumos</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl hover:bg-gray-50 transition font-bold text-sm text-gray-600">
                        <FiDownload />
                        <span>Exportar</span>
                    </button>
                    <button
                        onClick={() => setShowModal(true)}
                        className="flex items-center gap-2 px-6 py-3 bg-terracotta-500 text-white rounded-xl hover:bg-terracotta-600 transition shadow-lg font-black tracking-widest text-sm"
                    >
                        <FiPlus size={20} />
                        NUEVO MOVIMIENTO
                    </button>
                </div>
            </div>

            {/* Insumos en Alerta */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 bg-white rounded-[2.5rem] shadow-sm border border-gray-100 p-8 flex flex-col justify-between">
                    <div className="flex justify-between items-start mb-6">
                        <div className="p-3 bg-blue-100 text-blue-600 rounded-2xl">
                            <FiActivity size={24} />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-gray-300">Resumen Semanal</span>
                    </div>
                    <div>
                        <p className="text-gray-400 font-bold uppercase text-xs tracking-widest">Movimientos totales</p>
                        <p className="text-4xl font-black text-coffee-800">{movimientos.length}</p>
                    </div>
                </div>
                <div className="bg-orange-50 rounded-[2.5rem] p-8 border border-orange-100">
                    <div className="flex items-center gap-3 text-orange-600 mb-4 font-black uppercase text-xs">
                        <FiAlertTriangle />
                        <span>Stock Crítico</span>
                    </div>
                    <div className="space-y-3">
                        {insumos.filter(i => i.stock_actual <= (i.stock_minimo || 5)).slice(0, 3).map(i => (
                            <div key={i.id_insumo} className="flex justify-between items-center text-sm">
                                <span className="font-bold text-coffee-800">{i.nombre}</span>
                                <span className="text-red-500 font-black">{i.stock_actual} {i.unidad_medida}</span>
                            </div>
                        ))}
                        {insumos.filter(i => i.stock_actual <= (i.stock_minimo || 5)).length === 0 && (
                            <p className="text-gray-400 italic text-sm">Todo está en orden</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Filtros */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                    <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Buscar por insumo o motivo..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-terracotta-500 border-none"
                    />
                </div>
                <div className="w-full md:w-56">
                    <select
                        value={filterTipo}
                        onChange={(e) => setFilterTipo(e.target.value)}
                        className="w-full px-4 py-3 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-terracotta-500 border-none font-bold text-gray-500"
                    >
                        <option value="">Todos los tipos</option>
                        <option value="Entrada">Entradas</option>
                        <option value="Salida">Salidas</option>
                        <option value="Ajuste">Ajustes</option>
                    </select>
                </div>
            </div>

            {/* Tabla de Movimientos */}
            <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-100">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Fecha</th>
                            <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Insumo</th>
                            <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Tipo</th>
                            <th className="px-8 py-5 text-right text-[10px] font-black text-gray-400 uppercase tracking-widest">Cantidad</th>
                            <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Motivo / Operador</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {filteredMovs.length === 0 ? (
                            <tr><td colSpan="5" className="px-8 py-20 text-center text-gray-300 italic">No se encontraron movimientos registrados</td></tr>
                        ) : (
                            filteredMovs.map(m => {
                                const insumo = insumos.find(i => i.id_insumo === m.idInsumo);
                                return (
                                    <tr key={m.id_movimiento} className="hover:bg-gray-50/50 transition whitespace-nowrap">
                                        <td className="px-8 py-5">
                                            <p className="font-bold text-coffee-800 text-sm">{new Date(m.fecha_movimiento).toLocaleDateString()}</p>
                                            <p className="text-[10px] text-gray-400 font-bold uppercase">{new Date(m.fecha_movimiento).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="font-black text-coffee-900">{insumo?.nombre || 'Insumo Eliminado'}</div>
                                            <div className="text-[10px] text-gray-400 uppercase tracking-tighter">ID: {m.idInsumo}</div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase flex items-center gap-2 w-fit ${m.tipo_movimiento === 'Entrada' ? 'bg-green-100 text-green-700' :
                                                m.tipo_movimiento === 'Salida' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                                                }`}>
                                                {m.tipo_movimiento === 'Entrada' ? <FiArrowUpCircle /> : m.tipo_movimiento === 'Salida' ? <FiArrowDownCircle /> : <FiSearch />}
                                                {m.tipo_movimiento}
                                            </span>
                                        </td>
                                        <td className="px-8 py-5 text-right font-black text-lg text-coffee-800">
                                            {m.cantidad} <span className="text-[10px] text-gray-400">{insumo?.unidad_medida}</span>
                                        </td>
                                        <td className="px-8 py-5">
                                            <p className="text-sm font-bold text-coffee-700">{m.motivo || 'Sin motivo especificado'}</p>
                                            <div className="flex items-center gap-2 text-[10px] text-gray-300 font-bold uppercase">
                                                <FiSearch size={12} /> Operador ID: {m.idUsuario}
                                            </div>
                                        </td>
                                    </tr>
                                )
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <MovimientoInventarioModal
                    onClose={() => setShowModal(false)}
                />
            )}
        </div>
    );
};

export default InventarioPage;
