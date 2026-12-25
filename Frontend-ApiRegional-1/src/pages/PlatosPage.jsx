import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { platosAPI, categoriasAPI } from '../services/api';
import { FiPlus, FiEdit2, FiTrash2, FiDownload } from 'react-icons/fi';
import toast from 'react-hot-toast';
import ValidationModal from '../components/common/ValidationModal';
import ConfirmModal from '../components/common/ConfirmModal';
import PlatoModal from '../components/platos/PlatoModal';

const PlatosPage = () => {
    const queryClient = useQueryClient();
    const { user: currentUser } = useAuth();
    const [showModal, setShowModal] = useState(false);
    const [selectedPlato, setSelectedPlato] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteMessage, setDeleteMessage] = useState('');
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [platoToDelete, setPlatoToDelete] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategoria, setFilterCategoria] = useState('');

    const { data: platos = [], isLoading } = useQuery({
        queryKey: ['platos', currentUser?.idSucursal],
        queryFn: async () => {
            if (!currentUser?.idSucursal) return [];
            const response = await platosAPI.getBySucursal(currentUser.idSucursal);
            const data = response.data || [];
            // Filtro de seguridad adicional en el frontend
            return data.filter(p => p.id_sucursal === currentUser.idSucursal);
        },
        enabled: !!currentUser?.idSucursal
    });

    const { data: categorias = [] } = useQuery({
        queryKey: ['categorias', currentUser?.idSucursal],
        queryFn: async () => {
            if (!currentUser?.idSucursal) return [];
            const response = await categoriasAPI.getBySucursal(currentUser.idSucursal);
            const data = response.data || [];
            return data.filter(c => c.id_sucursal === currentUser.idSucursal);
        },
        enabled: !!currentUser?.idSucursal
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => platosAPI.delete(id),
        onSuccess: () => queryClient.invalidateQueries(['platos']),
        onError: () => toast.error('Error al eliminar plato')
    });

    const handleCreate = () => {
        setSelectedPlato(null);
        setShowModal(true);
    };

    const handleEdit = (plato) => {
        setSelectedPlato(plato);
        setShowModal(true);
    };

    const handleDelete = (plato) => {
        setPlatoToDelete(plato);
        setShowConfirmModal(true);
    };

    const confirmDelete = async () => {
        setShowConfirmModal(false);
        try {
            await deleteMutation.mutateAsync(platoToDelete.id_plato);
            setDeleteMessage('✓ Plato eliminado correctamente');
            setShowDeleteModal(true);
            setTimeout(() => setShowDeleteModal(false), 2000);
        } catch (error) {
            setDeleteMessage('Error al eliminar el plato');
            setShowDeleteModal(true);
        }
        setPlatoToDelete(null);
    };

    const handleExport = () => {
        const exportData = filteredPlatos.map(p => ({
            'Nombre': p.nombre,
            'Descripción': p.descripcion || 'N/A',
            'Precio': p.precio,
            'Categoría ID': p.id_categoria,
            'Estado': p.estado === 1 ? 'Activo' : 'Inactivo'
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
        link.setAttribute('download', `platos_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success('Platos exportados correctamente');
    };

    const filteredPlatos = platos?.filter(plato => {
        if (plato.estado !== 1) return false;
        if (currentUser?.idSucursal && currentUser.idSucursal > 0) {
            if (plato.id_sucursal !== currentUser.idSucursal) return false;
        }
        if (filterCategoria && plato.id_categoria !== parseInt(filterCategoria)) return false;
        if (searchTerm) {
            const search = searchTerm.toLowerCase();
            return plato.nombre?.toLowerCase().includes(search) ||
                plato.descripcion?.toLowerCase().includes(search);
        }
        return true;
    }) || [];

    const precioPromedio = filteredPlatos.length > 0
        ? (filteredPlatos.reduce((sum, p) => sum + parseFloat(p.precio || 0), 0) / filteredPlatos.length).toFixed(2)
        : 0;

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
                    <h1 className="text-3xl font-bold text-coffee-800 font-serif">Gestión de Platos</h1>
                    <p className="text-gray-600 mt-1">Administra el menú del restaurante</p>
                </div>
                <div className="flex gap-3 flex-wrap">
                    <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700 transition">
                        <FiDownload size={18} />
                        <span className="hidden sm:inline">Exportar</span>
                    </button>
                    <button onClick={handleCreate} className="flex items-center gap-2 px-4 py-2 bg-terracotta-500 text-white rounded-lg hover:bg-terracotta-600 transition shadow-md">
                        <FiPlus size={20} />
                        <span>Nuevo Plato</span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Total Platos</p>
                            <p className="text-2xl font-bold text-coffee-800">{filteredPlatos.length}</p>
                        </div>
                        <div className="w-12 h-12 bg-terracotta-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">🍽️</span>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Categorías</p>
                            <p className="text-2xl font-bold text-blue-600">{categorias.filter(c => c.estado === 1).length}</p>
                        </div>
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">📂</span>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Precio Promedio</p>
                            <p className="text-2xl font-bold text-green-600">S/ {precioPromedio}</p>
                        </div>
                        <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">💰</span>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Activos</p>
                            <p className="text-2xl font-bold text-purple-600">{filteredPlatos.filter(p => p.estado === 1).length}</p>
                        </div>
                        <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">✓</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow p-4 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                        type="text"
                        placeholder="Buscar por nombre o descripción..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent"
                    />
                    <select
                        value={filterCategoria}
                        onChange={(e) => setFilterCategoria(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent"
                    >
                        <option value="">Todas las categorías</option>
                        {categorias.filter(c => c.estado === 1).map(cat => (
                            <option key={cat.id_categoria} value={cat.id_categoria}>{cat.nombre}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Descripción</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Precio</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredPlatos.length === 0 ? (
                                <tr><td colSpan="5" className="px-6 py-8 text-center text-gray-500">No se encontraron platos</td></tr>
                            ) : (
                                filteredPlatos.map((plato) => (
                                    <tr key={plato.id_plato} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">{plato.nombre}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-gray-500">{plato.descripcion || '-'}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-semibold text-green-600">S/ {parseFloat(plato.precio).toFixed(2)}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${plato.estado === 1 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                {plato.estado === 1 ? 'Activo' : 'Inactivo'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button onClick={() => handleEdit(plato)} className="text-indigo-600 hover:text-indigo-900 mr-4">
                                                <FiEdit2 size={18} />
                                            </button>
                                            <button onClick={() => handleDelete(plato)} className="text-red-600 hover:text-red-900">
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

            {showModal && <PlatoModal plato={selectedPlato} onClose={() => setShowModal(false)} categorias={categorias} />}
            <ValidationModal show={showDeleteModal} type={deleteMessage.includes('Error') ? 'error' : 'success'} message={deleteMessage} onClose={() => setShowDeleteModal(false)} />
            <ConfirmModal show={showConfirmModal} title="Confirmar eliminación" message={platoToDelete ? `¿Desea eliminar el plato ${platoToDelete.nombre}?` : ''} onConfirm={confirmDelete} onCancel={() => { setShowConfirmModal(false); setPlatoToDelete(null); }} confirmText="Aceptar" cancelText="Cancelar" />
        </div>
    );
};

export default PlatosPage;
