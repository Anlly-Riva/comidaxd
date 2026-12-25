import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { proveedoresAPI } from '../services/api';
import { FiPlus, FiEdit2, FiTrash2, FiDownload } from 'react-icons/fi';
import toast from 'react-hot-toast';
import ValidationModal from '../components/common/ValidationModal';
import ConfirmModal from '../components/common/ConfirmModal';
import ProveedorModal from '../components/proveedores/ProveedorModal';

const ProveedoresPage = () => {
    const queryClient = useQueryClient();
    const { user: currentUser } = useAuth();
    const [showModal, setShowModal] = useState(false);
    const [selectedProveedor, setSelectedProveedor] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteMessage, setDeleteMessage] = useState('');
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [proveedorToDelete, setProveedorToDelete] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    const { data: proveedores = [], isLoading } = useQuery({
        queryKey: ['proveedores', currentUser?.idRestaurante],
        queryFn: async () => {
            if (currentUser?.idRestaurante) {
                const response = await proveedoresAPI.getByRestaurante(currentUser.idRestaurante);
                return response.data;
            }
            // Fallback for sessions without idRestaurante (until they re-login)
            const response = await proveedoresAPI.getAll();
            return response.data;
        },
        enabled: !!currentUser
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => proveedoresAPI.delete(id),
        onSuccess: () => queryClient.invalidateQueries(['proveedores']),
        onError: () => toast.error('Error al eliminar proveedor')
    });

    const handleCreate = () => {
        setSelectedProveedor(null);
        setShowModal(true);
    };

    const handleEdit = (proveedor) => {
        setSelectedProveedor(proveedor);
        setShowModal(true);
    };

    const handleDelete = (proveedor) => {
        setProveedorToDelete(proveedor);
        setShowConfirmModal(true);
    };

    const confirmDelete = async () => {
        setShowConfirmModal(false);
        try {
            await deleteMutation.mutateAsync(proveedorToDelete.id_proveedor);
            setDeleteMessage('✓ Proveedor eliminado correctamente');
            setShowDeleteModal(true);
            setTimeout(() => setShowDeleteModal(false), 2000);
        } catch (error) {
            setDeleteMessage('Error al eliminar el proveedor');
            setShowDeleteModal(true);
        }
        setProveedorToDelete(null);
    };

    const handleExport = () => {
        const exportData = filteredProveedores.map(p => ({
            'Nombre': p.nombre,
            'RUC': p.ruc,
            'Contacto': p.contacto_nombre || 'N/A',
            'Teléfono': p.contacto_telefono || 'N/A',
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
        link.setAttribute('download', `proveedores_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success('Proveedores exportados correctamente');
    };

    const filteredProveedores = proveedores?.filter(proveedor => {
        if (proveedor.estado !== 1) return false;
        if (searchTerm) {
            const search = searchTerm.toLowerCase();
            return proveedor.nombre?.toLowerCase().includes(search) ||
                proveedor.ruc?.toLowerCase().includes(search) ||
                proveedor.contacto_nombre?.toLowerCase().includes(search);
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
                    <h1 className="text-3xl font-bold text-coffee-800 font-serif">Gestión de Proveedores</h1>
                    <p className="text-gray-600 mt-1">Administra los proveedores del restaurante</p>
                </div>
                <div className="flex gap-3 flex-wrap">
                    <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700 transition">
                        <FiDownload size={18} />
                        <span className="hidden sm:inline">Exportar</span>
                    </button>
                    <button onClick={handleCreate} className="flex items-center gap-2 px-4 py-2 bg-terracotta-500 text-white rounded-lg hover:bg-terracotta-600 transition shadow-md">
                        <FiPlus size={20} />
                        <span>Nuevo Proveedor</span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Total Proveedores</p>
                            <p className="text-2xl font-bold text-coffee-800">{filteredProveedores.length}</p>
                        </div>
                        <div className="w-12 h-12 bg-terracotta-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">🚚</span>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Activos</p>
                            <p className="text-2xl font-bold text-green-600">{filteredProveedores.filter(p => p.estado === 1).length}</p>
                        </div>
                        <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">✓</span>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Con Contacto</p>
                            <p className="text-2xl font-bold text-blue-600">{filteredProveedores.filter(p => p.contacto_nombre).length}</p>
                        </div>
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">📞</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow p-4 mb-6">
                <input
                    type="text"
                    placeholder="Buscar por nombre, RUC o contacto..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent"
                />
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">RUC</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contacto</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Teléfono</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredProveedores.length === 0 ? (
                                <tr><td colSpan="6" className="px-6 py-8 text-center text-gray-500">No se encontraron proveedores</td></tr>
                            ) : (
                                filteredProveedores.map((proveedor) => (
                                    <tr key={proveedor.id_proveedor} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">{proveedor.nombre}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-500">{proveedor.ruc}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-500">{proveedor.contacto_nombre || '-'}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-500">{proveedor.contacto_telefono || '-'}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${proveedor.estado === 1 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                {proveedor.estado === 1 ? 'Activo' : 'Inactivo'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button onClick={() => handleEdit(proveedor)} className="text-indigo-600 hover:text-indigo-900 mr-4">
                                                <FiEdit2 size={18} />
                                            </button>
                                            <button onClick={() => handleDelete(proveedor)} className="text-red-600 hover:text-red-900">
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

            {showModal && <ProveedorModal proveedor={selectedProveedor} onClose={() => setShowModal(false)} />}
            <ValidationModal show={showDeleteModal} type={deleteMessage.includes('Error') ? 'error' : 'success'} message={deleteMessage} onClose={() => setShowDeleteModal(false)} />
            <ConfirmModal show={showConfirmModal} title="Confirmar eliminación" message={proveedorToDelete ? `¿Desea eliminar el proveedor ${proveedorToDelete.nombre}?` : ''} onConfirm={confirmDelete} onCancel={() => { setShowConfirmModal(false); setProveedorToDelete(null); }} confirmText="Aceptar" cancelText="Cancelar" />
        </div>
    );
};

export default ProveedoresPage;
