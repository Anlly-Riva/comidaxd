import { useState, useEffect } from 'react';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { pedidosAPI, mesasAPI, platosAPI, detallesPedidoAPI } from '../../services/api';
import { FiX, FiPlus, FiMinus, FiTrash2, FiSearch, FiShoppingBag } from 'react-icons/fi';
import toast from 'react-hot-toast';
import ValidationModal from '../common/ValidationModal';

const PedidoModal = ({ pedido, onClose }) => {
    const queryClient = useQueryClient();
    const { user: currentUser } = useAuth();
    const [showValidationModal, setShowValidationModal] = useState(false);
    const [validationMessage, setValidationMessage] = useState('');
    const [validationType, setValidationType] = useState('success');

    // Estado del Formulario
    const [formData, setFormData] = useState({
        idSucursal: currentUser?.idSucursal || 1,
        idUsuario: currentUser?.idUsuario || 1,
        idMesa: '',
        nombreCliente: '',
        tipoPedido: 'Mesa',
        telefonoCliente: '',
        estadoPedido: 'Pendiente',
        montoTotal: 0
    });

    // Estado de la "Canasta" de items
    const [cart, setCart] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');

    // Consultas
    const { data: mesas = [] } = useQuery({
        queryKey: ['mesas', currentUser?.idSucursal],
        queryFn: async () => {
            if (!currentUser?.idSucursal) return [];
            const resp = await mesasAPI.getBySucursal(currentUser.idSucursal);
            const data = resp.data || [];
            return data.filter(m =>
                (String(m.id_sucursal) === String(currentUser.idSucursal)) &&
                (m.estado_mesa === 'Disponible' || (pedido && m.id_mesa === pedido.idMesa))
            );
        },
        enabled: !!currentUser?.idSucursal
    });

    const { data: platos = [] } = useQuery({
        queryKey: ['platos', currentUser?.idSucursal],
        queryFn: async () => {
            const resp = await platosAPI.getAll();
            const data = resp.data || [];
            return data.filter(p => p.estado === 1 && p.id_sucursal === currentUser?.idSucursal);
        }
    });

    // Cargar detalles del pedido cuando los platos estén disponibles
    useEffect(() => {
        if (pedido && platos.length > 0) {
            const fetchDetalles = async () => {
                try {
                    const resp = await detallesPedidoAPI.getByPedido(pedido.idPedido);
                    const detallesMapped = resp.data.map(d => {
                        const infoPlato = platos.find(p => p.id_plato === d.idPlato);
                        return {
                            idDetalle: d.idDetalle,
                            idPlato: d.idPlato,
                            nombre: infoPlato?.nombre || `Plato #${d.idPlato}`,
                            cantidad: d.cantidad,
                            precioUnitario: d.precioUnitario,
                            subtotal: d.subtotal
                        };
                    });
                    setCart(detallesMapped);
                } catch (err) {
                    console.error('Error fetching details:', err);
                    toast.error('Error al cargar detalles del pedido');
                }
            };
            fetchDetalles();
        }
    }, [pedido, platos]);

    // Cargar datos básicos si es edición
    useEffect(() => {
        if (pedido) {
            setFormData({
                idSucursal: pedido.idSucursal,
                idUsuario: pedido.idUsuario,
                idMesa: pedido.idMesa || '',
                nombreCliente: pedido.nombreCliente || '',
                tipoPedido: pedido.tipoPedido || 'Mesa',
                telefonoCliente: pedido.telefonoCliente || '',
                estadoPedido: pedido.estadoPedido,
                montoTotal: pedido.montoTotal
            });
        }
    }, [pedido]);

    // Acciones del Carrito
    const addToCart = (plato) => {
        setCart(prev => {
            const existing = prev.find(item => item.idPlato === plato.id_plato);
            if (existing) {
                return prev.map(item =>
                    item.idPlato === plato.id_plato
                        ? { ...item, cantidad: item.cantidad + 1, subtotal: (item.cantidad + 1) * item.precioUnitario }
                        : item
                );
            }
            return [...prev, {
                idPlato: plato.id_plato,
                nombre: plato.nombre,
                cantidad: 1,
                precioUnitario: plato.precio,
                subtotal: plato.precio
            }];
        });
    };

    const updateQuantity = (idPlato, delta) => {
        setCart(prev => prev.map(item => {
            if (item.idPlato === idPlato) {
                const newCant = Math.max(1, item.cantidad + delta);
                return { ...item, cantidad: newCant, subtotal: newCant * item.precioUnitario };
            }
            return item;
        }));
    };

    const removeFromCart = (idPlato) => {
        setCart(prev => prev.filter(item => item.idPlato !== idPlato));
    };

    const totalCart = cart.reduce((sum, item) => sum + item.subtotal, 0);

    // Mutaciones
    const saveMutation = useMutation({
        mutationFn: async () => {
            const pedidoData = {
                ...formData,
                idMesa: formData.idMesa === '' ? null : parseInt(formData.idMesa),
                montoTotal: totalCart,
                detalles: cart.map(item => ({
                    idDetalle: item.idDetalle || null,
                    idPlato: item.idPlato,
                    cantidad: item.cantidad,
                    precioUnitario: item.precioUnitario,
                    subtotal: item.subtotal
                }))
            };

            let response;
            if (pedido) {
                response = await pedidosAPI.update(pedido.idPedido, pedidoData);
            } else {
                response = await pedidosAPI.create(pedidoData);

                // SI ES NUEVO PEDIDO Y ES PARA MESA, ACTUALIZAMOS LA MESA A 'OCUPADA'
                if (pedidoData.tipoPedido === 'Mesa' && pedidoData.idMesa) {
                    const mesaSeleccionada = mesas.find(m => m.id_mesa === parseInt(pedidoData.idMesa));
                    if (mesaSeleccionada) {
                        await mesasAPI.update(mesaSeleccionada.id_mesa, {
                            ...mesaSeleccionada,
                            estado_mesa: 'Ocupada'
                        });
                    }
                }
            }
            return response;
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['pedidos']);
            queryClient.invalidateQueries(['mesas']);
            setValidationMessage(pedido ? 'Pedido actualizado' : 'Pedido registrado correctamente');
            setValidationType('success');
            setShowValidationModal(true);
            setTimeout(() => {
                setShowValidationModal(false);
                onClose();
            }, 1500);
        },
        onError: (error) => {
            const errorMsg = error.response?.data || error.message || 'Error al procesar el pedido';
            setValidationMessage(typeof errorMsg === 'string' ? errorMsg : 'Error al procesar el pedido');
            setValidationType('error');
            setShowValidationModal(true);
        }
    });

    const filteredPlatos = platos.filter(p =>
        p.nombre.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <>
            <div className="fixed inset-0 bg-coffee-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-2 sm:p-4">
                <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full h-[95vh] flex flex-col overflow-hidden">
                    {/* Header */}
                    <div className="p-6 border-b flex justify-between items-center bg-coffee-50">
                        <div>
                            <h2 className="text-2xl font-bold text-coffee-800">
                                {pedido ? `Editar Pedido #${pedido.idPedido}` : 'Nueva Comanda'}
                            </h2>
                            <p className="text-sm text-coffee-600">Completa los datos del pedido</p>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-white rounded-full transition text-gray-400 hover:text-red-500">
                            <FiX size={24} />
                        </button>
                    </div>

                    <div className="flex-1 flex flex-col md:flex-row overflow-hidden text-sm sm:text-base">
                        {/* Selector de Platos (Izquierda) */}
                        <div className="flex-1 p-6 overflow-y-auto border-r bg-gray-50 flex flex-col gap-4">
                            <div className="relative">
                                <FiSearch className="absolute left-3 top-3 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Buscar plato..."
                                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-terracotta-500"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {filteredPlatos.map(plato => (
                                    <button
                                        key={plato.id_plato}
                                        onClick={() => addToCart(plato)}
                                        className="bg-white p-3 rounded-xl border border-gray-100 hover:border-terracotta-300 hover:shadow-md transition text-left group"
                                    >
                                        <p className="font-bold text-coffee-800 group-hover:text-terracotta-600 truncate">{plato.nombre}</p>
                                        <div className="flex justify-between items-center mt-1">
                                            <span className="text-sm font-bold text-green-600">S/ {parseFloat(plato.precio).toFixed(2)}</span>
                                            <div className="bg-gray-100 px-2 py-1 rounded text-[10px] uppercase font-bold text-gray-500">
                                                ID: {plato.id_plato}
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Canasta y Datos (Derecha) */}
                        <div className="w-full md:w-[400px] flex flex-col h-full bg-white">
                            <div className="p-6 flex-1 overflow-y-auto flex flex-col gap-6">
                                {/* Datos del Cliente/Mesa */}
                                <div className="space-y-4">
                                    <h3 className="font-bold text-lg text-coffee-800 border-b pb-2">Destino</h3>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="col-span-1">
                                            <label className="text-xs font-bold text-gray-400 uppercase">Tipo</label>
                                            <select
                                                className="w-full border-b-2 border-gray-100 py-1 outline-none focus:border-terracotta-500 font-bold"
                                                value={formData.tipoPedido}
                                                onChange={(e) => setFormData({ ...formData, tipoPedido: e.target.value })}
                                            >
                                                <option value="Mesa">Mesa</option>
                                                <option value="Llevar">Para Llevar</option>
                                                <option value="Delivery">Delivery</option>
                                            </select>
                                        </div>
                                        {formData.tipoPedido === 'Mesa' && (
                                            <div className="col-span-1">
                                                <label className="text-xs font-bold text-gray-400 uppercase">Mesa</label>
                                                <select
                                                    className="w-full border-b-2 border-gray-100 py-1 outline-none focus:border-terracotta-500 font-bold"
                                                    value={formData.idMesa}
                                                    onChange={(e) => setFormData({ ...formData, idMesa: e.target.value })}
                                                >
                                                    <option value="">Elegir...</option>
                                                    {mesas.map(m => (
                                                        <option key={m.id_mesa} value={m.id_mesa}>
                                                            Mesa {m.numero_mesa} ({m.capacidad} pers.)
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-gray-400 uppercase">Nombre Cliente (Opcional)</label>
                                        <input
                                            type="text"
                                            placeholder="Ej: Juan Pérez"
                                            className="w-full border-b-2 border-gray-100 py-1 outline-none focus:border-terracotta-500"
                                            value={formData.nombreCliente}
                                            onChange={(e) => setFormData({ ...formData, nombreCliente: e.target.value })}
                                        />
                                    </div>
                                    {pedido && (
                                        <div>
                                            <label className="text-xs font-bold text-gray-400 uppercase">Estado Pedido</label>
                                            <select
                                                className="w-full border-b-2 border-gray-100 py-1 outline-none focus:border-terracotta-500 font-bold text-terracotta-600"
                                                value={formData.estadoPedido}
                                                onChange={(e) => setFormData({ ...formData, estadoPedido: e.target.value })}
                                            >
                                                <option value="Pendiente">Pendiente</option>
                                                <option value="Preparando">En Cocina</option>
                                                <option value="Servido">Servido</option>
                                                <option value="Pagado">Pagado</option>
                                            </select>
                                        </div>
                                    )}
                                </div>

                                {/* Items en la Canasta */}
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center border-b pb-2">
                                        <h3 className="font-bold text-lg text-coffee-800">Canasta</h3>
                                        <span className="bg-terracotta-500 text-white text-xs px-2 py-1 rounded-full font-bold">
                                            {cart.length} items
                                        </span>
                                    </div>

                                    {cart.length === 0 ? (
                                        <div className="text-center py-8 text-gray-300">
                                            <FiShoppingBag size={48} className="mx-auto mb-2 opacity-20" />
                                            <p>No hay platos seleccionados</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            {cart.map(item => (
                                                <div key={item.idPlato} className="flex gap-3 items-center border-b border-gray-50 pb-3">
                                                    <div className="flex-1">
                                                        <p className="font-bold text-coffee-800 leading-tight">
                                                            {item.nombre || (platos.find(p => p.id_plato === item.idPlato)?.nombre)}
                                                        </p>
                                                        <p className="text-xs text-gray-400">S/ {parseFloat(item.precioUnitario).toFixed(2)} c/u</p>
                                                    </div>
                                                    <div className="flex items-center gap-2 bg-gray-50 rounded-lg p-1 border">
                                                        <button
                                                            onClick={() => updateQuantity(item.idPlato, -1)}
                                                            className="p-1 hover:bg-white hover:text-terracotta-500 transition rounded"
                                                        >
                                                            <FiMinus size={14} />
                                                        </button>
                                                        <span className="font-bold w-4 text-center">{item.cantidad}</span>
                                                        <button
                                                            onClick={() => updateQuantity(item.idPlato, 1)}
                                                            className="p-1 hover:bg-white hover:text-terracotta-500 transition rounded"
                                                        >
                                                            <FiPlus size={14} />
                                                        </button>
                                                    </div>
                                                    <div className="w-20 text-right font-bold text-coffee-800">
                                                        S/ {parseFloat(item.subtotal).toFixed(2)}
                                                    </div>
                                                    <button
                                                        onClick={() => removeFromCart(item.idPlato)}
                                                        className="text-red-400 hover:text-red-600 transition"
                                                    >
                                                        <FiTrash2 size={16} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Footer del Modal (Resumen y Botón) */}
                            <div className="p-6 border-t bg-gray-50">
                                <div className="flex justify-between items-center mb-4">
                                    <span className="text-gray-500 font-bold uppercase text-xs">Total del Pedido</span>
                                    <span className="text-2xl font-black text-coffee-900 leading-none">S/ {totalCart.toFixed(2)}</span>
                                </div>
                                <button
                                    onClick={() => saveMutation.mutate()}
                                    disabled={cart.length === 0 || saveMutation.isPending}
                                    className="w-full py-4 bg-terracotta-500 text-white rounded-xl hover:bg-terracotta-600 transition shadow-lg font-bold disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    {saveMutation.isPending ? 'Procesando...' : (pedido ? 'GUARDAR CAMBIOS' : 'CONFIRMAR PEDIDO')}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <ValidationModal
                show={showValidationModal}
                type={validationType}
                message={validationMessage}
                onClose={() => setShowValidationModal(false)}
            />
        </>
    );
};

export default PedidoModal;
