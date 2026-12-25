package web.Regional_Api.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import web.Regional_Api.entity.MovimientosInventario;

@Repository
public interface MovimientosInventarioRepository extends JpaRepository<MovimientosInventario, Integer> {
    List<MovimientosInventario> findByInsumo_Sucursales_IdSucursal(Integer idSucursal);
}
