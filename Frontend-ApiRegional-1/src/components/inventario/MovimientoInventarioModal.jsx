import { useState } from 'react';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { inventarioAPI, insumosAPI, proveedoresAPI } from '../../services/api';
import { FiX, FiCheck, FiArrowUpCircle, FiArrowDownCircle, FiPlusCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

const MovimientoInventarioModal = ({ onClose }) => {
    const queryClient = useQueryClient();
    const { user: currentUser } = useAuth();

    const [formData, setFormData] = useState({
        idInsumo: '',
        idProveedor: '',
        tipo_movimiento: 'Entrada', // 'Entrada', 'Salida', 'Ajuste'
        cantidad: '',
        motivo: '',
        fecha_movimiento: new Date().toISOString(),
        idUsuario: currentUser?.idUsuario || 1
    });

    // Fetch Insumos
    const { data: insumos = [] } = useQuery({
        queryKey: ['insumos'],
        queryFn: async () => {
            const resp = await insumosAPI.getAll();
            return resp.data;
        }
    });

    // Fetch Proveedores
    const { data: proveedores = [] } = useQuery({
        queryKey: ['proveedores'],
        queryFn: async () => {
            const resp = await proveedoresAPI.getAll();
            return resp.data;
        }
    });

    const createMutation = useMutation({
        mutationFn: (data) => inventarioAPI.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['movimientosInventario']);
            queryClient.invalidateQueries(['insumos']);
            toast.success('Movimiento registrado correctamente');
            onClose();
        },
        onError: (err) => {
            console.error(err);
            toast.error(err.response?.data?.message || 'Error al registrar el movimiento');
        }
    });

    const handleSubmit = (e) => {
        e.preventDefault();

        // Validaciones básicas
        if (formData.tipo_movimiento === 'Entrada' && !formData.idProveedor) {
            toast.error('Las entradas requieren especificar un proveedor');
            return;
        }

        const payload = {
            ...formData,
            idInsumo: parseInt(formData.idInsumo),
            idProveedor: formData.idProveedor ? parseInt(formData.idProveedor) : null,
            cantidad: parseFloat(formData.cantidad),
            idUsuario: currentUser?.idUsuario || 1
        };

        createMutation.mutate(payload);
    };

    return (
        <div className="fixed inset-0 bg-coffee-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-[2.5rem] shadow-2xl max-w-xl w-full overflow-hidden flex flex-col max-h-[90vh]">
                <div className="p-8 border-b bg-gray-50 flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-black text-coffee-800 font-serif">Registrar Movimiento</h2>
                        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">Afectación de Stock directo</p>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-red-500 transition">
                        <FiX size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-6 overflow-y-auto">
                    {/* Tipo de Movimiento */}
                    <div className="flex p-1 bg-gray-100 rounded-2xl shadow-inner">
                        {['Entrada', 'Salida', 'Ajuste'].map(t => (
                            <button
                                key={t}
                                type="button"
                                onClick={() => setFormData({ ...formData, tipo_movimiento: t })}
                                className={`flex-1 py-3 px-2 rounded-xl text-xs font-black uppercase transition flex items-center justify-center gap-2 ${formData.tipo_movimiento === t
                                        ? (t === 'Entrada' ? 'bg-green-600 text-white' : t === 'Salida' ? 'bg-red-600 text-white' : 'bg-blue-600 text-white')
                                        : 'text-gray-400 hover:bg-gray-200'
                                    }`}
                            >
                                {t === 'Entrada' && <FiArrowUpCircle />}
                                {t === 'Salida' && <FiArrowDownCircle />}
                                {t === 'Ajuste' && <FiPlusCircle />}
                                {t}
                            </button>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Insumo */}
                        <div className="md:col-span-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Insumo a afectar</label>
                            <select
                                required
                                value={formData.idInsumo}
                                onChange={(e) => setFormData({ ...formData, idInsumo: e.target.value })}
                                className="w-full bg-gray-50 border-2 border-transparent focus:border-terracotta-500 p-4 rounded-2xl outline-none transition font-bold text-coffee-800 appearance-none"
                            >
                                <option value="">-- Seleccionar Insumo --</option>
                                {insumos.map(i => (
                                    <option key={i.id_insumo} value={i.id_insumo}>
                                        {i.nombre} (Stock: {i.stock_actual} {i.unidad_medida})
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Cantidad */}
                        <div>
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Cantidad</label>
                            <input
                                type="number" step="0.01" required
                                placeholder="0.00"
                                value={formData.cantidad}
                                onChange={(e) => setFormData({ ...formData, cantidad: e.target.value })}
                                className="w-full bg-gray-50 border-2 border-transparent focus:border-terracotta-500 p-4 rounded-2xl outline-none transition font-bold text-coffee-800 text-2xl text-center"
                            />
                        </div>

                        {/* Proveedor (Solo si es Entrada) */}
                        <div className={formData.tipo_movimiento === 'Entrada' ? 'block' : 'opacity-30 pointer-events-none'}>
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Proveedor</label>
                            <select
                                required={formData.tipo_movimiento === 'Entrada'}
                                value={formData.idProveedor}
                                onChange={(e) => setFormData({ ...formData, idProveedor: e.target.value })}
                                className="w-full bg-gray-50 border-2 border-transparent focus:border-terracotta-500 p-4 rounded-2xl outline-none transition font-bold text-coffee-800 appearance-none"
                            >
                                <option value="">-- Proveedor --</option>
                                {proveedores.map(p => (
                                    <option key={p.id_proveedor} value={p.id_proveedor}>{p.nombre}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Motivo */}
                    <div>
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Motivo o Descripción</label>
                        <textarea
                            rows="3"
                            required
                            placeholder="Ej: Reposición semanal, Merma por vencimiento, Ajuste por inventario físico..."
                            value={formData.motivo}
                            onChange={(e) => setFormData({ ...formData, motivo: e.target.value })}
                            className="w-full bg-gray-50 border-2 border-transparent focus:border-terracotta-500 p-4 rounded-2xl outline-none transition font-bold text-coffee-700 text-sm resize-none"
                        ></textarea>
                    </div>

                    <button
                        type="submit"
                        disabled={createMutation.isPending}
                        className={`w-full py-5 rounded-2xl text-white font-black tracking-[0.2em] transition shadow-xl mt-4 flex items-center justify-center gap-3 ${formData.tipo_movimiento === 'Entrada' ? 'bg-green-600 hover:bg-green-700' :
                                formData.tipo_movimiento === 'Salida' ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'
                            }`}
                    >
                        <FiCheck size={24} />
                        {createMutation.isPending ? 'PROCESANDO...' : 'REGISTRAR MOVIMIENTO'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default MovimientoInventarioModal;
