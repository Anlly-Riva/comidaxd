import React, { forwardRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';

const BoletaTemplate = forwardRef(({ venta, config }, ref) => {
    const igv = venta?.impuestos || 0;
    const subTotal = venta?.montoTotal ? venta.montoTotal - igv : 0;

    // Usar configuración personalizada o valores por defecto
    const nombreEmpresa = config?.nombreEmpresa || 'COMIDAS REGIONALES';
    const rucEmpresa = config?.rucEmpresa || 'RUC: 20602645020';
    const direccionEmpresa = config?.direccionEmpresa || 'Calle Principal #123';
    const mensajeBoleta = config?.mensajeBoleta || '¡Gracias por su compra!';
    const mensajePie = config?.mensajePie || 'Vuelva pronto';
    const mostrarQR = config?.mostrarQRBoleta !== false;
    const colorPrimario = config?.colorPrimario || '#8B4513';

    const formatoFecha = (fecha) => {
        if (!fecha) return '';
        return new Date(fecha).toLocaleDateString('es-PE', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };

    const formatoHora = (fecha) => {
        if (!fecha) return '';
        return new Date(fecha).toLocaleTimeString('es-PE', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div 
            ref={ref} 
            className="bg-white p-4"
            style={{ 
                width: '80mm', 
                fontFamily: 'monospace', 
                fontSize: '11px',
                lineHeight: '1.3',
                margin: '0 auto'
            }}
        >
            {/* ENCABEZADO */}
            <div className="text-center border-b border-dashed pb-2 mb-2">
                <h1 className="font-bold text-sm m-0" style={{ color: colorPrimario }}>{nombreEmpresa}</h1>
                <p className="text-xs m-0">Restaurante Cevichería</p>
                <p className="text-xs m-0">{rucEmpresa}</p>
                <p className="text-xs m-0">{direccionEmpresa}</p>
            </div>

            {/* TIPO DE COMPROBANTE */}
            <div className="text-center font-bold mb-2 border-b border-dashed pb-2">
                <p className="text-sm m-0 font-bold">BOLETA DE VENTA</p>
                <p className="m-0">No. {String(venta?.numeroComprobante || 1).padStart(6, '0')}</p>
            </div>

            {/* DATOS DE LA TRANSACCIÓN */}
            <div className="text-xs space-y-1 mb-2 border-b border-dashed pb-2">
                <div className="flex justify-between">
                    <span>Fecha:</span>
                    <span>{formatoFecha(venta?.fechaVenta)}</span>
                </div>
                <div className="flex justify-between">
                    <span>Hora:</span>
                    <span>{formatoHora(venta?.fechaVenta)}</span>
                </div>
                <div className="flex justify-between">
                    <span>Método Pago:</span>
                    <span className="font-bold">{venta?.metodoPago || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                    <span>Pedido:</span>
                    <span>#{venta?.idPedido}</span>
                </div>
            </div>

            {/* LÍNEA DE SEPARACIÓN */}
            <div className="mb-2 border-t border-b border-dashed py-1 text-center text-xs font-bold">
                DETALLE DE VENTA
            </div>

            {/* MONTO */}
            <div className="text-xs mb-4">
                <div className="flex justify-between pb-1">
                    <span>Subtotal:</span>
                    <span>S/. {subTotal.toFixed(2)}</span>
                </div>
                {igv > 0 && (
                    <div className="flex justify-between pb-1">
                        <span>IGV (18%):</span>
                        <span>S/. {igv.toFixed(2)}</span>
                    </div>
                )}
                <div className="border-t border-dashed mt-1 pt-1 flex justify-between font-bold">
                    <span>TOTAL:</span>
                    <span className="text-base">S/. {(venta?.montoTotal || 0).toFixed(2)}</span>
                </div>
            </div>

            {/* QR CODE PLACEHOLDER */}
            <div className="text-center py-3 mb-2">
                {mostrarQR && (
                    <QRCodeSVG 
                        value={`${venta?.numeroComprobante}-${venta?.idPedido}-${venta?.montoTotal}`}
                        size={50}
                        level="H"
                        includeMargin={true}
                    />
                )}
            </div>

            {/* FOOTER */}
            <div className="text-center border-t border-dashed pt-2 text-xs">
                <p className="m-0 font-bold">{mensajeBoleta}</p>
                <p className="m-0 text-gray-600">{mensajePie}</p>
                <p className="m-0 text-xs text-gray-600 mt-1">www.comidasregionales.com</p>
            </div>
        </div>
    );
});

BoletaTemplate.displayName = 'BoletaTemplate';

export default BoletaTemplate;
