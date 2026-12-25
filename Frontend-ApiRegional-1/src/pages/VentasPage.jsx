import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { ventasAPI, pedidosAPI, cajaAPI } from '../services/api';
import { FiPlus, FiPrinter, FiXCircle, FiDollarSign, FiFileText, FiDownload } from 'react-icons/fi';
import toast from 'react-hot-toast';
import ValidationModal from '../components/common/ValidationModal';
import ConfirmModal from '../components/common/ConfirmModal';
import VentaModal from '../components/ventas/VentaModal';
import PrintDialog from '../components/impresion/PrintDialog';

const VentasPage = () => {
    const queryClient = useQueryClient();
    const { user: currentUser } = useAuth();
    const [showModal, setShowModal] = useState(false);
    const [selectedVenta, setSelectedVenta] = useState(null);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [ventaToAnular, setVentaToAnular] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterPago, setFilterPago] = useState('');
    const [showPrintDialog, setShowPrintDialog] = useState(false);
    const [ventaToPrint, setVentaToPrint] = useState(null);

    // 2. Resumen Financiero (Ventas)
    const { data: ventas = [], isLoading } = useQuery({
        queryKey: ['ventasResumen', currentUser?.idSucursal],
        queryFn: async () => {
            if (!currentUser?.idSucursal) return [];
            try {
                const resp = await ventasAPI.getBySucursal(currentUser.idSucursal);
                return resp.data || [];
            } catch (err) {
                console.error("Error fetching sales summary:", err);
                return [];
            }
        },
        enabled: !!currentUser?.idSucursal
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

    // Fetch Sesión Abierta (necesaria para registrar ventas)
    const { data: sesionAbierta } = useQuery({
        queryKey: ['sesionAbierta', currentUser?.idSucursal],
        queryFn: async () => {
            const resp = await cajaAPI.getSesionAbierta();
            const sesiones = resp.data || [];
            // Buscamos la sesión abierta que pertenezca a MI sucursal
            return sesiones.find(s => !s.fechaCierre && s.idSucursal === currentUser?.idSucursal) || null;
        }
    });

    const anularMutation = useMutation({
        mutationFn: (id) => ventasAPI.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['ventas']);
            toast.success('Venta anulada correctamente');
        }
    });

    const handleCreate = () => {
        if (!sesionAbierta) {
            toast.error('Debes tener una caja abierta para registrar ventas');
            return;
        }
        setSelectedVenta(null);
        setShowModal(true);
    };

    const handleAnular = (venta) => {
        setVentaToAnular(venta);
        setShowConfirmModal(true);
    };

    const handlePrint = (venta) => {
        setVentaToPrint(venta);
        setShowPrintDialog(true);
    };

    const confirmAnular = async () => {
        setShowConfirmModal(false);
        try {
            await anularMutation.mutateAsync(ventaToAnular.idVenta);
        } catch (error) {
            toast.error('Error al anular la venta');
        }
        setVentaToAnular(null);
    };

    const handleExport = () => {
        const exportData = filteredVentas.map(v => ({
            'ID': v.idVenta,
            'Pedido': v.idPedido,
            'Fecha': new Date(v.fechaVenta).toLocaleString(),
            'Comprobante': `${v.tipoComprobante} ${v.serieComprobante}-${v.numeroComprobante}`,
            'Método Pago': v.metodoPago,
            'Total': v.montoTotal
        }));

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
        link.setAttribute('download', `ventas_${new Date().toISOString().split('T')[0]}.csv`);
        link.click();
    };

    const filteredVentas = ventas.filter(v => {
        const matchesSearch = v.idPedido.toString().includes(searchTerm) ||
            v.numeroComprobante?.toString().includes(searchTerm);
        const matchesPago = filterPago ? v.metodoPago === filterPago : true;

        return matchesSearch && matchesPago;
    }).sort((a, b) => new Date(b.fechaVenta) - new Date(a.fechaVenta));

    const totalIngresos = filteredVentas.reduce((sum, v) => sum + parseFloat(v.montoTotal), 0);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-terracotta-500"></div>
            </div>
        );
    }

    return (
        <div className="p-1 sm:p-2">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-coffee-800 font-serif">Arqueo de Ventas</h1>
                    <p className="text-gray-600 mt-1">Sigue el flujo de ingresos de tu negocio</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition">
                        <FiDownload />
                        <span>Exportar</span>
                    </button>
                    <button
                        onClick={handleCreate}
                        className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition shadow-lg font-bold"
                    >
                        <FiDollarSign size={20} />
                        <span>COBRAR PEDIDO</span>
                    </button>
                </div>
            </div>

            {/* Resume Card */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                    <div className="p-4 bg-green-100 text-green-600 rounded-2xl">
                        <FiDollarSign size={32} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-400 font-bold uppercase tracking-wider">Ventas del Período</p>
                        <p className="text-3xl font-black text-coffee-900">S/ {totalIngresos.toFixed(2)}</p>
                    </div>
                </div>
                <div className="hidden lg:block">
                    <p className="text-right text-sm text-gray-500">Sesión de Caja actual: <span className="font-bold text-green-600">#{sesionAbierta?.idSesion || 'Cerrada'}</span></p>
                    <p className="text-right text-xs text-gray-400 italic">Monto de apertura: S/ {parseFloat(sesionAbierta?.montoInicial || 0).toFixed(2)}</p>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-xl shadow-sm mb-6 flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                    <input
                        type="text"
                        placeholder="Buscar por #Pedido o #Comprobante..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-terracotta-500 outline-none"
                    />
                </div>
                <div className="w-full md:w-48">
                    <select
                        value={filterPago}
                        onChange={(e) => setFilterPago(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-terracotta-500 outline-none"
                    >
                        <option value="">Cualquier Pago</option>
                        <option value="Efectivo">Efectivo</option>
                        <option value="Tarjeta">Tarjeta</option>
                        <option value="Billetera Digital">Billetera Digital</option>
                    </select>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100 overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50 uppercase text-[10px] font-bold text-gray-500">
                        <tr>
                            <th className="px-6 py-4 text-left tracking-wider">Fecha / Hora</th>
                            <th className="px-6 py-4 text-left tracking-wider">Pedido</th>
                            <th className="px-6 py-4 text-left tracking-wider">Comprobante</th>
                            <th className="px-6 py-4 text-left tracking-wider">Pago</th>
                            <th className="px-6 py-4 text-left tracking-wider">Subtotal</th>
                            <th className="px-6 py-4 text-left tracking-wider">Total</th>
                            <th className="px-6 py-4 text-center tracking-wider">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                        {filteredVentas.length === 0 ? (
                            <tr><td colSpan="7" className="px-6 py-12 text-center text-gray-400">Sin historial de ventas</td></tr>
                        ) : (
                            filteredVentas.map(venta => (
                                <tr key={venta.idVenta} className="hover:bg-gray-50 transition">
                                    <td className="px-6 py-4">
                                        <div className="font-bold text-coffee-800">{new Date(venta.fechaVenta).toLocaleDateString()}</div>
                                        <div className="text-xs text-gray-400">
                                            {new Date(venta.fechaVenta).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="bg-coffee-100 text-coffee-700 px-2 py-1 rounded-lg font-bold text-xs">
                                            Pedido #{venta.idPedido}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <FiFileText className="text-gray-400" />
                                            <div>
                                                <p className="text-xs font-bold text-gray-700 uppercase">{venta.tipoComprobante}</p>
                                                <p className="text-sm font-mono">{venta.serieComprobante}-{venta.numeroComprobante || 'PROX'}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`text-[10px] font-black px-2 py-1 rounded uppercase ${venta.metodoPago === 'Efectivo' ? 'bg-green-100 text-green-700' :
                                            venta.metodoPago === 'Tarjeta' ? 'bg-purple-100 text-purple-700' :
                                                'bg-blue-100 text-blue-700'
                                            }`}>
                                            {venta.metodoPago}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-xs text-gray-400">
                                        S/ {parseFloat(venta.montoTotal - (venta.impuestos || 0)).toFixed(2)}
                                    </td>
                                    <td className="px-6 py-4 font-black text-coffee-900">
                                        S/ {parseFloat(venta.montoTotal).toFixed(2)}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex justify-center gap-2">
                                            <button 
                                                onClick={() => handlePrint(venta)}
                                                className="p-2 text-gray-400 hover:text-indigo-600 transition" 
                                                title="Imprimir Ticket"
                                            >
                                                <FiPrinter size={18} />
                                            </button>
                                            <button
                                                onClick={() => handleAnular(venta)}
                                                className="p-2 text-gray-400 hover:text-red-500 transition"
                                                title="Anular Venta"
                                            >
                                                <FiXCircle size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <VentaModal
                    venta={selectedVenta}
                    onClose={() => setShowModal(false)}
                    sesion={sesionAbierta}
                />
            )}

            <ConfirmModal
                show={showConfirmModal}
                title="Anular Transacción"
                message={`¿Realmente deseas anular la venta ${ventaToAnular?.serieComprobante}-${ventaToAnular?.numeroComprobante}? El pedido volverá a estado pendiente.`}
                onConfirm={confirmAnular}
                onCancel={() => setShowConfirmModal(false)}
            />

            <PrintDialog
                isOpen={showPrintDialog}
                venta={ventaToPrint}
                onClose={() => {
                    setShowPrintDialog(false);
                    setVentaToPrint(null);
                }}
            />
        </div>
    );
};

export default VentasPage;
