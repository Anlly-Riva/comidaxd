import React, { useRef, useCallback, useEffect, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import { FiPrinter, FiX, FiDownload } from 'react-icons/fi';
import BoletaTemplate from './BoletaTemplate';
import FacturaTemplate from './FacturaTemplate';
import toast from 'react-hot-toast';
import { exportToPDF } from '../../utils/exportPDF';
import { plantillasAPI } from '../../services/plantillas';

const PrintDialog = ({ isOpen, venta, onClose }) => {
    const boletaRef = useRef();
    const facturaRef = useRef();
    const [config, setConfig] = useState(null);
    const [loading, setLoading] = useState(true);

    // Cargar configuración personalizada al abrir
    useEffect(() => {
        if (isOpen && venta?.idSucursal) {
            setLoading(true);
            plantillasAPI.getConfiguracionSucursal(venta.idSucursal)
                .then(response => {
                    setConfig(response.data.data);
                })
                .catch(error => {
                    console.warn('No se pudo cargar configuración personalizada:', error);
                    setConfig(null); // Usar valores por defecto
                })
                .finally(() => setLoading(false));
        }
    }, [isOpen, venta?.idSucursal]);

    const handlePrintBoleta = useReactToPrint({
        content: () => boletaRef.current,
        documentTitle: `Boleta-${venta?.numeroComprobante}`,
        pageStyle: `
            @media print {
                @page {
                    size: 80mm auto;
                    margin: 0;
                }
                body {
                    margin: 0;
                    padding: 0;
                }
            }
        `,
        onAfterPrint: () => {
            toast.success('✅ Impresión de boleta completada');
        }
    });

    const handlePrintFactura = useReactToPrint({
        content: () => facturaRef.current,
        documentTitle: `Factura-${venta?.numeroComprobante}`,
        pageStyle: `
            @media print {
                @page {
                    size: A4;
                    margin: 10mm;
                }
                body {
                    margin: 0;
                }
            }
        `,
        onAfterPrint: () => {
            toast.success('✅ Impresión de factura completada');
        }
    });

    if (!isOpen || !venta) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex justify-between items-center p-6 border-b">
                    <h2 className="text-2xl font-bold text-coffee-800">Imprimir Comprobante</h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-full transition"
                    >
                        <FiX size={24} />
                    </button>
                </div>

                {/* Contenido */}
                <div className="p-6 space-y-6">
                    {/* Información del comprobante */}
                    <div className="bg-blue-50 p-4 rounded-lg">
                        <p className="text-sm text-gray-600">
                            <strong>Pedido #{venta.idPedido}</strong> • 
                            <strong> {venta.tipoComprobante}</strong> • 
                            <strong> S/. {venta.montoTotal.toFixed(2)}</strong>
                        </p>
                    </div>

                    {/* Opciones de impresión */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Opción Boleta */}
                        <button
                            onClick={handlePrintBoleta}
                            className="p-6 border-2 border-green-500 rounded-lg hover:bg-green-50 transition text-center"
                        >
                            <FiPrinter size={32} className="mx-auto mb-2 text-green-600" />
                            <h3 className="font-bold text-green-700 mb-1">Imprimir Boleta</h3>
                            <p className="text-xs text-gray-600">Formato estándar de venta</p>
                        </button>

                        {/* Opción Factura */}
                        <button
                            onClick={handlePrintFactura}
                            className="p-6 border-2 border-blue-500 rounded-lg hover:bg-blue-50 transition text-center"
                        >
                            <FiPrinter size={32} className="mx-auto mb-2 text-blue-600" />
                            <h3 className="font-bold text-blue-700 mb-1">Imprimir Factura</h3>
                            <p className="text-xs text-gray-600">Formato para contabilidad</p>
                        </button>
                    </div>

                    {/* Opciones de descarga PDF */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Descargar Boleta PDF */}
                        <button
                            onClick={() => exportToPDF(boletaRef, `Boleta-${venta?.numeroComprobante}`, { format: 'a4', orientation: 'portrait', margin: 5 })}
                            className="p-6 border-2 border-orange-500 rounded-lg hover:bg-orange-50 transition text-center"
                        >
                            <FiDownload size={32} className="mx-auto mb-2 text-orange-600" />
                            <h3 className="font-bold text-orange-700 mb-1">Descargar Boleta (PDF)</h3>
                            <p className="text-xs text-gray-600">Guardar en tu PC</p>
                        </button>

                        {/* Descargar Factura PDF */}
                        <button
                            onClick={() => exportToPDF(facturaRef, `Factura-${venta?.numeroComprobante}`, { format: 'a4', orientation: 'portrait', margin: 10 })}
                            className="p-6 border-2 border-purple-500 rounded-lg hover:bg-purple-50 transition text-center"
                        >
                            <FiDownload size={32} className="mx-auto mb-2 text-purple-600" />
                            <h3 className="font-bold text-purple-700 mb-1">Descargar Factura (PDF)</h3>
                            <p className="text-xs text-gray-600">Guardar en tu PC</p>
                        </button>
                    </div>

                    {/* Preview */}
                    <div className="border-t pt-4">
                        <p className="text-xs text-gray-500 mb-2">Previsualización:</p>
                        
                        {venta.tipoComprobante === 'Boleta' ? (
                            <div className="bg-gray-50 p-4 rounded border border-gray-200 overflow-x-auto">
                                <BoletaTemplate ref={boletaRef} venta={venta} config={config} />
                            </div>
                        ) : (
                            <div className="bg-gray-50 p-4 rounded border border-gray-200 max-h-96 overflow-y-auto">
                                <FacturaTemplate ref={facturaRef} venta={venta} config={config} />
                            </div>
                        )}
                    </div>

                    {/* Botón cerrar */}
                    <div className="flex justify-end gap-3 pt-4 border-t">
                        <button
                            onClick={onClose}
                            className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                        >
                            Cerrar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PrintDialog;
