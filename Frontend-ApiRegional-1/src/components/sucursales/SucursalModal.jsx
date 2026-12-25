import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { sucursalesAPI } from '../../services/api';
import { FiX, FiCheck, FiMap, FiPhone, FiInfo } from 'react-icons/fi';
import toast from 'react-hot-toast';

const SucursalModal = ({ sucursal, onClose }) => {
    const queryClient = useQueryClient();

    const [formData, setFormData] = useState({
        nombre: '',
        direccion: '',
        telefono: '',
        idRestaurante: 1, // Por defecto al restaurante principal
        estado: 1
    });

    useEffect(() => {
        if (sucursal) {
            setFormData({
                ...sucursal,
                idRestaurante: sucursal.idRestaurante || 1
            });
        }
    }, [sucursal]);

    const saveMutation = useMutation({
        mutationFn: (data) => sucursal ? sucursalesAPI.update(data) : sucursalesAPI.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['sucursales']);
            toast.success(sucursal ? 'Sucursal actualizada' : 'Sucursal creada con éxito');
            onClose();
        },
        onError: (err) => {
            console.error(err);
            toast.error('Error al guardar la sucursal');
        }
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        saveMutation.mutate(formData);
    };

    return (
        <div className="fixed inset-0 bg-coffee-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-[2.5rem] shadow-2xl max-w-lg w-full overflow-hidden flex flex-col">
                <div className="p-8 border-b bg-gray-50 flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-black text-coffee-800 font-serif">{sucursal ? 'Editar Sucursal' : 'Nueva Sucursal'}</h2>
                        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">Definición de local físico</p>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-red-500 transition">
                        <FiX size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    {/* Nombre */}
                    <div>
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Nombre de la Sucursal</label>
                        <div className="relative">
                            <FiInfo className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text" required
                                placeholder="Ej: Regional Centro, Sede San Isidro..."
                                value={formData.nombre}
                                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                                className="w-full bg-gray-50 border-2 border-transparent focus:border-terracotta-500 pl-12 pr-4 py-4 rounded-2xl outline-none transition font-bold text-coffee-800"
                            />
                        </div>
                    </div>

                    {/* Dirección */}
                    <div>
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Dirección Física</label>
                        <div className="relative">
                            <FiMap className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text" required
                                placeholder="Av. Principal #123, Ciudad"
                                value={formData.direccion}
                                onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                                className="w-full bg-gray-50 border-2 border-transparent focus:border-terracotta-500 pl-12 pr-4 py-4 rounded-2xl outline-none transition font-bold text-coffee-800"
                            />
                        </div>
                    </div>

                    {/* Teléfono y Estado */}
                    <div className="grid grid-cols-2 gap-6">
                        <div>
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Teléfono</label>
                            <div className="relative">
                                <FiPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="987 654 321"
                                    value={formData.telefono}
                                    onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                                    className="w-full bg-gray-50 border-2 border-transparent focus:border-terracotta-500 pl-12 pr-4 py-4 rounded-2xl outline-none transition font-bold text-coffee-800"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Estado</label>
                            <select
                                value={formData.estado}
                                onChange={(e) => setFormData({ ...formData, estado: parseInt(e.target.value) })}
                                className="w-full bg-gray-50 border-2 border-transparent focus:border-terracotta-500 p-4 rounded-2xl outline-none transition font-bold text-coffee-800 appearance-none"
                            >
                                <option value={1}>Activo</option>
                                <option value={0}>Inactivo</option>
                            </select>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={saveMutation.isPending}
                        className="w-full py-5 bg-coffee-800 text-white rounded-2xl font-black tracking-[0.2em] hover:bg-coffee-900 transition shadow-xl mt-4 flex items-center justify-center gap-3 disabled:opacity-50"
                    >
                        <FiCheck size={24} />
                        {saveMutation.isPending ? 'GUARDANDO...' : sucursal ? 'ACTUALIZAR SUCURSAL' : 'CREAR SUCURSAL'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default SucursalModal;
