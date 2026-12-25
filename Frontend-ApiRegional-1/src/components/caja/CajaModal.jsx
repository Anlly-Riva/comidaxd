import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { cajaAPI } from '../../services/api';
import { FiX, FiCheck, FiAlertTriangle, FiArrowUpCircle, FiArrowDownCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';
import ValidationModal from '../common/ValidationModal';

const CajaModal = ({ type, onClose, sesion, saldoCalculado }) => {
    const queryClient = useQueryClient();
    const { user: currentUser } = useAuth();
    const [showValidationModal, setShowValidationModal] = useState(false);
    const [validationMessage, setValidationMessage] = useState('');
    const [validationType, setValidationType] = useState('success');

    // Estado unificado para los 3 tipos de operación
    const [formData, setFormData] = useState({
        montoInicial: '',
        montoFinalReal: '',
        monto: '',
        concepto: '',
        tipoMovimiento: type === 'ingreso' ? 'Ingreso' : 'Egreso'
    });

    // Mutación de Apertura
    const openMutation = useMutation({
        mutationFn: (data) => cajaAPI.abrir({
            idSucursal: currentUser?.idSucursal || 1,
            idUsuario: currentUser?.idUsuario || 1,
            montoInicial: parseFloat(data.montoInicial),
            estado: 1
        }),
        onSuccess: () => {
            queryClient.invalidateQueries(['sesionAbierta']);
            toast.success('Turno de caja abierto');
            onClose();
        }
    });

    // Mutación de Cierre
    const closeMutation = useMutation({
        mutationFn: (data) => cajaAPI.cerrar({
            ...sesion,
            idUsuarioCierre: currentUser?.idUsuario || 1,
            montoFinalCalculado: saldoCalculado,
            montoFinalReal: parseFloat(data.montoFinalReal),
            diferencia: parseFloat(data.montoFinalReal) - saldoCalculado,
            fechaCierre: new Date().toISOString(),
            estado: 1 // <--- CAMBIO: Mantenemos 1 para que el backend no lo oculte del historial
        }),
        onSuccess: () => {
            queryClient.invalidateQueries(['sesionesHistorial']);
            toast.success('Caja cerrada y arqueada correctamente');
            onClose();
        },
        onError: (error) => {
            console.error('Error al cerrar caja:', error);
            toast.error('Error al procesar el cierre');
        }
    });

    // Mutación de Movimiento
    const movMutation = useMutation({
        mutationFn: (data) => cajaAPI.createMovimiento({
            idSesion: sesion.idSesion,
            idUsuario: currentUser?.idUsuario || 1,
            tipoMovimiento: type === 'ingreso' ? 'Ingreso' : 'Egreso',
            concepto: data.concepto,
            monto: parseFloat(data.monto),
            fechaMovimiento: new Date().toISOString()
        }),
        onSuccess: () => {
            queryClient.invalidateQueries(['movimientos']);
            toast.success('Movimiento registrado');
            onClose();
        }
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (type === 'apertura') openMutation.mutate(formData);
        else if (type === 'cierre') closeMutation.mutate(formData);
        else movMutation.mutate(formData);
    };

    const renderTitle = () => {
        if (type === 'apertura') return 'Abrir Turno de Caja';
        if (type === 'cierre') return 'Cierre y Arqueo';
        return type === 'ingreso' ? 'Registrar Ingreso' : 'Registrar Egreso';
    };

    const diff = parseFloat(formData.montoFinalReal || 0) - saldoCalculado;

    return (
        <>
            <div className="fixed inset-0 bg-coffee-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden">
                    <div className="p-6 border-b flex justify-between items-center bg-gray-50">
                        <h2 className="text-xl font-bold text-coffee-800">{renderTitle()}</h2>
                        <button onClick={onClose} className="text-gray-400 hover:text-red-500 transition">
                            <FiX size={24} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="p-8 space-y-6">
                        {type === 'apertura' && (
                            <div>
                                <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2">Monto Inicial (S/)</label>
                                <input
                                    type="number" step="0.01" required autoFocus
                                    className="w-full bg-gray-50 border-2 border-gray-100 p-4 rounded-2xl outline-none focus:border-terracotta-500 font-bold text-2xl text-center"
                                    placeholder="0.00"
                                    value={formData.montoInicial}
                                    onChange={(e) => setFormData({ ...formData, montoInicial: e.target.value })}
                                />
                                <p className="text-xs text-gray-400 mt-2 text-center italic">Dinero base con el que inicias el turno.</p>
                            </div>
                        )}

                        {type === 'cierre' && (
                            <div className="space-y-6">
                                <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 flex justify-between items-center">
                                    <span className="text-blue-600 font-bold uppercase text-[10px] tracking-widest">Saldo Sistema</span>
                                    <span className="text-xl font-black text-blue-800">S/ {saldoCalculado.toFixed(2)}</span>
                                </div>
                                <div>
                                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2">Efectivo Real en Caja (S/)</label>
                                    <input
                                        type="number" step="0.01" required autoFocus
                                        className="w-full bg-gray-50 border-2 border-gray-100 p-4 rounded-2xl outline-none focus:border-terracotta-500 font-bold text-2xl text-center"
                                        placeholder="0.00"
                                        value={formData.montoFinalReal}
                                        onChange={(e) => setFormData({ ...formData, montoFinalReal: e.target.value })}
                                    />
                                </div>
                                {formData.montoFinalReal && (
                                    <div className={`p-4 rounded-2xl flex justify-between items-center ${diff === 0 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                                        <div className="flex items-center gap-2">
                                            {diff !== 0 && <FiAlertTriangle />}
                                            <span className="font-bold uppercase text-[10px] tracking-widest">Diferencia</span>
                                        </div>
                                        <span className="text-xl font-black">S/ {diff.toFixed(2)}</span>
                                    </div>
                                )}
                            </div>
                        )}

                        {(type === 'ingreso' || type === 'egreso') && (
                            <div className="space-y-4">
                                <div>
                                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2">Concepto del Movimiento</label>
                                    <input
                                        type="text" required autoFocus
                                        className="w-full bg-gray-50 border-2 border-gray-100 p-3 rounded-xl outline-none focus:border-terracotta-500"
                                        placeholder="Ej: Pago de luz, Compra de hielo..."
                                        value={formData.concepto}
                                        onChange={(e) => setFormData({ ...formData, concepto: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2">Monto (S/)</label>
                                    <div className="relative">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2">
                                            {type === 'ingreso' ? <FiArrowUpCircle className="text-green-500" /> : <FiArrowDownCircle className="text-red-500" />}
                                        </div>
                                        <input
                                            type="number" step="0.01" required
                                            className="w-full bg-gray-50 border-2 border-gray-100 pl-10 pr-4 py-3 rounded-xl outline-none focus:border-terracotta-500 font-bold"
                                            placeholder="0.00"
                                            value={formData.monto}
                                            onChange={(e) => setFormData({ ...formData, monto: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={openMutation.isPending || closeMutation.isPending || movMutation.isPending}
                            className="w-full py-4 bg-coffee-800 text-white rounded-2xl hover:bg-coffee-900 transition shadow-lg font-black tracking-widest flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                            <FiCheck size={24} />
                            {openMutation.isPending || closeMutation.isPending || movMutation.isPending ? 'PROCESANDO...' : 'CONFIRMAR OPERACIÓN'}
                        </button>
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

export default CajaModal;
