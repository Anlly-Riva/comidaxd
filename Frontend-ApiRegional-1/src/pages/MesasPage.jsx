import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { mesasAPI } from '../services/api';
import { FiPlus, FiEdit2, FiTrash2, FiDownload } from 'react-icons/fi';
import toast from 'react-hot-toast';
import ValidationModal from '../components/common/ValidationModal';
import ConfirmModal from '../components/common/ConfirmModal';
import MesaModal from '../components/mesas/MesaModal';

const MesasPage = () => {
    const queryClient = useQueryClient();
    const { user: currentUser } = useAuth();
    const [showModal, setShowModal] = useState(false);
    const [selectedMesa, setSelectedMesa] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteMessage, setDeleteMessage] = useState('');
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [mesaToDelete, setMesaToDelete] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterEstado, setFilterEstado] = useState('');

    // Fetch mesas
    const { data: mesas = [], isLoading } = useQuery({
        queryKey: ['mesas', currentUser?.idSucursal],
        queryFn: async () => {
            if (!currentUser?.idSucursal) return [];
            const response = await mesasAPI.getBySucursal(currentUser.idSucursal);
            const data = response.data || [];
            return data.filter(m => m.id_sucursal === currentUser.idSucursal);
        },
        enabled: !!currentUser?.idSucursal
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => mesasAPI.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['mesas']);
        },
        onError: () => {
            toast.error('Error al eliminar mesa');
        }
    });

    const handleCreate = () => {
        setSelectedMesa(null);
        setShowModal(true);
    };

    const handleEdit = (mesa) => {
        setSelectedMesa(mesa);
        setShowModal(true);
    };

    const handleDelete = (mesa) => {
        setMesaToDelete(mesa);
        setShowConfirmModal(true);
    };

    const confirmDelete = async () => {
        setShowConfirmModal(false);
        try {
            await deleteMutation.mutateAsync(mesaToDelete.id_mesa);
            setDeleteMessage('✓ Mesa eliminada correctamente');
            setShowDeleteModal(true);
            setTimeout(() => {
                setShowDeleteModal(false);
            }, 2000);
        } catch (error) {
            console.error('Error deleting mesa:', error);
            setDeleteMessage('Error al eliminar la mesa');
            setShowDeleteModal(true);
        }
        setMesaToDelete(null);
    };

    const cancelDelete = () => {
        setShowConfirmModal(false);
        setMesaToDelete(null);
    };

    const handleExport = () => {
        const exportData = filteredMesas.map(m => ({
            'Número': m.numero_mesa,
            'Capacidad': m.capacidad,
            'Estado': m.estado_mesa || 'N/A',
            'Sucursal ID': m.id_sucursal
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
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `mesas_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        toast.success('Mesas exportadas correctamente');
    };

    // Filter logic
    const filteredMesas = mesas?.filter(mesa => {
        if (currentUser?.idSucursal && currentUser.idSucursal > 0) {
            if (mesa.id_sucursal !== currentUser.idSucursal) return false;
        }
        if (filterEstado && mesa.estado_mesa !== filterEstado) return false;
        if (searchTerm) {
            const search = searchTerm.toLowerCase();
            return mesa.numero_mesa?.toLowerCase().includes(search);
        }
        return true;
    }) || [];

    const disponiblesCount = filteredMesas.filter(m => m.estado_mesa === 'Disponible').length;
    const ocupadasCount = filteredMesas.filter(m => m.estado_mesa === 'Ocupada').length;
    const reservadasCount = filteredMesas.filter(m => m.estado_mesa === 'Reservada').length;
    const capacidadTotal = filteredMesas.reduce((sum, m) => sum + (m.capacidad || 0), 0);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-terracotta-500"></div>
            </div>
        );
    }

    return (
        <div>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-coffee-800 font-serif">Gestión de Mesas</h1>
                    <p className="text-gray-600 mt-1">Administra las mesas del restaurante</p>
                </div>
                <div className="flex gap-3 flex-wrap">
                    <button
                        onClick={handleExport}
                        className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700 transition"
                    >
                        <FiDownload size={18} />
                        <span className="hidden sm:inline">Exportar</span>
                    </button>

                    <button
                        onClick={handleCreate}
                        className="flex items-center gap-2 px-4 py-2 bg-terracotta-500 text-white rounded-lg hover:bg-terracotta-600 transition shadow-md"
                    >
                        <FiPlus size={20} />
                        <span>Nueva Mesa</span>
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                {/* Same cards content */}
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Total Mesas</p>
                            <p className="text-2xl font-bold text-coffee-800">{filteredMesas.length}</p>
                        </div>
                        <div className="w-12 h-12 bg-terracotta-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">🪑</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Disponibles</p>
                            <p className="text-2xl font-bold text-green-600">{disponiblesCount}</p>
                        </div>
                        <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">✓</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Ocupadas</p>
                            <p className="text-2xl font-bold text-red-600">{ocupadasCount}</p>
                        </div>
                        <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">🔴</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Capacidad Total</p>
                            <p className="text-2xl font-bold text-blue-600">{capacidadTotal}</p>
                        </div>
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">👥</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-lg shadow p-4 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                        type="text"
                        placeholder="Buscar por número de mesa..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent"
                    />
                    <select
                        value={filterEstado}
                        onChange={(e) => setFilterEstado(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent"
                    >
                        <option value="">Todos los estados</option>
                        <option value="Disponible">Disponible</option>
                        <option value="Ocupada">Ocupada</option>
                        <option value="Reservada">Reservada</option>
                    </select>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Número
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Capacidad
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Estado
                                </th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Acciones
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredMesas.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="px-6 py-8 text-center text-gray-500">
                                        No se encontraron mesas
                                    </td>
                                </tr>
                            ) : (
                                filteredMesas.map((mesa) => (
                                    <tr key={mesa.id_mesa} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">
                                                Mesa {mesa.numero_mesa}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-500">
                                                {mesa.capacidad} personas
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${mesa.estado_mesa === 'Disponible'
                                                ? 'bg-green-100 text-green-800'
                                                : mesa.estado_mesa === 'Ocupada'
                                                    ? 'bg-red-100 text-red-800'
                                                    : 'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                {mesa.estado_mesa}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button
                                                onClick={() => handleEdit(mesa)}
                                                className="text-indigo-600 hover:text-indigo-900 mr-4"
                                            >
                                                <FiEdit2 size={18} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(mesa)}
                                                className="text-red-600 hover:text-red-900"
                                            >
                                                <FiTrash2 size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <MesaModal
                    mesa={selectedMesa}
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
                title="Confirmar eliminación"
                message={mesaToDelete ? `¿Desea eliminar la mesa ${mesaToDelete.numero_mesa}?` : ''}
                onConfirm={confirmDelete}
                onCancel={cancelDelete}
                confirmText="Aceptar"
                cancelText="Cancelar"
            />
        </div>
    );
};

export default MesasPage;
