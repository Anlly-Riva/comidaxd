package web.Regional_Api.service;

import web.Regional_Api.entity.HistorialImpresiones;
import web.Regional_Api.entity.TipoComprobante;
import web.Regional_Api.entity.TipoExportacion;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface IHistorialImpresionesService {
    
    HistorialImpresiones registrarImpresion(Long idVenta, Long idSucursal, Long idUsuario, 
                                           TipoComprobante tipoComprobante, TipoExportacion tipoExportacion);
    
    HistorialImpresiones registrarImpresion(HistorialImpresiones historial);
    
    List<HistorialImpresiones> obtenerPorVenta(Long idVenta);
    
    List<HistorialImpresiones> obtenerPorSucursal(Long idSucursal);
    
    List<HistorialImpresiones> obtenerPorUsuario(Long idUsuario);
    
    List<HistorialImpresiones> obtenerPorRangoFechas(Long idSucursal, LocalDateTime inicio, LocalDateTime fin);
    
    Optional<HistorialImpresiones> obtenerPorId(Long idImpresion);
    
    List<HistorialImpresiones> obtenerTodos();
    
    void eliminar(Long idImpresion);
    
    long obtenerTotalImpresiones(Long idSucursal);
    
    long obtenerImpresionesHoy(Long idSucursal);
}
