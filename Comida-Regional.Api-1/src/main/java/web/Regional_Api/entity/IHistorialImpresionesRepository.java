package web.Regional_Api.entity;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import web.Regional_Api.entity.HistorialImpresiones;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface IHistorialImpresionesRepository extends JpaRepository<HistorialImpresiones, Long> {
    
    List<HistorialImpresiones> findByIdVenta(Long idVenta);
    
    List<HistorialImpresiones> findByIdSucursal(Long idSucursal);
    
    List<HistorialImpresiones> findByIdUsuario(Long idUsuario);
    
    List<HistorialImpresiones> findByIdSucursalAndFechaImpresionBetween(
        Long idSucursal, LocalDateTime inicio, LocalDateTime fin
    );
    
    List<HistorialImpresiones> findByDeletedFalse();
}
