import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { cajaAPI } from '../services/api';
import { FiUnlock, FiLock, FiPlusCircle, FiMinusCircle, FiActivity, FiUser, FiCalendar, FiClock, FiFileText } from 'react-icons/fi';
import toast from 'react-hot-toast';
import CajaModal from '../components/caja/CajaModal';

const CajaPage = () => {
    const queryClient = useQueryClient();
    const { user: currentUser } = useAuth();
    const [showModal, setShowModal] = useState(false);
    const [modalType, setModalType] = useState('apertura');

    // 1. Fetch Sesiones (Toda la lista para el historial)
    const { data: todasLasSesiones = [], isLoading: loadingHistory } = useQuery({
        queryKey: ['sesionesHistorial', currentUser?.idSucursal],
        queryFn: async () => {
            const resp = await cajaAPI.getSesiones();
            const data = resp.data || [];
            // Filtramos por sucursal AQUÍ en el frontend
            return data
                .filter(s => s.idSucursal === currentUser?.idSucursal)
                .sort((a, b) => new Date(b.fechaApertura) - new Date(a.fechaApertura));
        }
    });

    // 2. Identificar la Sesión Abierta actual de la lista
    const sesionAbierta = todasLasSesiones.find(s => !s.fechaCierre);

    // 3. Fetch Movimientos de la sesión activa
    const { data: movimientos = [] } = useQuery({
        queryKey: ['movimientos', sesionAbierta?.idSesion],
        queryFn: async () => {
            if (!sesionAbierta?.idSesion) return [];
            const resp = await cajaAPI.getMovimientos(sesionAbierta.idSesion);
            return resp.data;
        },
        enabled: !!sesionAbierta?.idSesion
    });

    const handleOpenModal = (type) => {
        setModalType(type);
        setShowModal(true);
    };

    if (loadingHistory) {
        return (
            <div className="flex items-center justify-center h-full text-coffee-800">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-terracotta-500 mr-3"></div>
                Cargando registros...
            </div>
        );
    }

    const totalIngresos = movimientos.filter(m => m.tipoMovimiento === 'Ingreso').reduce((s, m) => s + parseFloat(m.monto), 0);
    const totalEgresos = movimientos.filter(m => m.tipoMovimiento === 'Egreso').reduce((s, m) => s + parseFloat(m.monto), 0);
    const saldoActual = (parseFloat(sesionAbierta?.montoInicial || 0) + totalIngresos - totalEgresos);

    return (
        <div className="p-1 sm:p-2 max-w-7xl mx-auto space-y-8 pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-black text-coffee-800 font-serif">Gestión de Turnos y Caja</h1>
                    <p className="text-gray-500 flex items-center gap-2">
                        <FiUser className="text-terracotta-500" />
                        Operador: <span className="font-bold text-coffee-700">{currentUser?.nombreUsuarioLogin || 'Usuario'}</span>
                    </p>
                </div>
                <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full border border-gray-100 text-sm font-bold shadow-sm">
                    <FiCalendar className="text-terracotta-500" />
                    {new Date().toLocaleDateString('es-PE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </div>
            </div>

            {/* --- SECCIÓN 1: TURNO ACTUAL --- */}
            {!sesionAbierta ? (
                <div className="bg-white p-12 rounded-[2.5rem] shadow-xl border-2 border-dashed border-gray-100 flex flex-col items-center">
                    <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                        <FiLock size={40} className="text-gray-300" />
                    </div>
                    <h2 className="text-2xl font-bold text-coffee-800 mb-2">No tienes un turno activo</h2>
                    <p className="text-gray-400 mb-8 max-w-xs text-center">Para empezar a vender e ingresar dinero, debes abrir tu caja del turno.</p>
                    <button
                        onClick={() => handleOpenModal('apertura')}
                        className="px-8 py-4 bg-terracotta-500 text-white rounded-2xl font-black tracking-widest hover:bg-terracotta-600 transition shadow-lg flex items-center gap-3"
                    >
                        <FiUnlock size={24} />
                        ABRIR MI TURNO AHORA
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Panel de Resumen (Izquierda) */}
                    <div className="lg:col-span-4 space-y-6">
                        <div className="bg-gradient-to-br from-green-600 to-green-700 p-8 rounded-[2.5rem] shadow-2xl text-white relative">
                            <div className="flex justify-between items-center mb-8">
                                <span className="bg-white/20 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">En Curso</span>
                                <FiUnlock size={24} />
                            </div>
                            <p className="text-sm opacity-80 uppercase font-black tracking-widest">Efectivo actual</p>
                            <p className="text-5xl font-black mb-8">S/ {saldoActual.toFixed(2)}</p>
                            <div className="space-y-3 text-sm bg-black/10 p-5 rounded-2xl">
                                <div className="flex justify-between"><span>Apertura:</span><span className="font-bold">S/ {parseFloat(sesionAbierta.montoInicial).toFixed(2)}</span></div>
                                <div className="flex justify-between"><span>Entradas:</span><span className="font-bold font-mono">+ S/ {totalIngresos.toFixed(2)}</span></div>
                                <div className="flex justify-between"><span>Salidas:</span><span className="font-bold font-mono">- S/ {totalEgresos.toFixed(2)}</span></div>
                            </div>
                            <button onClick={() => handleOpenModal('cierre')} className="w-full mt-8 py-5 bg-white text-green-700 rounded-2xl font-black tracking-widest hover:bg-green-50 transition shadow-lg">CERRAR MI CAJA</button>
                        </div>
                        <div className="flex gap-4">
                            <button onClick={() => handleOpenModal('ingreso')} className="flex-1 bg-white p-5 rounded-3xl border border-gray-100 hover:border-green-200 transition text-center shadow-sm group">
                                <FiPlusCircle className="mx-auto text-green-500 mb-2 group-hover:scale-110 transition" size={28} /><p className="text-[10px] font-black text-gray-500 uppercase">Ingreso</p>
                            </button>
                            <button onClick={() => handleOpenModal('egreso')} className="flex-1 bg-white p-5 rounded-3xl border border-gray-100 hover:border-red-200 transition text-center shadow-sm group">
                                <FiMinusCircle className="mx-auto text-red-500 mb-2 group-hover:scale-110 transition" size={28} /><p className="text-[10px] font-black text-gray-500 uppercase">Egreso</p>
                            </button>
                        </div>
                    </div>
                    {/* Lista de Movimientos (Derecha) */}
                    <div className="lg:col-span-8 bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
                        <div className="p-8 border-b bg-gray-50/10 flex justify-between items-center">
                            <h2 className="font-black text-coffee-800 text-lg flex items-center gap-3 italic">
                                <FiActivity className="text-terracotta-500" />
                                Movimientos del Turno
                            </h2>
                            <span className="text-xs font-black text-gray-400">SESIÓN #{sesionAbierta.idSesion}</span>
                        </div>
                        <div className="p-0 max-h-[450px] overflow-y-auto divide-y divide-gray-50">
                            {movimientos.length === 0 ? (
                                <div className="p-20 text-center text-gray-400 italic">No hay movimientos registrados en este turno</div>
                            ) : (
                                movimientos.map(mov => (
                                    <div key={mov.idMovimientoCaja} className="p-6 flex items-center gap-4">
                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${mov.tipoMovimiento === 'Ingreso' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                            {mov.tipoMovimiento === 'Ingreso' ? <FiPlusCircle /> : <FiMinusCircle />}
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-bold text-coffee-800">{mov.concepto}</p>
                                            <p className="text-xs text-gray-400 uppercase font-black">{new Date(mov.fechaMovimiento).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                        </div>
                                        <div className={`text-xl font-black ${mov.tipoMovimiento === 'Ingreso' ? 'text-green-600' : 'text-red-600'}`}>
                                            {mov.tipoMovimiento === 'Ingreso' ? '+' : '-'} S/ {parseFloat(mov.monto).toFixed(2)}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* --- SECCIÓN 2: HISTORIAL DE CAJAS CERRADAS --- */}
            <div className="mt-12">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-black text-coffee-800 flex items-center gap-3">
                        <FiFileText className="text-terracotta-500" />
                        Historial de Turnos Anteriores
                    </h2>
                </div>

                <div className="bg-white rounded-[2rem] shadow-sm overflow-hidden border border-gray-100">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-100">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Apertura</th>
                                    <th className="px-6 py-4 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Cierre</th>
                                    <th className="px-6 py-4 text-right text-[10px] font-black text-gray-400 uppercase tracking-widest">Inicial</th>
                                    <th className="px-6 py-4 text-right text-[10px] font-black text-gray-400 uppercase tracking-widest">Monto Final</th>
                                    <th className="px-6 py-4 text-right text-[10px] font-black text-gray-400 uppercase tracking-widest">Diferencia</th>
                                    <th className="px-6 py-4 text-center text-[10px] font-black text-gray-400 uppercase tracking-widest">Estado</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {todasLasSesiones.length === 0 ? (
                                    <tr><td colSpan="6" className="px-6 py-12 text-center text-gray-400 italic">No hay registros históricos</td></tr>
                                ) : (
                                    todasLasSesiones.map(s => (
                                        <tr key={s.idSesion} className="hover:bg-gray-50 transition">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <FiClock className="text-gray-400" size={14} />
                                                    <div>
                                                        <p className="font-bold text-coffee-800 text-sm">{new Date(s.fechaApertura).toLocaleDateString()}</p>
                                                        <p className="text-[10px] text-gray-400 font-bold">{new Date(s.fechaApertura).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                {s.fechaCierre ? (
                                                    <div>
                                                        <p className="font-bold text-coffee-800 text-sm">{new Date(s.fechaCierre).toLocaleDateString()}</p>
                                                        <p className="text-[10px] text-gray-400 font-bold">{new Date(s.fechaCierre).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs font-black text-green-500 uppercase italic">Activo ahora</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-right font-bold text-gray-500 text-sm">S/ {parseFloat(s.montoInicial).toFixed(2)}</td>
                                            <td className="px-6 py-4 text-right font-black text-coffee-900 text-sm">S/ {s.montoFinalReal ? parseFloat(s.montoFinalReal).toFixed(2) : '-'}</td>
                                            <td className="px-6 py-4 text-right">
                                                <span className={`text-sm font-black ${parseFloat(s.diferencia || 0) < 0 ? 'text-red-500' : 'text-green-600'}`}>
                                                    {s.diferencia ? `S/ ${parseFloat(s.diferencia).toFixed(2)}` : 'S/ 0.00'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${s.fechaCierre ? 'bg-gray-100 text-gray-400' : 'bg-green-100 text-green-700'}`}>
                                                    {s.fechaCierre ? 'Cerrado' : 'Abierto'}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {showModal && (
                <CajaModal
                    type={modalType}
                    onClose={() => setShowModal(false)}
                    sesion={sesionAbierta}
                    saldoCalculado={saldoActual}
                />
            )}
        </div>
    );
};

export default CajaPage;
