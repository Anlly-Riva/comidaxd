import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { insumosAPI } from '../../services/api';
import { FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';
import ValidationModal from '../common/ValidationModal';

const InsumoModal = ({ insumo, onClose }) => {
    const queryClient = useQueryClient();
    const { user: currentUser } = useAuth();
    const [showValidationModal, setShowValidationModal] = useState(false);
    const [validationMessage, setValidationMessage] = useState('');
    const [validationType, setValidationType] = useState('success');

    const [formData, setFormData] = useState({
        nombre: '',
        descripcion: '',
        stock_actual: '',
        stock_minimo: '',
        unidad_medida: '',
        fecha_vencimiento: '',
        idSucursal: currentUser?.idSucursal || 1,
        estado: 1
    });

    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (insumo) {
            setFormData({
                nombre: insumo.nombre || '',
                descripcion: insumo.descripcion || '',
                stock_actual: insumo.stock_actual || '',
                stock_minimo: insumo.stock_minimo || '',
                unidad_medida: insumo.unidad_medida || '',
                fecha_vencimiento: insumo.fecha_vencimiento || '',
                idSucursal: insumo.idSucursal || currentUser?.idSucursal || 1,
                estado: insumo.estado || 1
            });
        }
    }, [insumo, currentUser]);

    const createMutation = useMutation({
        mutationFn: (data) => insumosAPI.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['insumos']);
            setValidationMessage('✓ Insumo creado correctamente');
            setValidationType('success');
            setShowValidationModal(true);
            setTimeout(() => {
                setShowValidationModal(false);
                onClose();
            }, 2000);
        },
        onError: (error) => {
            const errorMsg = error.response?.data?.message || 'Error al crear el insumo';
            setValidationMessage(errorMsg);
            setValidationType('error');
            setShowValidationModal(true);
        }
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => insumosAPI.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['insumos']);
            setValidationMessage('✓ Insumo actualizado correctamente');
            setValidationType('success');
            setShowValidationModal(true);
            setTimeout(() => {
                setShowValidationModal(false);
                onClose();
            }, 2000);
        },
        onError: (error) => {
            const errorMsg = error.response?.data?.message || 'Error al actualizar el insumo';
            setValidationMessage(errorMsg);
            setValidationType('error');
            setShowValidationModal(true);
        }
    });

    const validate = () => {
        const newErrors = {};

        if (!formData.nombre?.trim()) {
            newErrors.nombre = 'El nombre es requerido';
        }

        if (!formData.stock_actual || parseFloat(formData.stock_actual) < 0) {
            newErrors.stock_actual = 'El stock actual es requerido y debe ser mayor o igual a 0';
        }

        if (formData.stock_minimo && parseFloat(formData.stock_minimo) < 0) {
            newErrors.stock_minimo = 'El stock mínimo debe ser mayor o igual a 0';
        }

        if (!formData.idSucursal) {
            newErrors.idSucursal = 'La sucursal es requerida';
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

        // Preparar datos para enviar
        const dataToSend = {
            ...formData,
            stock_actual: parseFloat(formData.stock_actual),
            stock_minimo: formData.stock_minimo ? parseFloat(formData.stock_minimo) : null,
            fecha_vencimiento: formData.fecha_vencimiento || null
        };

        if (insumo) {
            updateMutation.mutate({
                id: insumo.id_insumo,
                data: dataToSend
            });
        } else {
            createMutation.mutate(dataToSend);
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
                            {insumo ? 'Editar Insumo' : 'Nuevo Insumo'}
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
                        {/* Nombre */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Nombre <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="nombre"
                                value={formData.nombre}
                                onChange={handleChange}
                                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent ${errors.nombre ? 'border-red-500' : 'border-gray-300'
                                    }`}
                                placeholder="Ej: Arroz, Aceite, Sal"
                            />
                            {errors.nombre && (
                                <p className="mt-1 text-sm text-red-500">{errors.nombre}</p>
                            )}
                        </div>

                        {/* Descripción */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Descripción
                            </label>
                            <textarea
                                name="descripcion"
                                value={formData.descripcion}
                                onChange={handleChange}
                                rows="2"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent"
                                placeholder="Descripción del insumo (opcional)"
                            />
                        </div>

                        {/* Grid de 2 columnas */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Stock Actual */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Stock Actual <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    name="stock_actual"
                                    value={formData.stock_actual}
                                    onChange={handleChange}
                                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent ${errors.stock_actual ? 'border-red-500' : 'border-gray-300'
                                        }`}
                                    placeholder="0.00"
                                />
                                {errors.stock_actual && (
                                    <p className="mt-1 text-sm text-red-500">{errors.stock_actual}</p>
                                )}
                            </div>

                            {/* Stock Mínimo */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Stock Mínimo
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    name="stock_minimo"
                                    value={formData.stock_minimo}
                                    onChange={handleChange}
                                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent ${errors.stock_minimo ? 'border-red-500' : 'border-gray-300'
                                        }`}
                                    placeholder="0.00"
                                />
                                {errors.stock_minimo && (
                                    <p className="mt-1 text-sm text-red-500">{errors.stock_minimo}</p>
                                )}
                            </div>

                            {/* Unidad de Medida */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Unidad de Medida
                                </label>
                                <select
                                    name="unidad_medida"
                                    value={formData.unidad_medida}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent"
                                >
                                    <option value="">Seleccionar...</option>
                                    <option value="kg">Kilogramo (kg)</option>
                                    <option value="g">Gramo (g)</option>
                                    <option value="l">Litro (l)</option>
                                    <option value="ml">Mililitro (ml)</option>
                                    <option value="unidad">Unidad</option>
                                    <option value="caja">Caja</option>
                                    <option value="paquete">Paquete</option>
                                    <option value="bolsa">Bolsa</option>
                                </select>
                            </div>

                            {/* Fecha de Vencimiento */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Fecha de Vencimiento
                                </label>
                                <input
                                    type="date"
                                    name="fecha_vencimiento"
                                    value={formData.fecha_vencimiento}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent"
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

                        {/* Alerta de bajo stock */}
                        {formData.stock_actual && formData.stock_minimo &&
                            parseFloat(formData.stock_actual) < parseFloat(formData.stock_minimo) && (
                                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start gap-3">
                                    <span className="text-yellow-600 text-xl">⚠️</span>
                                    <div>
                                        <p className="text-sm font-medium text-yellow-800">Alerta de Stock Bajo</p>
                                        <p className="text-sm text-yellow-700">
                                            El stock actual está por debajo del stock mínimo recomendado.
                                        </p>
                                    </div>
                                </div>
                            )}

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
                                    : insumo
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

export default InsumoModal;
