import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { clientesAPI } from '../../services/api';
import { FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';
import ValidationModal from '../common/ValidationModal';

const ClienteModal = ({ cliente, onClose }) => {
    const queryClient = useQueryClient();
    const { user: currentUser } = useAuth();
    const [showValidationModal, setShowValidationModal] = useState(false);
    const [validationMessage, setValidationMessage] = useState('');
    const [validationType, setValidationType] = useState('success');

    const [formData, setFormData] = useState({
        tipoCliente: 'Persona',
        nombreRazonSocial: '',
        documento: '',
        email: '',
        telefono: '',
        direccion: '',
        idRestaurante: currentUser?.idRestaurante || 1,
        estado: 1
    });

    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (cliente) {
            setFormData({
                tipoCliente: cliente.tipoCliente || 'Persona',
                nombreRazonSocial: cliente.nombreRazonSocial || '',
                documento: cliente.documento || '',
                email: cliente.email || '',
                telefono: cliente.telefono || '',
                direccion: cliente.direccion || '',
                idRestaurante: cliente.idRestaurante || currentUser?.idRestaurante || 1,
                estado: cliente.estado || 1
            });
        }
    }, [cliente, currentUser]);

    const createMutation = useMutation({
        mutationFn: (data) => clientesAPI.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['clientes']);
            setValidationMessage('✓ Cliente creado correctamente');
            setValidationType('success');
            setShowValidationModal(true);
            setTimeout(() => {
                setShowValidationModal(false);
                onClose();
            }, 2000);
        },
        onError: (error) => {
            const errorMsg = error.response?.data?.message || 'Error al crear el cliente';
            setValidationMessage(errorMsg);
            setValidationType('error');
            setShowValidationModal(true);
        }
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => clientesAPI.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['clientes']);
            setValidationMessage('✓ Cliente actualizado correctamente');
            setValidationType('success');
            setShowValidationModal(true);
            setTimeout(() => {
                setShowValidationModal(false);
                onClose();
            }, 2000);
        },
        onError: (error) => {
            const errorMsg = error.response?.data?.message || 'Error al actualizar el cliente';
            setValidationMessage(errorMsg);
            setValidationType('error');
            setShowValidationModal(true);
        }
    });

    const validate = () => {
        const newErrors = {};

        if (!formData.tipoCliente) {
            newErrors.tipoCliente = 'El tipo de cliente es requerido';
        }

        if (!formData.nombreRazonSocial?.trim()) {
            newErrors.nombreRazonSocial = 'El nombre/razón social es requerido';
        }

        if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Email inválido';
        }

        if (formData.telefono && !/^\d{9}$/.test(formData.telefono)) {
            newErrors.telefono = 'El teléfono debe tener 9 dígitos';
        }

        if (formData.documento) {
            if (formData.tipoCliente === 'Persona' && !/^\d{8}$/.test(formData.documento)) {
                newErrors.documento = 'El DNI debe tener 8 dígitos';
            } else if (formData.tipoCliente === 'Empresa' && !/^\d{11}$/.test(formData.documento)) {
                newErrors.documento = 'El RUC debe tener 11 dígitos';
            }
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

        if (cliente) {
            updateMutation.mutate({
                id: cliente.idCliente,
                data: formData
            });
        } else {
            createMutation.mutate(formData);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        // Limpiar error del campo
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    return (
        <>
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
                    {/* Header */}
                    <div className="flex justify-between items-center p-6 border-b">
                        <h2 className="text-2xl font-bold text-coffee-800">
                            {cliente ? 'Editar Cliente' : 'Nuevo Cliente'}
                        </h2>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-gray-600 transition"
                        >
                            <FiX size={24} />
                        </button>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="p-6 space-y-4">
                        {/* Tipo de Cliente */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Tipo de Cliente <span className="text-red-500">*</span>
                            </label>
                            <select
                                name="tipoCliente"
                                value={formData.tipoCliente}
                                onChange={handleChange}
                                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent ${errors.tipoCliente ? 'border-red-500' : 'border-gray-300'
                                    }`}
                            >
                                <option value="Persona">Persona</option>
                                <option value="Empresa">Empresa</option>
                            </select>
                            {errors.tipoCliente && (
                                <p className="mt-1 text-sm text-red-500">{errors.tipoCliente}</p>
                            )}
                        </div>

                        {/* Grid de 2 columnas */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Nombre/Razón Social */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    {formData.tipoCliente === 'Persona' ? 'Nombre Completo' : 'Razón Social'} <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="nombreRazonSocial"
                                    value={formData.nombreRazonSocial}
                                    onChange={handleChange}
                                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent ${errors.nombreRazonSocial ? 'border-red-500' : 'border-gray-300'
                                        }`}
                                    placeholder={formData.tipoCliente === 'Persona' ? 'Ej: Juan Pérez García' : 'Ej: Empresa SAC'}
                                />
                                {errors.nombreRazonSocial && (
                                    <p className="mt-1 text-sm text-red-500">{errors.nombreRazonSocial}</p>
                                )}
                            </div>

                            {/* Documento */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    {formData.tipoCliente === 'Persona' ? 'DNI' : 'RUC'}
                                </label>
                                <input
                                    type="text"
                                    name="documento"
                                    value={formData.documento}
                                    onChange={handleChange}
                                    maxLength={formData.tipoCliente === 'Persona' ? 8 : 11}
                                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent ${errors.documento ? 'border-red-500' : 'border-gray-300'
                                        }`}
                                    placeholder={formData.tipoCliente === 'Persona' ? '8 dígitos' : '11 dígitos'}
                                />
                                {errors.documento && (
                                    <p className="mt-1 text-sm text-red-500">{errors.documento}</p>
                                )}
                            </div>

                            {/* Teléfono */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Teléfono
                                </label>
                                <input
                                    type="text"
                                    name="telefono"
                                    value={formData.telefono}
                                    onChange={handleChange}
                                    maxLength={9}
                                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent ${errors.telefono ? 'border-red-500' : 'border-gray-300'
                                        }`}
                                    placeholder="9 dígitos"
                                />
                                {errors.telefono && (
                                    <p className="mt-1 text-sm text-red-500">{errors.telefono}</p>
                                )}
                            </div>

                            {/* Email */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent ${errors.email ? 'border-red-500' : 'border-gray-300'
                                        }`}
                                    placeholder="ejemplo@correo.com"
                                />
                                {errors.email && (
                                    <p className="mt-1 text-sm text-red-500">{errors.email}</p>
                                )}
                            </div>

                            {/* Dirección */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Dirección
                                </label>
                                <textarea
                                    name="direccion"
                                    value={formData.direccion}
                                    onChange={handleChange}
                                    rows="2"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent"
                                    placeholder="Dirección completa"
                                />
                            </div>

                            {/* Estado */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Estado
                                </label>
                                <select
                                    name="estado"
                                    value={formData.estado}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent"
                                >
                                    <option value={1}>Activo</option>
                                    <option value={0}>Inactivo</option>
                                </select>
                            </div>
                        </div>

                        {/* Buttons */}
                        <div className="flex gap-3 pt-4">
                            <button
                                type="button"
                                onClick={onClose}
                                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                disabled={createMutation.isPending || updateMutation.isPending}
                                className="flex-1 px-4 py-2 bg-terracotta-500 text-white rounded-lg hover:bg-terracotta-600 transition disabled:opacity-50"
                            >
                                {createMutation.isPending || updateMutation.isPending
                                    ? 'Guardando...'
                                    : cliente
                                        ? 'Actualizar'
                                        : 'Crear'}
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

export default ClienteModal;
