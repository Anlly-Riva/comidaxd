import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { clientesAPI } from '../services/api';
import { FiPlus, FiEdit2, FiTrash2, FiDownload, FiUser, FiBriefcase } from 'react-icons/fi';
import toast from 'react-hot-toast';
import ValidationModal from '../components/common/ValidationModal';
import ConfirmModal from '../components/common/ConfirmModal';
import ClienteModal from '../components/clientes/ClienteModal';

const ClientesPage = () => {
    const queryClient = useQueryClient();
    const { user: currentUser } = useAuth();
    const [showModal, setShowModal] = useState(false);
    const [selectedCliente, setSelectedCliente] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteMessage, setDeleteMessage] = useState('');
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [clienteToDelete, setClienteToDelete] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterTipo, setFilterTipo] = useState('');

    // Fetch clientes
    const { data: clientes = [], isLoading } = useQuery({
        queryKey: ['clientes'],
        queryFn: async () => {
            const response = await clientesAPI.getAll();
            return response.data;
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => clientesAPI.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['clientes']);
        },
        onError: () => {
            toast.error('Error al eliminar cliente');
        }
    });

    const handleCreate = () => {
        setSelectedCliente(null);
        setShowModal(true);
    };

    const handleEdit = (cliente) => {
        setSelectedCliente(cliente);
        setShowModal(true);
    };

    const handleDelete = (cliente) => {
        setClienteToDelete(cliente);
        setShowConfirmModal(true);
    };

    const confirmDelete = async () => {
        setShowConfirmModal(false);
        try {
            await deleteMutation.mutateAsync(clienteToDelete.idCliente);
            setDeleteMessage('✓ Cliente eliminado correctamente');
            setShowDeleteModal(true);
            setTimeout(() => {
                setShowDeleteModal(false);
            }, 2000);
        } catch (error) {
            console.error('Error deleting cliente:', error);
            setDeleteMessage('Error al eliminar el cliente');
            setShowDeleteModal(true);
        }
        setClienteToDelete(null);
    };

    const cancelDelete = () => {
        setShowConfirmModal(false);
        setClienteToDelete(null);
    };

    const handleExport = () => {
        const exportData = filteredClientes.map(c => ({
            'Tipo': c.tipoCliente,
            'Nombre/Razón Social': c.nombreRazonSocial,
            'Documento': c.documento || 'N/A',
            'Email': c.email || 'N/A',
            'Teléfono': c.telefono || 'N/A',
            'Dirección': c.direccion || 'N/A',
            'Estado': c.estado === 1 ? 'Activo' : 'Inactivo'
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
        link.setAttribute('download', `clientes_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        toast.success('Clientes exportados correctamente');
    };

    // Filter logic
    const filteredClientes = clientes?.filter(cliente => {
        if (cliente.estado !== 1) return false;

        if (filterTipo && cliente.tipoCliente !== filterTipo) return false;

        if (searchTerm) {
            const search = searchTerm.toLowerCase();
            return (
                cliente.nombreRazonSocial?.toLowerCase().includes(search) ||
                cliente.documento?.toLowerCase().includes(search) ||
                cliente.email?.toLowerCase().includes(search) ||
                cliente.telefono?.toLowerCase().includes(search)
            );
        }
        return true;
    }) || [];

    const personasCount = filteredClientes.filter(c => c.tipoCliente === 'Persona').length;
    const empresasCount = filteredClientes.filter(c => c.tipoCliente === 'Empresa').length;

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
                    <h1 className="text-3xl font-bold text-coffee-800 font-serif">Gestión de Clientes</h1>
                    <p className="text-gray-600 mt-1">Administra tu cartera de clientes</p>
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
                        <span>Nuevo Cliente</span>
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Total Clientes</p>
                            <p className="text-2xl font-bold text-coffee-800">{filteredClientes.length}</p>
                        </div>
                        <div className="w-12 h-12 bg-terracotta-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">👥</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Personas</p>
                            <p className="text-2xl font-bold text-blue-600">{personasCount}</p>
                        </div>
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                            <FiUser size={24} className="text-blue-600" />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Empresas</p>
                            <p className="text-2xl font-bold text-purple-600">{empresasCount}</p>
                        </div>
                        <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                            <FiBriefcase size={24} className="text-purple-600" />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Activos</p>
                            <p className="text-2xl font-bold text-green-600">
                                {filteredClientes.filter(c => c.estado === 1).length}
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
                        placeholder="Buscar por nombre, documento, email o teléfono..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent"
                    />
                    <select
                        value={filterTipo}
                        onChange={(e) => setFilterTipo(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent"
                    >
                        <option value="">Todos los tipos</option>
                        <option value="Persona">Persona</option>
                        <option value="Empresa">Empresa</option>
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
                                    Tipo
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Nombre/Razón Social
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Documento
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Email
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Teléfono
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
                            {filteredClientes.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                                        No se encontraron clientes
                                    </td>
                                </tr>
                            ) : (
                                filteredClientes.map((cliente) => (
                                    <tr key={cliente.idCliente} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${cliente.tipoCliente === 'Persona'
                                                ? 'bg-blue-100 text-blue-800'
                                                : 'bg-purple-100 text-purple-800'
                                                }`}>
                                                {cliente.tipoCliente}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">
                                                {cliente.nombreRazonSocial}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-500">
                                                {cliente.documento || '-'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-500">
                                                {cliente.email || '-'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-500">
                                                {cliente.telefono || '-'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${cliente.estado === 1
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-red-100 text-red-800'
                                                }`}>
                                                {cliente.estado === 1 ? 'Activo' : 'Inactivo'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button
                                                onClick={() => handleEdit(cliente)}
                                                className="text-indigo-600 hover:text-indigo-900 mr-4"
                                            >
                                                <FiEdit2 size={18} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(cliente)}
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
                <ClienteModal
                    cliente={selectedCliente}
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
                message={clienteToDelete ? `¿Desea eliminar al cliente ${clienteToDelete.nombreRazonSocial}?` : ''}
                onConfirm={confirmDelete}
                onCancel={cancelDelete}
                confirmText="Aceptar"
                cancelText="Cancelar"
            />
        </div>
    );
};

export default ClientesPage;
