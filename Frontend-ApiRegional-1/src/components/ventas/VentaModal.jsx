import { useState, useEffect } from 'react';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { ventasAPI, pedidosAPI, mesasAPI, detallesPedidoAPI } from '../../services/api';
import { FiX, FiCheck, FiShoppingBag, FiCreditCard, FiDollarSign, FiUser, FiHash, FiSmartphone, FiArrowRight } from 'react-icons/fi';
import toast from 'react-hot-toast';
import ValidationModal from '../common/ValidationModal';

const VentaModal = ({ onClose, sesion }) => {
    const queryClient = useQueryClient();
    const { user: currentUser } = useAuth();
    const [showValidationModal, setShowValidationModal] = useState(false);
    const [validationMessage, setValidationMessage] = useState('');
    const [validationType, setValidationType] = useState('success');

    // --- ESTADOS ---
    const [idPedidoSeleccionado, setIdPedidoSeleccionado] = useState('');
    const [pagoCon, setPagoCon] = useState('');
    const [metodoPago, setMetodoPago] = useState('Efectivo');
    const [tipoComprobante, setTipoComprobante] = useState('Boleta');
    const [pedidoDetalle, setPedidoDetalle] = useState([]);
    const [aplicarIGV, setAplicarIGV] = useState(false);

    // --- QUERIES ---
    // 1. Pedidos pendientes de pago
    const { data: pedidosPendientes = [] } = useQuery({
        queryKey: ['pedidosVenta', currentUser?.idSucursal],
        queryFn: async () => {
            const resp = await pedidosAPI.getBySucursal(currentUser.idSucursal);
            return resp.data.filter(p => p.estadoPedido !== 'Pagado' && p.estadoPedido !== 'Cancelado');
        }
    });

    // 2. Mesas de la sucursal del usuario (filtrado)
    const { data: mesas = [] } = useQuery({
        queryKey: ['mesasVenta', currentUser?.idSucursal],
        queryFn: async () => {
            const resp = await mesasAPI.getBySucursal(currentUser.idSucursal);
            return resp.data;
        },
        enabled: !!currentUser?.idSucursal
    });

    // 3. Detalles del pedido seleccionado
    const { data: detalles = [], isLoading: loadingDetalle, isError: errorDetalle } = useQuery({
        queryKey: ['detallePedidoVenta', idPedidoSeleccionado],
        queryFn: async () => {
            if (!idPedidoSeleccionado) return [];
            try {
                const resp = await detallesPedidoAPI.getByPedido(idPedidoSeleccionado);
                return resp.data || [];
            } catch (err) {
                console.error("Error fetching order details:", err);
                return []; // Devolvemos vacío para no romper el modal
            }
        },
        enabled: !!idPedidoSeleccionado,
        retry: false
    });

    // 🔍 DEBUG: Mostrar qué se está cargando (después de definir los queries)
    useEffect(() => {
        console.log('📋 VENTA MODAL - Estado actual:', {
            idSucursal: currentUser?.idSucursal,
            pedidosPendientes: pedidosPendientes.length,
            mesasDisponibles: mesas.length
        });
    }, [pedidosPendientes, mesas, currentUser]);

    const pedidoEnUso = pedidosPendientes.find(p => p.idPedido === parseInt(idPedidoSeleccionado));
    const mesaEnUso = mesas.find(m => m.id_mesa === pedidoEnUso?.idMesa);
    const montoSinIGV = parseFloat(pedidoEnUso?.montoTotal || 0);
    const montoIGV = aplicarIGV ? parseFloat((montoSinIGV * 0.18).toFixed(2)) : 0;
    const montoTotal = montoSinIGV + montoIGV;
    const vuelto = Math.max(0, parseFloat(pagoCon || 0) - montoTotal);

    // --- MUTACIÓN ---
    const commitVenta = useMutation({
        mutationFn: async () => {
            // 🔍 VALIDACIONES CRÍTICAS
            if (!currentUser?.idSucursal || currentUser.idSucursal === 0) {
                throw new Error(`❌ ERROR CRÍTICO: La sucursal no está asignada al usuario. idSucursal = ${currentUser?.idSucursal}`);
            }
            if (!currentUser?.idUsuario || currentUser.idUsuario === 0) {
                throw new Error(`❌ ERROR CRÍTICO: El usuario no tiene ID válido. idUsuario = ${currentUser?.idUsuario}`);
            }

            // 1. Crear la Venta
            const ventaPayload = {
                idPedido: parseInt(pedidoEnUso.idPedido),
                idSesion: parseInt(sesion.idSesion),
                idSucursal: parseInt(currentUser.idSucursal),
                idUsuario: parseInt(currentUser.idUsuario),
                idCliente: pedidoEnUso.idCliente ? parseInt(pedidoEnUso.idCliente) : null,
                tipoComprobante: tipoComprobante,
                serieComprobante: tipoComprobante === 'Factura' ? 'F001' : 'B001',
                numeroComprobante: Math.floor(Math.random() * 10000),
                montoTotal: parseFloat(montoTotal),
                impuestos: montoIGV,
                metodoPago: metodoPago,
                estado: 1
            };

            // 🔍 DEBUG: Mostrar el payload en consola
            console.log('📋 PAYLOAD DE VENTA ENVIADO:', JSON.stringify(ventaPayload, null, 2));
            console.log('👤 USUARIO AUTENTICADO:', {
                idUsuario: currentUser.idUsuario,
                idSucursal: currentUser.idSucursal,
                nombreUsuario: currentUser.nombreUsuario
            });

            await ventasAPI.create(ventaPayload);

            // 2. Marcar Pedido como Pagado
            await pedidosAPI.update(pedidoEnUso.idPedido, {
                ...pedidoEnUso,
                estadoPedido: 'Pagado'
            });

            // 3. Liberar Mesa
            if (mesaEnUso) {
                await mesasAPI.update(mesaEnUso.id_mesa, {
                    ...mesaEnUso,
                    estado_mesa: 'Disponible'
                });
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['ventas']);
            queryClient.invalidateQueries(['pedidos']);
            queryClient.invalidateQueries(['mesas']);
            toast.success('¡Cobro exitoso! Mesa liberada.');
            onClose();
        },
        onError: (err) => {
            console.error('❌ ERROR COMPLETO:', err);
            console.error('📝 Detalles:', {
                message: err.message,
                response: err.response?.data,
                status: err.response?.status,
                statusText: err.response?.statusText
            });

            const mensajeError = err.response?.data?.message || err.message || 'Error desconocido al procesar el cobro';
            const codigoError = err.response?.status;

            // Mostrar toast con más estilo según el tipo de error
            if (codigoError === 409) {
                // Error 409: Conflicto (pedido ya pagado)
                toast.error((t) => (
                    <div className="flex flex-col gap-2">
                        <p className="font-bold">⚠️ Pedido Ya Pagado</p>
                        <p className="text-sm">{mensajeError}</p>
                    </div>
                ), {
                    duration: 5000,
                    style: {
                        background: '#fee2e2',
                        color: '#991b1b'
                    }
                });
            } else if (codigoError === 400) {
                // Error 400: Validación
                toast.error((t) => (
                    <div className="flex flex-col gap-2">
                        <p className="font-bold">🔴 Error de Validación</p>
                        <p className="text-sm">{mensajeError}</p>
                    </div>
                ), {
                    duration: 4000,
                    style: {
                        background: '#fef2f2',
                        color: '#7f1d1d'
                    }
                });
            } else {
                // Otros errores
                toast.error((t) => (
                    <div className="flex flex-col gap-2">
                        <p className="font-bold">❌ Error</p>
                        <p className="text-sm">{mensajeError}</p>
                    </div>
                ), {
                    duration: 4000
                });
            }
        }
    });

    return (
        <div className="fixed inset-0 bg-coffee-900/80 backdrop-blur-md flex items-center justify-center z-50 p-2 sm:p-4">
            <div className="bg-white rounded-[3rem] shadow-2xl max-w-5xl w-full h-[90vh] flex flex-col overflow-hidden border border-white/20">

                {/* Header Superior */}
                <div className="p-8 border-b bg-gray-50/50 flex justify-between items-center">
                    <div>
                        <h2 className="text-3xl font-black text-coffee-800 font-serif">Caja de Cobro</h2>
                        <p className="text-gray-400 text-sm font-bold uppercase tracking-widest">
                            Sucursal: {currentUser?.idSucursal} | Mesas Disponibles: {mesas.length}
                        </p>
                    </div>
                    <button onClick={onClose} className="w-12 h-12 rounded-full bg-white shadow-md flex items-center justify-center text-gray-400 hover:text-red-500 transition">
                        <FiX size={24} />
                    </button>
                </div>

                <div className="flex-1 flex flex-col md:flex-row overflow-hidden">

                    {/* IZQUIERDA: Selección y Detalles */}
                    <div className="w-full md:w-1/2 p-8 overflow-y-auto border-r border-gray-100 bg-white">
                        <div className="space-y-8">
                            {/* Selección de Pedido/Mesa */}
                            <div>
                                <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-4">Seleccionar Mesa para Cobrar</label>
                                <div className="grid grid-cols-1 gap-3">
                                    {pedidosPendientes.length === 0 ? (
                                        <div className="p-10 border-2 border-dashed border-gray-100 rounded-3xl text-center">
                                            <p className="text-gray-300 italic">
                                                {mesas.length === 0
                                                    ? '❌ No hay mesas registradas para esta sucursal'
                                                    : '✅ Todas las mesas están pagadas o no tienen pedidos'}
                                            </p>
                                        </div>
                                    ) : (
                                        <select
                                            value={idPedidoSeleccionado}
                                            onChange={(e) => setIdPedidoSeleccionado(e.target.value)}
                                            className="w-full p-5 bg-coffee-50 border-2 border-transparent focus:border-terracotta-500 rounded-3xl font-black text-coffee-800 text-lg outline-none transition appearance-none"
                                        >
                                            <option value="">-- Elige una mesa --</option>
                                            {pedidosPendientes.map(p => {
                                                const m = mesas.find(m => m.id_mesa === p.idMesa);
                                                return (
                                                    <option key={p.idPedido} value={p.idPedido}>
                                                        Mesa: {m?.numero_mesa || 'N/A'} - {p.nombreCliente || 'Comensal'} (S/ {parseFloat(p.montoTotal).toFixed(2)})
                                                    </option>
                                                );
                                            })}
                                        </select>
                                    )}
                                </div>
                            </div>

                            {/* Detalle del Consumo */}
                            {idPedidoSeleccionado && (
                                <div className="bg-gray-50 rounded-[2.5rem] p-8 border border-gray-100 animate-in fade-in slide-in-from-bottom-4">
                                    <div className="flex justify-between items-center mb-6">
                                        <h3 className="font-black text-coffee-800 uppercase text-xs tracking-widest">Resumen del Consumo</h3>
                                        <FiShoppingBag className="text-terracotta-500" />
                                    </div>
                                    <div className="space-y-4">
                                        {detalles.map(det => (
                                            <div key={det.idDetallePedido} className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm">
                                                <div className="flex items-center gap-3">
                                                    <span className="w-8 h-8 rounded-lg bg-terracotta-100 text-terracotta-600 flex items-center justify-center font-black text-xs">{det.cantidad}</span>
                                                    <span className="font-bold text-coffee-700">{det.nombrePlato}</span>
                                                </div>
                                                <span className="font-bold text-coffee-900">S/ {(det.precioUnitario * det.cantidad).toFixed(2)}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="mt-8 pt-6 border-t border-gray-200 space-y-3">
                                        <div className="flex justify-between items-center">
                                            <p className="text-gray-400 font-bold uppercase text-[10px]">Subtotal</p>
                                            <p className="font-black text-coffee-800">S/ {montoSinIGV.toFixed(2)}</p>
                                        </div>
                                        {aplicarIGV && (
                                            <div className="flex justify-between items-center">
                                                <p className="text-gray-400 font-bold uppercase text-[10px]">IGV (18%)</p>
                                                <p className="font-black text-terracotta-600">+S/ {montoIGV.toFixed(2)}</p>
                                            </div>
                                        )}
                                        <div className="flex justify-between items-end pt-2">
                                            <p className="text-gray-400 font-bold uppercase text-[10px]">Total a Cobrar</p>
                                            <p className="text-4xl font-black text-coffee-900">S/ {montoTotal.toFixed(2)}</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* DERECHA: Pago y Vuelto */}
                    <div className="w-full md:w-1/2 p-8 bg-coffee-50 overflow-y-auto">
                        <div className="space-y-8 max-w-sm mx-auto">

                            {/* Medios de Pago */}
                            <div className="grid grid-cols-3 gap-3">
                                {['Efectivo', 'Tarjeta', 'Billetera Digital'].map(met => (
                                    <button
                                        key={met}
                                        type="button"
                                        onClick={() => setMetodoPago(met)}
                                        className={`p-4 rounded-2xl border-2 transition flex flex-col items-center gap-2 ${metodoPago === met
                                            ? 'bg-coffee-800 border-coffee-800 text-white shadow-xl'
                                            : 'bg-white border-white text-gray-400 hover:border-gray-200'
                                            }`}
                                    >
                                        {met === 'Efectivo' && <FiDollarSign size={20} />}
                                        {met === 'Tarjeta' && <FiCreditCard size={20} />}
                                        {met === 'Billetera Digital' && <FiSmartphone size={20} />}
                                        <span className="text-[10px] font-black uppercase">{met}</span>
                                    </button>
                                ))}
                            </div>

                            {/* Comprobantes */}
                            <div className="flex p-1 bg-white rounded-2xl shadow-inner">
                                {['Boleta', 'Factura', 'Nota de Venta'].map(t => (
                                    <button
                                        key={t}
                                        type="button"
                                        onClick={() => setTipoComprobante(t)}
                                        className={`flex-1 py-3 px-2 rounded-xl text-[10px] font-black uppercase transition ${tipoComprobante === t ? 'bg-terracotta-500 text-white shadow-md' : 'text-gray-400 hover:bg-gray-50'
                                            }`}
                                    >
                                        {t}
                                    </button>
                                ))}
                            </div>

                            {/* Toggle IGV */}
                            <div className="flex items-center justify-between p-4 bg-white rounded-2xl border-2 border-gray-100 hover:border-terracotta-300 transition">
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-black text-gray-600 uppercase tracking-widest">Aplicar IGV (18%)</span>
                                    {aplicarIGV && <span className="text-sm font-bold text-terracotta-600">+S/ {montoIGV.toFixed(2)}</span>}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setAplicarIGV(!aplicarIGV)}
                                    className={`w-14 h-8 rounded-full transition flex items-center ${aplicarIGV ? 'bg-terracotta-500' : 'bg-gray-300'}`}
                                >
                                    <div className={`w-6 h-6 bg-white rounded-full shadow-md transition transform ${aplicarIGV ? 'translate-x-7' : 'translate-x-1'}`} />
                                </button>
                            </div>

                            {/* Calculadora de Vuelto */}
                            {metodoPago === 'Efectivo' && (
                                <div className="space-y-4 animate-in zoom-in-95">
                                    <div>
                                        <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2">Monto Recibido (Ingreso)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={pagoCon}
                                            onChange={(e) => setPagoCon(e.target.value)}
                                            className="w-full p-6 bg-white border-2 border-transparent focus:border-green-500 rounded-3xl font-black text-3xl text-center text-green-600 outline-none shadow-sm transition"
                                            placeholder="0.00"
                                            autoFocus
                                        />
                                    </div>
                                    <div className="flex items-center justify-between p-6 bg-green-600 rounded-[2rem] text-white shadow-2xl relative overflow-hidden">
                                        <div className="z-10">
                                            <p className="text-[10px] font-black uppercase tracking-widest opacity-80">Vuelto a entregar (Egreso)</p>
                                            <p className="text-4xl font-black">S/ {vuelto.toFixed(2)}</p>
                                        </div>
                                        <FiArrowRight size={48} className="absolute -right-4 -bottom-4 opacity-20" />
                                    </div>
                                </div>
                            )}

                            {/* Botón Final */}
                            <button
                                onClick={() => commitVenta.mutate()}
                                disabled={!idPedidoSeleccionado || commitVenta.isPending || (metodoPago === 'Efectivo' && parseFloat(pagoCon || 0) < montoTotal)}
                                className="w-full py-6 bg-coffee-800 text-white rounded-[2rem] font-black tracking-widest text-lg hover:bg-coffee-900 transition shadow-2xl disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-3 active:scale-95"
                            >
                                <FiCheck size={28} />
                                {commitVenta.isPending ? 'PROCESANDO...' : 'FINALIZAR COBRO'}
                            </button>

                            {metodoPago === 'Efectivo' && parseFloat(pagoCon || 0) < montoTotal && pagoCon !== '' && (
                                <p className="text-center text-red-500 font-black text-[10px] bg-red-50 p-3 rounded-xl">EL MONTO RECIBIDO ES MENOR AL TOTAL</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div >
    );
};

export default VentaModal;
