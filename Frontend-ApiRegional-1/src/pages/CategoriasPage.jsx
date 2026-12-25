import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { categoriasAPI } from '../services/api';
import { FiPlus, FiEdit2, FiTrash2, FiDownload } from 'react-icons/fi';
import toast from 'react-hot-toast';
import ValidationModal from '../components/common/ValidationModal';
import ConfirmModal from '../components/common/ConfirmModal';
import CategoriaModal from '../components/categorias/CategoriaModal';

const CategoriasPage = () => {
    const queryClient = useQueryClient();
    const { user: currentUser } = useAuth();
    const [showModal, setShowModal] = useState(false);
    const [selectedCategoria, setSelectedCategoria] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteMessage, setDeleteMessage] = useState('');
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [categoriaToDelete, setCategoriaToDelete] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    // Fetch categorías
    const { data: categorias = [], isLoading } = useQuery({
        queryKey: ['categorias', currentUser?.idSucursal],
        queryFn: async () => {
            if (!currentUser?.idSucursal) return [];
            const response = await categoriasAPI.getBySucursal(currentUser.idSucursal);
            const data = response.data || [];
            // Filtro de seguridad adicional en el frontend
            return data.filter(c => c.id_sucursal === currentUser.idSucursal);
        },
        enabled: !!currentUser?.idSucursal
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => categoriasAPI.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['categorias']);
        },
        onError: () => {
            toast.error('Error al eliminar categoría');
        }
    });

    const handleCreate = () => {
        setSelectedCategoria(null);
        setShowModal(true);
    };

    const handleEdit = (categoria) => {
        setSelectedCategoria(categoria);
        setShowModal(true);
    };

    const handleDelete = (categoria) => {
        setCategoriaToDelete(categoria);
        setShowConfirmModal(true);
    };

    const confirmDelete = async () => {
        setShowConfirmModal(false);
        try {
            await deleteMutation.mutateAsync(categoriaToDelete.id_categoria);
            setDeleteMessage('✓ Categoría eliminada correctamente');
            setShowDeleteModal(true);
            setTimeout(() => {
                setShowDeleteModal(false);
            }, 2000);
        } catch (error) {
            console.error('Error deleting categoria:', error);
            setDeleteMessage('Error al eliminar la categoría');
            setShowDeleteModal(true);
        }
        setCategoriaToDelete(null);
    };

    const cancelDelete = () => {
        setShowConfirmModal(false);
        setCategoriaToDelete(null);
    };

    const handleExport = () => {
        const exportData = filteredCategorias.map(c => ({
            'Nombre': c.nombre,
            'Descripción': c.descripcion || 'N/A',
            'Estado': c.estado === 1 ? 'Activo' : 'Inactivo',
            'Sucursal ID': c.id_sucursal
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
        link.setAttribute('download', `categorias_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        toast.success('Categorías exportadas correctamente');
    };

    // Filter logic
    const filteredCategorias = categorias?.filter(categoria => {
        if (categoria.estado !== 1) return false;

        // Filtrar por sucursal si el usuario tiene una asignada
        if (currentUser?.idSucursal && currentUser.idSucursal > 0) {
            if (categoria.id_sucursal !== currentUser.idSucursal) return false;
        }

        if (searchTerm) {
            const search = searchTerm.toLowerCase();
            return (
                categoria.nombre?.toLowerCase().includes(search) ||
                categoria.descripcion?.toLowerCase().includes(search)
            );
        }
        return true;
    }) || [];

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
                    <h1 className="text-3xl font-bold text-coffee-800 font-serif">Gestión de Categorías</h1>
                    <p className="text-gray-600 mt-1">Administra las categorías del menú</p>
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
                        <span>Nueva Categoría</span>
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Total Categorías</p>
                            <p className="text-2xl font-bold text-coffee-800">{filteredCategorias.length}</p>
                        </div>
                        <div className="w-12 h-12 bg-terracotta-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">📂</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Activas</p>
                            <p className="text-2xl font-bold text-green-600">
                                {filteredCategorias.filter(c => c.estado === 1).length}
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">✓</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Sucursal</p>
                            <p className="text-lg font-bold text-coffee-800">
                                {currentUser?.idSucursal || 'Todas'}
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">🏪</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Search Bar */}
            <div className="bg-white rounded-lg shadow p-4 mb-6">
                <input
                    type="text"
                    placeholder="Buscar por nombre o descripción..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent"
                />
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Nombre
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Descripción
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
                            {filteredCategorias.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="px-6 py-8 text-center text-gray-500">
                                        No se encontraron categorías
                                    </td>
                                </tr>
                            ) : (
                                filteredCategorias.map((categoria) => (
                                    <tr key={categoria.id_categoria} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">
                                                {categoria.nombre}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-gray-500">
                                                {categoria.descripcion || '-'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${categoria.estado === 1
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-red-100 text-red-800'
                                                }`}>
                                                {categoria.estado === 1 ? 'Activo' : 'Inactivo'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button
                                                onClick={() => handleEdit(categoria)}
                                                className="text-indigo-600 hover:text-indigo-900 mr-4"
                                            >
                                                <FiEdit2 size={18} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(categoria)}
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
                <CategoriaModal
                    categoria={selectedCategoria}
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
                message={categoriaToDelete ? `¿Desea eliminar la categoría ${categoriaToDelete.nombre}?` : ''}
                onConfirm={confirmDelete}
                onCancel={cancelDelete}
                confirmText="Aceptar"
                cancelText="Cancelar"
            />
        </div>
    );
};

export default CategoriasPage;
