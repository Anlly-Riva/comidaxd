import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { pedidosAPI, mesasAPI } from '../services/api';
import { FiPlus, FiEye, FiTrash2, FiClock, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';
import ValidationModal from '../components/common/ValidationModal';
import ConfirmModal from '../components/common/ConfirmModal';
import PedidoModal from '../components/pedidos/PedidoModal';

const PedidosPage = () => {
    const queryClient = useQueryClient();
    const { user: currentUser } = useAuth();
    const [showModal, setShowModal] = useState(false);
    const [selectedPedido, setSelectedPedido] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteMessage, setDeleteMessage] = useState('');
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [pedidoToDelete, setPedidoToDelete] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterEstado, setFilterEstado] = useState('');

    // Fetch pedidos de la sucursal
    const { data: pedidos = [], isLoading } = useQuery({
        queryKey: ['pedidos', currentUser?.idSucursal],
        queryFn: async () => {
            if (!currentUser?.idSucursal) return [];
            const response = await pedidosAPI.getBySucursal(currentUser.idSucursal);
            return response.data;
        },
        enabled: !!currentUser?.idSucursal
    });

    // Fetch mesas para mostrar nombres en lugar de IDs
    const { data: mesas = [] } = useQuery({
        queryKey: ['mesas'],
        queryFn: async () => {
            const response = await mesasAPI.getAll();
            return response.data;
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => pedidosAPI.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['pedidos']);
            toast.success('Pedido cancelado correctamente');
        }
    });

    const handleCreate = () => {
        setSelectedPedido(null);
        setShowModal(true);
    };

    const handleEdit = (pedido) => {
        setSelectedPedido(pedido);
        setShowModal(true);
    };

    const handleDelete = (pedido) => {
        setPedidoToDelete(pedido);
        setShowConfirmModal(true);
    };

    const confirmDelete = async () => {
        setShowConfirmModal(false);
        try {
            await deleteMutation.mutateAsync(pedidoToDelete.idPedido);
            setDeleteMessage('✓ Pedido cancelado correctamente');
            setShowDeleteModal(true);
        } catch (error) {
            setDeleteMessage('Error al cancelar el pedido');
            setShowDeleteModal(true);
        }
        setPedidoToDelete(null);
    };

    const getMesaName = (idMesa) => {
        if (!idMesa) return 'N/A';
        const mesa = mesas.find(m => m.id_mesa === idMesa);
        return mesa ? `Mesa ${mesa.numero_mesa}` : `Mesa ${idMesa}`;
    };

    const filteredPedidos = pedidos.filter(p => {
        const matchesSearch = p.nombreCliente?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            getMesaName(p.idMesa).toLowerCase().includes(searchTerm.toLowerCase());
        const matchesEstado = filterEstado ? p.estadoPedido === filterEstado : true;
        return matchesSearch && matchesEstado;
    }).sort((a, b) => new Date(b.fechaHora) - new Date(a.fechaHora));

    // Stats
    const pendientesCount = pedidos.filter(p => p.estadoPedido === 'Pendiente').length;
    const enPreparacionCount = pedidos.filter(p => p.estadoPedido === 'Preparando').length;
    const servidosCount = pedidos.filter(p => p.estadoPedido === 'Servido').length;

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
                    <h1 className="text-3xl font-bold text-coffee-800 font-serif">Gestión de Pedidos</h1>
                    <p className="text-gray-600 mt-1">Monitorea y gestiona las comandas activas</p>
                </div>
                <button
                    onClick={handleCreate}
                    className="flex items-center gap-2 px-6 py-3 bg-terracotta-500 text-white rounded-xl hover:bg-terracotta-600 transition shadow-lg font-bold"
                >
                    <FiPlus size={24} />
                    <span>NUEVO PEDIDO</span>
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-yellow-400">
                    <div className="flex items-center gap-3">
                        <FiClock className="text-yellow-500" size={24} />
                        <div>
                            <p className="text-xs text-gray-500 uppercase font-bold">Pendientes</p>
                            <p className="text-2xl font-bold text-gray-800">{pendientesCount}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-blue-400">
                    <div className="flex items-center gap-3">
                        <FiClock className="text-blue-500" size={24} />
                        <div>
                            <p className="text-xs text-gray-500 uppercase font-bold">En Preparación</p>
                            <p className="text-2xl font-bold text-gray-800">{enPreparacionCount}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-green-400">
                    <div className="flex items-center gap-3">
                        <FiCheckCircle className="text-green-500" size={24} />
                        <div>
                            <p className="text-xs text-gray-500 uppercase font-bold">Servidos</p>
                            <p className="text-2xl font-bold text-gray-800">{servidosCount}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-xl shadow-sm mb-6 flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                    <input
                        type="text"
                        placeholder="Buscar por cliente o mesa..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-terracotta-500 outline-none"
                    />
                </div>
                <div className="w-full md:w-48">
                    <select
                        value={filterEstado}
                        onChange={(e) => setFilterEstado(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-terracotta-500 outline-none"
                    >
                        <option value="">Todos los estados</option>
                        <option value="Pendiente">Pendiente</option>
                        <option value="Preparando">Preparando</option>
                        <option value="Servido">Servido</option>
                        <option value="Pagado">Pagado</option>
                    </select>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden overflow-x-auto border border-gray-100">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50 uppercase text-[10px] font-bold text-gray-500">
                        <tr>
                            <th className="px-6 py-4 text-left tracking-wider">ID / Hora</th>
                            <th className="px-6 py-4 text-left tracking-wider">Cliente / Mesa</th>
                            <th className="px-6 py-4 text-left tracking-wider">Tipo</th>
                            <th className="px-6 py-4 text-left tracking-wider">Total</th>
                            <th className="px-6 py-4 text-left tracking-wider">Estado</th>
                            <th className="px-6 py-4 text-center tracking-wider">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                        {filteredPedidos.length === 0 ? (
                            <tr>
                                <td colSpan="6" className="px-6 py-12 text-center text-gray-400">
                                    No se encontraron pedidos
                                </td>
                            </tr>
                        ) : (
                            filteredPedidos.map(pedido => (
                                <tr key={pedido.idPedido} className="hover:bg-gray-50 transition">
                                    <td className="px-6 py-4">
                                        <div className="font-bold text-coffee-800">#{pedido.idPedido}</div>
                                        <div className="text-xs text-gray-400">
                                            {new Date(pedido.fechaHora).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="font-medium text-gray-700">{pedido.nombreCliente || 'General'}</div>
                                        <div className="text-xs text-terracotta-500 font-bold uppercase">
                                            {getMesaName(pedido.idMesa)}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`text-xs px-2 py-1 rounded-full font-bold ${pedido.tipoPedido === 'Mesa' ? 'bg-purple-100 text-purple-700' : 'bg-orange-100 text-orange-700'
                                            }`}>
                                            {pedido.tipoPedido}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 font-bold text-gray-900">
                                        S/ {parseFloat(pedido.montoTotal || 0).toFixed(2)}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`text-[10px] uppercase font-black px-2 py-1 rounded ${pedido.estadoPedido === 'Pendiente' ? 'bg-yellow-100 text-yellow-700' :
                                                pedido.estadoPedido === 'Preparando' ? 'bg-blue-100 text-blue-700' :
                                                    pedido.estadoPedido === 'Servido' ? 'bg-green-100 text-green-700' :
                                                        'bg-gray-100 text-gray-700'
                                            }`}>
                                            {pedido.estadoPedido}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex justify-center gap-2">
                                            <button
                                                onClick={() => handleEdit(pedido)}
                                                className="p-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-600 hover:text-white transition"
                                                title="Ver Detalles"
                                            >
                                                <FiEye size={18} />
                                            </button>
                                            {pedido.estadoPedido === 'Pendiente' && (
                                                <button
                                                    onClick={() => handleDelete(pedido)}
                                                    className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-600 hover:text-white transition"
                                                    title="Cancelar Pedido"
                                                >
                                                    <FiXCircle size={18} />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <PedidoModal
                    pedido={selectedPedido}
                    onClose={() => setShowModal(false)}
                />
            )}

            <ValidationModal
                show={showDeleteModal}
                type={deleteMessage.includes('Error') ? 'error' : 'success'}
                message={deleteMessage}
                onClose={() => setShowDeleteModal(false)}
            />

            <ConfirmModal
                show={showConfirmModal}
                title="Cancelar Pedido"
                message={`¿Estás seguro que deseas cancelar el pedido #${pedidoToDelete?.idPedido}? Esta acción no se puede deshacer.`}
                onConfirm={confirmDelete}
                onCancel={() => setShowConfirmModal(false)}
            />
        </div>
    );
};

export default PedidosPage;
