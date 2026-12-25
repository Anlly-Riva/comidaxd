package web.Regional_Api.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import web.Regional_Api.entity.Proveedores;

public interface ProveedoresRepository extends JpaRepository<Proveedores, Integer> {
    List<Proveedores> findByRestauranteIdRestaurante(Integer idRestaurante);
}
