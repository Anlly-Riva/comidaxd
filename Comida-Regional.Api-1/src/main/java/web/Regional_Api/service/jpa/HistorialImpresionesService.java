package web.Regional_Api.service.jpa;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import web.Regional_Api.entity.IHistorialImpresionesRepository;
import web.Regional_Api.entity.HistorialImpresiones;
import web.Regional_Api.entity.TipoComprobante;
import web.Regional_Api.entity.TipoExportacion;
import web.Regional_Api.service.IHistorialImpresionesService;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;

@Service
public class HistorialImpresionesService implements IHistorialImpresionesService {
    
    @Autowired
    private IHistorialImpresionesRepository repository;
    
    @Override
    public HistorialImpresiones registrarImpresion(Long idVenta, Long idSucursal, Long idUsuario,
                                                    TipoComprobante tipoComprobante, TipoExportacion tipoExportacion) {
        HistorialImpresiones historial = new HistorialImpresiones(idVenta, idSucursal, idUsuario, tipoComprobante, tipoExportacion);
        return repository.save(historial);
    }
    
    @Override
    public HistorialImpresiones registrarImpresion(HistorialImpresiones historial) {
        if (historial.getFechaImpresion() == null) {
            historial.setFechaImpresion(LocalDateTime.now(ZoneId.of("America/Lima")));
        }
        return repository.save(historial);
    }
    
    @Override
    public List<HistorialImpresiones> obtenerPorVenta(Long idVenta) {
        return repository.findByIdVenta(idVenta);
    }
    
    @Override
    public List<HistorialImpresiones> obtenerPorSucursal(Long idSucursal) {
        return repository.findByIdSucursal(idSucursal);
    }
    
    @Override
    public List<HistorialImpresiones> obtenerPorUsuario(Long idUsuario) {
        return repository.findByIdUsuario(idUsuario);
    }
    
    @Override
    public List<HistorialImpresiones> obtenerPorRangoFechas(Long idSucursal, LocalDateTime fechaInicio, LocalDateTime fechaFin) {
        return repository.findByIdSucursalAndFechaImpresionBetween(idSucursal, fechaInicio, fechaFin);
    }
    
    @Override
    public Optional<HistorialImpresiones> obtenerPorId(Long idImpresion) {
        return repository.findById(idImpresion);
    }
    
    @Override
    public List<HistorialImpresiones> obtenerTodos() {
        return repository.findByDeletedFalse();
    }
    
    @Override
    public void eliminar(Long idImpresion) {
        Optional<HistorialImpresiones> historial = repository.findById(idImpresion);
        if (historial.isPresent()) {
            historial.get().setDeleted(true);
            repository.save(historial.get());
        }
    }
    
    @Override
    public long obtenerTotalImpresiones(Long idSucursal) {
        return repository.findByIdSucursal(idSucursal).stream()
                .filter(h -> !h.isDeleted())
                .map(HistorialImpresiones::getNumeroCopiasImpresas)
                .reduce(0, Integer::sum)
                .longValue();
    }
    
    @Override
    public long obtenerImpresionesHoy(Long idSucursal) {
        LocalDateTime ahora = LocalDateTime.now(ZoneId.of("America/Lima"));
        LocalDateTime inicioDelDia = ahora.withHour(0).withMinute(0).withSecond(0).withNano(0);
        LocalDateTime finDelDia = ahora.withHour(23).withMinute(59).withSecond(59).withNano(999999999);
        
        return repository.findByIdSucursalAndFechaImpresionBetween(idSucursal, inicioDelDia, finDelDia).stream()
                .filter(h -> !h.isDeleted())
                .count();
    }
}
