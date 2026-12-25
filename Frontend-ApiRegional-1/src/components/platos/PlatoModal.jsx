import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { platosAPI } from '../../services/api';
import { FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';
import ValidationModal from '../common/ValidationModal';

const PlatoModal = ({ plato, onClose, categorias }) => {
    const queryClient = useQueryClient();
    const { user: currentUser } = useAuth();
    const [showValidationModal, setShowValidationModal] = useState(false);
    const [validationMessage, setValidationMessage] = useState('');
    const [validationType, setValidationType] = useState('success');

    const [formData, setFormData] = useState({
        nombre: '',
        descripcion: '',
        precio: '',
        id_categoria: '',
        id_sucursal: currentUser?.idSucursal || 1,
        estado: 1
    });

    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (plato) {
            setFormData({
                nombre: plato.nombre || '',
                descripcion: plato.descripcion || '',
                precio: plato.precio || '',
                id_categoria: plato.id_categoria || '',
                id_sucursal: plato.id_sucursal || currentUser?.idSucursal || 1,
                estado: plato.estado || 1
            });
        }
    }, [plato, currentUser]);

    const createMutation = useMutation({
        mutationFn: (data) => platosAPI.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['platos']);
            setValidationMessage('✓ Plato creado correctamente');
            setValidationType('success');
            setShowValidationModal(true);
            setTimeout(() => {
                setShowValidationModal(false);
                onClose();
            }, 2000);
        },
        onError: (error) => {
            const errorMsg = error.response?.data?.message || 'Error al crear el plato';
            setValidationMessage(errorMsg);
            setValidationType('error');
            setShowValidationModal(true);
        }
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => platosAPI.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['platos']);
            setValidationMessage('✓ Plato actualizado correctamente');
            setValidationType('success');
            setShowValidationModal(true);
            setTimeout(() => {
                setShowValidationModal(false);
                onClose();
            }, 2000);
        },
        onError: (error) => {
            const errorMsg = error.response?.data?.message || 'Error al actualizar el plato';
            setValidationMessage(errorMsg);
            setValidationType('error');
            setShowValidationModal(true);
        }
    });

    const validate = () => {
        const newErrors = {};
        if (!formData.nombre?.trim()) newErrors.nombre = 'El nombre es requerido';
        if (!formData.precio || parseFloat(formData.precio) <= 0) newErrors.precio = 'El precio debe ser mayor a 0';
        if (!formData.id_categoria) newErrors.id_categoria = 'La categoría es requerida';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!validate()) {
            toast.error('Por favor complete todos los campos requeridos');
            return;
        }

        const dataToSend = {
            ...formData,
            precio: parseFloat(formData.precio),
            id_categoria: parseInt(formData.id_categoria)
        };

        if (plato) {
            updateMutation.mutate({ id: plato.id_plato, data: dataToSend });
        } else {
            createMutation.mutate(dataToSend);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    return (
        <>
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                    <div className="flex justify-between items-center p-6 border-b">
                        <h2 className="text-2xl font-bold text-coffee-800">{plato ? 'Editar Plato' : 'Nuevo Plato'}</h2>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition"><FiX size={24} /></button>
                    </div>

                    <form onSubmit={handleSubmit} className="p-6 space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre <span className="text-red-500">*</span></label>
                            <input type="text" name="nombre" value={formData.nombre} onChange={handleChange} className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent ${errors.nombre ? 'border-red-500' : 'border-gray-300'}`} placeholder="Ej: Ceviche, Lomo Saltado" />
                            {errors.nombre && <p className="mt-1 text-sm text-red-500">{errors.nombre}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                            <textarea name="descripcion" value={formData.descripcion} onChange={handleChange} rows="2" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent" placeholder="Descripción del plato" />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Precio (S/) <span className="text-red-500">*</span></label>
                                <input type="number" step="0.01" name="precio" value={formData.precio} onChange={handleChange} className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent ${errors.precio ? 'border-red-500' : 'border-gray-300'}`} placeholder="0.00" />
                                {errors.precio && <p className="mt-1 text-sm text-red-500">{errors.precio}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Categoría <span className="text-red-500">*</span></label>
                                <select name="id_categoria" value={formData.id_categoria} onChange={handleChange} className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent ${errors.id_categoria ? 'border-red-500' : 'border-gray-300'}`}>
                                    <option value="">Seleccionar...</option>
                                    {categorias?.filter(c => c.estado === 1).map(cat => (
                                        <option key={cat.id_categoria} value={cat.id_categoria}>{cat.nombre}</option>
                                    ))}
                                </select>
                                {errors.id_categoria && <p className="mt-1 text-sm text-red-500">{errors.id_categoria}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
                                <select name="estado" value={formData.estado} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent">
                                    <option value={1}>Activo</option>
                                    <option value={0}>Inactivo</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex gap-3 pt-4">
                            <button type="button" onClick={onClose} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition">Cancelar</button>
                            <button type="submit" disabled={createMutation.isPending || updateMutation.isPending} className="flex-1 px-4 py-2 bg-terracotta-500 text-white rounded-lg hover:bg-terracotta-600 transition disabled:opacity-50">
                                {createMutation.isPending || updateMutation.isPending ? 'Guardando...' : plato ? 'Actualizar' : 'Crear'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            <ValidationModal show={showValidationModal} type={validationType} message={validationMessage} onClose={() => setShowValidationModal(false)} />
        </>
    );
};

export default PlatoModal;
