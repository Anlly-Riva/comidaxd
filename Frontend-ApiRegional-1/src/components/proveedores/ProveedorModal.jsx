import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { proveedoresAPI } from '../../services/api';
import { FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';
import ValidationModal from '../common/ValidationModal';

const ProveedorModal = ({ proveedor, onClose }) => {
    const queryClient = useQueryClient();
    const { user: currentUser } = useAuth();
    const [showValidationModal, setShowValidationModal] = useState(false);
    const [validationMessage, setValidationMessage] = useState('');
    const [validationType, setValidationType] = useState('success');

    const [formData, setFormData] = useState({
        nombre: '',
        ruc: '',
        contacto_nombre: '',
        contacto_telefono: '',
        idRestaurante: currentUser?.idRestaurante || 1,
        estado: 1
    });

    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (proveedor) {
            setFormData({
                nombre: proveedor.nombre || '',
                ruc: proveedor.ruc || '',
                contacto_nombre: proveedor.contacto_nombre || '',
                contacto_telefono: proveedor.contacto_telefono || '',
                idRestaurante: proveedor.idRestaurante || currentUser?.idRestaurante || 1,
                estado: proveedor.estado || 1
            });
        }
    }, [proveedor, currentUser]);

    const createMutation = useMutation({
        mutationFn: (data) => proveedoresAPI.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['proveedores']);
            setValidationMessage('✓ Proveedor creado correctamente');
            setValidationType('success');
            setShowValidationModal(true);
            setTimeout(() => {
                setShowValidationModal(false);
                onClose();
            }, 2000);
        },
        onError: (error) => {
            const errorMsg = error.response?.data?.message || 'Error al crear el proveedor';
            setValidationMessage(errorMsg);
            setValidationType('error');
            setShowValidationModal(true);
        }
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => proveedoresAPI.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['proveedores']);
            setValidationMessage('✓ Proveedor actualizado correctamente');
            setValidationType('success');
            setShowValidationModal(true);
            setTimeout(() => {
                setShowValidationModal(false);
                onClose();
            }, 2000);
        },
        onError: (error) => {
            const errorMsg = error.response?.data?.message || 'Error al actualizar el proveedor';
            setValidationMessage(errorMsg);
            setValidationType('error');
            setShowValidationModal(true);
        }
    });

    const validate = () => {
        const newErrors = {};
        if (!formData.nombre?.trim()) newErrors.nombre = 'El nombre es requerido';
        if (!formData.ruc?.trim()) {
            newErrors.ruc = 'El RUC es requerido';
        } else if (formData.ruc.length !== 11) {
            newErrors.ruc = 'El RUC debe tener 11 dígitos';
        }
        if (formData.contacto_telefono && formData.contacto_telefono.length !== 9) {
            newErrors.contacto_telefono = 'El teléfono debe tener 9 dígitos';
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

        if (proveedor) {
            updateMutation.mutate({ id: proveedor.id_proveedor, data: formData });
        } else {
            createMutation.mutate(formData);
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
                        <h2 className="text-2xl font-bold text-coffee-800">{proveedor ? 'Editar Proveedor' : 'Nuevo Proveedor'}</h2>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition"><FiX size={24} /></button>
                    </div>

                    <form onSubmit={handleSubmit} className="p-6 space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre <span className="text-red-500">*</span></label>
                            <input type="text" name="nombre" value={formData.nombre} onChange={handleChange} className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent ${errors.nombre ? 'border-red-500' : 'border-gray-300'}`} placeholder="Nombre de la empresa" />
                            {errors.nombre && <p className="mt-1 text-sm text-red-500">{errors.nombre}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">RUC <span className="text-red-500">*</span></label>
                            <input type="text" name="ruc" value={formData.ruc} onChange={handleChange} maxLength="11" className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent ${errors.ruc ? 'border-red-500' : 'border-gray-300'}`} placeholder="12345678901" />
                            {errors.ruc && <p className="mt-1 text-sm text-red-500">{errors.ruc}</p>}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre de Contacto</label>
                                <input type="text" name="contacto_nombre" value={formData.contacto_nombre} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent" placeholder="Nombre del contacto" />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono de Contacto</label>
                                <input type="text" name="contacto_telefono" value={formData.contacto_telefono} onChange={handleChange} maxLength="9" className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent ${errors.contacto_telefono ? 'border-red-500' : 'border-gray-300'}`} placeholder="987654321" />
                                {errors.contacto_telefono && <p className="mt-1 text-sm text-red-500">{errors.contacto_telefono}</p>}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
                            <select name="estado" value={formData.estado} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent">
                                <option value={1}>Activo</option>
                                <option value={0}>Inactivo</option>
                            </select>
                        </div>

                        <div className="flex gap-3 pt-4">
                            <button type="button" onClick={onClose} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition">Cancelar</button>
                            <button type="submit" disabled={createMutation.isPending || updateMutation.isPending} className="flex-1 px-4 py-2 bg-terracotta-500 text-white rounded-lg hover:bg-terracotta-600 transition disabled:opacity-50">
                                {createMutation.isPending || updateMutation.isPending ? 'Guardando...' : proveedor ? 'Actualizar' : 'Crear'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            <ValidationModal show={showValidationModal} type={validationType} message={validationMessage} onClose={() => setShowValidationModal(false)} />
        </>
    );
};

export default ProveedorModal;
