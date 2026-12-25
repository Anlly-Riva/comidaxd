import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { sucursalesAPI } from '../services/api';
import { FiPlus, FiMapPin, FiPhone, FiCheckCircle, FiEdit2, FiTrash2, FiSearch, FiBriefcase } from 'react-icons/fi';
import toast from 'react-hot-toast';
import SucursalModal from '../components/sucursales/SucursalModal';
import ConfirmModal from '../components/common/ConfirmModal';

const SucursalesPage = () => {
    const queryClient = useQueryClient();
    const { user: currentUser } = useAuth();
    const [showModal, setShowModal] = useState(false);
    const [selectedSucursal, setSelectedSucursal] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [sucursalToDelete, setSucursalToDelete] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    // Fetch Sucursales
    const { data: sucursales = [], isLoading } = useQuery({
        queryKey: ['sucursales'],
        queryFn: async () => {
            const resp = await sucursalesAPI.getAll();
            return resp.data;
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => sucursalesAPI.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['sucursales']);
            toast.success('Sucursal eliminada correctamente');
            setShowDeleteModal(false);
        }
    });

    const filteredSucursales = sucursales.filter(s =>
        s.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.direccion.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleCreate = () => {
        setSelectedSucursal(null);
        setShowModal(true);
    };

    const handleEdit = (suc) => {
        setSelectedSucursal(suc);
        setShowModal(true);
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-terracotta-500"></div>
            </div>
        );
    }

    return (
        <div className="p-1 sm:p-2 max-w-7xl mx-auto space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-black text-coffee-800 font-serif text-coffee-950">Gestión de Sucursales</h1>
                    <p className="text-gray-500 font-bold uppercase text-[10px] tracking-widest mt-1">Configuración de locales de la franquicia</p>
                </div>
                <button
                    onClick={handleCreate}
                    className="flex items-center gap-2 px-6 py-3 bg-terracotta-500 text-white rounded-2xl hover:bg-terracotta-600 transition shadow-lg font-black tracking-widest text-sm"
                >
                    <FiPlus size={20} />
                    AÑADIR SUCURSAL
                </button>
            </div>

            {/* Barra de Búsqueda */}
            <div className="bg-white p-4 rounded-[1.5rem] shadow-sm flex items-center gap-4 border border-gray-100">
                <FiSearch className="text-gray-400" />
                <input
                    type="text"
                    placeholder="Buscar sucursal por nombre o dirección..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-1 bg-transparent outline-none font-bold text-coffee-800 placeholder:text-gray-300"
                />
            </div>

            {/* Grid de Sucursales */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredSucursales.length === 0 ? (
                    <div className="col-span-full py-20 text-center text-gray-300 italic">No hay sucursales registradas</div>
                ) : (
                    filteredSucursales.map(s => (
                        <div key={s.idSucursal} className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm hover:shadow-xl transition-all group relative overflow-hidden">
                            {/* Decoración superior */}
                            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-terracotta-500 to-coffee-800"></div>

                            <div className="flex justify-between items-start mb-6">
                                <div className="p-4 bg-coffee-50 text-coffee-600 rounded-3xl group-hover:bg-terracotta-500 group-hover:text-white transition-colors duration-500">
                                    <FiBriefcase size={28} />
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => handleEdit(s)} className="p-2 text-gray-400 hover:text-coffee-600 transition"><FiEdit2 size={18} /></button>
                                    <button onClick={() => { setSucursalToDelete(s); setShowDeleteModal(true) }} className="p-2 text-gray-400 hover:text-red-500 transition"><FiTrash2 size={18} /></button>
                                </div>
                            </div>

                            <h3 className="text-2xl font-black text-coffee-800 mb-4">{s.nombre}</h3>

                            <div className="space-y-3 mb-8">
                                <div className="flex items-center gap-3 text-sm text-gray-400">
                                    <FiMapPin className="text-terracotta-500" />
                                    <span className="font-bold">{s.direccion}</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm text-gray-400">
                                    <FiPhone className="text-terracotta-500" />
                                    <span className="font-bold">{s.telefono || 'Sin teléfono'}</span>
                                </div>
                            </div>

                            <div className="pt-6 border-t border-gray-50 flex justify-between items-center text-[10px] font-black uppercase tracking-tighter">
                                <span className={`${s.estado === 1 ? 'text-green-500' : 'text-gray-300'}`}>
                                    {s.estado === 1 ? 'Activo' : 'Inactivo'}
                                </span>
                                <span className="text-gray-300">ID: {s.idSucursal}</span>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {showModal && (
                <SucursalModal
                    sucursal={selectedSucursal}
                    onClose={() => setShowModal(false)}
                />
            )}

            <ConfirmModal
                show={showDeleteModal}
                title="Eliminar Sucursal"
                message={`¿Realmente deseas eliminar la sucursal "${sucursalToDelete?.nombre}"? Esta acción no se puede deshacer.`}
                onConfirm={() => deleteMutation.mutate(sucursalToDelete.idSucursal)}
                onCancel={() => setShowDeleteModal(false)}
            />
        </div>
    );
};

export default SucursalesPage;
