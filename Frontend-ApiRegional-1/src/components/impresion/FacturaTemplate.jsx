import React, { forwardRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';

const FacturaTemplate = forwardRef(({ venta, config }, ref) => {
    const igv = venta?.impuestos || 0;
    const subTotal = venta?.montoTotal ? venta.montoTotal - igv : 0;

    // Usar configuración personalizada o valores por defecto
    const nombreEmpresa = config?.nombreEmpresa || 'COMIDAS REGIONALES';
    const rucEmpresa = config?.rucEmpresa || '20602645020';
    const direccionEmpresa = config?.direccionEmpresa || 'Calle Principal #123, Región, Perú';
    const telefonoEmpresa = config?.telefonoEmpresa || '(51) 123456789';
    const emailEmpresa = config?.emailEmpresa || 'contacto@comidasregionales.com';
    const mostrarLogo = config?.mostrarLogo !== false;
    const observaciones = config?.observacionesFactura || 'Valide el QR en: www.sunat.gob.pe';

    const formatoFecha = (fecha) => {
        if (!fecha) return '';
        return new Date(fecha).toLocaleDateString('es-PE', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    return (
        <div 
            ref={ref}
            className="bg-white p-8"
            style={{ 
                width: '210mm', 
                minHeight: '297mm',
                fontFamily: 'Arial, sans-serif',
                fontSize: '11px',
                color: '#333',
                margin: '0 auto'
            }}
        >
            {/* ENCABEZADO */}
            <div className="mb-4 pb-4 border-b-2 border-gray-800">
                <div className="grid grid-cols-3 gap-4">
                    {/* Logo área */}
                    {mostrarLogo && (
                        <div className="col-span-1">
                            <div 
                                className="border-2 border-gray-800 p-4 text-center"
                                style={{ height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                            >
                                <span className="font-bold text-sm">LOGO</span>
                            </div>
                        </div>
                    )}
                    
                    {/* Información empresa */}
                    <div className={mostrarLogo ? "col-span-2" : "col-span-3"}>
                        <h1 className="text-xl font-bold m-0">{nombreEmpresa}</h1>
                        <p className="text-xs m-0 text-gray-600">Restaurante Cevichería Regional</p>
                        <p className="text-xs m-0">RUC: {rucEmpresa}</p>
                        <p className="text-xs m-0">Dirección: {direccionEmpresa}</p>
                        <p className="text-xs m-0">Teléfono: {telefonoEmpresa}</p>
                        <p className="text-xs m-0">Email: {emailEmpresa}</p>
                    </div>
                </div>
            </div>

            {/* TIPO DE COMPROBANTE */}
            <div className="text-center mb-4 pb-2 border-b border-gray-400">
                <h2 className="text-base font-bold m-0">FACTURA ELECTRÓNICA</h2>
                <p className="text-xs m-0 text-gray-600">Documento Tributario Electrónico</p>
            </div>

            {/* NÚMEROS DE FACTURA */}
            <div className="grid grid-cols-2 gap-8 mb-4 text-xs">
                <div>
                    <p className="m-0"><strong>Serie:</strong> {venta?.serieComprobante || 'F001'}</p>
                    <p className="m-0"><strong>Número:</strong> {String(venta?.numeroComprobante || 1).padStart(6, '0')}</p>
                    <p className="m-0"><strong>Fecha Emisión:</strong> {formatoFecha(venta?.fechaVenta)}</p>
                </div>
                <div className="text-right">
                    <p className="m-0"><strong>Moneda:</strong> Nuevos Soles (S/)</p>
                    <p className="m-0"><strong>Pedido:</strong> #{venta?.idPedido}</p>
                    <p className="m-0"><strong>Estado:</strong> {venta?.estado || 'PAGADA'}</p>
                </div>
            </div>

            {/* CLIENTE */}
            <div className="mb-4 p-3 border border-gray-400 bg-gray-50">
                <p className="font-bold text-sm m-0 mb-2">DATOS DEL CLIENTE</p>
                <table className="w-full text-xs">
                    <tbody>
                        <tr>
                            <td className="font-bold">Razón Social:</td>
                            <td>Cliente General</td>
                        </tr>
                        <tr>
                            <td className="font-bold">RUC/DNI:</td>
                            <td>{venta?.idCliente || '-'}</td>
                        </tr>
                        <tr>
                            <td className="font-bold">Dirección:</td>
                            <td>No especificada</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* DETALLE DE PRODUCTOS */}
            <div className="mb-4">
                <table className="w-full text-xs border-collapse">
                    <thead>
                        <tr className="border-b-2 border-gray-800">
                            <th className="text-left p-2 bg-gray-100">Descripción</th>
                            <th className="text-center p-2 bg-gray-100" style={{ width: '80px' }}>Cantidad</th>
                            <th className="text-right p-2 bg-gray-100" style={{ width: '100px' }}>Precio Unit.</th>
                            <th className="text-right p-2 bg-gray-100" style={{ width: '100px' }}>Importe</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr className="border-b border-gray-300">
                            <td className="p-2">Consumo de Productos y Servicios - Pedido #{venta?.idPedido}</td>
                            <td className="text-center p-2">1</td>
                            <td className="text-right p-2">S/. {subTotal.toFixed(2)}</td>
                            <td className="text-right p-2">S/. {subTotal.toFixed(2)}</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* TOTALES */}
            <div className="mb-4 grid grid-cols-2 gap-8">
                <div></div>
                <div className="text-xs">
                    <table className="w-full border-collapse">
                        <tbody>
                            <tr className="border-t border-b border-gray-400">
                                <td className="p-2 font-bold">Subtotal:</td>
                                <td className="text-right p-2">S/. {subTotal.toFixed(2)}</td>
                            </tr>
                            {igv > 0 && (
                                <tr className="border-b border-gray-400">
                                    <td className="p-2 font-bold">IGV (18%):</td>
                                    <td className="text-right p-2">S/. {igv.toFixed(2)}</td>
                                </tr>
                            )}
                            <tr className="bg-gray-100 font-bold text-sm border-2 border-gray-800">
                                <td className="p-2">TOTAL:</td>
                                <td className="text-right p-2">S/. {(venta?.montoTotal || 0).toFixed(2)}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            {/* MÉTODO DE PAGO */}
            <div className="mb-4 p-3 border border-gray-400">
                <p className="font-bold text-xs m-0 mb-2">FORMA DE PAGO</p>
                <p className="text-xs m-0">
                    <strong>Método:</strong> {venta?.metodoPago || 'EFECTIVO'}
                </p>
                <p className="text-xs m-0">
                    <strong>Monto:</strong> S/. {(venta?.montoTotal || 0).toFixed(2)}
                </p>
            </div>

            {/* OBSERVACIONES */}
            <div className="mb-4 p-3 border border-gray-400 bg-gray-50 min-h-16">
                <p className="font-bold text-xs m-0 mb-2">OBSERVACIONES</p>
                <p className="text-xs m-0 text-gray-700">
                    Venta registrada en el sistema de {nombreEmpresa}. 
                    {observaciones}
                </p>
            </div>

            {/* QR */}
            <div className="mb-4 p-3 border border-gray-400 text-center">
                <p className="font-bold text-xs m-0 mb-2">CÓDIGO QR - SUNAT</p>
                <div className="flex justify-center">
                    <QRCodeSVG 
                        value={`${venta?.numeroComprobante}-${venta?.idPedido}-${venta?.montoTotal}`}
                        size={80}
                        level="H"
                        includeMargin={true}
                    />
                </div>
                <p className="text-xs text-gray-600 mt-2 m-0">Valide en: www.sunat.gob.pe</p>
            </div>

            {/* FOOTER */}
            <div className="text-center border-t-2 border-gray-800 pt-4">
                <p className="text-xs m-0">Gracias por su compra</p>
                <p className="text-xs m-0 text-gray-600">Documento generado electrónicamente</p>
                <p className="text-xs m-0 text-gray-600 mt-2">www.comidasregionales.com | (51) 123456789</p>
            </div>
        </div>
    );
});

FacturaTemplate.displayName = 'FacturaTemplate';

export default FacturaTemplate;
