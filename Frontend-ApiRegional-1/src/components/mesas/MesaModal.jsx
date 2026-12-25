import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { mesasAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { FiX, FiSave } from 'react-icons/fi';
import toast from 'react-hot-toast';
import ValidationModal from '../common/ValidationModal';

const MesaModal = ({ mesa, onClose }) => {
    const queryClient = useQueryClient();
    const { user: currentUser } = useAuth();
    const [showValidationModal, setShowValidationModal] = useState(false);
    const [validationMessage, setValidationMessage] = useState('');
    const [validationType, setValidationType] = useState('success');

    const [formData, setFormData] = useState({
        numero_mesa: '',
        capacidad: '',
        estado_mesa: 'Disponible',
        id_sucursal: currentUser?.idSucursal || 1
    });

    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (mesa) {
            setFormData({
                numero_mesa: mesa.numero_mesa || '',
                capacidad: mesa.capacidad || '',
                estado_mesa: mesa.estado_mesa || 'Disponible',
                id_sucursal: mesa.id_sucursal || currentUser?.idSucursal || 1
            });
        }
    }, [mesa, currentUser]);

    const mutation = useMutation({
        mutationFn: (data) => mesa ? mesasAPI.update(mesa.id_mesa, data) : mesasAPI.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['mesas']);
            setValidationMessage(mesa ? '✓ Mesa actualizada correctamente' : '✓ Mesa creada correctamente');
            setValidationType('success');
            setShowValidationModal(true);
            setTimeout(() => {
                setShowValidationModal(false);
                onClose();
            }, 2000);
        },
        onError: (error) => {
            const errorMsg = error.response?.data?.message || 'Error al guardar la mesa';
            setValidationMessage(errorMsg);
            setValidationType('error');
            setShowValidationModal(true);
        }
    });

    const validate = () => {
        const newErrors = {};
        if (!formData.numero_mesa?.trim()) {
            newErrors.numero_mesa = 'El número de mesa es requerido';
        }
        if (!formData.capacidad || parseInt(formData.capacidad) < 1) {
            newErrors.capacidad = 'La capacidad debe ser al menos 1';
        }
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
            capacidad: parseInt(formData.capacidad),
            id_sucursal: parseInt(formData.id_sucursal)
        };

        mutation.mutate(dataToSend);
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
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-xl shadow-xl max-w-md w-full overflow-hidden">
                    <div className="p-6 border-b flex justify-between items-center bg-gray-50">
                        <h2 className="text-xl font-bold text-gray-800">
                            {mesa ? 'Editar Mesa' : 'Nueva Mesa'}
                        </h2>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition">
                            <FiX size={24} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="p-6 space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Número de Mesa
                                </label>
                                <input
                                    type="text"
                                    name="numero_mesa"
                                    value={formData.numero_mesa}
                                    onChange={handleChange}
                                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent ${errors.numero_mesa ? 'border-red-500' : 'border-gray-300'}`}
                                    placeholder="Ej: 01"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Capacidad
                                </label>
                                <input
                                    type="number"
                                    name="capacidad"
                                    value={formData.capacidad}
                                    onChange={handleChange}
                                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent ${errors.capacidad ? 'border-red-500' : 'border-gray-300'}`}
                                    placeholder="Ej: 4"
                                    min="1"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Estado Inicial
                            </label>
                            <select
                                name="estado_mesa"
                                value={formData.estado_mesa}
                                onChange={handleChange}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent"
                            >
                                <option value="Disponible">Disponible</option>
                                <option value="Ocupada">Ocupada</option>
                                <option value="Reservada">Reservada</option>
                            </select>
                        </div>

                        <div className="pt-4 flex gap-3">
                            <button
                                type="button"
                                onClick={onClose}
                                className="flex-1 py-2 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                disabled={mutation.isPending}
                                className="flex-1 py-2 px-4 bg-terracotta-500 text-white rounded-lg hover:bg-terracotta-600 transition flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                                <FiSave />
                                {mutation.isPending ? 'Guardando...' : 'Guardar'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            <ValidationModal
                show={showValidationModal}
                type={validationType}
                message={validationMessage}
                onClose={() => setShowValidationModal(false)}
            />
        </>
    );
};

export default MesaModal;
