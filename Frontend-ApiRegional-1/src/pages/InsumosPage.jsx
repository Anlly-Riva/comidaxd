import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { insumosAPI } from '../services/api';
import { FiPlus, FiEdit2, FiTrash2, FiDownload, FiAlertCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';
import ValidationModal from '../components/common/ValidationModal';
import ConfirmModal from '../components/common/ConfirmModal';
import InsumoModal from '../components/insumos/InsumoModal';

const InsumosPage = () => {
    const queryClient = useQueryClient();
    const { user: currentUser } = useAuth();
    const [showModal, setShowModal] = useState(false);
    const [selectedInsumo, setSelectedInsumo] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteMessage, setDeleteMessage] = useState('');
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [insumoToDelete, setInsumoToDelete] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterBajoStock, setFilterBajoStock] = useState(false);

    // Fetch insumos
    const { data: insumos = [], isLoading } = useQuery({
        queryKey: ['insumos', currentUser?.idSucursal],
        queryFn: async () => {
            if (!currentUser?.idSucursal) return [];
            const response = await insumosAPI.getBySucursal(currentUser.idSucursal);
            const data = response.data || [];
            // Filtro de seguridad adicional en el frontend
            return data.filter(i => i.idSucursal === currentUser.idSucursal);
        },
        enabled: !!currentUser?.idSucursal
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => insumosAPI.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['insumos']);
        },
        onError: () => {
            toast.error('Error al eliminar insumo');
        }
    });

    const handleCreate = () => {
        setSelectedInsumo(null);
        setShowModal(true);
    };

    const handleEdit = (insumo) => {
        setSelectedInsumo(insumo);
        setShowModal(true);
    };

    const handleDelete = (insumo) => {
        setInsumoToDelete(insumo);
        setShowConfirmModal(true);
    };

    const confirmDelete = async () => {
        setShowConfirmModal(false);
        try {
            await deleteMutation.mutateAsync(insumoToDelete.id_insumo);
            setDeleteMessage('✓ Insumo eliminado correctamente');
            setShowDeleteModal(true);
            setTimeout(() => {
                setShowDeleteModal(false);
            }, 2000);
        } catch (error) {
            console.error('Error deleting insumo:', error);
            setDeleteMessage('Error al eliminar el insumo');
            setShowDeleteModal(true);
        }
        setInsumoToDelete(null);
    };

    const cancelDelete = () => {
        setShowConfirmModal(false);
        setInsumoToDelete(null);
    };

    const handleExport = () => {
        const exportData = filteredInsumos.map(i => ({
            'Nombre': i.nombre,
            'Descripción': i.descripcion || 'N/A',
            'Stock Actual': i.stock_actual,
            'Stock Mínimo': i.stock_minimo || 'N/A',
            'Unidad': i.unidad_medida || 'N/A',
            'Fecha Vencimiento': i.fecha_vencimiento || 'N/A',
            'Estado': i.estado === 1 ? 'Activo' : 'Inactivo'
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
        link.setAttribute('download', `insumos_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        toast.success('Insumos exportados correctamente');
    };

    // Filter logic
    const filteredInsumos = insumos?.filter(insumo => {
        if (insumo.estado !== 1) return false;

        // Filtrar por sucursal si el usuario tiene una asignada
        if (currentUser?.idSucursal && currentUser.idSucursal > 0) {
            if (insumo.idSucursal !== currentUser.idSucursal) return false;
        }

        // Filtrar por bajo stock
        if (filterBajoStock) {
            const stockActual = parseFloat(insumo.stock_actual) || 0;
            const stockMinimo = parseFloat(insumo.stock_minimo) || 0;
            if (stockActual >= stockMinimo) return false;
        }

        if (searchTerm) {
            const search = searchTerm.toLowerCase();
            return (
                insumo.nombre?.toLowerCase().includes(search) ||
                insumo.descripcion?.toLowerCase().includes(search) ||
                insumo.unidad_medida?.toLowerCase().includes(search)
            );
        }
        return true;
    }) || [];

    // Calcular estadísticas
    const bajoStockCount = insumos?.filter(i => {
        const stockActual = parseFloat(i.stock_actual) || 0;
        const stockMinimo = parseFloat(i.stock_minimo) || 0;
        return i.estado === 1 && stockActual < stockMinimo;
    }).length || 0;

    const stockTotal = filteredInsumos.reduce((sum, i) => sum + (parseFloat(i.stock_actual) || 0), 0);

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
                    <h1 className="text-3xl font-bold text-coffee-800 font-serif">Gestión de Insumos</h1>
                    <p className="text-gray-600 mt-1">Administra el inventario de insumos</p>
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
                        <span>Nuevo Insumo</span>
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Total Insumos</p>
                            <p className="text-2xl font-bold text-coffee-800">{filteredInsumos.length}</p>
                        </div>
                        <div className="w-12 h-12 bg-terracotta-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">📦</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Bajo Stock</p>
                            <p className="text-2xl font-bold text-red-600">{bajoStockCount}</p>
                        </div>
                        <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                            <FiAlertCircle size={24} className="text-red-600" />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Stock Total</p>
                            <p className="text-2xl font-bold text-blue-600">{stockTotal.toFixed(2)}</p>
                        </div>
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">📊</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Activos</p>
                            <p className="text-2xl font-bold text-green-600">
                                {filteredInsumos.filter(i => i.estado === 1).length}
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">✓</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-lg shadow p-4 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                        type="text"
                        placeholder="Buscar por nombre, descripción o unidad..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent"
                    />
                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            id="filterBajoStock"
                            checked={filterBajoStock}
                            onChange={(e) => setFilterBajoStock(e.target.checked)}
                            className="w-4 h-4 text-terracotta-500 border-gray-300 rounded focus:ring-terracotta-500"
                        />
                        <label htmlFor="filterBajoStock" className="text-sm text-gray-700">
                            Mostrar solo insumos con bajo stock
                        </label>
                    </div>
                </div>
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
                                    Stock Actual
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Stock Mínimo
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Unidad
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Vencimiento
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
                            {filteredInsumos.length === 0 ? (
                                <tr>
                                    <td colSpan="8" className="px-6 py-8 text-center text-gray-500">
                                        No se encontraron insumos
                                    </td>
                                </tr>
                            ) : (
                                filteredInsumos.map((insumo) => {
                                    const stockActual = parseFloat(insumo.stock_actual) || 0;
                                    const stockMinimo = parseFloat(insumo.stock_minimo) || 0;
                                    const isBajoStock = stockActual < stockMinimo;

                                    return (
                                        <tr key={insumo.id_insumo} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-gray-900">
                                                    {insumo.nombre}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm text-gray-500">
                                                    {insumo.descripcion || '-'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className={`text-sm font-semibold ${isBajoStock ? 'text-red-600' : 'text-gray-900'}`}>
                                                    {stockActual}
                                                    {isBajoStock && <FiAlertCircle className="inline ml-1" size={14} />}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-500">
                                                    {stockMinimo || '-'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-500">
                                                    {insumo.unidad_medida || '-'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-500">
                                                    {insumo.fecha_vencimiento || '-'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${insumo.estado === 1
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-red-100 text-red-800'
                                                    }`}>
                                                    {insumo.estado === 1 ? 'Activo' : 'Inactivo'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button
                                                    onClick={() => handleEdit(insumo)}
                                                    className="text-indigo-600 hover:text-indigo-900 mr-4"
                                                >
                                                    <FiEdit2 size={18} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(insumo)}
                                                    className="text-red-600 hover:text-red-900"
                                                >
                                                    <FiTrash2 size={18} />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <InsumoModal
                    insumo={selectedInsumo}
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
                message={insumoToDelete ? `¿Desea eliminar el insumo ${insumoToDelete.nombre}?` : ''}
                onConfirm={confirmDelete}
                onCancel={cancelDelete}
                confirmText="Aceptar"
                cancelText="Cancelar"
            />
        </div>
    );
};

export default InsumosPage;
